import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './fixture.mjs';
import {approximateRegion,regionDistance} from '../web/geo.js';
let f,a,b,c;
const exact={latitude:-20.81234567,longitude:-49.37654321};
before(async()=>{f=await fixture();a=await f.agent().register('MapaA');b=await f.agent().register('MapaB');c=await f.agent().register('MapaC');});
after(async()=>f?.close());
test('Furmap starts private and requires separate explicit sharing consent and authenticated CSRF',async()=>{
 assert.equal((await a.call('/api/nearby/status')).body.sharing,false);
 assert.equal((await a.call('/api/nearby/members')).body.members.length,0);
 assert.equal((await f.agent().call('/api/nearby/members')).status,401);
 assert.equal((await a.call('/api/nearby/location','PUT',exact)).status,400);
 assert.equal((await a.call('/api/nearby/location','PUT',{...exact,consent:true},{'X-CSRF-Token':''})).status,403);
 assert.equal((await a.call('/api/nearby/location','PUT',{latitude:999,longitude:49,consent:true})).status,400);
 assert.equal((await a.call('/api/nearby/location','PUT',{latitude:'-20.8',longitude:-49.3,consent:true})).status,400);
 assert.equal((await f.db.query('SELECT * FROM nearby_locations')).rows.length,0);
});
test('searching with location never publishes or persists the querying person',async()=>{
 const r=await a.call('/api/nearby/search','POST',{...exact,radius:25});assert.equal(r.status,200);assert.equal(r.body.approximate,true);assert.equal((await f.db.query('SELECT * FROM nearby_locations')).rows.length,0);
 assert.equal((await a.call('/api/nearby/search','POST',{...exact,radius:1})).status,400);
});
test('only approximate cells are stored and returned; vicinity has broad distance labels',async()=>{
 assert.equal((await a.call('/api/nearby/location','PUT',{...exact,consent:true})).status,200);
 const stored=(await f.db.query('SELECT * FROM nearby_locations WHERE user_id=$1',[a.user.id])).rows[0];const coarse=approximateRegion(exact.latitude,exact.longitude);assert.equal(stored.region_lat,coarse.latitude);assert.equal(stored.region_lon,coarse.longitude);assert.notEqual(stored.region_lat,exact.latitude);assert.notEqual(stored.region_lon,exact.longitude);assert.ok(new Date(stored.expires_at)>Date.now()+23*3600000);
 await b.call('/api/nearby/location','PUT',{latitude:-20.81,longitude:-49.37,consent:true});await c.call('/api/nearby/location','PUT',{latitude:-22.12,longitude:-51.39,consent:true});
 const result=(await a.call('/api/nearby/search','POST',{...exact,radius:10})).body;assert.equal(result.members.length,1);assert.equal(result.members[0].user.id,b.user.id);assert.match(result.members[0].distanceLabel,/região|regiões|Entre/);assert.equal(result.members[0].user.email,undefined);assert.equal(result.members[0].distance,undefined);assert.equal(result.members[0].updated_at,undefined);
 assert.equal((await a.call('/api/nearby/members')).body.members.length,2);
});
test('sharing updates one region without retaining route history',async()=>{
 const moved={latitude:-20.91,longitude:-49.4,consent:true};await a.call('/api/nearby/location','PUT',moved);const records=(await f.db.query('SELECT * FROM nearby_locations WHERE user_id=$1',[a.user.id])).rows;assert.equal(records.length,1);assert.equal(records[0].region_lat,approximateRegion(moved.latitude,moved.longitude).latitude);assert.notEqual(records[0].region_lat,approximateRegion(exact.latitude,exact.longitude).latitude);
});
test('blocked, hidden and suspended profiles are excluded by the backend',async()=>{
 await b.call('/api/blocks/'+a.user.id,'POST',{});assert.ok(!(await a.call('/api/nearby/members')).body.members.some(m=>m.user.id===b.user.id));await b.call('/api/blocks/'+a.user.id,'DELETE');
 await b.call('/api/me','PATCH',{...b.user,discoverable:false});assert.ok(!(await a.call('/api/nearby/members')).body.members.some(m=>m.user.id===b.user.id));assert.equal((await b.call('/api/nearby/location','PUT',{...exact,consent:true})).status,400);
 await f.db.query('UPDATE users SET suspended=true WHERE id=$1',[c.user.id]);assert.ok(!(await a.call('/api/nearby/members')).body.members.some(m=>m.user.id===c.user.id));await f.db.query('UPDATE users SET suspended=false WHERE id=$1',[c.user.id]);
});
test('expiry removes stale cells and stopping sharing deletes immediately',async()=>{
 await f.db.query("UPDATE nearby_locations SET expires_at=now()-interval '1 minute' WHERE user_id=$1",[c.user.id]);await a.call('/api/nearby/members');assert.equal((await f.db.query('SELECT * FROM nearby_locations WHERE user_id=$1',[c.user.id])).rows.length,0);assert.equal((await c.call('/api/nearby/status')).body.sharing,false);
 assert.equal((await a.call('/api/nearby/location','DELETE')).body.sharing,false);assert.equal((await f.db.query('SELECT * FROM nearby_locations WHERE user_id=$1',[a.user.id])).rows.length,0);assert.equal((await a.call('/api/nearby/status')).body.sharing,false);
});
test('shared privacy grid is stable and coordinates cannot escape numeric bounds',()=>{
 for(const [lat,lon] of [[-20.812345,-49.376543],[0,0],[85,180],[-85,-180],[45.012345,179.99]]){const p=approximateRegion(lat,lon);assert.deepEqual(approximateRegion(p.latitude,p.longitude),p);assert.ok(p.latitude>=-85&&p.latitude<=85);assert.ok(p.longitude>=-180&&p.longitude<=180);assert.equal(regionDistance(p,p),0);}
 assert.throws(()=>approximateRegion(NaN,0));assert.throws(()=>approximateRegion(null,0));assert.throws(()=>approximateRegion(90,0));
});
test('self-only geolocation header and vendored mapping files are available',async()=>{
 const r=await fetch(f.origin+'/');assert.match(r.headers.get('permissions-policy'),/geolocation=\(self\)/);assert.match(r.headers.get('content-security-policy'),/https:\/\/tile.openstreetmap.org/);
 for(const file of ['/geo.js','/nearby.js','/vendor/leaflet/leaflet.js','/vendor/leaflet/leaflet.css'])assert.equal((await fetch(f.origin+file)).status,200,file);
});
