import pg from 'pg';
import { readFile,readdir } from 'node:fs/promises';
export function database(url) { return new pg.Pool({connectionString:url,max:8,connectionTimeoutMillis:10000,idleTimeoutMillis:30000}); }
export async function migrate(db) {
 await db.query('CREATE TABLE IF NOT EXISTS schema_migrations(version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
 const dir=new URL('../migrations/',import.meta.url);
 for(const file of (await readdir(dir)).filter(f=>/^\d+_[a-z0-9_]+\.sql$/.test(f)).sort()){
  const version=file.slice(0,-4);if(await one(db,'SELECT version FROM schema_migrations WHERE version=$1',[version]))continue;
  const sql=await readFile(new URL(file,dir),'utf8');await transaction(db,async tx=>{await tx.query(sql);await tx.query('INSERT INTO schema_migrations(version) VALUES($1) ON CONFLICT DO NOTHING',[version]);});
 }
}
export async function transaction(db,fn) {
 const client=await db.connect();
 try {await client.query('BEGIN');const result=await fn(client);await client.query('COMMIT');return result;}
 catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
}
export async function one(db,sql,args=[]) { return (await db.query(sql,args)).rows[0]; }
export async function rows(db,sql,args=[]) { return (await db.query(sql,args)).rows; }
