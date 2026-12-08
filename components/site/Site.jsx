'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as I from '@/lib/icons';
import { get, layoutById, PAGES, checkCoverage, lookupCep, money, formatCep, formatPhone, onlyDigits, waLink, WAAZ, norm } from '@/lib/data';
import { store } from '@/lib/store';

const Ctx = createContext({});
const useS = () => useContext(Ctx);
const stop = (e) => { e.preventDefault(); e.stopPropagation(); };

// ---------- primitivas editáveis ----------
function T({ k, as: Tag = 'span', className = '', multi }) {
  const { site, edit, patch } = useS();
  const v = get(site, k) ?? '';
  if (!edit) return <Tag className={className}>{v}</Tag>;
  return (
    <Tag key={v} className={className + ' wz-edit'} contentEditable suppressContentEditableWarning spellCheck={false}
      onClick={stop}
      onBlur={(e) => { const t = e.currentTarget.innerText.trim(); if (t !== v) patch(k, t); }}
      onKeyDown={(e) => { if (e.key === 'Enter' && !multi) { e.preventDefault(); e.currentTarget.blur(); } }}>{v}</Tag>
  );
}

function Editable({ panel, id, label, children, className = '' }) {
  const { edit, focus } = useS();
  if (!edit) return <div className={className}>{children}</div>;
  return (
    <div className={'wz-block ' + className} onClick={(e) => { if (e.target.closest('input,select,textarea,button,[contenteditable]')) return; stop(e); focus(panel, id); }}>
      <span className="wz-tag"><I.PencilLine size={12} /> {label}</span>
      {children}
    </div>
  );
}

function Icon({ name, ...p }) { const C = I[name] || I.Sparkles; return <C {...p} />; }

function A({ to = '', hash, className = '', children, onClick }) {
  const { edit, go, site, multi, base } = useS();
  if (!multi) return <a href={hash ? '#' + hash : '#'} className={className} onClick={onClick}>{children}</a>;
  const href = `${base}${to ? '/' + to : ''}${hash ? '#' + hash : ''}`;
  if (edit) return <a href="#" className={className} onClick={(e) => { stop(e); go(to); onClick?.(); }}>{children}</a>;
  return <a href={href} className={className} onClick={onClick}>{children}</a>;
}

function Logo({ light }) {
  const { site, edit, pick } = useS();
  const b = site.brand;
  const inner = b.logo
    ? <img src={b.logo} alt={b.name} className="h-9 w-auto max-w-[170px] object-contain" />
    : <span className={'flex items-center gap-2.5 text-lg font-extrabold tracking-[-0.03em] ' + (light ? 'text-white' : 'text-fg')}>
        <span className="grid h-10 w-10 place-items-center rounded-[calc(var(--r)*.45)] bg-p text-white"><I.Wifi size={18} /></span>{b.name}
      </span>;
  if (edit) return <button type="button" title="Clique para trocar o logo" onClick={(e) => { stop(e); pick('brand.logo'); }} className="wz-img relative">{inner}<span className="wz-tag"><I.ImageUp size={12} /> Trocar logo</span></button>;
  return <A className="shrink-0">{inner}</A>;
}

