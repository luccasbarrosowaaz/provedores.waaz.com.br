import {cookies} from 'next/headers';
import {findProviders,catalogPhone} from '@/lib/admin/catalog';
const db='https://cxgotngskrcnxbhyhqah.supabase.co/rest/v1/rpc/',key='sb_publishable_Fjiooshj4Jw4qTsqL9s1hg_nllpLc1n';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
async function rpc(name,body){const r=await fetch(db+name,{method:'POST',cache:'no-store',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok){let data=await r.json().catch(()=>({}));throw Object.assign(Error(data.code==='42501'?'Entre novamente.':'Falha ao consultar a base.'),{status:data.code==='42501'?401:502})}return r.json()}
async function instantly(path,token,body){if(!token)throw Error('Informe sua chave v2 da Instantly.');const r=await fetch('https://api.instantly.ai/api/v2/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});if(!r.ok)throw Error('Instantly respondeu HTTP '+r.status+'. Confira a chave e a campanha.');return r.json()}
export async function POST(req,ctx){try{
 if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'Origem inválida.'},403);
 const {action}=await ctx.params,b=await req.json(),jar=await cookies();
 if(action==='login'){const v=await rpc('pvd_admin_login',{addr:b.email||'',pass:b.password||'',activation:b.code||null});if(!v?.session)return reply({error:v?.error||'Falha de autenticação.'},401);jar.set('pvd_admin',v.session,{httpOnly:true,secure:true,sameSite:'strict',path:'/api/admin',maxAge:43200});return reply({ok:true})}
 const ticket=jar.get('pvd_admin')?.value;if(!ticket)return reply({error:'Entre no admin.'},401);
 const op=(op,item={})=>rpc('pvd_admin_op',{ticket,op,item});await op('session');
 if(action==='logout'){await op('logout');jar.set('pvd_admin','',{path:'/api/admin',maxAge:0});return reply({ok:true})}
 if(action==='list')return reply({items:await op('list')});
 if(action==='search')return reply(await findProviders(String(b.uf),String(b.city),b.page));
 if(action==='contact'){
  const cnpj=String(b.cnpj);
  if(!/^\d{14}$/.test(cnpj))return reply({error:'CNPJ inválido.'},400);
  for(const url of ['https://publica.cnpj.ws/cnpj/','https://brasilapi.com.br/api/cnpj/v1/']){
   try{
    const r=await fetch(url+cnpj,{signal:AbortSignal.timeout(4500),next:{revalidate:86400}});
    if(!r.ok)continue;
    const data=await r.json(),est=data.estabelecimento;
    const email=String(est?.email||data.email||'').trim().toLowerCase();
    const phone=catalogPhone(cnpj)||(est?.telefone1?(est.ddd1||'')+est.telefone1:data.ddd_telefone_1)||'';
    if(email||phone)return reply({email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:'',phone});
   }catch{}
  }
  return reply({phone:catalogPhone(cnpj),email:''});
 }
 if(['lists','save','remove','createList'].includes(action))return reply(await rpc('pvd_admin_lists',{ticket,action,item:b.item||{}}));
 const token=process.env.INSTANTLY_API_KEY||b.apiKey;
 if(action==='campaigns'){let items=[],cursor;do{const p=await instantly('campaigns?limit=100'+(cursor?'&starting_after='+encodeURIComponent(cursor):''),token);items.push(...(p.items||[]).map(x=>({id:x.id,name:x.name})));cursor=p.next_starting_after}while(cursor&&items.length<5000);return reply({items})}
 if(action==='sync'){const p=await op('get',{cnpj:b.cnpj});if(!p||!/^\S+@\S+\.\S+$/.test(p.email)||!/^[-a-f0-9]{36}$/i.test(b.campaign||''))throw Error('Preencha um e-mail comercial válido e selecione a campanha.');if(p.campaign===b.campaign&&p.remote_id)return reply({ok:true});const lead=await instantly('leads',token,{email:p.email,company_name:p.company,campaign:b.campaign,skip_if_in_campaign:true});if(!lead.id)throw Error('A Instantly não confirmou a inclusão.');await op('synced',{cnpj:p.cnpj,campaign:b.campaign,remote_id:lead.id});return reply({ok:true})}
 return reply({error:'Operação inválida.'},404)
 }catch(e){return reply({error:e.message||'Tente novamente.'},e.status||400)}}
