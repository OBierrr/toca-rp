import { scrypt as rawScrypt, randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt=promisify(rawScrypt);
export const id=()=>randomBytes(16).toString('hex');
export const digest=x=>createHash('sha256').update(x).digest('hex');
export const secret=()=>randomBytes(32).toString('base64url');
export function fail(status,message){const e=new Error(message);e.status=status;throw e;}
export const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export async function hashPassword(password){const salt=secret();const value=await scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});return `scrypt:${salt}:${value.toString('hex')}`;}
export async function verifyPassword(password,stored){const [,salt,expected]=stored.split(':');if(!salt||!expected)return false;const value=await scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});return equal(value.toString('hex'),expected);}
export function text(value,max,required=false){if(typeof value!=='string'){if(!required&&value==null)return '';fail(400,'Texto inválido.');}const s=value.trim();if(s.length>max||required&&!s)fail(400,`Preencha o campo com até ${max} caracteres.`);return s;}
export function list(value,max=10){if(!Array.isArray(value)||value.length>max)fail(400,'Lista inválida.');return [...new Set(value.map(v=>text(v,40,true)))];}
export function choice(v,options,defaultValue){const value=v??defaultValue;if(!options.includes(value))fail(400,'Opção inválida.');return value;}
export function email(v){const e=text(v,254,true).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))fail(400,'Informe um e-mail válido.');return e;}
export function password(v){if(typeof v!=='string'||v.length<12||v.length>128)fail(400,'Use uma senha com 12 a 128 caracteres.');return v;}
export function url(v){const s=text(v,500);if(!s)return '';let u;try{u=new URL(s)}catch{fail(400,'Link inválido.');}if(u.protocol!=='https:'||u.username||u.password)fail(400,'Use um link HTTPS válido.');return s;}
export function imagePath(v){const s=text(v,160);if(s&&!/^\/media\/[a-f0-9]{32}\.webp$/.test(s))fail(400,'Imagem inválida.');return s;}
export const cities=['São José do Rio Preto','Mirassol','Bady Bassitt','Cedral','Guapiaçu','Potirendaba','Outra cidade da região'];
export const roles=['artista','fursuiter','fursuitmaker','organizador','fotografo'];
export function profile(v,previous={}){return {name:text(v.name,30,true),city:choice(v.city,cities,cities[0]),bio:text(v.bio,500),thought:text(v.thought,120),tags:list(v.tags??[],8),roles:list(v.roles??[],5).map(r=>choice(r,roles)),avatar:imagePath(v.avatar),discoverable:v.discoverable!==false,messages:choice(v.messages,['requests','following','nobody'],'requests'),...('welcome' in previous?{welcome:previous.welcome}:{})};}
export function prefs(v){return {comments:v.comments!==false,messages:v.messages!==false,events:v.events!==false,mutedEvents:list(v.mutedEvents??[],100)};}
export function gallery(value){if(!Array.isArray(value)||value.length>20)fail(400,'Use até 20 imagens.');return value.map(x=>({image:imagePath(x.image),credit:text(x.credit,120,true),creditUrl:url(x.creditUrl),caption:text(x.caption,180)}));}
export function integer(v,min,max){if(!Number.isInteger(v)||v<min||v>max)fail(400,`Informe um número entre ${min} e ${max}.`);return v;}
export function limiter(){const buckets=new Map();return (key,limit=60,window=60000)=>{const now=Date.now();if(buckets.size>10000)for(const [k,b]of buckets)if(b.until<now)buckets.delete(k);let b=buckets.get(key);if(!b||b.until<now){b={count:0,until:now+window};buckets.set(key,b);}if(++b.count>limit)fail(429,'Muitas tentativas. Aguarde e tente novamente.');};}
