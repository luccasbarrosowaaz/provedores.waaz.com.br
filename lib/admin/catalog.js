import 'server-only';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import phones from '@/data/isp/phones.json';
export const catalogPhone=cnpj=>phones[cnpj]||'';
import manifest from '@/data/isp/manifest.json';
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export async function findProviders(uf,city,page=0){
 if(!manifest.states.includes(uf)||normal(city).length<2||city.length>100)throw Error('Escolha a UF e digite pelo menos duas letras da cidade.');
 const file=await readFile(path.join(process.cwd(),'data','isp',uf+'.gz'));
 const rows=JSON.parse(gunzipSync(file).toString()).filter(r=>normal(r[0]).startsWith(normal(city))).sort((a,b)=>a[0].localeCompare(b[0],'pt-BR')||b[3]-a[3]);
 const start=Math.max(0,Math.floor(Number(page)||0))*50;
 return {total:rows.length,month:manifest.month,items:rows.slice(start,start+50).map(([city,cnpj,company,accesses])=>({uf,city,cnpj,company,accesses,phone:catalogPhone(cnpj)}))};
}
