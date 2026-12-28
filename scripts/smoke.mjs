// Read-only deployment check. Does not create users or modify community data.
const base=(process.argv[2]||'http://localhost:3817').replace(/\/$/,'');
for(const [route,expected] of [['/healthz',200],['/api/config',200],['/api/session',200],['/api/people',401],['/live.js',200],['/styles.css',200],['/live.css',200],['/nearby.js',200],['/geo.js',200],['/vendor/leaflet/leaflet.js',200]]){
 const res=await fetch(base+route,{signal:AbortSignal.timeout(15000)});if(res.status!==expected)throw Error(`${route}: esperado ${expected}, recebido ${res.status}`);
 if(route==='/api/config'&&(await res.json()).mode!=='live')throw Error('A origem não está servindo a aplicação real.');
 console.log('OK '+route);
}
console.log('Smoke test concluído. Ainda teste cadastro, login e os fluxos com duas contas reais.');