// ---------- tema ----------
const rgb = (hex) => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`; };
export function themeVars(t, layout = '') {
  const dark = t.mode === 'dark';
  const palettes = {
    aurora: { bg: '#09070f', bg2: '#100d18', card: '#15111f', fg: '#f7f4fb', mu: '#aaa3b5', bd: '#2c2538' },
    pulso: { bg: '#fbfcf9', bg2: '#f0f4f0', card: '#ffffff', fg: '#13211c', mu: '#5d6c65', bd: '#d9e2dc' },
    prisma: { bg: '#fcfcff', bg2: '#f2f4f9', card: '#ffffff', fg: '#12182a', mu: '#626c81', bd: '#dce1eb' },
    atlas: { bg: '#ffffff', bg2: '#f4f5f3', card: '#ffffff', fg: '#171b21', mu: '#646b73', bd: '#dedfdf' },
    nexo: { bg: '#07100c', bg2: '#0c1812', card: '#102019', fg: '#f2f7ef', mu: '#9eaea3', bd: '#22382b' },
  };
  const c = {
    p: t.primary, a: t.accent,
    bg: dark ? '#070a14' : '#ffffff', bg2: dark ? '#0c1222' : '#f5f7fb', card: dark ? '#0f1629' : '#ffffff',
    fg: dark ? '#eef1f8' : '#0b1020', mu: dark ? '#9aa3b8' : '#5a6478', bd: dark ? '#1c2440' : '#e5e8f0',
    ...(palettes[layout] || {}),
  };
  const v = { '--r': `${t.radius ?? 16}px`, '--font': `"${t.font}"` };
  for (const [k, hex] of Object.entries(c)) { v['--' + k] = hex; v['--' + k + 'c'] = rgb(hex); }
  return v;
}

// ---------- cabeçalho ----------
function navItems(site, multi) {
  if (multi) return PAGES.map((p) => ({ to: p.id, label: p.label }));
  const on = new Set(site.sections.filter((s) => s.on).map((s) => s.id));
  return [['planos', 'Planos'], ['cobertura', 'Cobertura'], ['beneficios', 'Vantagens'], ['sobre', 'Sobre'], ['faq', 'Dúvidas'], ['contato', 'Contato']]
    .filter(([id]) => on.has(id)).map(([hash, label]) => ({ hash, label }));
}

function Header() {
  const { site, multi, page, edit, focus } = useS();
  const h = site.header;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const items = navItems(site, multi);
  const clear = h.overlay && !scrolled && !open;
  const light = clear && (site.theme.mode === 'dark' || site.layout === 'aurora' || site.layout === 'nexo');
  const pos = h.overlay ? (h.sticky ? 'fixed' : 'absolute') : h.sticky ? 'sticky' : 'relative';
  const isActive = (it) => multi && it.to === page;
  const link = (it, extra = '') => (
    <A key={it.label} to={it.to} hash={it.hash} onClick={() => setOpen(false)}
      className={`text-[15px] font-medium transition hover:opacity-100 ${isActive(it) ? `opacity-100 ${light ? 'text-a' : 'text-p'}` : 'opacity-80'} ${extra}`}>{it.label}</A>
  );
  const cta = <A to={multi ? 'planos' : ''} hash={multi ? undefined : 'planos'} className="rounded-[calc(var(--r)*.55)] bg-p px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">{h.cta || 'Assine agora'}</A>;
  const textCol = light ? 'text-white' : 'text-fg';

  return (
    <div className={`${pos} inset-x-0 top-0 z-40`}>
      {h.topbar && (
        <div className="bg-p text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 text-[13px]">
            <div className="hidden items-center gap-5 sm:flex">
              <span className="flex items-center gap-1.5"><I.Phone size={14} /> {site.contact.phone}</span>
              <span className="flex items-center gap-1.5"><I.Clock size={14} /> {site.contact.hours}</span>
            </div>
            <div className="flex w-full items-center justify-between gap-5 sm:w-auto">
              <a href={site.contact.boletoUrl || '#'} className="flex items-center gap-1.5 opacity-90 hover:opacity-100"><I.Receipt size={14} /> 2ª via da fatura</a>
              <a href={site.contact.centralUrl || '#'} className="flex items-center gap-1.5 font-semibold"><I.UserRound size={14} /> Central do Assinante</a>
            </div>
          </div>
        </div>
      )}
      <header className={`transition-all duration-300 ${clear ? 'bg-transparent' : 'border-b border-bd bg-bg/90 backdrop-blur-xl'} ${textCol}`}>
        {h.menu === 'pill' ? (
          <div className="mx-auto max-w-7xl px-4 py-3">
            <div className={`flex items-center justify-between gap-4 rounded-full border px-3 py-2 pl-5 ${clear ? 'border-white/15 bg-white/10 backdrop-blur-md' : 'border-bd bg-card'}`}>
              <Logo light={light} />
              <nav className="hidden items-center gap-1 lg:flex">{items.map((it) => link(it, 'rounded-full px-3.5 py-1.5'))}</nav>
              <div className="hidden lg:block">{cta}</div>
              <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <I.X /> : <I.Menu />}</button>
            </div>
          </div>
        ) : h.menu === 'stacked' ? (
          <div className="mx-auto max-w-7xl px-5">
            <div className="flex items-center justify-between py-4 lg:justify-center"><Logo light={light} />
              <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <I.X /> : <I.Menu />}</button></div>
            <nav className="hidden items-center justify-center gap-8 border-t border-bd py-3 lg:flex">{items.map((it) => link(it))}<span className="ml-4">{cta}</span></nav>
          </div>
        ) : h.menu === 'center' ? (
          <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-5 py-4">
            <Logo light={light} />
            <nav className="hidden items-center gap-7 lg:flex">{items.map((it) => link(it))}</nav>
            <div className="flex justify-end"><span className="hidden lg:block">{cta}</span>
              <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <I.X /> : <I.Menu />}</button></div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4">
            <Logo light={light} />
            <nav className="hidden items-center gap-7 lg:flex">{items.map((it) => link(it))}<span className="ml-2">{cta}</span></nav>
            <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <I.X /> : <I.Menu />}</button>
          </div>
        )}
        {open && (
          <nav className="border-t border-bd bg-bg px-5 pb-5 pt-2 text-fg lg:hidden">
            {items.map((it) => <div key={it.label} className="border-b border-bd py-3">{link(it, 'block text-base')}</div>)}
            <div className="pt-4">{cta}</div>
          </nav>
        )}
      </header>
    </div>
  );
}

// ---------- arte decorativa ----------
function FiberArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 600 400" fill="none" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M-20 ${60 + i * 45} C 160 ${20 + i * 50}, 300 ${220 - i * 10}, 620 ${90 + i * 40}`}
          stroke={i % 2 ? 'var(--a)' : 'var(--p)'} strokeOpacity={0.35 + (i % 3) * 0.15} strokeWidth="1.6" className="wz-fiber" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
    </svg>
  );
}

