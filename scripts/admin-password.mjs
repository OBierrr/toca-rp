import {password} from '../server/security.mjs';

export async function askPassword(hidden,inform=console.log){
 for(;;){
  const value=await hidden('Senha de 12 a 128 caracteres (não será exibida): ');
  try{return password(value);}catch(error){
   if(error.status!==400)throw error;
   inform('A senha precisa ter de 12 a 128 caracteres. Tente novamente. Nada aparece na tela enquanto você digita, nem asteriscos.');
  }
 }
}
