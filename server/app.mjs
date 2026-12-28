import {readFile,writeFile,mkdir,unlink} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {one,rows,transaction} from './db.mjs';
import * as S from './security.mjs';
import * as D from './domain.mjs';
import * as N from './nearby.mjs';
const ROOT=path.resolve(new URL('..',import.meta.url).pathname);
const JSON_TYPE='application/json; charset=utf-8';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
async function body(req,raw=false){let total=0,chunks=[];const max=raw?5*1024*1024:100*1024;for await(const chunk of req){total+=chunk.length;if(total>max)S.fail(413,'Arquivo ou requisição grande demais.');chunks.push(chunk);}const b=Buffer.concat(chunks);if(raw)return b;try{const v=JSON.parse(b.toString()||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw Error();return v;}catch{S.fail(400,'JSON inválido.');}}
export function createApp({db,origin,uploads,inviteCode,contact='Administrador da comunidade',registrationOpen=false}){
 const limit=S.limiter();const dummyHash=S.hashPassword('unavailable-account-password');let activeUploads=0;const expectedOrigin=new URL(origin).origin;const secure=expectedOrigin.startsWith('https:');
 function cookie(value,age=14*86400){return `toca_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`;}
 async function session(req){const token=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('toca_session='))?.slice(13);if(!token)return null;const row=await one(db,`SELECT u.*,s.csrf FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.suspended=false`,[S.digest(token)]);return row;}
 async function makeSession(res,user){const token=S.secret(),csrf=S.secret();await db.query('INSERT INTO sessions(token_hash,user_id,csrf,expires_at) VALUES($1,$2,$3,$4)',[S.digest(token),user.id,csrf,new Date(Date.now()+14*86400000)]);res.setHeader('Set-Cookie',cookie(token));return {user:D.publicUser(user,true),csrf};}
 function send(res,status,data){res.writeHead(status,{'Content-Type':JSON_TYPE});res.end(JSON.stringify(data));}
 async function own(table,key,user){const r=await one(db,`SELECT * FROM ${table} WHERE id=$1 AND user_id=$2`,[key,user.id]);if(!r)S.fail(404,'Conteúdo indisponível.');return r;}
 return async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(self)');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  if(secure)res.setHeader('Strict-Transport-Security','max-age=31536000');
  try{
   const u=new URL(req.url,'http://localhost'),route=u.pathname,method=req.method;
   if(route==='/healthz'){await db.query('SELECT 1');return send(res,200,{ok:true});}
   if(route.startsWith('/api/')){
    res.setHeader('Cache-Control','no-store');const changing=!['GET','HEAD'].includes(method);
    if(changing&&req.headers.origin!==expectedOrigin)S.fail(403,'Origem não permitida.');
    const user=await session(req);
    if(route==='/api/config'&&method==='GET')return send(res,200,{mode:'live',contact,registrationOpen,cities:S.cities,roles:S.roles});
    if(route==='/api/session'&&method==='GET')return send(res,200,user?{user:D.publicUser(user,true),csrf:user.csrf}:{user:null});
    if(['/api/register','/api/login'].includes(route)&&method==='POST'){
     limit('authip:'+req.socket.remoteAddress,80,15*60000);const v=await body(req);const email=S.email(v.email);limit('auth:'+email,8,15*60000);
     if(route.endsWith('register')){
      if(!registrationOpen&&(!inviteCode||!S.equal(v.inviteCode,inviteCode)))S.fail(403,'Informe o convite do beta.');
      if(v.adult!==true||v.rules!==true)S.fail(400,'A comunidade exige maioridade e aceite das regras SFW.');
      const p=S.profile({name:v.name,city:v.city,tags:[]});const uid=S.id();await db.query('INSERT INTO users(id,email,password_hash,profile) VALUES($1,$2,$3,$4)',[uid,email,await S.hashPassword(S.password(v.password)),p]);
      return send(res,201,await makeSession(res,await one(db,'SELECT * FROM users WHERE id=$1',[uid])));
     }
     const found=await one(db,'SELECT * FROM users WHERE email=$1',[email]);
     // Hash a dummy password too, reducing account-enumeration timing differences.
     const hash=found?.password_hash||await dummyHash;
     if(!await S.verifyPassword(String(v.password||'').slice(0,128),hash)||!found||found.suspended)S.fail(401,'E-mail ou senha incorretos.');
     return send(res,200,await makeSession(res,found));
    }
    if(!user)S.fail(401,'Entre na sua conta.');
    if(changing){if(!S.equal(req.headers['x-csrf-token'],user.csrf))S.fail(403,'Sessão inválida. Atualize a página.');limit('write:'+user.id,90);}
    const args=route.split('/').filter(Boolean),key=args[2];
    if(route==='/api/nearby/status'&&method==='GET')return send(res,200,await N.locationStatus(db,user));
    if(route==='/api/nearby/members'&&method==='GET')return send(res,200,await N.nearbyMembers(db,user));
    if(route==='/api/nearby/search'&&method==='POST'){limit('nearby:'+user.id,30);return send(res,200,await N.nearbyMembers(db,user,await body(req)));}
    if(route==='/api/nearby/location'&&method==='PUT'){limit('location:'+user.id,20,3600000);return send(res,200,await N.shareLocation(db,user,await body(req)));}
    if(route==='/api/nearby/location'&&method==='DELETE'){await db.query('DELETE FROM nearby_locations WHERE user_id=$1',[user.id]);return send(res,200,{sharing:false});}

    if(route==='/api/logout'&&method==='POST'){const token=req.headers.cookie.split(';').map(x=>x.trim()).find(x=>x.startsWith('toca_session=')).slice(13);await db.query('DELETE FROM sessions WHERE token_hash=$1',[S.digest(token)]);res.setHeader('Set-Cookie',cookie('',0));return send(res,200,{ok:true});}
    if(route==='/api/me'&&method==='PATCH'){const p=await D.saveProfile(db,user,await body(req));return send(res,200,{profile:p});}
    if(route==='/api/prefs'&&method==='PATCH'){const p=S.prefs(await body(req));await db.query('UPDATE users SET prefs=$2 WHERE id=$1',[user.id,p]);return send(res,200,p);}
    if(route==='/api/onboarding'&&method==='POST'){const v=await body(req);const tags=S.list(v.tags??[],8);await db.query('UPDATE users SET profile=$2,onboarded=true WHERE id=$1',[user.id,{...user.profile,tags,welcome:S.text(v.welcome,300)}]);return send(res,200,{ok:true});}
    if(route==='/api/people'&&method==='GET')return send(res,200,await D.discover(db,user.id,u.searchParams));
    if(args[1]==='people'&&key&&method==='GET'){const p=await D.accessibleUser(db,user.id,key);const fs=await rows(db,'SELECT * FROM fursonas WHERE user_id=$1 ORDER BY created_at',[key]);const creator=await one(db,'SELECT data FROM creators WHERE user_id=$1',[key]);return send(res,200,{user:D.publicUser(p),fursonas:fs.map(x=>({id:x.id,...x.data})),creator:creator?.data||null});}
    if(route==='/api/recommendations'&&method==='GET'){const people=await D.discover(db,user.id,new URLSearchParams());people.sort((a,b)=>score(b)-score(a));function score(p){return (p.city===user.profile.city?2:0)+(p.tags||[]).filter(t=>user.profile.tags?.includes(t)).length;}const events=(await D.getEvents(db,user)).filter(e=>!e.canceled&&new Date(e.startsAt)>Date.now()).sort((a,b)=>(b.city===user.profile.city)-(a.city===user.profile.city));return send(res,200,{people:people.slice(0,6),events:events.slice(0,4)});}
    if(args[1]==='follow'&&key&&['POST','DELETE'].includes(method)){await D.accessibleUser(db,user.id,key);if(key===user.id)S.fail(400,'Escolha outra pessoa.');if(method==='POST')await db.query('INSERT INTO follows(follower_id,followed_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[user.id,key]);else await db.query('DELETE FROM follows WHERE follower_id=$1 AND followed_id=$2',[user.id,key]);return send(res,200,{ok:true});}
    if(route==='/api/blocks'&&method==='GET')return send(res,200,await rows(db,"SELECT b.blocked_id id,u.profile->>'name' name FROM blocks b JOIN users u ON u.id=b.blocked_id WHERE b.blocker_id=$1",[user.id]));
    if(args[1]==='blocks'&&key&&['POST','DELETE'].includes(method)){if(key===user.id)S.fail(400,'Escolha outra pessoa.');if(method==='POST'){if(!await one(db,'SELECT id FROM users WHERE id=$1',[key]))S.fail(404,'Perfil indisponível.');await db.query('INSERT INTO blocks(blocker_id,blocked_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[user.id,key]);}else await db.query('DELETE FROM blocks WHERE blocker_id=$1 AND blocked_id=$2',[user.id,key]);return send(res,200,{ok:true});}
    if(args[1]==='fursonas'){
     if(method==='GET')return send(res,200,(await rows(db,'SELECT * FROM fursonas WHERE user_id=$1 ORDER BY created_at',[user.id])).map(x=>({id:x.id,...x.data})));
     if(method==='POST'||method==='PATCH'){return send(res,key?200:201,await D.saveFursona(db,user,await body(req),key));}
     if(method==='DELETE'&&key){await own('fursonas',key,user);await db.query('DELETE FROM fursonas WHERE id=$1',[key]);return send(res,200,{ok:true});}
    }
    if(route==='/api/creators'&&method==='GET'){const ps=await D.discover(db,user.id,u.searchParams),ids=new Set(ps.map(x=>x.id));ids.add(user.id);const cs=await rows(db,'SELECT * FROM creators');return send(res,200,cs.filter(c=>ids.has(c.user_id)).filter(c=>!u.searchParams.get('status')||c.data.status===u.searchParams.get('status')).map(c=>({userId:c.user_id,...c.data,user:c.user_id===user.id?D.publicUser(user):ps.find(p=>p.id===c.user_id)})));}
    if(route==='/api/creator'&&method==='PUT')return send(res,200,await D.saveCreator(db,user,await body(req)));
    if(route==='/api/creator'&&method==='DELETE'){await db.query('DELETE FROM creators WHERE user_id=$1',[user.id]);return send(res,200,{ok:true});}
    if(route==='/api/uploads'&&method==='POST'){
     limit('uploads:'+user.id,20,3600000);if(activeUploads>=2)S.fail(429,'Há imagens sendo processadas. Tente novamente.');activeUploads++;
     let file;try{const buffer=await body(req,true);const pipeline=sharp(buffer,{limitInputPixels:20000000,animated:false});const meta=await pipeline.metadata();if(!['png','jpeg','webp'].includes(meta.format)||meta.pages>1)S.fail(400,'Envie PNG, JPEG ou WebP estático.');const out=await pipeline.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer();const aid=S.id();file=path.join(uploads,aid+'.webp');await mkdir(uploads,{recursive:true});await transaction(db,async tx=>{await tx.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[user.id]);const used=await one(tx,'SELECT COALESCE(sum(bytes),0)::int n FROM assets WHERE user_id=$1',[user.id]);if(used.n+out.length>100*1024*1024)S.fail(413,'Seu limite de 100 MB de imagens foi atingido.');await writeFile(file,out,{flag:'wx'});await tx.query('INSERT INTO assets(id,user_id,bytes) VALUES($1,$2,$3)',[aid,user.id,out.length]);});return send(res,201,{image:'/media/'+aid+'.webp'});}catch(e){if(file)await unlink(file).catch(()=>{});if(!e.status&&/image|unsupported|corrupt|Input buffer/i.test(e.message))S.fail(400,'Não foi possível ler essa imagem.');throw e;}finally{activeUploads--;}
    }
    if(route==='/api/posts'&&method==='GET'){
     const ps=await rows(db,`SELECT p.*,u.profile,u.role FROM posts p JOIN users u ON u.id=p.user_id WHERE u.suspended=false AND NOT EXISTS(SELECT 1 FROM blocks b WHERE (b.blocker_id=$1 AND b.blocked_id=p.user_id) OR (b.blocked_id=$1 AND b.blocker_id=p.user_id)) ORDER BY p.created_at DESC LIMIT 100`,[user.id]);
     for(const p of ps){p.comments=await rows(db,`SELECT c.*,u.profile->>'name' name FROM comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=$1 AND u.suspended=false AND NOT EXISTS(SELECT 1 FROM blocks b WHERE (b.blocker_id=$2 AND b.blocked_id=c.user_id) OR (b.blocked_id=$2 AND b.blocker_id=c.user_id)) ORDER BY c.created_at LIMIT 100`,[p.id,user.id]);p.likes=(await one(db,'SELECT count(*)::int n FROM likes WHERE post_id=$1',[p.id])).n;p.liked=!!await one(db,'SELECT 1 FROM likes WHERE post_id=$1 AND user_id=$2',[p.id,user.id]);}return send(res,200,ps.map(p=>({id:p.id,userId:p.user_id,author:{id:p.user_id,...p.profile,role:p.role},...p.data,createdAt:p.created_at,comments:p.comments,likes:p.likes,liked:p.liked})));
    }
    if(route==='/api/posts'&&method==='POST'){const v=await body(req);const data={text:S.text(v.text,1500),image:S.imagePath(v.image),credit:S.text(v.credit,120)};if(!data.text&&!data.image)S.fail(400,'Escreva algo ou publique uma imagem.');if(data.image&&(!data.credit||v.authorized!==true))S.fail(400,'Informe o crédito e confirme autorização.');await D.ownedAssets(db,user.id,[data.image]);const pid=S.id();await db.query('INSERT INTO posts(id,user_id,data) VALUES($1,$2,$3)',[pid,user.id,data]);return send(res,201,{id:pid});}
    if(args[1]==='posts'&&key){const p=await one(db,'SELECT * FROM posts WHERE id=$1',[key]);if(!p||await D.blocked(db,user.id,p.user_id))S.fail(404,'Publicação indisponível.');
     if(method==='DELETE'&&args.length===3){await own('posts',key,user);await db.query('DELETE FROM posts WHERE id=$1',[key]);return send(res,200,{ok:true});}
     if(args[3]==='likes'&&['POST','DELETE'].includes(method)){if(method==='POST')await db.query('INSERT INTO likes(post_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[key,user.id]);else await db.query('DELETE FROM likes WHERE post_id=$1 AND user_id=$2',[key,user.id]);return send(res,200,{ok:true});}
     if(args[3]==='comments'&&method==='POST'){const comment=S.text((await body(req)).text,500,true);await transaction(db,async tx=>{await tx.query('INSERT INTO comments(id,post_id,user_id,text) VALUES($1,$2,$3,$4)',[S.id(),key,user.id,comment]);await D.notify(tx,p.user_id,user.id,'comments',user.profile.name+' comentou sua publicação.','inicio');});return send(res,201,{ok:true});}
    }
    if(route==='/api/events'&&method==='GET')return send(res,200,await D.getEvents(db,user));
    if(args[1]==='events'&&(method==='POST'&&!key||method==='PATCH'&&key&&args.length===3))return send(res,key?200:201,await D.saveEvent(db,user,await body(req),key));
    if(args[1]==='events'&&key&&args[3]==='rsvp'&&['POST','DELETE'].includes(method))return send(res,200,await D.rsvp(db,user,key,method==='DELETE'));
    if(args[1]==='events'&&key&&args[3]==='announcements'&&method==='POST'){await own('events',key,user);const message=S.text((await body(req)).text,1000,true);await transaction(db,async tx=>{await tx.query('INSERT INTO announcements(id,event_id,text) VALUES($1,$2,$3)',[S.id(),key,message]);for(const r of await rows(tx,'SELECT user_id FROM rsvps WHERE event_id=$1',[key]))await D.notify(tx,r.user_id,user.id,'events',message,'encontros',key);});return send(res,201,{ok:true});}
    if(route==='/api/conversations'&&method==='POST')return send(res,201,await D.startThread(db,user,S.text((await body(req)).userId,64,true)));
    if(route==='/api/conversations'&&method==='GET'){const threads=await rows(db,'SELECT * FROM conversations WHERE (user_a=$1 OR user_b=$1) ORDER BY created_at DESC LIMIT 100',[user.id]);const out=[];for(const t of threads){const other=t.user_a===user.id?t.user_b:t.user_a;if(await D.blocked(db,user.id,other))continue;const person=await one(db,'SELECT * FROM users WHERE id=$1 AND suspended=false',[other]);if(!person)continue;const last=await one(db,'SELECT text,created_at,sender_id FROM messages WHERE conversation_id=$1 ORDER BY created_at DESC LIMIT 1',[t.id]);out.push({...t,other:D.publicUser(person),last,unread:(await one(db,'SELECT count(*)::int n FROM messages WHERE conversation_id=$1 AND sender_id<>$2 AND read_at IS NULL',[t.id,user.id])).n});}return send(res,200,out);}
    if(args[1]==='conversations'&&key){const t=await D.thread(db,user,key);
     if(args[3]==='decision'&&method==='POST'){if(t.requested_by===user.id||t.status!=='pending')S.fail(403,'Solicitação indisponível.');const status=S.choice((await body(req)).status,['accepted','rejected']);await db.query('UPDATE conversations SET status=$2 WHERE id=$1',[key,status]);return send(res,200,{status});}
     if(args[3]==='messages'&&method==='GET'){const messages=await rows(db,'SELECT id,sender_id,text,created_at,read_at FROM messages WHERE conversation_id=$1 ORDER BY created_at DESC LIMIT 200',[key]);return send(res,200,{thread:t,messages:messages.reverse()});}
     if(args[3]==='read'&&method==='POST'){await db.query('UPDATE messages SET read_at=now() WHERE conversation_id=$1 AND sender_id<>$2 AND read_at IS NULL',[key,user.id]);return send(res,200,{ok:true});}
     if(args[3]==='messages'&&method==='POST'){limit('messages:'+user.id,40);return send(res,201,await D.sendMessage(db,user,key,await body(req)));}
    }
    if(route==='/api/notifications'&&method==='GET')return send(res,200,await rows(db,`SELECT n.* FROM notifications n WHERE n.user_id=$1 AND NOT EXISTS(SELECT 1 FROM blocks b WHERE (b.blocker_id=$1 AND b.blocked_id=n.actor_id) OR (b.blocked_id=$1 AND b.blocker_id=n.actor_id)) ORDER BY n.created_at DESC LIMIT 100`,[user.id]));
    if(args[1]==='notifications'&&method==='POST'){await db.query('UPDATE notifications SET read_at=now() WHERE user_id=$1 AND ($2=\'all\' OR id=$2)',[user.id,key]);return send(res,200,{ok:true});}
    if(route==='/api/reports'&&method==='POST')return send(res,201,await D.report(db,user,await body(req)));
    if(args[1]==='admin'){
     if(!['admin','moderator'].includes(user.role))S.fail(403,'Acesso restrito à moderação.');
     if(args[2]==='reports'&&method==='GET')return send(res,200,await rows(db,'SELECT * FROM reports ORDER BY created_at DESC LIMIT 100'));
     if(args[2]==='users'&&method==='GET')return send(res,200,(await rows(db,'SELECT * FROM users ORDER BY created_at DESC LIMIT 200')).map(u=>({id:u.id,name:u.profile.name,role:u.role,suspended:u.suspended})));
     if(args[2]==='actions'&&method==='POST'){const v=await body(req),target=S.text(v.target,64,true),reason=S.text(v.reason,1000,true);const action=S.choice(v.action,['suspend','unsuspend','remove_post','cancel_event','resolve_report','role']);await transaction(db,async tx=>{
      if(['suspend','unsuspend','role'].includes(action)){const member=await one(tx,'SELECT * FROM users WHERE id=$1',[target]);if(!member||member.id===user.id||member.role==='admin'&&user.role!=='admin')S.fail(403,'Esta conta não pode ser alterada.');if(action==='role'){if(user.role!=='admin')S.fail(403,'Somente administrador atribui cargos de equipe.');await tx.query('UPDATE users SET role=$2 WHERE id=$1',[target,S.choice(v.role,['member','moderator','admin'])]);}else{await tx.query('UPDATE users SET suspended=$2 WHERE id=$1',[target,action==='suspend']);await tx.query('DELETE FROM sessions WHERE user_id=$1',[target]);}}
      if(action==='remove_post')await tx.query('DELETE FROM posts WHERE id=$1',[target]);
      if(action==='cancel_event')await tx.query(`UPDATE events SET data=jsonb_set(data,'{canceled}','true') WHERE id=$1`,[target]);
      if(action==='resolve_report')await tx.query("UPDATE reports SET status='resolved' WHERE id=$1",[target]);
      await tx.query('INSERT INTO moderation_log(id,moderator_id,action,target_id,reason) VALUES($1,$2,$3,$4,$5)',[S.id(),user.id,action,target,reason]);});return send(res,200,{ok:true});}
    }
    S.fail(404,'Recurso não encontrado.');
   }
   if(method!=='GET'&&method!=='HEAD')S.fail(405,'Método não permitido.');
   let file;
   if(route.startsWith('/media/')){const user=await session(req);if(!user)S.fail(401,'Entre para ver a imagem.');if(!/^\/media\/[a-f0-9]{32}\.webp$/.test(route))S.fail(404,'Imagem indisponível.');file=path.join(uploads,path.basename(route));res.setHeader('Cache-Control','private, max-age=3600');}
   else {const rel=decodeURIComponent(route==='/'?'/index.html':route);if(rel.includes('..')||rel.includes('\\')||rel.includes('\0'))S.fail(404,'Arquivo indisponível.');if(['/index.html','/live.js','/live.css','/nearby.js','/geo.js','/vendor/leaflet/leaflet.js','/vendor/leaflet/leaflet.css','/vendor/leaflet/LICENSE'].includes(rel))file=path.join(ROOT,'web',rel);else if(/^\/vendor\/leaflet\/images\/[a-z0-9-]+\.png$/.test(rel))file=path.join(ROOT,'web',rel);else if(rel==='/styles.css'||rel==='/chat.css'||/^\/assets\/[a-z0-9._-]+$/i.test(rel))file=path.join(ROOT,'dist',rel);else S.fail(404,'Arquivo indisponível.');res.setHeader('Cache-Control',rel.endsWith('.html')?'no-store':'public, max-age=300');}
   const buffer=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(method==='HEAD'?undefined:buffer);
  }catch(e){const status=e.status|| (e.code==='23505'?409:e.code==='ENOENT'?404:500);if(status>=500)console.error('request_failed',{code:e.code||'internal',method:req.method,path:req.url?.split('?')[0]});if(!res.headersSent)send(res,status,{error:status===500?'Não foi possível concluir. Tente novamente.':status===409?'Este cadastro ou registro já existe.':status===404?'Recurso indisponível.':e.message});else res.end();}
 };
}