// ---------- cobertura ----------
function Coverage({ variant = 'card', className = '' }) {
  const { site, edit } = useS();
  const [tab, setTab] = useState('cep');
  const [cep, setCep] = useState('');
  const [city, setCity] = useState('');
  const [bairro, setBairro] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState(null);
  const [lead, setLead] = useState(null);
  const areas = site.coverage.areas;
  const area = areas.find((a) => a.id === city);

  async function byCep(e) {
    e.preventDefault(); setErr(''); setRes(null); setLoading(true);
    try {
      const addr = await lookupCep(cep);
      const r = checkCoverage(site, addr);
      setRes({ ...r, addr });
      if (!edit) store.metric(site.id, 'checks');
    } catch (x) { setErr(x.message); } finally { setLoading(false); }
  }
  function byPlace(e) {
    e.preventDefault(); setErr('');
    if (!area) return setErr('Escolha a cidade.');
    if (area.mode === 'bairros' && !bairro) return setErr('Escolha o bairro.');
    const addr = { city: area.city, uf: area.uf, bairro: bairro || '' };
    setRes({ ...checkCoverage(site, addr), addr });
    if (!edit) store.metric(site.id, 'checks');
  }

  const dark = variant === 'hero-dark';
  const field = `w-full rounded-[calc(var(--r)*.75)] border px-4 py-3.5 text-[15px] outline-none transition focus:ring-4 focus:ring-p/15 ${dark ? 'border-white/15 bg-white/10 text-white placeholder:text-white/50 focus:border-white/40' : 'border-bd bg-bg text-fg placeholder:text-mu focus:border-p'}`;

  return (
    <div className={className}>
      <div className={`mb-3 inline-flex rounded-full p-1 text-[13px] font-semibold ${dark ? 'bg-white/10 text-white' : 'bg-bg2 text-fg'}`}>
        {[['cep', 'Por CEP', I.MapPin], ['local', 'Cidade e bairro', I.Building2]].map(([id, l, Ic]) => (
          <button key={id} type="button" onClick={() => { setTab(id); setRes(null); setErr(''); }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${tab === id ? 'bg-p text-white shadow' : 'opacity-70 hover:opacity-100'}`}><Ic size={14} />{l}</button>
        ))}
      </div>
      {tab === 'cep' ? (
        <form onSubmit={byCep} className="flex flex-col gap-2.5 sm:flex-row">
          <input inputMode="numeric" autoComplete="postal-code" aria-label="CEP" placeholder="Digite seu CEP" value={cep} onChange={(e) => setCep(formatCep(e.target.value))} className={field} />
          <button disabled={loading} className="flex shrink-0 items-center justify-center gap-2 rounded-[calc(var(--r)*.75)] bg-p px-6 py-3.5 font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
            {loading ? <I.Loader2 size={18} className="animate-spin" /> : <I.Search size={18} />} Consultar
          </button>
        </form>
      ) : (
        <form onSubmit={byPlace} className="grid gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
          <select aria-label="Cidade" value={city} onChange={(e) => { setCity(e.target.value); setBairro(''); }} className={field}>
            <option value="">Cidade</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.city} - {a.uf}</option>)}
          </select>
          {area?.mode === 'bairros' ? (
            <select aria-label="Bairro" value={bairro} onChange={(e) => setBairro(e.target.value)} className={field}>
              <option value="">Bairro</option>
              {[...area.bairros].sort().map((b) => <option key={b}>{b}</option>)}
              <option value="__outro">Meu bairro não está na lista</option>
            </select>
          ) : (
            <input aria-label="Bairro" placeholder="Bairro (opcional)" value={bairro} onChange={(e) => setBairro(e.target.value)} className={field} />
          )}
          <button className="flex items-center justify-center gap-2 rounded-[calc(var(--r)*.75)] bg-p px-6 py-3.5 font-semibold text-white hover:brightness-110"><I.Search size={18} /> Consultar</button>
        </form>
      )}
      {err && <p className={`mt-2 flex items-center gap-1.5 text-sm ${dark ? 'text-rose-300' : 'text-rose-600'}`}><I.AlertCircle size={15} />{err}</p>}
      {res && <CoverageResult res={res} dark={dark} onLead={setLead} />}
      {lead && <LeadModal {...lead} onClose={() => setLead(null)} />}
    </div>
  );
}

function CoverageResult({ res, dark, onLead }) {
  const { site } = useS();
  const where = [res.addr.bairro === '__outro' ? '' : res.addr.bairro, res.addr.city].filter(Boolean).join(', ');
  const box = `mt-4 rounded-[var(--r)] border p-5 text-left wz-pop ${dark ? 'border-white/15 bg-white/10 text-white backdrop-blur' : 'border-bd bg-card text-fg shadow-xl shadow-black/5'}`;
  if (res.status === 'ok') return (
    <div className={box}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-500"><I.CheckCircle2 size={22} /></span>
        <div><p className="font-semibold">Boa notícia! A {site.brand.name} chega em {where}.</p>
          <p className={`text-sm ${dark ? 'text-white/70' : 'text-mu'}`}>{res.addr.street ? `${res.addr.street} · ` : ''}Escolha seu plano e agende a instalação.</p></div>
      </div>
      <div className="mt-4 grid gap-2">
        {res.plans.map((p) => (
          <div key={p.id} className={`flex items-center justify-between gap-3 rounded-[calc(var(--r)*.7)] border px-4 py-3 ${dark ? 'border-white/10' : 'border-bd'}`}>
            <div className="min-w-0"><p className="font-semibold">{p.speed} {p.unit} <span className="font-normal opacity-70">· {p.name}</span></p>
              <p className="text-sm opacity-70">{money(p.price)}/mês</p></div>
            <button onClick={() => onLead({ plan: p, addr: res.addr, source: 'site-cobertura' })} className="shrink-0 rounded-full bg-p px-4 py-2 text-sm font-semibold text-white hover:brightness-110">Quero este</button>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div className={box}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-500/15 text-amber-500"><I.MapPinOff size={20} /></span>
        <div>
          <p className="font-semibold">{where ? `Ainda não chegamos em ${where}.` : 'Ainda não chegamos no seu endereço.'}</p>
          <p className={`text-sm ${dark ? 'text-white/70' : 'text-mu'}`}>
            {res.status === 'partial' ? `Já atendemos outros bairros de ${res.area.city} e estamos expandindo. ` : 'Nossa rede está crescendo. '}Deixe seu contato e avisamos assim que a fibra chegar.
          </p>
          <button onClick={() => onLead({ addr: res.addr, source: 'sem-cobertura' })} className="mt-3 inline-flex items-center gap-2 rounded-full bg-p px-4 py-2 text-sm font-semibold text-white"><I.BellRing size={15} /> Avise-me quando chegar</button>
        </div>
      </div>
    </div>
  );
}

function LeadModal({ plan, addr, source, onClose }) {
  const { site, edit } = useS();
  const [f, setF] = useState({ name: '', phone: '', email: '', cep: addr?.cep || '', number: '' });
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  const waitlist = source === 'sem-cobertura';
  async function submit(e) {
    e.preventDefault();
    if (f.name.trim().length < 3 || onlyDigits(f.phone).length < 10) return setErr('Informe nome e WhatsApp com DDD.');
    let a = addr || {};
    if (!a.city && onlyDigits(f.cep).length === 8) { try { a = await lookupCep(f.cep); } catch {} }
    let src = source;
    if (src === 'site-plano' && a.city && checkCoverage(site, a).status !== 'ok') src = 'sem-cobertura';
    if (!edit) store.addLead(site.id, {
      name: f.name.trim(), phone: f.phone, email: f.email, cep: f.cep || a.cep || '', street: a.street || '', number: f.number,
      bairro: a.bairro === '__outro' ? '' : a.bairro || '', city: a.city || '', uf: a.uf || '',
      planId: plan?.id || null, planName: plan ? `${plan.name} ${plan.speed} ${plan.unit}` : null, price: plan?.price || null, source: src,
    });
    setDone(src);
  }
  const msg = done === 'sem-cobertura' ? `Olá! Deixei meu contato no site para saber quando a ${site.brand.name} chegar no meu endereço.` : `Olá! Quero contratar o plano ${plan ? `${plan.name} ${plan.speed} ${plan.unit}` : ''} da ${site.brand.name}. Meu nome é ${f.name}.`;
  const inp = 'w-full rounded-[calc(var(--r)*.7)] border border-bd bg-bg px-4 py-3 text-[15px] text-fg outline-none focus:border-p focus:ring-4 focus:ring-p/15';
  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-black/50 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-[var(--r)] bg-card p-6 text-fg shadow-2xl wz-pop sm:rounded-[var(--r)]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-lg font-bold">{done ? 'Recebemos seu contato!' : waitlist ? 'Avise-me quando chegar' : 'Contratar plano'}</p>
            {plan && !done && <p className="text-sm text-mu">{plan.name} · {plan.speed} {plan.unit} · {money(plan.price)}/mês</p>}
          </div>
          <button onClick={onClose} aria-label="Fechar" className="rounded-full p-1 hover:bg-bg2"><I.X size={20} /></button>
        </div>
        {done ? (
          <div className="text-center">
            <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-500"><I.Check size={28} /></span>
            <p className="text-mu">{done === 'sem-cobertura' ? 'Você entrou na lista. Avisaremos assim que a fibra chegar no seu endereço.' : 'Nossa equipe vai falar com você em instantes para agendar a instalação.'}</p>
            {site.whatsapp.number && <a href={waLink(site.whatsapp.number, msg)} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 font-semibold text-white"><I.MessageCircle size={18} /> Agilizar pelo WhatsApp</a>}
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-3">
            <input className={inp} placeholder="Nome completo" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <input className={inp} placeholder="WhatsApp com DDD" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: formatPhone(e.target.value) })} />
            <input className={inp} placeholder="E-mail (opcional)" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input className={inp} placeholder="CEP" inputMode="numeric" value={f.cep} onChange={(e) => setF({ ...f, cep: formatCep(e.target.value) })} />
              <input className={inp} placeholder="Número" value={f.number} onChange={(e) => setF({ ...f, number: e.target.value })} />
            </div>
            {addr?.city && <p className="text-sm text-mu">{[addr.street, addr.bairro === '__outro' ? '' : addr.bairro, addr.city].filter(Boolean).join(', ')}</p>}
            {err && <p className="text-sm text-rose-600">{err}</p>}
            <button className="mt-1 rounded-[calc(var(--r)*.7)] bg-p py-3.5 font-semibold text-white hover:brightness-110">{waitlist ? 'Quero ser avisado' : 'Solicitar instalação'}</button>
            <p className="text-center text-xs text-mu">Seus dados são usados apenas para o atendimento da {site.brand.name}.</p>
          </form>
        )}
      </div>
    </div>
  );
}

// ---------- seções ----------
const Wrap = ({ id, alt, children, className = '' }) => (
  <section id={id} className={`scroll-mt-24 px-5 py-24 md:py-28 ${alt ? 'bg-bg2' : 'bg-bg'} ${className}`}><div className="mx-auto max-w-[1280px]">{children}</div></section>
);
const Head = ({ k, center }) => {
  const { site } = useS();
  const centered = center ?? site.layout === 'prisma';
  return (
    <div className={`mb-14 max-w-3xl ${centered ? 'mx-auto text-center' : ''}`}>
      <div className={`mb-5 h-1 w-10 bg-p ${centered ? 'mx-auto' : ''}`} />
      <T k={`content.${k}.title`} as="h2" className="block text-[2.35rem] font-extrabold leading-[1.02] tracking-[-0.045em] md:text-[3.35rem]" />
      <T k={`content.${k}.subtitle`} as="p" multi className="mt-5 block text-lg leading-relaxed text-mu" />
    </div>
  );
};

function Hero() {
  const { site, edit, pick } = useS();
  const L = site.layout;
  const img = site.content.hero.image;
  const featured = site.plans.find((p) => p.featured && p.active !== false) || site.plans[0];
  const overlayPad = site.header.overlay ? 'pt-28 md:pt-36' : 'pt-12 md:pt-20';
  const imgBtn = edit && (
    <button onClick={(e) => { stop(e); pick('content.hero.image'); }} className="absolute right-4 top-24 z-20 flex items-center gap-1.5 rounded-md bg-black/70 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/90">
      <I.ImageUp size={14} /> {img ? 'Trocar imagem de fundo' : 'Adicionar imagem de fundo'}
    </button>
  );
  const title = 'site-title block text-[2.75rem] font-extrabold leading-[.97] tracking-[-0.055em] sm:text-[3.7rem] lg:text-[4.65rem]';
  const eyebrow = (light = false) => <span className={`inline-flex items-center gap-2.5 rounded-md border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.11em] ${light ? 'border-white/20 bg-white/5 text-white' : 'border-bd bg-card text-p'}`}><I.Radio size={14} /><T k="content.hero.eyebrow" /></span>;
  const ctas = (light) => (
    <div className="mt-8 flex flex-wrap gap-3">
      <A to="planos" hash="planos" className="group inline-flex items-center gap-3 rounded-[calc(var(--r)*.7)] bg-p px-6 py-3.5 font-bold text-white transition hover:brightness-110">Ver planos <I.ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></A>
      <a href={waLink(site.whatsapp.number || site.contact.whatsapp, site.whatsapp.message)} target="_blank" rel="noopener" className={`inline-flex items-center gap-2 rounded-[calc(var(--r)*.7)] border px-6 py-3.5 font-bold ${light ? 'border-white/25 text-white hover:border-white/60' : 'border-bd bg-card hover:border-p'}`}><I.MessageCircle size={18} /> Falar no WhatsApp</a>
    </div>
  );

  if (L === 'aurora') {
    return (
      <section className={`relative min-h-[760px] overflow-hidden bg-bg px-5 pb-24 text-white ${overlayPad}`}>
        {img && <><img src={img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" /><div className="absolute inset-0 bg-bg/75" /></>}
        <div className="pointer-events-none absolute -right-48 top-20 h-[620px] w-[620px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-24 top-44 h-[380px] w-[380px] rounded-full border border-a/25" />
        <FiberArt className="pointer-events-none absolute -right-20 bottom-0 w-[900px] max-w-none opacity-35" />
        {imgBtn}
        <div className="relative mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {eyebrow(true)}
            <T k="content.hero.title" as="h1" className={title + ' mt-7 max-w-4xl lg:text-[5.25rem]'} />
            <T k="content.hero.subtitle" as="p" multi className="mt-7 block max-w-xl text-lg leading-relaxed text-white/70" />
            <Coverage variant="hero-dark" className="mt-9 max-w-2xl" />
            <Chips light />
          </div>
          <div className="hidden border-l border-white/15 pl-10 lg:col-span-4 lg:block">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-a">Fibra de ponta a ponta</p>
            <p className="mt-8 flex items-end gap-3"><span className="text-[8rem] font-extrabold leading-none tracking-[-0.08em]">{featured?.speed}</span><span className="pb-4 text-xl font-bold text-white/60">{featured?.unit}</span></p>
            <p className="mt-5 max-w-xs text-lg leading-relaxed text-white/60">Velocidade para a rotina da sua casa, sem complicar a contratação.</p>
            <div className="mt-10 border-t border-white/15 pt-5 text-sm text-white/60"><span className="mr-2 inline-block h-2 w-2 bg-a" /> Rede monitorada 24 horas</div>
          </div>
        </div>
      </section>
    );
  }

  if (L === 'nexo') {
    return (
      <section className={`relative min-h-[750px] overflow-hidden bg-bg px-5 pb-24 text-white ${overlayPad}`}>
        {img && <><img src={img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" /><div className="absolute inset-0 bg-bg/80" /></>}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-white/5 lg:block" />
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-white/10" />
        <FiberArt className="pointer-events-none absolute -right-32 top-28 w-[850px] max-w-none opacity-30" />
        {imgBtn}
        <div className="relative mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {eyebrow(true)}
            <T k="content.hero.title" as="h1" className={title + ' mt-7'} />
            <T k="content.hero.subtitle" as="p" multi className="mt-7 block max-w-xl text-lg leading-relaxed text-white/65" />
            {ctas(true)}
            <Chips light />
          </div>
          <div className="lg:col-span-5">{featured && <FeaturedCard plan={featured} />}</div>
        </div>
      </section>
    );
  }

  if (L === 'prisma') {
    return (
      <section className={`relative overflow-hidden border-b border-bd bg-bg px-5 pb-20 ${overlayPad}`}>
        <div className="pointer-events-none absolute left-1/2 top-24 h-[460px] w-[460px] -translate-x-1/2 rounded-full border border-p/10" />
        <div className="pointer-events-none absolute left-1/2 top-44 h-[280px] w-[280px] -translate-x-1/2 rounded-full border border-a/15" />
        {imgBtn}
        <div className="relative mx-auto max-w-5xl text-center">
          {eyebrow(false)}
          <T k="content.hero.title" as="h1" className={title + ' mx-auto mt-8 max-w-5xl lg:text-[4.9rem]'} />
          <T k="content.hero.subtitle" as="p" multi className="mx-auto mt-7 block max-w-2xl text-lg leading-relaxed text-mu" />
          <div className="mx-auto mt-10 max-w-3xl rounded-[calc(var(--r)*.85)] border border-bd bg-card p-5 text-left shadow-[8px_8px_0_rgb(var(--pc)/.08)] md:p-7"><Coverage /></div>
          <div className="mx-auto mt-10 grid max-w-4xl border-y border-bd sm:grid-cols-3">
            {site.plans.filter((p) => p.active !== false && p.category !== 'empresarial').slice(0, 3).map((p) => (
              <A key={p.id} to="planos" hash="planos" className={`border-b border-bd px-4 py-5 text-sm font-bold last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 ${p.featured ? 'text-p' : 'text-fg'} hover:bg-bg2`}><span className="mr-2 text-xl">{p.speed} {p.unit}</span>{money(p.price)}</A>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Pulso e Atlas: composição dividida, cada um com sua própria linguagem.
  return (
    <section className={`relative overflow-hidden px-5 pb-24 ${overlayPad} ${L === 'atlas' ? 'border-b border-bd bg-bg2' : 'bg-bg'}`}>
      {img && <><img src={img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-15" /><div className="absolute inset-0 bg-bg/80" /></>}
      {L === 'pulso' && <div className="pointer-events-none absolute bottom-0 left-0 top-0 hidden w-3 bg-p lg:block" />}
      {imgBtn}
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {eyebrow(false)}
          <T k="content.hero.title" as="h1" className={title + ' mt-7 max-w-3xl'} />
          <T k="content.hero.subtitle" as="p" multi className="mt-7 block max-w-xl text-lg leading-relaxed text-mu" />
          {ctas(false)}
          <Chips />
        </div>
        <div className="lg:col-span-5">
          {L === 'pulso' ? (
            <div className="relative rounded-[calc(var(--r)*.9)] border border-bd bg-card p-6 md:p-8" style={{ boxShadow: '9px 9px 0 color-mix(in srgb, var(--p) 12%, transparent)' }}>
              <div className="mb-5 flex items-center justify-between gap-4 border-b border-bd pb-5"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-p"><I.Radar size={17} /> Consulta de cobertura</p><span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Online</span></div>
              <T k="content.cobertura.title" as="p" className="block text-2xl font-extrabold tracking-[-0.03em]" />
              <T k="content.cobertura.subtitle" as="p" multi className="mb-6 mt-2 block text-[15px] leading-relaxed text-mu" />
              <Coverage />
            </div>
          ) : <SpeedArt plan={featured} />}
        </div>
      </div>
    </section>
  );
}

function Chips({ light }) {
  const items = [[I.Zap, 'Fibra até sua casa'], [I.Wrench, 'Instalação grátis'], [I.Headphones, 'Suporte local']];
  return (
    <div className={`mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t pt-5 text-sm ${light ? 'border-white/15 text-white/65' : 'border-bd text-mu'}`}>
      {items.map(([Ic, t]) => <span key={t} className="flex items-center gap-2"><Ic size={16} className="text-a" />{t}</span>)}
    </div>
  );
}

function FeaturedCard({ plan }) {
  return (
    <div className="relative mx-auto w-full max-w-md border border-white/20 bg-card p-7 text-white shadow-[10px_10px_0_rgba(163,230,53,.12)] md:p-8">
      <div className="absolute inset-x-0 top-0 h-1 bg-a" />
      <div className="flex items-center justify-between"><span className="rounded-md bg-a px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#102008]">{plan.badge || 'Destaque'}</span><I.Gauge className="text-a" /></div>
      <p className="mt-10 text-sm font-semibold uppercase tracking-[0.14em] text-white/50">Plano {plan.name}</p>
      <p className="mt-2 flex items-baseline gap-3"><span className="text-8xl font-extrabold tracking-[-0.07em]">{plan.speed}</span><span className="text-xl font-bold text-a">{plan.unit}</span></p>
      <ul className="mt-7 space-y-3 text-sm text-white/75">{plan.features.slice(0, 3).map((f) => <li key={f} className="flex items-center gap-2.5"><I.Check size={17} className="text-a" />{f}</li>)}</ul>
      <div className="mt-8 flex items-end justify-between gap-4 border-t border-white/15 pt-6">
        <div><p className="text-xs uppercase tracking-[0.12em] text-white/45">Mensalidade</p><p className="mt-1 text-3xl font-extrabold">{money(plan.price)}<span className="text-sm font-medium text-white/55">/mês</span></p></div>
        <A to="planos" className="rounded-md bg-a px-5 py-3 text-sm font-extrabold text-[#102008] hover:brightness-110">Assinar</A>
      </div>
    </div>
  );
}

function SpeedArt({ plan }) {
  return (
    <div className="relative min-h-[510px] overflow-hidden rounded-[calc(var(--r)*.8)] bg-[#171b21] text-white shadow-[10px_10px_0_rgb(var(--pc)/.13)]">
      <div className="flex items-center justify-between border-b border-white/15 px-6 py-4 text-[11px] font-bold uppercase tracking-[0.16em]"><span className="flex items-center gap-2"><span className="h-2 w-2 bg-a" /> Rede de alta performance</span><I.Activity size={17} className="text-a" /></div>
      <FiberArt className="absolute inset-x-0 top-20 w-full opacity-25" />
      <div className="relative px-8 py-16 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/50">Planos de até</p>
        <p className="mt-3 text-[7rem] font-extrabold leading-none tracking-[-0.075em] md:text-[8rem]">{plan?.speed}</p>
        <p className="mt-2 text-2xl font-bold text-a">{plan?.unit} <span className="font-medium text-white/60">de fibra óptica</span></p>
      </div>
      <div className="absolute bottom-0 left-0 right-0 grid grid-cols-3 border-t border-white/15 bg-white/5 text-center text-xs sm:text-sm">
        {[[I.Download, 'Download'], [I.Upload, 'Upload'], [I.Activity, 'Baixa latência']].map(([Ic, label]) => <span key={label} className="flex flex-col items-center gap-2 border-r border-white/10 px-2 py-5 last:border-r-0"><Ic size={17} className="text-a" />{label}</span>)}
      </div>
    </div>
  );
}

function CoverageSection({ full }) {
  const { site } = useS();
  return (
    <Wrap id="cobertura" alt>
      <Editable panel="coverage" label="Editar áreas de cobertura">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-p"><I.MapPinned size={18} /> Onde a fibra chega</span>
            <T k="content.cobertura.title" as="h2" className="mt-6 block text-[2.35rem] font-extrabold leading-[1.02] tracking-[-0.045em] md:text-[3.35rem]" />
            <T k="content.cobertura.subtitle" as="p" multi className="mt-5 block text-lg leading-relaxed text-mu" />
            <div className="mt-8 flex flex-wrap gap-2">
              {site.coverage.areas.map((a) => <span key={a.id} className="rounded-md border border-bd bg-card px-3 py-2 text-sm font-semibold"><I.MapPin size={13} className="mr-1.5 inline text-p" />{a.city} - {a.uf}</span>)}
            </div>
          </div>
          <div className="rounded-[calc(var(--r)*.85)] border border-bd bg-card p-6 md:p-8 lg:col-span-7" style={{ boxShadow: '8px 8px 0 color-mix(in srgb, var(--p) 8%, transparent)' }}><Coverage /></div>
        </div>
        {full && <div className="mt-14 grid border-t border-bd md:grid-cols-2">{site.coverage.areas.map((a) => <div key={a.id} className="border-b border-bd py-6 md:odd:pr-8 md:even:border-l md:even:pl-8"><p className="flex items-center gap-2 text-xl font-extrabold"><I.MapPin size={19} className="text-p" />{a.city} - {a.uf}</p><p className="mt-3 text-sm leading-relaxed text-mu">{a.mode === 'all' ? 'Cidade inteira atendida.' : a.bairros.join(' · ')}</p></div>)}</div>}
      </Editable>
    </Wrap>
  );
}

function Plans({ limit }) {
  const { site, edit, focus } = useS();
  const active = site.plans.filter((p) => p.active !== false);
  const cats = [...new Set(active.map((p) => p.category || 'residencial'))];
  const [cat, setCat] = useState(cats[0]);
  const [lead, setLead] = useState(null);
  let list = active.filter((p) => (p.category || 'residencial') === cat);
  if (limit) list = list.slice(0, limit);
  return (
    <Wrap id="planos">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><Head k="planos" center={false} />
        {cats.length > 1 && <div className="mb-14 inline-flex self-start rounded-lg border border-bd bg-bg2 p-1 md:self-auto">{cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-md px-5 py-2.5 text-sm font-bold capitalize transition ${cat === c ? 'bg-fg text-bg' : 'text-mu hover:text-fg'}`}>{c}</button>)}</div>}
      </div>
      <div className={`mx-auto grid items-stretch gap-6 ${list.length >= 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'max-w-4xl md:grid-cols-2'}`}>
        {list.map((p) => (
          <div key={p.id} onClick={edit ? (e) => { stop(e); focus('plans', p.id); } : undefined}
            style={p.featured ? { boxShadow: '8px 8px 0 color-mix(in srgb, var(--a) 24%, transparent)' } : undefined}
            className={`relative flex flex-col rounded-[calc(var(--r)*.85)] border p-7 transition md:p-8 ${edit ? 'wz-block cursor-pointer' : 'hover:-translate-y-1'} ${p.featured ? 'border-p bg-p text-white' : 'border-bd bg-card text-fg'}`}>
            {edit && <span className="wz-tag"><I.PencilLine size={12} /> Editar plano</span>}
            {p.badge && <span className={`absolute -top-3 left-7 rounded-md px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] ${p.featured ? 'bg-a text-[#11180d]' : 'bg-fg text-bg'}`}>{p.badge}</span>}
            <div className="flex items-center justify-between"><p className={`font-bold uppercase tracking-[0.1em] ${p.featured ? 'text-white/70' : 'text-mu'}`}>{p.name}</p><I.Wifi size={20} className={p.featured ? 'text-white/60' : 'text-p'} /></div>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-7xl font-extrabold tracking-[-0.065em]">{p.speed}</span><span className={`text-lg font-bold ${p.featured ? 'text-white/75' : 'text-p'}`}>{p.unit}</span></p>
            <ul className="mt-8 flex-1 space-y-3.5 text-[15px]">{p.features.map((f) => <li key={f} className="flex gap-2.5 leading-relaxed"><I.Check size={18} className={`mt-0.5 shrink-0 ${p.featured ? 'text-white' : 'text-p'}`} />{f}</li>)}</ul>
            <div className={`mt-8 border-t pt-6 ${p.featured ? 'border-white/25' : 'border-bd'}`}>
              <p className="text-3xl font-extrabold tracking-[-0.04em]">{money(p.price)}<span className={`text-sm font-medium ${p.featured ? 'text-white/65' : 'text-mu'}`}>/mês</span></p>
              <button onClick={edit ? undefined : () => setLead({ plan: p, source: 'site-plano' })} className={`group mt-5 flex w-full items-center justify-between rounded-[calc(var(--r)*.6)] px-5 py-3.5 font-bold transition ${p.featured ? 'bg-white text-[#111827] hover:bg-white/90' : 'bg-fg text-bg hover:bg-p hover:text-white'}`}>Contratar agora <I.ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></button>
            </div>
          </div>
        ))}
        {edit && <button onClick={(e) => { stop(e); focus('plans', 'new'); }} className="grid min-h-[300px] place-items-center rounded-[calc(var(--r)*.85)] border-2 border-dashed border-bd text-mu hover:border-p hover:text-p"><span className="flex flex-col items-center gap-2 font-semibold"><I.Plus /> Adicionar plano</span></button>}
      </div>
      {lead && <LeadModal {...lead} onClose={() => setLead(null)} />}
    </Wrap>
  );
}

