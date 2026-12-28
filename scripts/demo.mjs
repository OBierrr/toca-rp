// Disposable local showcase. Never connects to DATABASE_URL or a live database.
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {fixture} from '../tests/fixture.mjs';
import {approximateRegion} from '../web/geo.js';

const f = await fixture();
const asset = file => readFile(new URL(file, import.meta.url));
const upload = async (agent, image) => {
  const r = await agent.call('/api/uploads', 'POST', image);
  if (r.status !== 201) throw new Error(JSON.stringify(r.body));
  return r.body.image;
};
async function call(agent, route, method, data) {
  const r = await agent.call(route, method, data);
  if (r.status >= 400) throw new Error(`${route}: ${JSON.stringify(r.body)}`);
  return r.body;
}
try {
  const [kohaku,luna,rav,nico,moderador] = await Promise.all(['Kohaku','Luna','Ravi','Nico','ModeradorDemo'].map(n => f.agent().register(n)));
  await f.db.query("UPDATE users SET role='moderator',onboarded=true WHERE id=$1",[moderador.user.id]);
  const art = await asset('../dist/assets/community.png');
  const portrait = await asset('../docs/media/kohaku-dev.png');
  const images = [await upload(kohaku,portrait)];
  for (const [a,left,top] of [[luna,1218,631],[rav,1336,631],[nico,1455,631]]) images.push(await upload(a,await sharp(art).extract({left,top,width:99,height:99}).png().toBuffer()));
  const [ka,la,ra,na]=images;
  const details = [
    [kohaku,ka,'São José do Rio Preto','Kitsune urbano, curioso e apaixonado por tecnologia.','Construindo uma toca para todo mundo 🐾',['Arte','Tecnologia','Jogos'],['organizador']],
    [luna,la,'São José do Rio Preto','Ilustradora e raposa de plantão.','Preparando novas referências!',['Arte','Fursonas'],['artista']],
    [rav,ra,'Mirassol','Adoro desenho, café e jogos.','',['Arte','Jogos'],['artista']],
    [nico,na,'Bady Bassitt','Lobo, fã de RPG, fotografia e encontros.','',['Fotografia','Encontros','Jogos'],['fursuiter','organizador']]
  ];
  for (const [a,avatar,city,bio,thought,tags,roles] of details) {
    await call(a,'/api/me','PATCH',{...a.user,avatar,city,bio,thought,tags,roles});
    await call(a,'/api/onboarding','POST',{tags,welcome:'Olá, toca!'});
  }
  const koArt = await upload(kohaku,portrait);
  await call(kohaku,'/api/fursonas','POST',{name:'Kohaku',species:'Kitsune',description:'Curioso, brincalhão e leal. Um kitsune urbano que adora conhecer novos amigos.',main:true,gallery:[{image:koArt,credit:'Arte de apresentação da Toca RP',caption:'Ilustração de Kohaku'}],authorized:true});
  const lunaArt = await upload(luna,await sharp(art).extract({left:361,top:527,width:798,height:304}).png().toBuffer());
  await call(luna,'/api/fursonas','POST',{name:'Luna',species:'Raposa',description:'Ama passar tardes no ateliê e pintar personagens.',main:true,gallery:[{image:lunaArt,credit:'Arte fictícia da demonstração',caption:'Uma tarde no ateliê'}],authorized:true});
  await call(luna,'/api/creator','PUT',{title:'Ateliê da Luna',description:'Ilustrações e referências para fursonas. Vamos criar juntos!',services:['Ilustração','Ref sheet'],status:'open',gallery:[{image:lunaArt,credit:'Arte fictícia da demonstração',caption:'Exemplo de portfólio'}],authorized:true});
  await call(rav,'/api/creator','PUT',{title:'Ravi • Sketchbook',description:'Desenhos, estudos de cor e trocas de arte.',services:['Sketch','Trocas'],status:'trades',gallery:[]});
  await call(nico,'/api/posts','POST',{text:'Quem anima uma tarde de jogos e desenho? Todo mundo é bem-vindo, mesmo sem fursuit! 🐾'});
  const p=await call(luna,'/api/posts','POST',{text:'Terminei minha nova ilustração! O que acharam das cores? 🎨',image:lunaArt,credit:'Arte fictícia da demonstração',authorized:true});
  await call(kohaku,`/api/posts/${p.id}/likes`,'POST',{});
  await call(rav,`/api/posts/${p.id}/comments`,'POST',{text:'Ficou incrível! Adorei a luz do ateliê.'});
  const e=await call(nico,'/api/events','POST',{title:'Café, arte e amizades',description:'Um encontro tranquilo para conhecer a galera, desenhar e jogar. Evento fictício de demonstração.',startsAt:new Date(Date.now()+14*86400000).toISOString(),place:'Parque público (local de exemplo)',city:'São José do Rio Preto',capacity:20,accessibility:'Acesso sem degraus; leve água.',fursuitPolicy:'Opcional, com pausas e hidratação.',photoPolicy:'Fotografe somente com consentimento.',publicPlace:true});
  await call(luna,`/api/events/${e.id}/rsvp`,'POST',{});
  await call(nico,`/api/events/${e.id}/announcements`,'POST',{text:'Tragam o sketchbook e água!'});
  const t=await call(luna,'/api/conversations','POST',{userId:kohaku.user.id});
  await call(luna,`/api/conversations/${t.id}/messages`,'POST',{text:'Oi, Kohaku! Que bom te encontrar na toca 🐾'});
  await call(kohaku,`/api/conversations/${t.id}/decision`,'POST',{status:'accepted'});
  await call(kohaku,`/api/conversations/${t.id}/messages`,'POST',{text:'Oi, Luna! Adorei suas ilustrações. Vamos conversar sobre o próximo encontro?'});
  await call(luna,`/api/conversations/${t.id}/messages`,'POST',{text:'Claro! Já estou separando meu sketchbook. ✨'});
  const t2=await call(nico,'/api/conversations','POST',{userId:kohaku.user.id});
  await call(nico,`/api/conversations/${t2.id}/messages`,'POST',{text:'Olá! Bora combinar o encontro de jogos?'});
  await call(kohaku,`/api/conversations/${t2.id}/decision`,'POST',{status:'accepted'});
  await call(kohaku,'/api/fursonas','POST',{name:'Hoshi (exemplo)',species:'Raposa',description:'Um segundo personagem fictício para mostrar a coleção.',main:false,gallery:[]});
  // Synthetic points around the demo region, unrelated to any real member.
  for (const [a,latitude,longitude] of [[luna,-20.80,-49.38],[rav,-20.82,-49.50],[nico,-20.91,-49.44]]) {
    await call(a,'/api/nearby/location','PUT',{...approximateRegion(latitude,longitude),consent:true});
  }
  console.log(`DEMO_URL=${f.origin}`);
  console.log('Conta fictícia: kohaku@example.com | senha: test-password-12345');
  console.log('Moderação fictícia: moderadordemo@example.com | mesma senha de teste');
  console.log('Somente localhost. Banco em memória e mídias temporárias; Ctrl+C encerra e apaga a sessão de demonstração.');
  const finish=async()=>{await f.close();process.exit(0);};
  process.once('SIGINT',finish);process.once('SIGTERM',finish);
} catch(error) {await f.close();throw error;}
