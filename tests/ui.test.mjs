import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {JSDOM} from 'jsdom';
import {fixture} from './fixture.mjs';
async function wait(fn,message){for(let n=0;n<150;n++){if(fn())return;await new Promise(r=>setTimeout(r,30));}throw Error(message||'A interface não atualizou.');}
test('connected UI handles welcome, thoughts, fursonas, creator showcase, events, affinity and preferences',async()=>{
 const f=await fixture();let dom;try{
 const user=await f.agent().register('Visitante');
 const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
 dom=new JSDOM(html,{url:f.origin,runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window,d=w.document;
 w.AbortSignal=AbortSignal;w.scrollTo=()=>{};w.setInterval=()=>1;w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 w.fetch=async(url,options={})=>{const headers={...options.headers,Cookie:user.cookie};if(options.method&&options.method!=='GET')headers.Origin=f.origin;const r=await fetch(new URL(url,f.origin),{...options,headers});const cookie=r.headers.get('set-cookie');if(cookie)user.cookie=cookie.split(';')[0];return r;};
 vm.runInContext(await readFile(new URL('../web/live.js',import.meta.url),'utf8'),dom.getInternalVMContext());
 const click=s=>{const el=d.querySelector(s);assert.ok(el,'Missing '+s);el.click();};
 const set=(name,value)=>{const el=d.querySelector('#dialog [name="'+name+'"]');assert.ok(el,'Missing field '+name);el.value=value;};
 const submit=id=>d.getElementById(id).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
 const go=async(route,selector)=>{w.location.hash=route;await wait(()=>vm.runInContext('model.page',dom.getInternalVMContext())===route&&d.querySelector(selector)&&!d.querySelector('#content').hasAttribute('aria-busy'),'Page '+route);};
 await wait(()=>d.querySelector('#onboarding-form'),'Welcome');click('#onboarding-form [name="tags"][value="Arte"]');set('welcome','Olá, vim fazer amizades.');submit('onboarding-form');await wait(()=>!d.querySelector('#dialog').open&&d.querySelector('#discovery-form'));
 await go('perfil','.profile-name-row');assert.ok(d.querySelector('.thought-empty'));click('[data-action="thought"]');set('thought','Preparando minha próxima fursona');submit('profile-edit-form');await wait(()=>!d.querySelector('#dialog').open&&d.querySelector('.thought-text')?.textContent.includes('Preparando'));
 click('[data-action="public-preview"]');await wait(()=>d.querySelector('.profile-preview-note'));assert.equal(d.querySelector('.thought-empty'),null);assert.equal(d.querySelector('[data-action="thought"]'),null);
 await go('perfil','.profile-name-row');click('[data-action="thought"]');click('[data-action="remove-thought"]');submit('profile-edit-form');await wait(()=>!d.querySelector('#dialog').open&&d.querySelector('.thought-empty'));
 click('[data-action="public-preview"]');await wait(()=>d.querySelector('.profile-preview-note'));assert.equal(d.querySelector('.thought-bubble'),null);
 await go('fursonas','[data-action="fursona-new"]');click('[data-action="fursona-new"]');set('name','Cinza');set('species','Lobo');set('description','Um personagem amigável');click('#fursona-form [name="authorized"]');submit('fursona-form');await wait(()=>!d.querySelector('#dialog').open&&d.querySelector('.collection-card h3')?.textContent.includes('Cinza'));
 await go('criadores','[data-action="creator-edit"]');click('[data-action="creator-edit"]');await wait(()=>d.querySelector('#creator-form'));set('title','Arte da região');set('description','Ilustrações de personagens');set('status','trades');set('services','Ilustração, Referências');click('#creator-form [name="authorized"]');submit('creator-form');await wait(()=>!d.querySelector('#dialog').open&&d.querySelector('#creator-results')?.textContent.includes('Arte da região'));
 await go('encontros','[data-action="event-new"]');click('[data-action="event-new"]');set('title','Desenho no parque');set('description','Uma tarde para conhecer a comunidade');set('startsAt','2030-10-20T16:00');set('place','Parque público central');set('capacity','10');click('#event-form [name="publicPlace"]');submit('event-form');await wait(()=>!d.querySelector('#dialog').open&&d.querySelector('.collection-card h3')?.textContent.includes('Desenho no parque'));
 click('[data-event]');await wait(()=>d.querySelector('[data-rsvp]'));click('[data-rsvp]');await wait(()=>d.querySelector('[data-rsvp]')?.textContent.includes('Cancelar'));assert.match(d.querySelector('#dialog-content').textContent,/Sua presença está confirmada/);click('#dialog-close');
 await go('perfil','.profile-name-row');click('[data-action="settings"]');await wait(()=>d.querySelector('#settings-form'));set('messages','nobody');submit('settings-form');await wait(()=>!d.querySelector('#dialog').open);
 const current=(await user.call('/api/session')).body.user;assert.equal(current.messages,'nobody');assert.equal(current.thought,undefined);
 await go('explorar','#discovery-form');const search=d.querySelector('#discovery-form [name="q"]');search.value='zzzz';submit('discovery-form');await wait(()=>d.querySelector('#people-results')?.textContent.includes('Ninguém neste filtro'));
 assert.equal((await user.call('/api/fursonas')).body[0].species,'Lobo');assert.equal((await user.call('/api/creators')).body[0].status,'trades');assert.equal((await user.call('/api/events')).body[0].going,1);

 }finally{dom?.window.close();await f.close();}
});