function Benefits() {
  const { site } = useS();
  return (
    <Wrap id="beneficios" alt>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5"><Head k="beneficios" center={false} /></div>
        <Editable panel="content" id="beneficios" label="Ícones e itens" className="lg:col-span-7">
          <div className="grid border-t border-bd sm:grid-cols-2 sm:gap-x-10">
            {site.content.beneficios.items.map((b, i) => (
              <div key={i} className="group border-b border-bd py-7">
                <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[0.14em] text-p">0{i + 1}</span><Icon name={b.icon} size={24} strokeWidth={1.6} className="text-p" /></div>
                <T k={`content.beneficios.items.${i}.title`} as="h3" className="mt-6 block text-2xl font-extrabold tracking-[-0.03em]" />
                <T k={`content.beneficios.items.${i}.text`} as="p" multi className="mt-3 block text-[15px] leading-relaxed text-mu" />
              </div>
            ))}
          </div>
        </Editable>
      </div>
    </Wrap>
  );
}

function About() {
  const { site } = useS();
  return (
    <Wrap id="sobre">
      <div className="grid items-start gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-5 h-1 w-10 bg-p" />
          <T k="content.sobre.title" as="h2" className="block max-w-3xl text-[2.35rem] font-extrabold leading-[1.02] tracking-[-0.045em] md:text-[3.35rem]" />
          <T k="content.sobre.text" as="p" multi className="mt-6 block max-w-2xl text-lg leading-relaxed text-mu" />
        </div>
        <div className="grid grid-cols-3 gap-5 lg:col-span-5">
          {site.content.sobre.stats.map((s, i) => (
            <div key={i} className="border-t-2 border-p pt-5">
              <T k={`content.sobre.stats.${i}.n`} as="p" className="block text-3xl font-extrabold tracking-[-0.05em] text-p md:text-4xl" />
              <T k={`content.sobre.stats.${i}.l`} as="p" className="mt-3 block text-sm leading-snug text-mu" />
            </div>
          ))}
        </div>
      </div>
    </Wrap>
  );
}

