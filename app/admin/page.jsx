'use client';
import {useEffect,useState,useRef} from 'react';
import {Building2,Menu,List,Mail,Search,LogOut,ChevronLeft,ChevronRight} from 'lucide-react';
const states='AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
const stages=['Novo','Em contato','Proposta','Cliente','Descartado'];
import AuthShell,{inp} from '@/components/app/AuthShell';
const field=inp;
const primary='inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50';
const secondary='inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-semibold text-slate-700 disabled:opacity-50';
async function api(path,data={}){const r=await fetch('/api/admin/'+path,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const v=await r.json();if(!r.ok)throw Object.assign(Error(v.error||'Não foi possível concluir.'),{status:r.status});return v}
export default function Admin(){
 const [logged,L]=useState(null),[setup,U]=useState(false),[message,M]=useState(''),[busy,B]=useState(false),[uf,F]=useState('SP'),[city,C]=useState(''),[results,R]=useState(null),[page,P]=useState(0),[saved,S]=useState([]),[tab,T]=useState('Buscar'),[edit,E]=useState(null),[key,K]=useState(''),[campaigns,A]=useState([]),[campaign,G]=useState('');
 const [lists,setLists]=useState([]),[listId,setListId]=useState('');
 async function list(){const [v,groups]=await Promise.all([api('list'),api('lists')]);S(v.items);setLists(groups);L(true)}
 async function remove(row){
  if(!window.confirm('Excluir '+row.company+' da prospecção e de todas as suas listas?'))return;
  await run(async()=>{await api('remove',{item:{cnpj:row.cnpj}});await list();M('Prospect excluído.')});
 }
 const visibleSaved=listId?saved.filter(row=>lists.find(group=>String(group.id)===listId)?.members.includes(row.cnpj)):saved;
 useEffect(()=>{list().catch(e=>{L(false);if(e.status!==401)M(e.message)})},[]);
 async function run(fn){M('');B(true);try{await fn()}catch(e){M(e.message);if(e.status===401)L(false)}finally{B(false)}}
 async function search(n){const r=await api('search',{uf,city,page:n});R(r);P(n)}
 const originScroll=useRef(0), selection=useRef(0);
 function restoreList(){
  selection.current++;E(null);M('');
  requestAnimationFrame(()=>window.scrollTo({top:originScroll.current,behavior:'instant'}));
 }
 useEffect(()=>{
  const navigate=()=>{if(!location.hash.startsWith('#empresa-'))restoreList()};
  window.addEventListener('popstate',navigate);
  return ()=>window.removeEventListener('popstate',navigate);
 },[]);
 function closeCard(){
  if(location.hash.startsWith('#empresa-'))window.history.back();
  else restoreList();
 }
 function select(row){
  originScroll.current=window.scrollY;
  const version=++selection.current;
  const prev=saved.find(x=>x.cnpj===row.cnpj);
  const item={stage:'Novo',notes:'',...row,...prev,city:row.city,uf:row.uf,email:prev?.email||row.email||'',phone:prev?.phone||row.phone||''};
  window.history.pushState(null,'','#empresa-'+row.cnpj);E(item);M('');window.scrollTo({top:0,behavior:'instant'});
  if(item.email&&item.phone)return;
  M('Consultando contatos do CNPJ…');
  api('contact',{cnpj:row.cnpj}).then(contact=>{
   if(version!==selection.current)return;
   E(current=>current?.cnpj===row.cnpj?{...current,email:current.email||contact.email,phone:current.phone||contact.phone}:current);
   M(contact.email||item.email?'':'E-mail indisponível nas fontes consultadas.');
  }).catch(()=>{if(version===selection.current)M('Consulta de contatos indisponível. Tente abrir a ficha novamente.')});
 }
 const editField=(k,v)=>E(x=>({...x,[k]:v}));
 const [menu,setMenu]=useState(false);
 const tabs=[['Buscar',Search],['Minha lista',List],['Instantly',Mail]];
 if(!logged)return <AuthShell title={setup?'Primeiro acesso':'Entrar no admin'} subtitle="Acesse a prospecção de provedores da WAAZ.">
 {message&&<p role="status" className="mb-4 text-sm text-rose-700">{message}</p>}
 <form key={String(setup)} className="mt-5 grid gap-4" onSubmit={e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));run(async()=>{await api('login',data);await list();U(false)})}}>
 <label>E-mail administrativo<input name="email" type="email" className={field} defaultValue="luccas@waaz.com.br" autoComplete="username" required/></label>{setup&&<label>Código de primeiro acesso<input className={field} name="code" required autoComplete="off"/></label>}
 <label>{setup?'Crie sua senha (mínimo de 10 caracteres)':'Senha'}<input className={field} name="password" type="password" minLength={10} maxLength={72} autoComplete={setup?'new-password':'current-password'} required/></label><button className={primary} disabled={busy}>{setup?'Ativar e entrar':'Entrar'}</button></form><button className="mt-4 font-semibold text-indigo-700" onClick={()=>{U(!setup);M('')}}>{setup?'Já tenho senha':'Primeiro acesso'}</button></AuthShell>;
 return <main className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
 <aside className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-screen ${menu?'flex':'hidden'}`}>
 <a href="/" className="flex items-center gap-2 px-2 py-1 font-bold"><img src="/icon.svg" alt="" className="h-8 w-8"/>WAAZ <span className="font-medium text-slate-500">Provedores</span></a>
 <div className="mt-6 rounded-xl bg-slate-50 p-3"><p className="text-sm font-semibold">Administração WAAZ</p><p className="mt-1 text-xs text-slate-600">Prospecção comercial</p></div>
 <nav aria-label="Prospecção comercial" className="mt-4 flex-1 space-y-1">{tabs.map(([t,Icon])=><button key={t} aria-current={tab===t?'page':undefined} onClick={()=>{T(t);E(null);M('');setMenu(false)}} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${tab===t?'bg-indigo-50 text-indigo-700':'text-slate-600 hover:bg-slate-100'}`}><Icon size={18}/>{t}{t==='Minha lista'&&saved.length>0&&<span className="ml-auto rounded-full bg-indigo-600 px-2 text-xs text-white">{saved.length}</span>}</button>)}</nav>
 <button className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500" onClick={()=>run(async()=>{await api('logout');L(false);S([]);E(null);K('');R(null);setMenu(false)})}><LogOut size={16}/>Sair</button></aside>
 {menu&&<button aria-label="Fechar menu" onClick={()=>setMenu(false)} className="fixed inset-0 z-30 bg-black/30 lg:hidden"/>}
 <div className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-5 py-3 backdrop-blur"><button aria-label="Abrir menu" className="lg:hidden" onClick={()=>setMenu(true)}><Menu/></button>{edit&&<button type="button" className={secondary} onClick={closeCard}><ChevronLeft size={17}/>Voltar</button>}<h1 className="text-lg font-bold">{edit?'Ficha do provedor':tab==='Buscar'?'Buscar provedores':tab}</h1></header><div className="mx-auto max-w-6xl space-y-5 p-5 md:p-8">{message&&<p role="status" className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">{message}</p>}
  {edit?<section className="rounded-2xl border bg-white p-5"><button className="mb-4 text-indigo-700" onClick={closeCard}>Voltar à lista</button><h2 className="text-xl font-bold">{edit.company}</h2><p>{edit.city} · {edit.uf} · CNPJ {edit.cnpj}</p><form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={e=>{e.preventDefault();run(async()=>{await api('save',{item:edit});await list();closeCard()})}}>
 <label>E-mail comercial<input type="email" className={field} value={edit.email} onChange={e=>editField('email',e.target.value)}/></label><label>Telefone<input className={field} type="tel" value={edit.phone} onChange={e=>editField('phone',e.target.value)}/></label><label>Etapa<select className={field} value={edit.stage} onChange={e=>editField('stage',e.target.value)}>{stages.map(s=><option key={s}>{s}</option>)}</select></label><label>Observações<textarea maxLength={4000} className={field} value={edit.notes} onChange={e=>editField('notes',e.target.value)}/></label><button className={primary} disabled={busy}>Salvar prospect</button></form></section>:
 tab==='Buscar'?<section className="rounded-2xl border bg-white p-5"><h2 className="text-xl font-bold">Provedores por município</h2><p className="mt-1 text-sm text-slate-600">Prestadoras que declararam acessos de internet fixa à Anatel. Uma empresa pode atender vários municípios.</p><form className="my-5 grid gap-3 sm:grid-cols-[100px_1fr_auto] sm:items-end" onSubmit={e=>{e.preventDefault();run(()=>search(0))}}><label>UF<select className={field} value={uf} onChange={e=>{F(e.target.value);R(null)}}>{states.map(s=><option key={s}>{s}</option>)}</select></label><label>Município<input required minLength={2} className={field} placeholder="Ex.: Guarulhos" value={city} onChange={e=>{C(e.target.value);R(null)}}/></label><button className={primary} disabled={busy}><Search size={17}/>Buscar</button></form>{results&&<><p className="mb-3 text-sm text-slate-600">{results.total} resultado(s) · Referência {results.month.split('-').reverse().join('/')} · Anatel</p>{results.items.map(x=><div key={x.city+x.cnpj} className="flex flex-wrap items-center justify-between gap-2 border-t py-3"><div><b>{x.company}</b><p className="text-sm text-slate-600">{x.city}/{x.uf} · {x.cnpj} · {x.accesses.toLocaleString('pt-BR')} acessos</p>{x.phone&&<p className="text-sm">{x.phone}</p>}</div><button className={secondary} onClick={()=>select(x)}>{saved.some(s=>s.cnpj===x.cnpj)?'Abrir ficha':'Prospectar'}</button></div>)}{results.total>50&&<div className="mt-4 flex gap-2"><button aria-label="Página anterior" className={secondary} disabled={busy||!page} onClick={()=>run(()=>search(page-1))}><ChevronLeft/></button><span className="p-2">{page+1} / {Math.ceil(results.total/50)}</span><button aria-label="Página seguinte" className={secondary} disabled={busy||(page+1)*50>=results.total} onClick={()=>run(()=>search(page+1))}><ChevronRight/></button></div>}</>}</section>:
 tab==='Minha lista'?<section className="rounded-2xl border bg-white p-5"><h2 className="mb-4 text-xl font-bold">Provedores em prospecção</h2><form className="mb-4 flex flex-wrap items-end gap-2" onSubmit={e=>{e.preventDefault();const f=e.currentTarget;const item=Object.fromEntries(new FormData(f));run(async()=>{const created=await api('createList',{item});const groups=await api('lists');setLists(groups);setListId(String(created.listId));f.reset()})}}>
 <label>UF<select name="uf" defaultValue={uf} className={field}>{states.map(s=><option key={s}>{s}</option>)}</select></label><label>Cidade<input name="city" required minLength={2} maxLength={150} list="municipios-salvos" className={field}/></label><datalist id="municipios-salvos">{lists.map(l=><option key={l.id} value={l.city}/>)}</datalist><button className={secondary} disabled={busy}>Criar lista por cidade</button></form>
 <label>Mostrar lista<select className={field} value={listId} onChange={e=>setListId(e.target.value)}><option value="">Todos os prospects ({saved.length})</option>{lists.map(l=><option key={l.id} value={l.id}>{l.city}/{l.uf} ({l.members.length})</option>)}</select></label>
 {!visibleSaved.length&&<p className="py-4">Lista vazia. Busque provedores nessa cidade e salve as fichas.</p>}{visibleSaved.map(x=><div className="flex flex-wrap items-center gap-2 border-t py-3" key={x.cnpj}><div className="mr-auto"><b>{x.company}</b><p className="text-sm">{x.city}/{x.uf} · {x.stage} · {x.email||'E-mail pendente'}</p></div><button className={secondary} onClick={()=>select(x)}>Editar ficha</button><button className="rounded-lg px-3 py-2 font-semibold text-red-700" disabled={busy} onClick={()=>remove(x)}>Excluir</button></div>)}</section>:
 <section className="space-y-4 rounded-2xl border bg-white p-5"><h2 className="text-xl font-bold">Prospectar pela Instantly</h2><label>Chave API v2 (se já configurada no servidor, deixe em branco)<input className={field} type="password" autoComplete="off" value={key} onChange={e=>K(e.target.value)}/></label><button className={primary} disabled={busy} onClick={()=>run(async()=>{const v=await api('campaigns',{apiKey:key});A(v.items);G(v.items[0]?.id||'');if(!v.items.length)M('Nenhuma campanha encontrada.')})}>Carregar campanhas</button>{campaigns.length>0&&<label>Campanha<select className={field} value={campaign} onChange={e=>G(e.target.value)}>{campaigns.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}{saved.filter(x=>x.email).map(x=><div className="flex flex-wrap items-center justify-between gap-2 border-t py-3" key={x.cnpj}><div><b>{x.company}</b><p>{x.email}</p></div><button className={secondary} disabled={busy||!campaign||x.campaign===campaign&&!!x.remote_id} onClick={()=>run(async()=>{await api('sync',{cnpj:x.cnpj,campaign,apiKey:key});await list();M('Inclusão confirmada pela Instantly.')})}>{x.campaign===campaign&&x.remote_id?'Incluído':'Adicionar à campanha'}</button></div>)}</section>}</div></div></main>
}
