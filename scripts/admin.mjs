import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
import {database,migrate,one} from '../server/db.mjs';
import * as S from '../server/security.mjs';
import {askPassword} from './admin-password.mjs';
let muted=false;
const output=new Writable({write(chunk,encoding,callback){if(!muted)process.stdout.write(chunk,encoding);callback();}});
output.isTTY=process.stdout.isTTY;output.columns=process.stdout.columns;
const rl=createInterface({input:process.stdin,output,terminal:!!process.stdin.isTTY,historySize:0});
async function hidden(question){if(!process.stdin.isTTY)throw Error('Execute em um terminal interativo.');const pending=rl.question(question);muted=true;try{return await pending;}finally{muted=false;process.stdout.write('\n');}}

const db=database(process.env.DATABASE_URL);try{await migrate(db);const mode=process.argv[2]||'create';const email=S.email(await rl.question('E-mail da conta: '));const existing=await one(db,'SELECT * FROM users WHERE email=$1',[email]);
 if(mode==='reset'){if(!existing)throw Error('Conta não encontrada.');console.log('Confirme a identidade da pessoa antes de redefinir acesso.');const pass=await askPassword(hidden);await db.query('UPDATE users SET password_hash=$2 WHERE id=$1',[existing.id,await S.hashPassword(pass)]);await db.query('DELETE FROM sessions WHERE user_id=$1',[existing.id]);console.log('Senha redefinida e sessões revogadas.');}
 else {if(existing)throw Error('Essa conta já existe.');const name=S.text(await rl.question('Apelido do administrador: '),30,true);const pass=await askPassword(hidden);const uid=S.id(),p=S.profile({name,city:S.cities[0],bio:'',roles:[],tags:[]});await db.query("INSERT INTO users(id,email,password_hash,role,profile) VALUES($1,$2,$3,'admin',$4)",[uid,email,await S.hashPassword(pass),p]);console.log('Administrador criado. Nenhuma conta padrão foi instalada.');}
}finally{rl.close();await db.end();}
