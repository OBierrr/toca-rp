import {readdir,readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import YAML from 'yaml';
for(const dir of ['server','web','scripts','tests','demo'])for(const name of await readdir(dir))if(/\.(mjs|js)$/.test(name)){const r=spawnSync(process.execPath,['--check',dir+'/'+name],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);}
for(const name of ['toca.sh','backup.sh','restore.sh','mac-common.sh']){const r=spawnSync('bash',['-n','scripts/'+name],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);}
const c=YAML.parse(await readFile('compose.yaml','utf8'));assert.equal(c.name,'toca-rp');assert.deepEqual(Object.keys(c.services).sort(),['app','db']);assert.equal(c.services.db.ports,undefined);assert.equal(c.services.app.ports.length,1);assert.match(c.services.app.ports[0],/^127\.0\.0\.1:/);assert.equal(c.services.app.read_only,true);assert.ok(c.services.app.mem_limit&&c.services.db.mem_limit);assert.equal(c.services.app.network_mode,undefined);assert.equal(c.services.app.privileged,undefined);assert.ok(!JSON.stringify(c).includes('/var/run/docker.sock'));assert.ok(!JSON.stringify(c).includes('external: true'));
const docker=await readFile('Dockerfile','utf8');assert.match(docker,/USER node/);assert.match(docker,/npm ci --omit=dev/);const html=await readFile('web/index.html','utf8');assert.ok(html.includes('live.js')&&!html.includes('src="app.js"'));
console.log('PASS: JavaScript syntax, shell syntax, exactly two Compose services, private database, loopback binding, resource limits and live entrypoint. Docker build is a separate VPS check.');

for(const name of ['Iniciar-Toca-RP.command','Parar-Toca-RP.command']){const r=spawnSync('bash',['-n',name],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);}
