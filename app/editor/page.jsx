'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft, LayoutTemplate, Palette, PanelTop, Rows3, Tags, MapPinned, FileText, MessageCircle, PanelBottom, Search,
  Monitor, Tablet, Smartphone, Undo2, Redo2, Check, Loader2, ExternalLink, Rocket, MousePointerClick, X, HelpCircle,
} from 'lucide-react';
import { store } from '@/lib/store';
import { setIn, layoutById, PAGES, waLink, WAAZ } from '@/lib/data';
import { fileToDataUrl } from '@/components/app/fields';
import * as P from '@/components/app/Panels';

const TABS = [
  ['layout', 'Modelo', LayoutTemplate], ['visual', 'Visual', Palette], ['header', 'Cabeçalho', PanelTop], ['sections', 'Seções', Rows3],
  ['plans', 'Planos', Tags], ['coverage', 'Cobertura', MapPinned], ['content', 'Conteúdo', FileText], ['whatsapp', 'WhatsApp', MessageCircle],
  ['footer', 'Rodapé', PanelBottom], ['seo', 'SEO', Search],
];
const DEVICES = { desktop: ['100%', Monitor], tablet: ['820px', Tablet], mobile: ['390px', Smartphone] };

function Editor() {
  const r = useRouter();
  const q = useSearchParams();
  const [site, setSite] = useState(null);
  const [tab, setTab] = useState('layout');
  const [focusId, setFocusId] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [page, setPage] = useState('');
  const [save, setSave] = useState('saved');
  const [tip, setTip] = useState(false);
  const hist = useRef({ past: [], future: [] });
  const frame = useRef(null);
  const fileRef = useRef(null);
  const pickPath = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    const s = store.mySite();
    if (!s) return r.replace('/entrar');
    setSite(s);
    if (q.get('novo')) setTip(true);
  }, []);

  const send = useCallback((msg) => frame.current?.contentWindow?.postMessage({ wz: 1, ...msg }, window.location.origin), []);

  const commit = useCallback((next, { record = true } = {}) => {
    setSite((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      if (value === prev) return prev;
      if (record) { hist.current.past = [...hist.current.past.slice(-49), prev]; hist.current.future = []; }
      return value;
    });
    setSave('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSave('flush'), 500);
  }, []);
  const setPath = useCallback((path, value) => commit((s) => setIn(s, path, value)), [commit]);

  // grava após a pausa de digitação
  useEffect(() => {
    if (save !== 'flush' || !site) return;
    try { store.saveSite(site); setSave('saved'); } catch (e) { setSave('error'); alert(e.message); }
  }, [save, site]);
  useEffect(() => { if (site) send({ type: 'site', site }); }, [site, send]);
  useEffect(() => {
    const warn = (e) => { if (save !== 'saved') { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn);
  }, [save]);

  const undo = () => { const h = hist.current; if (!h.past.length) return; const prev = h.past.pop(); h.future.push(site); commit(prev, { record: false }); };
  const redo = () => { const h = hist.current; if (!h.future.length) return; const n = h.future.pop(); h.past.push(site); commit(n, { record: false }); };
  useEffect(() => {
    const k = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.target.closest?.('input,textarea')) return;
      if (e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || !e.data?.wz) return;
      const d = e.data;
      if (d.type === 'ready') { setSite((s) => { if (s) send({ type: 'site', site: s }); return s; }); send({ type: 'page', page }); }
      if (d.type === 'patch') setPath(d.path, d.value);
      if (d.type === 'pick') { pickPath.current = d.path; fileRef.current?.click(); }
      if (d.type === 'focus') { setTab(d.panel); setFocusId(d.id || null); }
      if (d.type === 'page') setPage(d.page);
    };
    window.addEventListener('message', onMsg); return () => window.removeEventListener('message', onMsg);
  }, [page, send, setPath]);

  async function onFile(e) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f || !pickPath.current) return;
    if (!f.type.startsWith('image/')) return alert('Envie uma imagem (PNG, JPG, SVG ou WebP).');
    const isLogo = pickPath.current === 'brand.logo';
    setPath(pickPath.current, await fileToDataUrl(f, isLogo ? 480 : 1800));
  }

  if (!site) return <div className="grid h-screen place-items-center"><Loader2 className="animate-spin text-slate-400" /></div>;
  const multi = layoutById(site.layout).type === 'multipage';
  const props = { site, set: commit, setPath };
  const panel = {
    layout: <P.LayoutPanel {...props} />, visual: <P.VisualPanel {...props} />, header: <P.HeaderPanel {...props} />, sections: <P.SectionsPanel {...props} />,
    plans: <P.PlansPanel {...props} focusId={focusId} clearFocus={() => setFocusId(null)} />, coverage: <P.CoveragePanel {...props} />, content: <P.ContentPanel {...props} />,
    whatsapp: <P.WhatsPanel {...props} />, footer: <P.FooterPanel {...props} />, seo: <P.SeoPanel {...props} />,
  }[tab];

  return (
    <div className="flex h-[100dvh] flex-col bg-slate-100 text-slate-900">
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      {/* Barra superior */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3">
        <div className="flex min-w-0 items-center gap-2">
          <a href="/painel" className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"><ArrowLeft size={17} /> <span className="hidden sm:inline">Painel</span></a>
          <span className="hidden h-6 w-px bg-slate-200 sm:block" />
          <span className="truncate text-sm font-semibold">{site.brand.name}</span>
          <span className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium md:flex ${save === 'saved' ? 'bg-emerald-50 text-emerald-700' : save === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
            {save === 'saved' ? <><Check size={12} /> Salvo</> : save === 'error' ? 'Erro ao salvar' : <><Loader2 size={12} className="animate-spin" /> Salvando</>}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {multi && (
            <select value={page} onChange={(e) => { setPage(e.target.value); send({ type: 'page', page: e.target.value }); }} className="hidden rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-medium md:block" aria-label="Página">
              {PAGES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          )}
          <div className="hidden rounded-lg bg-slate-100 p-0.5 md:flex">
            {Object.entries(DEVICES).map(([k, [, Ic]]) => <button key={k} onClick={() => setDevice(k)} aria-label={k} className={`rounded-md p-1.5 ${device === k ? 'bg-white shadow' : 'text-slate-500'}`}><Ic size={16} /></button>)}
          </div>
          <button onClick={undo} disabled={!hist.current.past.length} aria-label="Desfazer" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"><Undo2 size={17} /></button>
          <button onClick={redo} disabled={!hist.current.future.length} aria-label="Refazer" className="hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30 sm:block"><Redo2 size={17} /></button>
          <a href={`/s/${site.slug}${page ? '/' + page : ''}`} target="_blank" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 sm:flex"><ExternalLink size={15} /> Ver site</a>
          <a href="/publicar" className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"><Rocket size={15} /> {site.status === 'publicado' ? 'Publicado' : 'Publicar'}</a>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        {/* Abas */}
        <nav className="scroll-thin flex shrink-0 overflow-x-auto border-t border-slate-200 bg-white md:w-[76px] md:flex-col md:overflow-y-auto md:border-r md:border-t-0 md:py-2">
          {TABS.map(([id, label, Ic]) => (
            <button key={id} onClick={() => { setTab(id); setFocusId(null); }} className={`flex min-w-[68px] flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-semibold transition ${tab === id ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}>
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${tab === id ? 'bg-indigo-50' : ''}`}><Ic size={18} /></span>{label}
            </button>
          ))}
        </nav>
        {/* Painel */}
        <aside className="scroll-thin h-[42vh] shrink-0 overflow-y-auto border-slate-200 bg-white md:h-auto md:w-[330px] md:border-r">
          {panel}
          <div className="m-5 rounded-xl bg-slate-50 p-4 text-sm">
            <p className="flex items-center gap-1.5 font-semibold"><HelpCircle size={15} /> Precisa de ajuda?</p>
            <p className="mt-1 text-slate-600">Nossa equipe personaliza com você.</p>
            <a href={waLink(WAAZ.whatsapp, `Olá! Preciso de ajuda para personalizar o site da ${site.brand.name}.`)} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-emerald-700"><MessageCircle size={15} /> Chamar no WhatsApp</a>
          </div>
        </aside>
        {/* Prévia */}
        <main className="relative min-h-0 flex-1 overflow-auto p-3 md:p-5">
          {tip && (
            <div className="absolute left-1/2 top-6 z-10 flex w-[min(92%,520px)] -translate-x-1/2 items-start gap-3 rounded-2xl bg-slate-900 p-4 text-white shadow-2xl wz-pop">
              <MousePointerClick className="mt-0.5 shrink-0 text-cyan-300" />
              <p className="text-sm leading-relaxed"><strong>Seu site já está pronto para editar.</strong> Clique em qualquer texto para escrever, no logo para trocar e nos planos para ajustar preço e velocidade. Tudo salva sozinho.</p>
              <button onClick={() => setTip(false)} aria-label="Fechar"><X size={18} /></button>
            </div>
          )}
          <div className="mx-auto h-full overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-slate-200 transition-all duration-300" style={{ width: DEVICES[device][0], maxWidth: '100%' }}>
            <iframe ref={frame} src="/editor/canvas" title="Prévia do site" className="h-full w-full border-0" />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function Page() { return <Suspense><Editor /></Suspense>; }
