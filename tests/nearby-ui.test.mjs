import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {JSDOM} from 'jsdom';
import * as Geo from '../web/geo.js';
import {fixture} from './fixture.mjs';
async function wait(fn,label){for(let n=0;n<200;n++){if(fn())return;await new Promise(r=>setTimeout(r,25));}throw Error(label||'Interface não atualizou.');}
test('Furmap asks location only after click, separates sharing, handles denial and opens map on demand',async()=>{
 const f=await fixture();let dom;try{
 const user=await f.agent().register('PessoaMapa'),other=await f.agent().register('AmigoMapa');await user.call('/api/onboarding','POST',{tags:['Arte'],welcome:''});await other.call('/api/nearby/location','PUT',{latitude:-20.81,longitude:-49.37,consent:true});
 dom=new JSDOM(await readFile(new URL('../web/index.html',import.meta.url),'utf8'),{url:f.origin+'/#furmap',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window,d=w.document,requests=[];let geoCalls=0,denied=true;
 w.AbortSignal=AbortSignal;w.scrollTo=()=>{};w.setInterval=()=>1;w.isSecureContext=true;w.TocaGeo=Geo;
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 Object.defineProperty(w.navigator,'geolocation',{value:{getCurrentPosition(success,error){geoCalls++;setTimeout(()=>denied?error({code:1}):success({coords:{latitude:-20.81234567,longitude:-49.37654321}}),0);}}});
 w.fetch=async(url,options={})=>{requests.push({url:String(url),method:options.method||'GET',body:options.body?JSON.parse(options.body):null});const headers={...options.headers,Cookie:user.cookie};if(options.method&&options.method!=='GET')headers.Origin=f.origin;return fetch(new URL(url,f.origin),{...options,headers});};
 // No browser graphics/network is used: actual Leaflet runs against the DOM,
 // with explicit layout dimensions because JSDOM has no layout engine.
 w.SVGSVGElement.prototype.createSVGRect=()=>({});Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return 700;}});Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){return this.id==='nearby-map'?410:0;}});
 const context=dom.getInternalVMContext();vm.runInContext(await readFile(new URL('../web/vendor/leaflet/leaflet.js',import.meta.url),'utf8'),context);vm.runInContext(await readFile(new URL('../web/nearby.js',import.meta.url),'utf8'),context);vm.runInContext(await readFile(new URL('../web/live.js',import.meta.url),'utf8'),context);
 await wait(()=>d.querySelector('#nearby-sharing-status')?.textContent.includes('não está aparecendo'),'Furmap page');assert.equal(geoCalls,0);assert.equal(d.querySelector('#nearby-map').hidden,true);assert.equal(d.querySelectorAll('img.leaflet-tile').length,0);assert.match(d.querySelector('#nearby-results').textContent,/AmigoMapa/);
 d.querySelector('#nearby-locate').click();await wait(()=>d.querySelector('#nearby-location-message').textContent.includes('não permitiu'),'Denied location');assert.equal(geoCalls,1);assert.equal((await user.call('/api/nearby/status')).body.sharing,false);assert.match(d.querySelector('#nearby-results').textContent,/AmigoMapa/);
 denied=false;d.querySelector('#nearby-locate').click();await wait(()=>d.querySelector('#nearby-location-message').textContent.includes('seu perfil não foi publicado'),'Search only');assert.equal(geoCalls,2);assert.equal((await user.call('/api/nearby/status')).body.sharing,false);
 const query=requests.find(r=>r.url==='/api/nearby/search');assert.ok(query);assert.notEqual(query.body.latitude,-20.81234567);assert.notEqual(query.body.longitude,-49.37654321);assert.equal(w.localStorage.length,0);
 d.querySelector('#nearby-share').click();await wait(()=>d.querySelector('#nearby-consent-form'));const submit=()=>d.querySelector('#nearby-consent-form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));submit();await wait(()=>d.querySelector('#toast').textContent.includes('Confirme'));assert.equal(geoCalls,2);assert.equal((await user.call('/api/nearby/status')).body.sharing,false);
 d.querySelector('[name="consent"]').checked=true;submit();await wait(()=>!d.querySelector('#dialog').open&&d.querySelector('#nearby-sharing-status').textContent.includes('Você aparece'),'Share enabled');assert.equal(geoCalls,3);assert.equal((await user.call('/api/nearby/status')).body.sharing,true);
 d.querySelector('#nearby-stop').click();await wait(()=>d.querySelector('#nearby-stop').hidden,'Sharing stopped');assert.equal((await user.call('/api/nearby/status')).body.sharing,false);
 d.querySelector('#nearby-open-map').click();await wait(()=>!d.querySelector('#nearby-map').hidden&&d.querySelector('.leaflet-control-attribution'),'Map opened');assert.match(d.querySelector('.leaflet-control-attribution').textContent,/OpenStreetMap/);assert.ok(d.querySelectorAll('img.leaflet-tile').length>0);assert.equal(geoCalls,3);
 d.querySelector('#nearby-open-map').click();assert.equal(d.querySelector('#nearby-map').hidden,true);assert.equal(d.querySelectorAll('img.leaflet-tile').length,0);
 }finally{dom?.window.close();await f.close();}
});
