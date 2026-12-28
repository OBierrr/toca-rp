import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {fixture} from './fixture.mjs';
import {migrate} from '../server/db.mjs';
let f,a,b,c,admin,eventId,threadId,postId,image;
before(async()=>{f=await fixture();a=await f.agent().register('Gabriel');b=await f.agent().register('Luna');c=await f.agent().register('Nico');admin=await f.agent().register('Moderador');await f.db.query("UPDATE users SET role='admin' WHERE id=$1",[admin.user.id]);});
after(async()=>{await f?.close();});
test('private beta, adulthood and session defenses',async()=>{
 assert.equal((await f.agent().call('/api/register','POST',{name:'Other',email:'x@example.com',password:'long-enough-password',adult:true,rules:true})).status,403);
 assert.equal((await f.agent().call('/api/register','POST',{name:'Minor',email:'minor@example.com',password:'long-enough-password',inviteCode:'beta-invitation-test',adult:false,rules:true})).status,400);
 assert.equal((await f.agent().call('/api/people')).status,401);
 assert.equal((await a.call('/api/prefs','PATCH',{}, {'X-CSRF-Token':''})).status,403);
 assert.equal((await a.call('/api/prefs','PATCH',{}, {Origin:'https://evil.example'})).status,403);
 const login=await f.agent().call('/api/login','POST',{email:'gabriel@example.com',password:'wrong'});assert.equal(login.status,401);
 const loginAgent=f.agent(),good=await loginAgent.call('/api/login','POST',{email:'gabriel@example.com',password:'test-password-12345'});assert.equal(good.status,200);loginAgent.csrf=good.body.csrf;assert.match(good.headers.get('set-cookie'),/HttpOnly/);assert.equal((await loginAgent.call('/api/logout','POST',{})).status,200);assert.equal((await loginAgent.call('/api/people')).status,401);
});
test('profile thoughts, privacy, role restrictions and affinity search',async()=>{
 let r=await a.call('/api/me','PATCH',{...a.user,thought:'Olá, toca!',tags:['Arte','Jogos'],roles:['artista']});assert.equal(r.status,200);
 r=await b.call('/api/people/'+a.user.id);assert.equal(r.body.user.thought,'Olá, toca!');assert.equal(r.body.user.email,undefined);assert.equal(r.body.user.password_hash,undefined);
 r=await a.call('/api/me','PATCH',{...a.user,thought:' ',tags:['Arte','Jogos'],roles:['artista']});assert.equal(r.status,200);r=await b.call('/api/people/'+a.user.id);assert.equal('thought' in r.body.user,false);
 assert.equal((await a.call('/api/me','PATCH',{...a.user,roles:['admin']})).status,400);
 assert.equal((await a.call('/api/admin/users')).status,403);
 r=await b.call('/api/people?city='+encodeURIComponent('São José do Rio Preto')+'&interest=Arte&role=artista');assert.equal(r.body.length,1);assert.equal(r.body[0].id,a.user.id);
});
test('uploads are re-encoded, owned and limited; multiple fursonas require credits',async()=>{
 assert.equal((await a.call('/api/uploads','POST',Buffer.from('<svg>unsafe</svg>'))).status,400);
 const png=await sharp({create:{width:8,height:8,channels:3,background:'#77aa88'}}).png().toBuffer();const up=await a.call('/api/uploads','POST',png);assert.equal(up.status,201);image=up.body.image;assert.match(image,/^\/media\/[a-f0-9]{32}\.webp$/);
 const photo={image,credit:'Artista Original',caption:'Referência',creditUrl:'https://example.com/artist'};
 let r=await a.call('/api/fursonas','POST',{name:'Lobo',species:'Lobo cinza',gallery:[photo],authorized:false});assert.equal(r.status,400);
 r=await a.call('/api/fursonas','POST',{name:'Lobo',species:'Lobo cinza',main:true,gallery:[photo],authorized:true});assert.equal(r.status,201);const id=r.body.id;
 assert.equal((await b.call('/api/fursonas/'+id,'PATCH',{name:'Roubo',species:'Outra'})).status,404);
 assert.equal((await b.call('/api/fursonas','POST',{name:'Outra',species:'Lobo',gallery:[photo],authorized:true})).status,400);
 await a.call('/api/fursonas','POST',{name:'Segunda',species:'Raposa',main:true,gallery:[]});const fs=(await a.call('/api/fursonas')).body;assert.equal(fs.length,2);assert.equal(fs.filter(x=>x.main).length,1);
 const media=await fetch(f.origin+image);assert.equal(media.status,401);
});
test('creator showcase persists service availability and proper portfolio attribution',async()=>{
 const r=await a.call('/api/creator','PUT',{title:'Artes do Gabriel',description:'Minhas artes',services:['Ilustração'],status:'trades',gallery:[{image,credit:'Gabriel'}],authorized:true,link:'https://example.com/portfolio'});assert.equal(r.status,200);
 const cs=(await b.call('/api/creators?status=trades')).body;assert.equal(cs.length,1);assert.equal(cs[0].user.email,undefined);assert.equal(cs[0].gallery[0].credit,'Gabriel');
 assert.equal((await a.call('/api/creator','PUT',{title:'X',status:'open',link:'javascript:alert(1)'})).status,400);
});
test('welcome information and recommendations use declared interests',async()=>{
 const r=await b.call('/api/onboarding','POST',{tags:['Arte'],welcome:'Cheguei para fazer amizades'});assert.equal(r.status,200);
 assert.equal((await b.call('/api/session')).body.user.onboarded,true);const rec=(await b.call('/api/recommendations')).body;assert.equal(rec.people[0].id,a.user.id);
});
test('events cap concurrent RSVPs, manage waiting list and restrict organizers',async()=>{
 const data={title:'Desenho no parque',description:'Vamos desenhar',startsAt:new Date(Date.now()+86400000).toISOString(),place:'Parque público',city:'São José do Rio Preto',capacity:1,accessibility:'Piso acessível',fursuitPolicy:'Pausas e hidratação',photoPolicy:'Somente com consentimento',publicPlace:true};
 let r=await a.call('/api/events','POST',data);assert.equal(r.status,201);eventId=r.body.id;
 const results=await Promise.all([b.call('/api/events/'+eventId+'/rsvp','POST',{}),c.call('/api/events/'+eventId+'/rsvp','POST',{})]);assert.equal(results.filter(x=>x.body.status==='going').length,1);assert.equal(results.filter(x=>x.body.status==='waiting').length,1);
 const going=results[0].body.status==='going'?b:c,waiting=going===b?c:b;
 assert.equal((await waiting.call('/api/events/'+eventId,'PATCH',data)).status,404);
 assert.equal((await going.call('/api/events/'+eventId+'/rsvp','DELETE')).status,200);
 const e=(await waiting.call('/api/events')).body.find(e=>e.id===eventId);assert.equal(e.going,1);assert.equal(e.waiting,0);assert.equal(e.myStatus,'going');
 assert.equal((await waiting.call('/api/events/'+eventId+'/announcements','POST',{text:'Não autorizado'})).status,404);
});
test('event-specific and category notification preferences are respected',async()=>{
 await b.call('/api/events/'+eventId+'/rsvp','POST',{});await c.call('/api/events/'+eventId+'/rsvp','POST',{});
 const beforeB=(await b.call('/api/notifications')).body.length,beforeC=(await c.call('/api/notifications')).body.length;
 await b.call('/api/prefs','PATCH',{comments:true,messages:true,events:true,mutedEvents:[eventId]});
 let r=await a.call('/api/events/'+eventId+'/announcements','POST',{text:'Levem água!'});assert.equal(r.status,201);
 assert.equal((await b.call('/api/notifications')).body.length,beforeB);assert.equal((await c.call('/api/notifications')).body.length,beforeC+1);
});
test('real posts and comments notify only recipients and preserve input as text',async()=>{
 let r=await a.call('/api/posts','POST',{text:'<script>teste</script>',image,credit:'Gabriel',authorized:true});assert.equal(r.status,201);postId=r.body.id;
 assert.equal((await b.call('/api/posts/'+postId,'DELETE')).status,404);
 await b.call('/api/posts/'+postId+'/comments','POST',{text:'Adorei!'});const post=(await a.call('/api/posts')).body.find(p=>p.id===postId);assert.equal(post.comments.length,1);assert.equal(post.text,'<script>teste</script>');const ns=(await a.call('/api/notifications')).body;assert.ok(ns.some(n=>n.kind==='comments'));
 const nid=ns[0].id;await b.call('/api/notifications/'+nid,'POST',{});assert.equal((await a.call('/api/notifications')).body.find(n=>n.id===nid).read_at,null);
});
test('private message requests, participant authorization and reporting evidence',async()=>{
 let r=await a.call('/api/conversations','POST',{userId:b.user.id});assert.equal(r.status,201);threadId=r.body.id;
 assert.equal((await c.call('/api/conversations/'+threadId+'/messages')).status,404);
 assert.equal((await a.call('/api/conversations/'+threadId+'/decision','POST',{status:'accepted'})).status,403);
 assert.equal((await a.call('/api/conversations/'+threadId+'/messages','POST',{text:'Oi, Luna!'})).status,201);
 assert.equal((await a.call('/api/conversations/'+threadId+'/messages','POST',{text:'Insistência'})).status,403);
 assert.equal((await b.call('/api/conversations/'+threadId+'/messages','POST',{text:'Resposta'})).status,403);
 assert.equal((await b.call('/api/conversations/'+threadId+'/decision','POST',{status:'accepted'})).status,200);
 assert.equal((await b.call('/api/conversations/'+threadId+'/messages','POST',{text:'Olá!'})).status,201);
 assert.equal((await c.call('/api/reports','POST',{type:'conversation',target:threadId,reason:'Invasão'})).status,404);
 assert.equal((await b.call('/api/reports','POST',{type:'conversation',target:threadId,reason:'Teste de denúncia'})).status,201);
 const report=(await admin.call('/api/admin/reports')).body[0];assert.equal(report.evidence.messages.length,2);
});
test('bilateral block is enforced in server discovery, posts, showcases and messages',async()=>{
 assert.equal((await b.call('/api/blocks/'+a.user.id,'POST',{})).status,200);
 assert.equal((await a.call('/api/people/'+b.user.id)).status,404);assert.ok(!(await b.call('/api/posts')).body.some(p=>p.userId===a.user.id));
 assert.ok(!(await b.call('/api/creators')).body.some(c=>c.userId===a.user.id));assert.equal((await a.call('/api/conversations/'+threadId+'/messages','POST',{text:'Não pode'})).status,404);
 assert.equal((await a.call('/api/conversations/'+threadId+'/messages')).status,404);
 assert.equal((await b.call('/api/reports','POST',{type:'conversation',target:threadId,reason:'Denúncia depois de bloquear'})).status,201);
 await b.call('/api/blocks/'+a.user.id,'DELETE');assert.equal((await a.call('/api/people/'+b.user.id)).status,200);
});
test('moderation suspends account, revokes session and logs reason',async()=>{
 assert.equal((await a.call('/api/admin/actions','POST',{action:'suspend',target:b.user.id,reason:'Sem permissão'})).status,403);
 assert.equal((await admin.call('/api/admin/actions','POST',{action:'suspend',target:b.user.id,reason:'Teste de moderação'})).status,200);
 assert.equal((await b.call('/api/people')).status,401);assert.equal((await f.db.query('SELECT * FROM moderation_log WHERE target_id=$1',[b.user.id])).rows.length,1);
});

test('migration runner is repeatable without deleting members',async()=>{const before=(await f.db.query('SELECT count(*)::int n FROM users')).rows[0].n;await migrate(f.db);assert.equal((await f.db.query('SELECT count(*)::int n FROM users')).rows[0].n,before);assert.equal((await f.db.query('SELECT * FROM schema_migrations')).rows.length,2);});
