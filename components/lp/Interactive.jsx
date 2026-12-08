'use client';
import { useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone, ExternalLink, ArrowRight, Check, LayoutTemplate, Files } from 'lucide-react';
import { LAYOUTS, SEEDS } from '@/lib/data';
import { CoverageStandalone } from '@/components/site/Site';

const demoOf = (layoutId) => Object.values(SEEDS).find((s) => s.layout === layoutId);

// Iframe escalado: mostra o site real do provedor em tamanho reduzido.
export function ScaledFrame({ src, width = 1280, height = 800, className = '', title = 'Prévia' }) {
  const ref = useRef(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width));
    ro.observe(el); return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ height: height * scale }}>
      <iframe src={src} title={title} loading="lazy" className="absolute left-0 top-0 origin-top-left border-0 bg-white"
        style={{ width, height, transform: `scale(${scale})` }} />
    </div>
  );
}

export function BrowserFrame({ url, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,.35)]">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-xs text-slate-500 ring-1 ring-slate-200">{url}</span>
      </div>
      {children}
    </div>
  );
}

export function HeroPreview() {
  const ids = ['vertice', 'lumen', 'nexo'];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % ids.length), 6000); return () => clearInterval(t); }, []);
  const s = SEEDS[ids[i]];
  return (
    <div className="relative">
      <BrowserFrame url={`${s.slug}.com.br`}>
        <div className="relative">
          {ids.map((id, k) => (
            <div key={id} className={`transition-opacity duration-700 ${k === i ? 'relative opacity-100' : 'pointer-events-none absolute inset-0 opacity-0'}`}>
              <ScaledFrame src={`/s/${id}`} height={760} title={`Site ${SEEDS[id].brand.name}`} />
            </div>
          ))}
        </div>
      </BrowserFrame>
      <div className="mt-4 flex justify-center gap-2">
        {ids.map((id, k) => <button key={id} aria-label={SEEDS[id].brand.name} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-8 bg-indigo-600' : 'w-3 bg-slate-300'}`} />)}
      </div>
    </div>
  );
}

export function LayoutGallery() {
  const [sel, setSel] = useState('aurora');
  const [device, setDevice] = useState('desktop');
  const L = LAYOUTS.find((l) => l.id === sel);
  const demo = demoOf(sel);
  return (
    <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
      <div className="space-y-2.5">
        {LAYOUTS.map((l) => (
          <button key={l.id} onClick={() => setSel(l.id)}
            className={`w-full rounded-2xl border p-4 text-left transition ${sel === l.id ? 'border-indigo-600 bg-white shadow-lg shadow-indigo-600/10 ring-1 ring-indigo-600' : 'border-slate-200 bg-white/60 hover:border-slate-300'}`}>
            <div className="flex items-center justify-between">
              <p className="font-semibold">{l.name}</p>
              <span className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${l.type === 'onepage' ? 'bg-cyan-50 text-cyan-700' : 'bg-violet-50 text-violet-700'}`}>
                {l.type === 'onepage' ? <LayoutTemplate size={12} /> : <Files size={12} />}{l.type === 'onepage' ? 'One page' : 'Multipage'}
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{l.summary}</p>
          </button>
        ))}
      </div>
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-sm text-slate-600">{L.detail}</p>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-slate-100 p-1">
              {[['desktop', Monitor], ['mobile', Smartphone]].map(([d, Ic]) => (
                <button key={d} aria-label={d} onClick={() => setDevice(d)} className={`rounded-full p-2 ${device === d ? 'bg-white shadow' : 'text-slate-500'}`}><Ic size={16} /></button>
              ))}
            </div>
            <a href={`/s/${demo.slug}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold hover:bg-slate-50">Abrir <ExternalLink size={14} /></a>
          </div>
        </div>
        {device === 'desktop' ? (
          <BrowserFrame url={`${demo.slug}.com.br`}><ScaledFrame key={sel} src={`/s/${demo.slug}`} height={820} title={`Modelo ${L.name}`} /></BrowserFrame>
        ) : (
          <div className="mx-auto w-[330px] rounded-[2.6rem] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
            <ScaledFrame key={sel + 'm'} src={`/s/${demo.slug}`} width={390} height={780} className="rounded-[2rem]" title={`Modelo ${L.name} no celular`} />
          </div>
        )}
        <div className="mt-4 flex justify-end">
          <a href={`/cadastro?modelo=${sel}`} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800">Usar o modelo {L.name} <ArrowRight size={16} /></a>
        </div>
      </div>
    </div>
  );
}

export function CoverageDemo() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur md:p-8">
      <p className="mb-1 text-sm font-semibold text-cyan-300">Teste agora, é real</p>
      <p className="mb-5 text-white/70">Demonstração com a cobertura da Vértice Net: alguns bairros de São Paulo e toda Guarulhos. Tente um CEP de lá e outro de fora.</p>
      <CoverageStandalone site={SEEDS.vertice} dark />
      <ul className="mt-6 space-y-2 text-sm text-white/70">
        {['Busca o endereço pelo CEP na hora (ViaCEP)', 'Cruza com as cidades, bairros e faixas de CEP que você cadastrou', 'Mostra só os planos disponíveis naquele endereço', 'Sem cobertura? Vira lista de espera e mapa de expansão no seu CRM'].map((t) => (
          <li key={t} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-emerald-400" />{t}</li>
        ))}
      </ul>
    </div>
  );
}
