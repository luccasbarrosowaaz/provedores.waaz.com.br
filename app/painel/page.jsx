'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, KanbanSquare, TrendingUp, Users, Wallet, Globe, PenSquare, LogOut, ExternalLink, MessageCircle, Phone, MapPin,
  Plus, Trash2, X, Search, Radar, UserCheck, CircleDollarSign, Rocket, CheckCircle2, AlertCircle, Download, Menu, Inbox,
} from 'lucide-react';
import { store } from '@/lib/store';
import { money, waLink, formatPhone, uid, WAAZ, layoutById } from '@/lib/data';

const STAGES = [
  ['novo', 'Novos', 'bg-sky-500'], ['contato', 'Em contato', 'bg-amber-500'], ['agendado', 'Instalação agendada', 'bg-violet-500'],
  ['ativo', 'Cliente ativo', 'bg-emerald-500'], ['perdido', 'Perdido', 'bg-slate-400'],
];
const SOURCE = { 'site-cobertura': 'Consulta de cobertura', 'site-plano': 'Botão do plano', 'sem-cobertura': 'Lista de espera', contato: 'Pedido de contato', whatsapp: 'WhatsApp', manual: 'Manual' };
const TABS = [['overview', 'Visão geral', LayoutDashboard], ['crm', 'CRM', KanbanSquare], ['expansao', 'Expansão', TrendingUp], ['clientes', 'Clientes', Users], ['financeiro', 'Financeiro', Wallet], ['site', 'Site e domínio', Globe]];
const fmtDate = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
const card = 'rounded-2xl border border-slate-200 bg-white';

