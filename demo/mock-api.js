/* Isolated public showcase: no network, cookies, real accounts or persistent storage. */
(function (root) {
  'use strict';
  const clone = x => JSON.parse(JSON.stringify(x));
  const stamp = (minutes=0) => new Date(Date.now()+minutes*60000).toISOString();
  const days = n => stamp(n*1440);
  const cities = ['São José do Rio Preto','Mirassol','Bady Bassitt','Cedral','Guapiaçu','Potirendaba','Outra cidade da região'];
  const roles = ['artista','fursuiter','fursuitmaker','organizador','fotografo'];
  const preferences = () => ({comments:true,messages:true,events:true,mutedEvents:[]});
  const makePerson = (id,name,city,bio,tags,communityRoles,thought='',role='member') =>
    ({id,name,city,bio,tags,roles:communityRoles,thought,role,avatar:'assets/'+id+'.webp',discoverable:true,messages:'requests',onboarded:true,prefs:preferences(),welcome:'',createdAt:days(-60)});
  function createDemo() {
    let counter = 100, sharing = false, sharedUntil = null;
    const newId = () => 'demo-'+(++counter);
    const people = [
      makePerson('kohaku','Kohaku',cities[0],'Kitsune urbano, curioso e apaixonado por tecnologia.',['Arte','Tecnologia','Jogos'],['organizador'],'Construindo uma toca para todo mundo 🐾','admin'),
      makePerson('luna','Luna',cities[0],'Ilustradora e raposa de plantão.',['Arte','Fursonas'],['artista'],'Preparando novas referências!'),
      makePerson('ravi','Ravi',cities[1],'Adoro desenho, café e jogos.',['Arte','Jogos','Café'],['artista']),
      makePerson('nico','Nico',cities[2],'Lobo, fã de RPG, fotografia e encontros.',['Fotografia','Encontros','Jogos'],['fursuiter','organizador'],'Quem anima um encontro?')
    ];
    const me = people[0], blocked = new Set(), following = new Set();
    const art = {image:'assets/atelier.webp',credit:'Arte fictícia da Toca RP',caption:'Uma tarde no ateliê',creditUrl:''};
    const kArt = {image:'assets/kohaku-art.webp',credit:'Arte de apresentação da Toca RP',caption:'Ilustração de Kohaku',creditUrl:''};
    let fursonas = [
      {id:'fur-kohaku',userId:me.id,name:'Kohaku',species:'Kitsune',description:'Curioso, brincalhão e leal. Um kitsune urbano que adora conhecer novos amigos.',main:true,gallery:[kArt]},
      {id:'fur-hoshi',userId:me.id,name:'Hoshi',species:'Raposa',description:'Um segundo personagem para mostrar a coleção.',main:false,gallery:[]},
      {id:'fur-luna',userId:'luna',name:'Luna',species:'Raposa',description:'Ama pintar personagens e passar tardes no ateliê.',main:true,gallery:[art]},
      {id:'fur-nico',userId:'nico',name:'Nico',species:'Lobo',description:'Aventureiro, apaixonado por fotografia e RPG.',main:true,gallery:[]}
    ];
    let creators = [
      {userId:'luna',title:'Ateliê da Luna',description:'Ilustrações e referências de fursonas. Vamos criar juntos!',services:['Ilustração','Ref sheet'],status:'open',gallery:[art],link:''},
      {userId:'ravi',title:'Ravi • Sketchbook',description:'Desenhos, estudos de cor e trocas de arte.',services:['Sketch','Trocas'],status:'trades',gallery:[],link:''}
    ];
    let posts = [
      {id:'post-luna',userId:'luna',text:'Terminei minha nova ilustração! O que acharam das cores? 🎨',image:art.image,credit:art.credit,createdAt:stamp(-15),likes:12,liked:false,comments:[{id:'comment-ravi',name:'Ravi',text:'Ficou incrível! Adorei a luz do ateliê.',user_id:'ravi',created_at:stamp(-10)}]},
      {id:'post-nico',userId:'nico',text:'Quem anima uma tarde de jogos e desenho? Todo mundo é bem-vindo, mesmo sem fursuit! 🐾',image:'',credit:'',createdAt:stamp(-45),likes:7,liked:false,comments:[]},
      {id:'post-kohaku',userId:me.id,text:'Bem-vindos à nossa toca! Diferentes fursonas, um mesmo lar. ✨',image:'',credit:'',createdAt:stamp(-70),likes:9,liked:false,comments:[]}
    ];
    const defaults = {description:'Encontro fictício para experimentar a organização de eventos.',place:'Parque público (exemplo)',city:cities[0],accessibility:'Acesso sem degraus; leve água.',fursuitPolicy:'Opcional, com pausas e hidratação.',photoPolicy:'Fotografe somente com consentimento.',publicPlace:true,canceled:false};
    let events = [
      {...defaults,id:'event-cafe',userId:'nico',title:'Café, arte e amizades',startsAt:days(7),capacity:20,going:8,waiting:0,myStatus:null,announcements:[{id:'a1',text:'Tragam o sketchbook e água!',created_at:stamp(-120)}]},
      {...defaults,id:'event-jogos',userId:me.id,title:'Tarde de jogos e RPG',startsAt:days(14),capacity:10,going:10,waiting:2,myStatus:null,announcements:[]}
    ];
    const message = (sender_id,text,minutes=0,read_at=null) => ({id:newId(),sender_id,text,created_at:stamp(minutes),read_at});
    let threads = [
      {id:'thread-luna',otherId:'luna',requested_by:'luna',status:'accepted',created_at:stamp(-80),messages:[message('luna','Oi, Kohaku! Que bom te encontrar na toca 🐾',-40,stamp(-35)),message(me.id,'Oi, Luna! Adorei sua arte!',-35,stamp(-34)),message('luna','Obrigada! Vamos conversar sobre o próximo encontro?',-30)]},
      {id:'thread-nico',otherId:'nico',requested_by:'nico',status:'pending',created_at:stamp(-15),messages:[message('nico','Olá! Bora combinar um encontro de jogos?',-15)]}
    ];
    let notifications = [
      {id:'notice-1',actor_id:'luna',text:'Luna enviou uma nova mensagem (simulação).',target:'chat',created_at:stamp(-30),read_at:null},
      {id:'notice-2',actor_id:'nico',text:'Um encontro de arte e amizades está chegando!',target:'encontros',created_at:stamp(-50),read_at:null},
      {id:'notice-3',actor_id:'ravi',text:'Ravi curtiu sua publicação de boas-vindas.',target:'inicio',created_at:stamp(-70),read_at:null}
    ];
    const reports = [{id:'report-example',status:'open',target_type:'post',target_id:'post-nico',reason:'Denúncia fictícia de exemplo para explorar a fila de moderação.',evidence:{demo:true,text:'Apenas uma amostra, não é uma denúncia real.'}}];
    const reject = msg => {throw new Error(msg);};
    const find = (arr,id,msg='Item indisponível nesta demonstração.') => arr.find(x=>x.id===id)||reject(msg);
    const publicPerson = p => {const {prefs,onboarded,welcome,suspended,...out}=p;return out;};
    const visible = id => !blocked.has(id)&&!people.find(p=>p.id===id)?.suspended;
    const person = id => {if(!visible(id))reject('Perfil indisponível.');return find(people,id);};
    const lookup = params => people.filter(p=>p.id!==me.id&&visible(p.id)&&p.discoverable&&(!params.get('city')||p.city===params.get('city'))&&(!params.get('interest')||p.tags.includes(params.get('interest')))&&(!params.get('role')||p.roles.includes(params.get('role')))&&(!params.get('q')||[p.name,p.bio,...p.tags].join(' ').toLocaleLowerCase('pt-BR').includes(params.get('q').toLocaleLowerCase('pt-BR'))));
    const readThread = t => ({id:t.id,other:publicPerson(person(t.otherId)),requested_by:t.requested_by,status:t.status,created_at:t.created_at,last:t.messages.at(-1)||null,unread:t.messages.filter(m=>m.sender_id!==me.id&&!m.read_at).length});
    const eventOut = e => ({...e,host:find(people,e.userId).name});
    const safeLink = value => {if(!value)return '';try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}reject('Use um link HTTPS válido.');};
    const blobs = new Set();
    const safeImage = value => {if(!value)return '';if(blobs.has(value)||/^assets\/[a-z-]+\.webp$/.test(value))return value;reject('Escolha uma imagem da demonstração ou do seu dispositivo.');};
    const gallery = v => {if((v.gallery||[]).length&&!v.authorized)reject('Confirme autorização e créditos das imagens.');return (v.gallery||[]).slice(0,20).map(g=>({...g,image:safeImage(g.image),creditUrl:safeLink(g.creditUrl)}));};
    const text = (s,max=1500) => {if(typeof s!=='string'||!s.trim()||s.length>max)reject('Preencha o campo corretamente.');return s.trim();};
    const notify = (actor_id,text,target,kind) => {if(me.prefs[kind]&&visible(actor_id))notifications.unshift({id:newId(),actor_id,text,target,created_at:stamp(),read_at:null});};
    const region = {luna:{latitude:-20.825,longitude:-49.375},ravi:{latitude:-20.825,longitude:-49.525},nico:{latitude:-20.925,longitude:-49.425}};
    const center = {latitude:-20.825,longitude:-49.425};
    const distance = (a,b) => {const rad=n=>n*Math.PI/180;const v=Math.sin(rad(b.latitude-a.latitude)/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(rad(b.longitude-a.longitude)/2)**2;return 6371*2*Math.asin(Math.min(1,Math.sqrt(v)));};
    const label = km => km<5?'Até 5 km entre regiões':km<10?'Entre 5 e 10 km':km<25?'Entre 10 e 25 km':km<50?'Entre 25 e 50 km':'Entre 50 e 100 km';
    const locationStatus = () => ({sharing:sharing&&Date.now()<Date.parse(sharedUntil),discoverable:me.discoverable,expiresAt:sharedUntil});
    const nearby = (search=false,radius=25) => ({approximate:true,limited:false,members:Object.entries(region).filter(([id])=>visible(id)&&person(id).discoverable).map(([id,r])=>({user:publicPerson(person(id)),region:r,km:distance(center,r)})).filter(m=>!search||m.km<=radius).sort((a,b)=>a.km-b.km).map(({km,...m})=>({...m,distanceLabel:search?label(km):'Região aproximada fictícia'}))});
    async function request(raw,method='GET',v={}) {
      const url = new URL(raw,'https://demo.invalid'), [route,key,verb]=url.pathname.split('/').filter(Boolean);const p=url.searchParams;
      let item;
      if(route==='config'&&method==='GET')return {mode:'demo',contact:'Demonstração local, sem atendimento ou contas reais',registrationOpen:false,cities,roles};
      if(route==='session'&&method==='GET')return clone({user:me,csrf:'demo-local'});
      if(route==='logout'&&method==='POST')return {ok:true};
      if(route==='people'&&method==='GET')return clone(key?{user:publicPerson(person(key)),fursonas:fursonas.filter(f=>f.userId===key),creator:creators.find(c=>c.userId===key)||null}:lookup(p).map(publicPerson));
      if(route==='recommendations'&&method==='GET')return clone({people:lookup(p).map(publicPerson),events:events.filter(e=>visible(e.userId)&&!e.canceled).map(eventOut)});
      if(route==='me'&&method==='PATCH'){for(const k of ['name','city','bio','thought','roles','discoverable','messages'])if(k in v)me[k]=clone(v[k]);if('avatar' in v)me.avatar=safeImage(v.avatar);if(!me.discoverable){sharing=false;sharedUntil=null;}return clone({profile:me});}
      if(route==='prefs'&&method==='PATCH'){for(const k of ['comments','messages','events','mutedEvents'])if(k in v)me.prefs[k]=clone(v[k]);return clone(me.prefs);}
      if(route==='onboarding'&&method==='POST'){me.tags=clone(v.tags||[]);me.welcome=v.welcome||'';me.onboarded=true;return {ok:true};}
      if(route==='follow'&&method==='POST'){person(key);following.add(key);return {ok:true};}
      if(route==='blocks'){if(method==='GET')return [...blocked].map(id=>({id,name:find(people,id).name}));if(key){if(method==='POST')blocked.add(key);else if(method==='DELETE')blocked.delete(key);return {ok:true};}}
      if(route==='fursonas'){if(method==='GET')return clone(fursonas.filter(f=>f.userId===me.id));if(method==='DELETE'){fursonas=fursonas.filter(f=>f.id!==key||f.userId!==me.id);return {ok:true};}if(['POST','PATCH'].includes(method)){if(key)find(fursonas.filter(f=>f.userId===me.id),key);item={id:key||newId(),userId:me.id,name:text(v.name,40),species:text(v.species,60),description:v.description||'',main:!!v.main,gallery:gallery(v)};if(item.main)fursonas.filter(f=>f.userId===me.id).forEach(f=>f.main=false);fursonas=fursonas.filter(f=>f.id!==item.id).concat(item);return clone(item);}}
      if(route==='creators'&&method==='GET')return clone(creators.filter(c=>visible(c.userId)&&(!p.get('status')||c.status===p.get('status'))).map(c=>({...c,user:publicPerson(person(c.userId))})));
      if(route==='creator'){if(method==='DELETE'){creators=creators.filter(c=>c.userId!==me.id);return {ok:true};}if(method==='PUT'){item={userId:me.id,title:text(v.title,80),description:v.description||'',status:v.status,services:v.services||[],link:safeLink(v.link),gallery:gallery(v)};creators=creators.filter(c=>c.userId!==me.id).concat(item);return clone(item);}}
      if(route==='posts'){
        if(method==='GET')return clone(posts.filter(x=>visible(x.userId)).map(x=>({...x,author:publicPerson(person(x.userId)),comments:x.comments.filter(c=>visible(c.user_id))})));
        if(method==='POST'&&!key){if(!v.text?.trim()&&!v.image)reject('Escreva algo ou publique uma imagem.');if(v.image&&(!v.authorized||!v.credit?.trim()))reject('Informe crédito e autorização.');item={id:newId(),userId:me.id,text:v.text||'',image:safeImage(v.image),credit:v.credit||'',createdAt:stamp(),likes:0,liked:false,comments:[]};posts.unshift(item);return {id:item.id};}
        item=find(posts,key);if(verb==='likes'){const liked=method==='POST';if(liked!==item.liked)item.likes+=liked?1:-1;item.liked=liked;return {ok:true};}
        if(verb==='comments'&&method==='POST'){item.comments.push({id:newId(),user_id:me.id,name:me.name,text:text(v.text,500),created_at:stamp()});return {ok:true};}
        if(method==='DELETE'&&item.userId===me.id){posts=posts.filter(x=>x.id!==key);return {ok:true};}
      }
      if(route==='events'){
        if(method==='GET')return clone(events.filter(e=>visible(e.userId)).map(eventOut));
        if((method==='POST'&&!key)||(method==='PATCH'&&key&&!verb)){
          const old=key?find(events.filter(e=>e.userId===me.id),key):null;
          if(!v.publicPlace||!Number.isFinite(Date.parse(v.startsAt))||Date.parse(v.startsAt)<=Date.now()||!Number.isInteger(v.capacity)||v.capacity<1||v.capacity>200||v.capacity<(old?.going||0))reject('Escolha um local público, data futura e limite de vagas válido.');
          item={...defaults,...v,title:text(v.title,80),id:key||newId(),userId:me.id,going:old?.going||0,waiting:old?.waiting||0,myStatus:old?.myStatus||null,announcements:old?.announcements||[]};events=events.filter(e=>e.id!==item.id).concat(item);return clone(item);
        }
        item=find(events,key);
        if(verb==='rsvp'){if(item.canceled)reject('Encontro cancelado.');if(method==='DELETE'){if(item.myStatus==='going'){item.going--;if(item.waiting){item.waiting--;item.going++;}}else if(item.myStatus==='waiting')item.waiting--;item.myStatus=null;}else if(!item.myStatus){item.myStatus=item.going<item.capacity?'going':'waiting';if(item.myStatus==='going')item.going++;else item.waiting++;}return {status:item.myStatus};}
        if(verb==='announcements'&&method==='POST'&&item.userId===me.id){item.announcements.unshift({id:newId(),text:text(v.text,1000),created_at:stamp()});return {ok:true};}
      }
      if(route==='conversations'){
        if(!key&&method==='GET')return clone(threads.filter(t=>visible(t.otherId)).map(readThread));
        if(!key&&method==='POST'){const other=person(v.userId);if(other.id===me.id)reject('Escolha outra pessoa.');item=threads.find(t=>t.otherId===other.id);if(!item){item={id:newId(),otherId:other.id,requested_by:me.id,status:'pending',created_at:stamp(),messages:[]};threads.push(item);}if(item.status==='rejected')reject('Conversa recusada.');return clone(readThread(item));}
        item=find(threads,key);person(item.otherId);
        if(verb==='decision'&&method==='POST'){if(item.requested_by===me.id||item.status!=='pending')reject('Solicitação indisponível.');item.status=v.status;return {status:item.status};}
        if(verb==='messages'&&method==='GET')return clone({thread:readThread(item),messages:item.messages});
        if(verb==='read'&&method==='POST'){item.messages.filter(m=>m.sender_id!==me.id&&!m.read_at).forEach(m=>m.read_at=stamp());return {ok:true};}
        if(verb==='messages'&&method==='POST'){if(item.status==='rejected'||item.status==='pending'&&(item.requested_by!==me.id||item.messages.length))reject('Aguarde a aceitação da conversa.');const m=message(me.id,text(v.text),0,stamp());item.messages.push(m);if(item.status==='pending')item.status='accepted';const response=item.otherId==='luna'?'Adorei conversar com você! 🐾 Esta é uma resposta fictícia da demo.':'Que legal! ✨ Esta resposta é simulada.';item.messages.push(message(item.otherId,response,0));notify(item.otherId,'Nova resposta simulada da conversa.','chat','messages');return {id:m.id};}
      }
      if(route==='notifications'){if(method==='GET')return clone(notifications.filter(n=>visible(n.actor_id)));if(method==='POST'){notifications.filter(n=>key==='all'||n.id===key).forEach(n=>n.read_at=stamp());return {ok:true};}}
      if(route==='reports'&&method==='POST'){item={id:newId(),status:'open',target_type:v.type,target_id:v.target,reason:text(v.reason,1000),evidence:{demo:true}};reports.unshift(item);return {id:item.id};}
      if(route==='admin'){
        if(key==='reports'&&method==='GET')return clone(reports);
        if(key==='users'&&method==='GET')return clone(people.map(x=>({id:x.id,name:x.name,role:x.role,suspended:!!x.suspended})));
        if(key==='actions'&&method==='POST'){text(v.reason,1000);if(v.action==='resolve_report')find(reports,v.target).status='resolved';else if(v.action==='remove_post')posts=posts.filter(x=>x.id!==v.target);else if(v.action==='cancel_event')find(events,v.target).canceled=true;else{const target=find(people,v.target);if(target.id===me.id)reject('Esta conta não pode ser alterada.');if(v.action==='role')target.role=v.role;else target.suspended=v.action==='suspend';}return {ok:true};}
      }
      if(route==='nearby'){
        if(key==='status')return locationStatus();if(key==='members')return nearby();if(key==='search')return nearby(true,Number(v.radius)||25);
        if(key==='location'&&method==='PUT'){if(!me.discoverable||v.consent!==true)reject('Confirme sua escolha nas preferências.');sharing=true;sharedUntil=days(1);return locationStatus();}
        if(key==='location'&&method==='DELETE'){sharing=false;sharedUntil=null;return locationStatus();}
      }
      reject('Ação indisponível na demonstração: '+method+' '+url.pathname);
    }
    async function upload(file) {
      if(!file||file.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))reject('Escolha uma imagem PNG, JPEG ou WebP de até 5 MB.');
      const image=URL.createObjectURL(file);blobs.add(image);return image;
    }
    return {request,upload,center:Object.freeze({...center})};
  }
  root.TocaDemo=createDemo();
})(typeof window==='undefined'?globalThis:window);
