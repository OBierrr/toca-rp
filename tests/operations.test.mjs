import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,copyFile,writeFile,readFile,stat,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
test('configuration generates separate secrets and refuses to replace an existing environment',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'toca-setup-'));try{await mkdir(path.join(root,'scripts'));await copyFile(new URL('../scripts/setup.py',import.meta.url),path.join(root,'scripts/setup.py'));const run=()=>spawnSync('python3',['scripts/setup.py'],{cwd:root,input:'\nsuporte@example.com\n',encoding:'utf8'});assert.equal(run().status,0);const saved=await readFile(path.join(root,'.env'),'utf8');assert.match(saved,/POSTGRES_PASSWORD=[a-f0-9]{64}/);assert.match(saved,/INVITE_CODE=[a-f0-9]{48}/);assert.match(saved,/APP_ORIGIN=http:\/\/localhost:3817/);assert.equal((await stat(path.join(root,'.env'))).mode&0o777,0o600);assert.equal(run().status,1);assert.equal(await readFile(path.join(root,'.env'),'utf8'),saved);}finally{await rm(root,{recursive:true,force:true});}
});
test('backup targets only toca-rp and restores the prior running/stopped state even after failure',async()=>{
 for(const [running,fail] of [[false,false],[true,false],[true,true]]){
  const root=await mkdtemp(path.join(tmpdir(),'toca-backup-'));try{
   await mkdir(path.join(root,'scripts'));await mkdir(path.join(root,'bin'));await copyFile(new URL('../scripts/backup.sh',import.meta.url),path.join(root,'scripts/backup.sh'));await writeFile(path.join(root,'.env'),'DUMMY=1\n');
   const fake=`#!/usr/bin/env node
const fs=require('fs'),path=require('path');const args=process.argv.slice(2);fs.appendFileSync(process.env.DOCKER_LOG,JSON.stringify(args)+'\\n');
if(args[0]==='inspect'){console.log(process.env.WAS_RUNNING);process.exit(0);}
if(args[0]==='cp'){fs.writeFileSync(path.join(args.at(-1),'a'.repeat(32)+'.webp'),'test-media');process.exit(0);}
if(args.includes('ps')){console.log('toca_app_id');process.exit(0);}
if(args.includes('pg_dump')){if(process.env.FAIL_DUMP==='true')process.exit(1);console.log('test-dump');process.exit(0);}
process.exit(0);
`;
   await writeFile(path.join(root,'bin/docker'),fake,{mode:0o755});const log=path.join(root,'docker.log');const result=spawnSync('bash',['scripts/backup.sh'],{cwd:root,encoding:'utf8',env:{...process.env,PATH:path.join(root,'bin')+':'+process.env.PATH,DOCKER_LOG:log,WAS_RUNNING:String(running),FAIL_DUMP:String(fail)}});assert.equal(result.status,fail?1:0);
   const calls=(await readFile(log,'utf8')).trim().split('\n').map(JSON.parse);for(const a of calls.filter(a=>a[0]==='compose'))assert.deepEqual(a.slice(0,4),['compose','--project-name','toca-rp','--env-file']);assert.equal(calls.filter(a=>a.includes('start')).length,running?1:0);assert.equal(calls.filter(a=>a.includes('stop')).length,running?1:0);assert.ok(!calls.some(a=>a.includes('down')||a.includes('prune')));
  }finally{await rm(root,{recursive:true,force:true});}
 }
});