export default function Painel() {
  const r = useRouter();
  const [me, setMe] = useState(null);
  const [site, setSite] = useState(null);
  const [leads, setLeads] = useState([]);
  const [fin, setFin] = useState([]);
  const [tab, setTab] = useState('overview');
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const u = store.me(); if (!u) return r.replace('/entrar');
    const s = store.mySite(); setMe(u); setSite(s); setLeads(store.leads(s.id)); setFin(store.finance(s.id));
    const h = location.hash.slice(1); if (TABS.some(([id]) => id === h)) setTab(h);
  }, []);
  const go = (t) => { setTab(t); setMenu(false); history.replaceState(null, '', '#' + t); };
  const reload = () => setLeads(store.leads(site.id));
  const updLead = (id, p) => { store.updateLead(site.id, id, p); reload(); if (open?.id === id) setOpen({ ...open, ...p }); };
  const saveFin = (l) => { store.saveFinance(site.id, l); setFin(l); };

  if (!site) return <div className="h-screen bg-slate-50" />;
  const content = {
    overview: <Overview site={site} leads={leads} go={go} />, crm: <Crm leads={leads} upd={updLead} openLead={setOpen} site={site} reload={reload} />,
    expansao: <Expansion leads={leads} site={site} />, clientes: <Clients leads={leads} upd={updLead} openLead={setOpen} />,
    financeiro: <Finance leads={leads} fin={fin} save={saveFin} />, site: <SiteTab site={site} />,
  }[tab];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-screen ${menu ? 'flex' : 'hidden'}`}>
        <a href="/" className="flex items-center gap-2 px-2 py-1 font-bold"><img src="/icon.svg" alt="" className="h-8 w-8" />WAAZ <span className="font-medium text-slate-500">Provedores</span></a>
        <div className="mt-6 rounded-xl bg-slate-50 p-3">
          <p className="truncate text-sm font-semibold">{site.brand.name}</p>
          <p className={`mt-0.5 flex items-center gap-1 text-xs font-medium ${site.status === 'publicado' ? 'text-emerald-600' : 'text-amber-600'}`}><span className={`h-1.5 w-1.5 rounded-full ${site.status === 'publicado' ? 'bg-emerald-500' : 'bg-amber-500'}`} />{site.status === 'publicado' ? 'Site no ar' : 'Rascunho'}</p>
        </div>
        <nav className="mt-4 flex-1 space-y-1">
          {TABS.map(([id, l, Ic]) => (
            <button key={id} onClick={() => go(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${tab === id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Ic size={18} />{l}{id === 'crm' && leads.filter((x) => x.status === 'novo' && x.source !== 'sem-cobertura').length > 0 && <span className="ml-auto rounded-full bg-indigo-600 px-2 text-xs text-white">{leads.filter((x) => x.status === 'novo' && x.source !== 'sem-cobertura').length}</span>}
            </button>
          ))}
          <a href="/editor" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"><PenSquare size={18} />Editar site</a>
        </nav>
        <a href={waLink(WAAZ.whatsapp, 'Olá! Preciso de suporte no WAAZ Provedores.')} target="_blank" rel="noopener" className="mb-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"><MessageCircle size={17} /> Suporte WAAZ</a>
        <button onClick={() => { store.logout(); r.push('/'); }} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-slate-900"><LogOut size={16} /> Sair</button>
      </aside>
      {menu && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMenu(false)} />}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-5 py-3 backdrop-blur">
          <div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setMenu(true)} aria-label="Menu"><Menu /></button>
            <h1 className="text-lg font-bold">{TABS.find(([id]) => id === tab)[1]}</h1></div>
          <div className="flex items-center gap-2">
            <a href={`/s/${site.slug}`} target="_blank" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:flex"><ExternalLink size={15} /> Ver site</a>
            {site.status !== 'publicado' && <a href="/publicar" className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"><Rocket size={15} /> Publicar</a>}
          </div>
        </header>
        <main className="p-5 md:p-8">{content}</main>
      </div>
      {open && <LeadDrawer lead={open} upd={updLead} close={() => setOpen(null)} remove={() => { if (confirm('Excluir este contato?')) { store.removeLead(site.id, open.id); reload(); setOpen(null); } }} site={site} />}
    </div>
  );
}

function Stat({ icon: Ic, label, value, hint, color = 'text-indigo-600 bg-indigo-50' }) {
  return (
    <div className={card + ' p-5'}>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}><Ic size={19} /></span>
      <p className="mt-4 text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function Overview({ site, leads, go }) {
  const m = store.metrics(site.id);
  const sales = leads.filter((l) => l.source !== 'sem-cobertura');
  const active = leads.filter((l) => l.status === 'ativo');
  const mrr = active.reduce((a, l) => a + (Number(l.price) || 0), 0);
  const conv = sales.length ? Math.round((active.length / sales.length) * 100) : 0;
  const checklist = [
    ['Logo enviado', !!site.brand.logo], ['Planos revisados', site.plans.length > 0 && site.updatedAt !== site.createdAt],
    ['Cobertura cadastrada', site.coverage.areas.length > 0], ['SEO preenchido', site.seo.description?.length > 60], ['Site publicado', site.status === 'publicado'],
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Radar} label="Consultas de cobertura" value={m.checks || 0} hint="feitas no seu site" />
        <Stat icon={Inbox} label="Pedidos de venda" value={sales.length} hint={`${sales.filter((l) => l.status === 'novo').length} aguardando contato`} color="text-sky-600 bg-sky-50" />
        <Stat icon={UserCheck} label="Clientes ativos" value={active.length} hint={`${conv}% de conversão`} color="text-emerald-600 bg-emerald-50" />
        <Stat icon={CircleDollarSign} label="Receita recorrente (MRR)" value={money(mrr)} hint="clientes vindos do site" color="text-violet-600 bg-violet-50" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className={card}>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><p className="font-semibold">Últimos pedidos</p><button onClick={() => go('crm')} className="text-sm font-semibold text-indigo-600">Abrir CRM</button></div>
          {sales.length === 0 ? <Empty text="Os pedidos feitos no seu site aparecem aqui." /> : (
            <ul className="divide-y divide-slate-100">{sales.slice(0, 6).map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0"><p className="truncate font-medium">{l.name}</p><p className="truncate text-sm text-slate-500">{l.planName || 'Sem plano'} · {[l.bairro, l.city].filter(Boolean).join(', ')}</p></div>
                <StageBadge s={l.status} />
              </li>))}</ul>
          )}
        </div>
        <div className={card + ' p-5'}>
          <p className="font-semibold">Deixe o site pronto para vender</p>
          <ul className="mt-4 space-y-3">{checklist.map(([t, ok]) => (
            <li key={t} className="flex items-center gap-3 text-sm">{ok ? <CheckCircle2 size={19} className="text-emerald-500" /> : <AlertCircle size={19} className="text-slate-300" />}<span className={ok ? 'text-slate-500 line-through' : 'font-medium'}>{t}</span></li>
          ))}</ul>
          <a href="/editor" className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"><PenSquare size={15} /> Abrir editor</a>
        </div>
      </div>
    </div>
  );
}

const StageBadge = ({ s }) => { const st = STAGES.find((x) => x[0] === s) || STAGES[0]; return <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"><span className={`h-1.5 w-1.5 rounded-full ${st[2]}`} />{st[1]}</span>; };
const Empty = ({ text }) => <div className="px-5 py-12 text-center text-sm text-slate-500"><Inbox className="mx-auto mb-2 text-slate-300" />{text}</div>;

function Crm({ leads, upd, openLead, site, reload }) {
  const [q, setQ] = useState('');
  const [drag, setDrag] = useState(null);
  const [adding, setAdding] = useState(false);
  const list = leads.filter((l) => l.source !== 'sem-cobertura' && (!q || `${l.name} ${l.phone} ${l.bairro} ${l.city}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome, telefone, bairro" className="w-72 rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500" /></div>
        <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={16} /> Novo contato</button>
      </div>
      <p className="mb-4 text-sm text-slate-500">Arraste os cards entre as colunas. Quem vira “Cliente ativo” entra automaticamente em Clientes e no Financeiro.</p>
      <div className="scroll-thin -mx-5 flex gap-4 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8">
        {STAGES.map(([id, label, dot]) => {
          const col = list.filter((l) => l.status === id);
          return (
            <div key={id} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag) upd(drag, { status: id }); setDrag(null); }}
              className={`flex w-72 shrink-0 flex-col rounded-2xl bg-slate-100/80 p-3 ${drag ? 'ring-2 ring-dashed ring-transparent hover:ring-indigo-300' : ''}`}>
              <p className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold"><span className={`h-2 w-2 rounded-full ${dot}`} />{label}<span className="ml-auto text-slate-400">{col.length}</span></p>
              <div className="min-h-[120px] space-y-2.5">
                {col.map((l) => (
                  <div key={l.id} draggable onDragStart={() => setDrag(l.id)} onDragEnd={() => setDrag(null)} onClick={() => openLead(l)}
                    className="cursor-grab rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:shadow-md active:cursor-grabbing">
                    <p className="font-semibold">{l.name}</p>
                    {l.planName && <p className="mt-0.5 text-sm text-indigo-700">{l.planName} · {money(l.price)}</p>}
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} />{[l.bairro, l.city].filter(Boolean).join(', ') || 'Endereço não informado'}</p>
                    <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400"><span>{SOURCE[l.source] || l.source}</span><span>{fmtDate(l.createdAt)}</span></div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {adding && <NewLead site={site} close={() => setAdding(false)} done={() => { reload(); setAdding(false); }} />}
    </div>
  );
}

function NewLead({ site, close, done }) {
  const [f, setF] = useState({ name: '', phone: '', bairro: '', city: site.coverage.areas[0]?.city || '', planId: site.plans[0]?.id });
  const inp = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500';
  function save(e) {
    e.preventDefault(); const p = site.plans.find((x) => x.id === f.planId);
    store.addLead(site.id, { ...f, planName: p ? `${p.name} ${p.speed} ${p.unit}` : null, price: p?.price || null, source: 'manual' }); done();
  }
  return (
    <Modal title="Novo contato" close={close}>
      <form onSubmit={save} className="grid gap-3">
        <input className={inp} required placeholder="Nome" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className={inp} required placeholder="WhatsApp" value={f.phone} onChange={(e) => setF({ ...f, phone: formatPhone(e.target.value) })} />
        <div className="grid grid-cols-2 gap-3"><input className={inp} placeholder="Bairro" value={f.bairro} onChange={(e) => setF({ ...f, bairro: e.target.value })} /><input className={inp} placeholder="Cidade" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></div>
        <select className={inp} value={f.planId} onChange={(e) => setF({ ...f, planId: e.target.value })}>{site.plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.speed} {p.unit} · {money(p.price)}</option>)}</select>
        <button className="rounded-xl bg-indigo-600 py-3 font-semibold text-white">Adicionar ao funil</button>
      </form>
    </Modal>
  );
}