function Faq() {
  const { site, edit } = useS();
  const [open, setOpen] = useState(0);
  return (
    <Wrap id="faq" alt>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4"><Head k="faq" center={false} /></div>
        <Editable panel="content" id="faq" label="Perguntas" className="lg:col-span-8">
          <div className="border-t border-bd">
            {site.content.faq.items.map((f, i) => (
              <div key={i} className="border-b border-bd">
                <button onClick={() => setOpen(open === i ? -1 : i)} className={`flex w-full items-center justify-between gap-5 py-6 text-left text-lg font-bold ${open === i ? 'text-p' : ''}`}>
                  <span className="flex gap-4"><span className="pt-1 text-[10px] tracking-[0.12em] text-p">0{i + 1}</span><T k={`content.faq.items.${i}.q`} /></span>
                  <I.ChevronDown size={20} className={`shrink-0 transition ${open === i || edit ? 'rotate-180' : ''}`} />
                </button>
                {(open === i || edit) && <T k={`content.faq.items.${i}.a`} as="p" multi className="block max-w-2xl pb-6 pl-9 leading-relaxed text-mu" />}
              </div>
            ))}
          </div>
        </Editable>
      </div>
    </Wrap>
  );
}

function Cta() {
  const { site } = useS();
  return (
    <section className="bg-bg px-5 py-20 md:py-24">
      <div className="relative mx-auto max-w-[1280px] overflow-hidden rounded-[calc(var(--r)*.85)] bg-p px-7 py-12 text-white md:px-14 md:py-16">
        <div className="absolute bottom-0 right-0 top-0 hidden w-1/3 border-l border-white/15 lg:block" />
        <I.Wifi className="absolute -bottom-16 -right-10 h-64 w-64 text-white/10" strokeWidth={1} />
        <div className="relative grid items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-8"><p className="mb-5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">Conexão boa começa aqui</p><T k="content.cta.title" as="h2" className="block text-[2.4rem] font-extrabold leading-[1.02] tracking-[-0.045em] md:text-[3.4rem]" /><T k="content.cta.subtitle" as="p" className="mt-4 block max-w-xl text-lg text-white/75" /></div>
          <div className="md:col-span-4 md:flex md:justify-end"><a href={waLink(site.whatsapp.number || site.contact.whatsapp, site.whatsapp.message)} target="_blank" rel="noopener" className="group inline-flex shrink-0 items-center gap-3 rounded-[calc(var(--r)*.6)] bg-white px-6 py-4 font-extrabold text-[#111827] hover:bg-white/90"><I.MessageCircle size={19} /> Chamar no WhatsApp <I.ArrowUpRight size={17} /></a></div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { site } = useS();
  const c = site.contact;
  const [lead, setLead] = useState(null);
  const items = [
    [I.MessageCircle, 'WhatsApp', formatPhone(c.whatsapp), waLink(c.whatsapp, site.whatsapp.message)],
    [I.Phone, 'Telefone', c.phone, `tel:${onlyDigits(c.phone)}`],
    [I.Mail, 'E-mail', c.email, `mailto:${c.email}`],
    [I.MapPin, 'Endereço', c.address, `https://maps.google.com/?q=${encodeURIComponent(c.address)}`],
  ];
  return (
    <Wrap id="contato">
      <div className="grid gap-12 lg:grid-cols-12"><div className="lg:col-span-4"><Head k="contato" center={false} /><button onClick={() => setLead({ source: 'contato' })} className="rounded-[calc(var(--r)*.6)] border border-bd px-5 py-3 text-sm font-bold hover:border-p hover:text-p">Prefere que a gente ligue?</button></div>
        <Editable panel="content" id="contato" label="Dados de contato" className="lg:col-span-8">
          <div className="grid border-t border-bd sm:grid-cols-2">
            {items.map(([Ic, l, v, href]) => (
              <a key={l} href={href} target="_blank" rel="noopener" className="group border-b border-bd py-7 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                <div className="flex items-center justify-between"><Ic size={23} className="text-p" /><I.ArrowUpRight size={18} className="text-mu transition group-hover:text-p" /></div>
                <p className="mt-7 text-xs font-bold uppercase tracking-[0.12em] text-mu">{l}</p>
                <p className="mt-2 break-words text-lg font-extrabold">{v}</p>
              </a>
            ))}
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-mu"><I.Clock size={16} className="text-p" /> {c.hours}</p>
        </Editable>
      </div>
      {lead && <LeadModal {...lead} onClose={() => setLead(null)} />}
    </Wrap>
  );
}

function Footer() {
  const { site, multi } = useS();
  const c = site.contact;
  const year = new Date().getFullYear();
  const soc = [[I.Instagram, c.social?.instagram], [I.Facebook, c.social?.facebook], [I.Youtube, c.social?.youtube]].filter(([, u]) => u);
  return (
    <footer className="border-t border-bd bg-bg2 px-5 pt-16">
      <Editable panel="footer" label="Rodapé" className="mx-auto max-w-7xl">
        <div className="grid gap-10 pb-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <T k="footer.text" as="p" multi className="mt-4 block max-w-sm text-[15px] leading-relaxed text-mu" />
            {soc.length > 0 && <div className="mt-5 flex gap-2">{soc.map(([Ic, u], i) => <a key={i} href={u} target="_blank" rel="noopener" className="grid h-10 w-10 place-items-center rounded-full border border-bd hover:border-p hover:text-p"><Ic size={18} /></a>)}</div>}
          </div>
          <div><p className="mb-4 font-semibold">Navegação</p><ul className="space-y-2.5 text-[15px] text-mu">{navItems(site, multi).map((it) => <li key={it.label}><A to={it.to} hash={it.hash} className="hover:text-fg">{it.label}</A></li>)}</ul></div>
          <div><p className="mb-4 font-semibold">Assinante</p><ul className="space-y-2.5 text-[15px] text-mu">
            <li><a href={c.centralUrl || '#'} className="hover:text-fg">Central do Assinante</a></li>
            <li><a href={c.boletoUrl || '#'} className="hover:text-fg">2ª via da fatura</a></li>
            <li><a href={waLink(c.whatsapp, 'Preciso de suporte técnico.')} target="_blank" rel="noopener" className="hover:text-fg">Suporte técnico</a></li></ul></div>
          <div><p className="mb-4 font-semibold">Contato</p><ul className="space-y-2.5 text-[15px] text-mu"><li>{c.phone}</li><li className="break-words">{c.email}</li><li>{c.address}</li></ul></div>
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-bd py-6 text-sm text-mu md:flex-row">
          <p>© {year} {site.brand.name}. Todos os direitos reservados.{c.cnpj ? ` CNPJ ${c.cnpj}` : ''}</p>
          <a href={WAAZ.lp} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-fg">Desenvolvido por <strong className="font-bold tracking-wide">WAAZ</strong></a>
        </div>
      </Editable>
    </footer>
  );
}

function WhatsFloat() {
  const { site, edit, focus } = useS();
  const w = site.whatsapp;
  if (!w.enabled || !w.number) return null;
  return (
    <a href={edit ? '#' : waLink(w.number, w.message)} target="_blank" rel="noopener" aria-label="Fale conosco pelo WhatsApp"
      onClick={edit ? (e) => { stop(e); focus('whatsapp'); } : undefined}
      className={`fixed bottom-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-xl shadow-black/20 transition hover:scale-105 ${w.position === 'left' ? 'left-5' : 'right-5'}`}>
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-25" />
      <svg viewBox="0 0 32 32" className="relative h-7 w-7 fill-current" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.2 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.4 9.8 10.1 5.1 16 5.1s10.6 4.7 10.6 10.5S21.8 26.2 16 26.2zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 2.1.9 2.9.9 4 .8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" /></svg>
    </a>
  );
}

function PageTitle({ title, text }) {
  return (
    <section className={`border-b border-bd px-5 pb-16 ${useS().site.header.overlay ? 'pt-36' : 'pt-16'} bg-bg2`}>
      <div className="mx-auto max-w-[1280px]">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-mu"><A className="hover:text-fg">Início</A><I.ChevronRight size={14} />{title}</p>
        <h1 className="mt-6 text-[2.8rem] font-extrabold leading-none tracking-[-0.05em] md:text-[4.2rem]">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mu">{text}</p>}
      </div>
    </section>
  );
}

const SECTION = { hero: Hero, cobertura: CoverageSection, planos: Plans, beneficios: Benefits, sobre: About, faq: Faq, cta: Cta, contato: Contact };

function Body() {
  const { site, multi, page } = useS();
  const on = (id) => site.sections.find((s) => s.id === id)?.on;
  if (!multi) return site.sections.filter((s) => s.on).map((s) => { const C = SECTION[s.id]; return C ? <C key={s.id} /> : null; });
  const L = site.layout;
  if (page === 'planos') return <><PageTitle title="Planos" text={site.content.planos.subtitle} /><Plans /><Faq /><Cta /></>;
  if (page === 'cobertura') return <><PageTitle title="Cobertura" text={site.content.cobertura.subtitle} /><CoverageSection full /><Cta /></>;
  if (page === 'empresa') return <><PageTitle title="Empresa" /><About /><Benefits /><Cta /></>;
  if (page === 'contato') return <><PageTitle title="Contato" text={site.content.contato.subtitle} /><Contact /><Faq /></>;
  return (
    <>
      <Hero />
      {L === 'atlas' && on('cobertura') && <CoverageSection />}
      {on('planos') && <Plans limit={3} />}
      {L === 'nexo' && on('cobertura') && <CoverageSection />}
      {on('beneficios') && <Benefits />}
      {on('cta') && <Cta />}
    </>
  );
}

export default function Site({ site, edit = false, page = '', base, patch, pick, focus, go }) {
  const multi = layoutById(site.layout).type === 'multipage';
  const value = useMemo(() => ({
    site, edit, page: multi ? page : '', multi, base: base ?? `/s/${site.slug}`,
    patch: patch || (() => {}), pick: pick || (() => {}), focus: focus || (() => {}), go: go || (() => {}),
  }), [site, edit, page, multi, base, patch, pick, focus, go]);
  return (
    <Ctx.Provider value={value}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(site.theme.font)}:wght@400;500;600;700;800&display=swap`} />
      <div style={{ ...themeVars(site.theme, site.layout), fontFamily: 'var(--font), system-ui, sans-serif' }} className={`site-shell site-${site.layout} min-h-screen bg-bg text-fg antialiased [color-scheme:light]`}>
        <Header />
        <main><Body /></main>
        <Footer />
        <WhatsFloat />
      </div>
    </Ctx.Provider>
  );
}

// Consulta de cobertura isolada (usada na landing page de vendas como demonstração real).
export function CoverageStandalone({ site, dark }) {
  const value = { site, edit: false, page: '', multi: false, base: '', patch() {}, pick() {}, focus() {}, go() {} };
  return (
    <Ctx.Provider value={value}>
      <div style={{ ...themeVars(site.theme, site.layout) }} className="text-fg"><Coverage variant={dark ? 'hero-dark' : 'card'} /></div>
    </Ctx.Provider>
  );
}
