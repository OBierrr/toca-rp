// Shared privacy grid: exact device coordinates are reduced in the browser,
// and re-validated/reduced on the server before any persistence.
export function approximateRegion(latitude,longitude){
 if(typeof latitude!=='number'||typeof longitude!=='number'||!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude < -85||latitude > 85||longitude < -180||longitude > 180)throw new TypeError('Localização inválida ou fora da área suportada pelo mapa.');
 const lat=Math.min(latitude,84.999999),lon=Math.min(longitude,179.999999);
 const regionLat=Number((Math.floor(lat/0.05)*0.05+0.025).toFixed(6));
 const longitudeStep=0.05/Math.max(Math.cos(regionLat*Math.PI/180),0.1);
 const regionLon=Math.max(-179.999999,Math.min(179.999999,Number((Math.floor(lon/longitudeStep)*longitudeStep+longitudeStep/2).toFixed(6))));
 return {latitude:regionLat,longitude:regionLon};
}
export function regionDistance(a,b){const rad=d=>d*Math.PI/180;const dLat=rad(b.latitude-a.latitude),dLon=rad(b.longitude-a.longitude);const v=Math.sin(dLat/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(v),Math.sqrt(Math.max(0,1-v)));}
export function distanceLabel(km){if(km<1)return 'Na mesma região aproximada';if(km<5)return 'Até 5 km entre regiões';if(km<10)return 'Entre 5 e 10 km';if(km<25)return 'Entre 10 e 25 km';if(km<50)return 'Entre 25 e 50 km';if(km<=100)return 'Entre 50 e 100 km';return 'Mais de 100 km';}
if(typeof window!=='undefined'){
 window.TocaGeo={approximateRegion,regionDistance,distanceLabel};
 window.dispatchEvent(new Event('toca-geo-ready'));
}