function Modal({ title, close, children }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={close}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl wz-pop" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between"><p className="text-lg font-bold">{title}</p><button onClick={close} aria-label="Fechar"><X size={20} /></button></div>
        {children}
      </div>
    </div>
  );
}

function LeadDrawer({ lead, upd, close, remove, site }) {
  const [notes, setNotes] = useState(lead.notes || '');
  const msg = `Olá, ${lead.name.split(' ')[0]}! Aqui é da ${site.brand.name}. Recebemos seu pedido${lead.planName ? ` do plano ${lead.planName}` : ''}. Podemos agendar a instalação?`;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={close}>
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between border-b border-slate-100 p-5">
          <div><p className="text-lg font-bold">{lead.name}</p><p className="text-sm text-slate-500">{SOURCE[lead.source]} · {new Date(lead.createdAt).toLocaleString('pt-BR')}</p></div>
          <button onClick={close} aria-label="Fechar"><X size={20} /></button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-2">
            <a href={waLink(lead.phone, msg)} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-white"><MessageCircle size={17} /> WhatsApp</a>
            <a href={`tel:${lead.phone}`} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"><Phone size={17} /> Ligar</a>
          </div>
          <dl className="grid grid-cols-[110px_1fr] gap-y-2.5 text-sm">
            <dt className="text-slate-500">Telefone</dt><dd className="font-medium">{lead.phone}</dd>
            {lead.email && <><dt className="text-slate-500">E-mail</dt><dd className="font-medium">{lead.email}</dd></>}
            <dt className="text-slate-500">Plano</dt><dd className="font-medium">{lead.planName ? `${lead.planName} · ${money(lead.price)}` : '—'}</dd>
            <dt className="text-slate-500">Endereço</dt><dd className="font-medium">{[lead.street, lead.number, lead.bairro, lead.city, lead.cep].filter(Boolean).join(', ') || '—'}</dd>
          </dl>
          <div>
            <p className="mb-2 text-sm font-semibold">Etapa</p>
            <div className="flex flex-wrap gap-2">{STAGES.map(([id, l]) => <button key={id} onClick={() => upd(lead.id, { status: id })} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${lead.status === id ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200'}`}>{l}</button>)}</div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Anotações</p>
            <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => upd(lead.id, { notes })} placeholder="Ex.: prefere instalação no sábado de manhã" className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" />
          </div>
        </div>
        <div className="border-t border-slate-100 p-4"><button onClick={remove} className="flex items-center gap-1.5 text-sm font-semibold text-rose-600"><Trash2 size={15} /> Excluir contato</button></div>
      </div>
    </div>
  );
}

function Expansion({ leads, site }) {
  const wait = leads.filter((l) => l.source === 'sem-cobertura');
  const groups = Object.values(wait.reduce((acc, l) => {
    const k = `${l.bairro || 'Bairro não informado'}|${l.city || '—'}`;
    (acc[k] ||= { bairro: l.bairro || 'Bairro não informado', city: l.city || '—', list: [] }).list.push(l);
    return acc;
  }, {})).sort((a, b) => b.list.length - a.list.length);
  const max = groups[0]?.list.length || 1;
  const csv = () => {
    const rows = [['Nome', 'Telefone', 'E-mail', 'Bairro', 'Cidade', 'CEP', 'Data'], ...wait.map((l) => [l.name, l.phone, l.email, l.bairro, l.city, l.cep, new Date(l.createdAt).toLocaleDateString('pt-BR')])];
    const blob = new Blob(['﻿' + rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lista-de-espera.csv'; a.click();
  };
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-6 text-white">
        <p className="text-lg font-semibold">Onde puxar fibra depois</p>
        <p className="mt-1 max-w-2xl text-white/70">Toda consulta sem cobertura que deixou contato entra aqui, agrupada por bairro. Quando a rede chegar, você já tem a lista de quem quer contratar.</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className={card}>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><p className="font-semibold">Demanda por bairro</p>
            {wait.length > 0 && <button onClick={csv} className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600"><Download size={15} /> Exportar CSV</button>}</div>
          {groups.length === 0 ? <Empty text="Nenhuma consulta fora da área ainda." /> : (
            <ul className="space-y-4 p-5">{groups.map((g) => (
              <li key={g.bairro + g.city}>
                <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{g.bairro} <span className="text-slate-400">· {g.city}</span></span><span className="font-semibold">{g.list.length} interessado{g.list.length > 1 ? 's' : ''}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${(g.list.length / max) * 100}%` }} /></div>
              </li>))}</ul>
          )}
        </div>
        <div className={card}>
          <p className="border-b border-slate-100 px-5 py-4 font-semibold">Lista de espera ({wait.length})</p>
          <ul className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">{wait.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <div className="min-w-0"><p className="truncate font-medium">{l.name}</p><p className="truncate text-slate-500">{[l.bairro, l.city].filter(Boolean).join(', ')}</p></div>
              <a href={waLink(l.phone, `Olá, ${l.name.split(' ')[0]}! A ${site.brand.name} chegou no seu bairro. Quer agendar sua instalação?`)} target="_blank" rel="noopener" className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700">Avisar</a>
            </li>))}</ul>
        </div>
      </div>
    </div>
  );
}

function Clients({ leads, upd, openLead }) {
  const list = leads.filter((l) => l.status === 'ativo');
  return (
    <div className={card + ' overflow-hidden'}>
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><p className="font-semibold">Assinantes ({list.length})</p><p className="text-sm text-slate-500">Mensalidade total: <strong className="text-slate-900">{money(list.reduce((a, l) => a + (Number(l.price) || 0), 0))}</strong></p></div>
      {list.length === 0 ? <Empty text="Mova um contato para “Cliente ativo” no CRM para ele aparecer aqui." /> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500"><tr>{['Cliente', 'Plano', 'Mensalidade', 'Vencimento', 'Pagamento', ''].map((h) => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">{list.map((l) => (
            <tr key={l.id}>
              <td className="px-5 py-3"><p className="font-medium">{l.name}</p><p className="text-slate-500">{[l.bairro, l.city].filter(Boolean).join(', ')}</p></td>
              <td className="px-5 py-3">{l.planName || '—'}</td>
              <td className="px-5 py-3 font-medium">{money(l.price)}</td>
              <td className="px-5 py-3"><select value={l.dueDay || 10} onChange={(e) => upd(l.id, { dueDay: Number(e.target.value) })} className="rounded-lg border border-slate-200 px-2 py-1">{[5, 10, 15, 20, 25].map((d) => <option key={d} value={d}>Dia {d}</option>)}</select></td>
              <td className="px-5 py-3"><button onClick={() => upd(l.id, { paid: !l.paid })} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${l.paid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{l.paid ? 'Em dia' : 'Pendente'}</button></td>
              <td className="px-5 py-3 text-right"><button onClick={() => openLead(l)} className="font-semibold text-indigo-600">Detalhes</button></td>
            </tr>))}</tbody>
        </table></div>
      )}
    </div>
  );
}

function Finance({ leads, fin, save }) {
  const [f, setF] = useState({ type: 'despesa', desc: '', value: '' });
  const mrr = leads.filter((l) => l.status === 'ativo').reduce((a, l) => a + (Number(l.price) || 0), 0);
  const rec = fin.filter((x) => x.type === 'receita').reduce((a, x) => a + x.value, 0);
  const desp = fin.filter((x) => x.type === 'despesa').reduce((a, x) => a + x.value, 0);
  const active = leads.filter((l) => l.status === 'ativo').length;
  const add = (e) => { e.preventDefault(); if (!f.desc || !Number(f.value)) return; save([{ id: uid(), ...f, value: Number(f.value), date: new Date().toISOString().slice(0, 10) }, ...fin]); setF({ ...f, desc: '', value: '' }); };
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={CircleDollarSign} label="Mensalidades (MRR)" value={money(mrr)} color="text-emerald-600 bg-emerald-50" />
        <Stat icon={TrendingUp} label="Outras receitas" value={money(rec)} />
        <Stat icon={Wallet} label="Despesas lançadas" value={money(desp)} color="text-rose-600 bg-rose-50" />
        <Stat icon={Users} label="Ticket médio" value={money(active ? mrr / active : 0)} hint={`resultado: ${money(mrr + rec - desp)}`} color="text-violet-600 bg-violet-50" />
      </div>
      <div className={card}>
        <form onSubmit={add} className="grid gap-3 border-b border-slate-100 p-5 sm:grid-cols-[150px_1fr_160px_auto]">
          <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="despesa">Despesa</option><option value="receita">Receita</option></select>
          <input value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} placeholder="Descrição (ex.: link de internet)" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" />
          <input value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} type="number" step="0.01" placeholder="Valor" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" />
          <button className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={16} /> Lançar</button>
        </form>
        {fin.length === 0 ? <Empty text="Nenhum lançamento ainda." /> : (
          <ul className="divide-y divide-slate-100">{fin.map((x) => (
            <li key={x.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <div><p className="font-medium">{x.desc}</p><p className="text-slate-500">{new Date(x.date + 'T12:00').toLocaleDateString('pt-BR')}</p></div>
              <div className="flex items-center gap-3"><span className={`font-semibold ${x.type === 'receita' ? 'text-emerald-600' : 'text-rose-600'}`}>{x.type === 'receita' ? '+' : '−'} {money(x.value)}</span>
                <button onClick={() => save(fin.filter((y) => y.id !== x.id))} aria-label="Excluir" className="text-slate-400 hover:text-rose-600"><Trash2 size={15} /></button></div>
            </li>))}</ul>
        )}
      </div>
    </div>
  );
}

function SiteTab({ site }) {
  const d = site.domain || {};
  const sub = site.subscription || {};
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className={card + ' p-6'}>
        <p className="font-semibold">Seu site</p>
        <dl className="mt-4 grid grid-cols-[140px_1fr] gap-y-3 text-sm">
          <dt className="text-slate-500">Modelo</dt><dd className="font-medium">{layoutById(site.layout).name}</dd>
          <dt className="text-slate-500">Endereço provisório</dt><dd><a href={`/s/${site.slug}`} target="_blank" className="font-medium text-indigo-600">{site.slug}.provedores.waaz.com.br</a></dd>
          <dt className="text-slate-500">Domínio próprio</dt><dd className="font-medium">{d.domain || 'Não configurado'}</dd>
          <dt className="text-slate-500">Status</dt><dd className="font-medium">{site.status === 'publicado' ? 'No ar' : 'Rascunho'}</dd>
        </dl>
        <div className="mt-6 flex gap-2"><a href="/editor" className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">Editar site</a><a href="/publicar" className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold">{site.status === 'publicado' ? 'Domínio' : 'Publicar'}</a></div>
      </div>
      <div className={card + ' p-6'}>
        <p className="font-semibold">Assinatura</p>
        <p className="mt-4 text-3xl font-bold">R$ 129,90<span className="text-base font-medium text-slate-500">/mês</span></p>
        <p className="mt-1 text-sm text-slate-500">Status: <strong className="text-slate-900">{{ authorized: 'Ativa', pending: 'Aguardando pagamento', none: 'Não assinada' }[sub.status] || sub.status}</strong>{sub.id ? ` · ${sub.id}` : ''}</p>
        <p className="mt-4 text-sm text-slate-500">Cobrança recorrente pelo Mercado Pago. Cancele quando quiser pela sua conta do Mercado Pago ou pelo nosso suporte.</p>
      </div>
    </div>
  );
}
