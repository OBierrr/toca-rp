import {PGlite} from '@electric-sql/pglite';
import http from 'node:http';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {migrate} from '../server/db.mjs';
import {createApp} from '../server/app.mjs';
export async function fixture(){
 const engine=new PGlite();await engine.waitReady;let tail=Promise.resolve();
 async function lock(){let release;const next=new Promise(r=>release=r),previous=tail;tail=previous.then(()=>next);await previous;return release;}
 const query=async(sql,args=[])=>{if(sql.trim().startsWith('CREATE TABLE')){const results=await engine.exec(sql);return results.at(-1);}return engine.query(sql,args.map(v=>v instanceof Date?v.toISOString():v&&typeof v==='object'?JSON.stringify(v):v));};
 const db={query:async(...args)=>{const release=await lock();try{return await query(...args);}finally{release();}},connect:async()=>{const release=await lock();return {query,release};}};
 await migrate(db);const dir=await mkdtemp(path.join(tmpdir(),'toca-test-'));let app;const server=http.createServer((req,res)=>app(req,res));await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 app=createApp({db,origin,uploads:dir,inviteCode:'beta-invitation-test',contact:'suporte@example.com'});
 const agent=()=>{const a={cookie:'',csrf:'',user:null};a.call=async(route,method='GET',data,extra={})=>{const headers={Origin:origin,Cookie:a.cookie,'X-CSRF-Token':a.csrf,...extra};let body;if(data!==undefined){if(Buffer.isBuffer(data))body=data;else{body=JSON.stringify(data);headers['Content-Type']='application/json';}}const r=await fetch(origin+route,{method,headers,body});const set=r.headers.get('set-cookie');if(set)a.cookie=set.split(';')[0];const json=await r.json();return {status:r.status,body:json,headers:r.headers};};a.register=async(name)=>{const r=await a.call('/api/register','POST',{name,email:name.toLowerCase()+'@example.com',password:'test-password-12345',city:'São José do Rio Preto',inviteCode:'beta-invitation-test',adult:true,rules:true});if(r.status!==201)throw Error(JSON.stringify(r.body));a.csrf=r.body.csrf;a.user=r.body.user;return a;};return a;};
 return {db,engine,origin,agent,uploads:dir,close:async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));await engine.close();await rm(dir,{recursive:true,force:true});}};
}
