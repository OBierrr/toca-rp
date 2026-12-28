import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,copyFile,writeFile,readFile,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
async function fixture(options={}){
 const root=await mkdtemp(path.join(tmpdir(),'toca-mac-'));await mkdir(path.join(root,'scripts'));await mkdir(path.join(root,'bin'));
 for(const file of ['Iniciar-Toca-RP.command','Parar-Toca-RP.command','scripts/mac-common.sh'])await copyFile(new URL('../'+file,import.meta.url),path.join(root,file));
 await writeFile(path.join(root,'compose.yaml'),'name: toca-rp\n');
 const log=path.join(root,'calls.log');const shim=`#!/usr/bin/env node
const fs=require('fs'),path=require('path'),program=path.basename(process.argv[1]),args=process.argv.slice(2);const dir=process.env.TEST_ROOT;fs.appendFileSync(process.env.CALLS,JSON.stringify([program,...args])+'\\n');
if(program==='uname'){console.log('Darwin');process.exit(0);}
if(program==='open'){if(args[0]==='-a')fs.writeFileSync(path.join(dir,'engine.ready'),'1');process.exit(0);}
if(args[0]==='context'&&args[1]==='show'){console.log('desktop-linux');process.exit(0);}
if(args[0]==='context'&&args[1]==='inspect'){console.log(process.env.REMOTE==='true'?'ssh://company.example':'unix:///local/docker.sock');process.exit(0);}
if(args[0]==='volume'&&args[1]==='ls'&&process.env.HAS_PREVIOUS_INSTALL==='true'){console.log('toca-rp_pgdata');process.exit(0);}
if(args[0]==='info'){process.exit(process.env.CLOSED==='true'&&!fs.existsSync(path.join(dir,'engine.ready'))?1:0);}
if(args.includes('psql')){console.log(fs.existsSync(path.join(dir,'admin.ready'))?'1':'0');process.exit(0);}
if(args.includes('scripts/admin.mjs')){fs.writeFileSync(path.join(dir,'admin.ready'),'1');process.exit(0);}
process.exit(0);
`;
 for(const cmd of ['docker','uname','open'])await writeFile(path.join(root,'bin',cmd),shim,{mode:0o755});
 const env={...process.env,PATH:path.join(root,'bin')+':'+process.env.PATH,TEST_ROOT:root,CALLS:log,TOCA_NO_PAUSE:'1',...options};delete env.DOCKER_HOST;delete env.DOCKER_CONTEXT;
 return {root,run:(file='Iniciar-Toca-RP.command',input='suporte@example.com\n')=>spawnSync('bash',[file],{cwd:root,input,encoding:'utf8',env}),calls:async()=>{try{return (await readFile(log,'utf8')).trim().split('\n').map(JSON.parse);}catch{return [];}},cleanup:()=>rm(root,{recursive:true,force:true})};
}
test('Mac launcher configures once, starts only toca-rp, creates admin once and opens localhost',async()=>{const f=await fixture();try{let r=f.run();assert.equal(r.status,0,r.stdout+r.stderr);const config=await readFile(path.join(f.root,'.env'),'utf8');assert.match(config,/APP_ORIGIN=http:\/\/localhost:3817/);assert.match(config,/POSTGRES_PASSWORD=[a-f0-9]{64}/);r=f.run('Iniciar-Toca-RP.command','');assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(await readFile(path.join(f.root,'.env'),'utf8'),config);const calls=await f.calls();assert.equal(calls.filter(c=>c.includes('scripts/admin.mjs')).length,1);assert.equal(calls.filter(c=>c[0]==='open'&&c[1]==='http://localhost:3817').length,2);for(const c of calls.filter(c=>c[0]==='docker'&&c[1]==='compose'&&!c.includes('version')))assert.deepEqual(c.slice(1,5),['compose','--project-name','toca-rp','--env-file']);assert.ok(!calls.some(c=>c.includes('prune')||c.includes('down')));}finally{await f.cleanup();}});
test('Mac launcher opens a stopped local Docker Desktop and waits before starting project',async()=>{const f=await fixture({CLOSED:'true'});try{const r=f.run();assert.equal(r.status,0,r.stdout+r.stderr);const calls=await f.calls();assert.ok(calls.some(c=>c[0]==='open'&&c[1]==='-a'&&c[2]==='Docker'));}finally{await f.cleanup();}});
test('Mac launcher refuses a remote Docker context without creating config or changing context',async()=>{const f=await fixture({REMOTE:'true'});try{const r=f.run();assert.equal(r.status,1);assert.match(r.stderr,/outro servidor/);await assert.rejects(access(path.join(f.root,'.env')));const calls=await f.calls();assert.ok(!calls.some(c=>c.includes('up')||c.includes('use')||c[0]==='open'));}finally{await f.cleanup();}});
test('Mac launcher preserves and refuses a VPS domain configuration',async()=>{const f=await fixture();try{const config='APP_ORIGIN=https://vps.example.com\nAPP_PORT=3817\n';await writeFile(path.join(f.root,'.env'),config);const r=f.run();assert.equal(r.status,1);assert.equal(await readFile(path.join(f.root,'.env'),'utf8'),config);assert.ok(!(await f.calls()).some(c=>c.includes('up')));}finally{await f.cleanup();}});
test('Mac stop launcher only stops toca-rp and does not open Docker or remove data',async()=>{const f=await fixture();try{await writeFile(path.join(f.root,'.env'),'APP_PORT=3817\n');const r=f.run('Parar-Toca-RP.command','');assert.equal(r.status,0,r.stdout+r.stderr);const calls=await f.calls();const stop=calls.find(c=>c.includes('stop'));assert.deepEqual(stop,['docker','compose','--project-name','toca-rp','--env-file','.env','-f','compose.yaml','stop']);assert.ok(!calls.some(c=>c[0]==='open'||c.includes('down')||c.includes('prune')));}finally{await f.cleanup();}});

test('Mac update refuses to generate new credentials over an existing installation with missing env',async()=>{const f=await fixture({HAS_PREVIOUS_INSTALL:'true'});try{const r=f.run();assert.equal(r.status,1);assert.match(r.stderr,/falta o .env/);await assert.rejects(access(path.join(f.root,'.env')));assert.ok(!(await f.calls()).some(c=>c.includes('up')||c.includes('stop')));}finally{await f.cleanup();}});
