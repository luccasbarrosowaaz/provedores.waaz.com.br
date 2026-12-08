'use client';
import { useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone, ExternalLink, ArrowRight, Check, LayoutTemplate, Files } from 'lucide-react';
import { LAYOUTS, SEEDS } from '@/lib/data';
import { CoverageStandalone } from '@/components/site/Site';

const demoOf = (layoutId) => Object.values(SEEDS).find((s) => s.layout === layoutId);

// Iframe escalado: mostra o site real do provedor em tamanho reduzido.
export function ScaledFrame({ src, width = 1280, height = 800, className = '', title = 'Prévia' }) {
  const ref = useRef(null);
  const [scale, setScale] = useState(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => setScale(el.clientWidth / width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el); return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ height: height * (scale ?? 0.5) }}>
      {scale !== null && <iframe src={src} title={title} loading="lazy" className="absolute left-0 top-0 origin-top-left border-0 bg-white"
        style={{ width, height, transform: `scale(${scale})` }} />}
    </div>
  );
}

export function BrowserFrame({ url, children, dark = false }) {
  return (
    <div className={`lp-browser overflow-hidden rounded-[12px] border ${dark ? 'border-[#405064] bg-[#111e2d]' : 'border-[#bac9d4] bg-white'}`}>
      <div className={`flex items-center gap-3 border-b px-4 py-3 ${dark ? 'border-[#2b3c4e] bg-[#111e2d]' : 'border-[#dce4e9] bg-[#f3f6f8]'}`}>
        <span className="h-2.5 w-2.5 bg-[#0da2e7]" aria-hidden="true" />
        <span className={`min-w-0 flex-1 truncate rounded-md border px-3 py-1.5 text-xs ${dark ? 'border-[#33475b] bg-[#0b1421] text-[#a9b8c7]' : 'border-[#d4dfe6] bg-white text-[#637284]'}`}>{url}</span>
        <span className="lp-mono hidden items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#0da2e7] sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#20ba5a]" /> Site real</span>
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
      <BrowserFrame url={`${s.slug}.com.br`} dark>
        <div className="relative">
          {ids.map((id, k) => (
            <div key={id} className={`transition-opacity duration-700 ${k === i ? 'relative opacity-100' : 'pointer-events-none absolute inset-0 opacity-0'}`}>
              <ScaledFrame src={`/s/${id}`} height={700} title={`Site ${SEEDS[id].brand.name}`} />
            </div>
          ))}
        </div>
      </BrowserFrame>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="lp-mono mr-2 text-[9px] uppercase tracking-[0.14em] text-[#758a9e]">Navegue pelos exemplos</span>
        {ids.map((id, k) => (
          <button key={id} aria-label={`Ver exemplo ${SEEDS[id].brand.name}`} aria-pressed={k === i} onClick={() => setI(k)}
            className={`lp-mono rounded-md border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${k === i ? 'border-[#0da2e7] bg-[#0da2e7] text-[#071421]' : 'border-[#33475b] text-[#9aabbc] hover:border-[#0da2e7] hover:text-[#45c1f2]'}`}>
            {SEEDS[id].brand.name}
          </button>
        ))}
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
    <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-12">
      <div className="border-t border-[#cbd6de]">
        {LAYOUTS.map((l, index) => (
          <button key={l.id} onClick={() => setSel(l.id)} aria-pressed={sel === l.id}
            className={`w-full border-b border-l-2 px-4 py-5 text-left transition-colors ${sel === l.id ? 'border-b-[#cbd6de] border-l-[#0da2e7] bg-[#f3f6f8]' : 'border-b-[#cbd6de] border-l-transparent bg-white hover:bg-[#f8fafb]'}`}>
            <div className="flex items-center justify-between gap-3">
              <p className="lp-heading flex items-baseline gap-3 text-xl font-semibold"><span className="lp-mono text-[9px] font-medium text-[#7b8b99]">0{index + 1}</span>{l.name}</p>
              <span className={`lp-mono flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.08em] ${sel === l.id ? 'text-[#087fb6]' : 'text-[#7b8b99]'}`}>
                {l.type === 'onepage' ? <LayoutTemplate size={12} /> : <Files size={12} />}{l.type === 'onepage' ? 'One page' : 'Multipage'}
              </span>
            </div>
            <p className="mt-2 pl-7 text-sm leading-relaxed text-[#637284]">{l.summary}</p>
          </button>
        ))}
      </div>
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm leading-relaxed text-[#637284]">{L.detail}</p>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-[8px] border border-[#cbd6de] bg-[#f3f6f8] p-1">
              {[['desktop', Monitor], ['mobile', Smartphone]].map(([d, Ic]) => (
                <button key={d} aria-label={`Visualizar no ${d === 'desktop' ? 'computador' : 'celular'}`} aria-pressed={device === d} onClick={() => setDevice(d)} className={`rounded-[5px] p-2 transition-colors ${device === d ? 'bg-[#111b29] text-white' : 'text-[#637284] hover:text-[#087fb6]'}`}><Ic size={16} /></button>
              ))}
            </div>
            <a href={`/s/${demo.slug}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#cbd6de] bg-white px-3.5 py-2 text-sm font-bold text-[#334255] hover:border-[#0da2e7] hover:text-[#087fb6]">Abrir <ExternalLink size={14} /></a>
          </div>
        </div>
        {device === 'desktop' ? (
          <BrowserFrame url={`${demo.slug}.com.br`}><ScaledFrame key={sel} src={`/s/${demo.slug}`} height={760} title={`Modelo ${L.name}`} /></BrowserFrame>
        ) : (
          <div className="mx-auto w-[330px] max-w-full rounded-[2.2rem] border-[9px] border-[#111b29] bg-[#111b29] shadow-[8px_8px_0_#c5d4df]">
            <ScaledFrame key={sel + 'm'} src={`/s/${demo.slug}`} width={390} height={780} className="rounded-[1.6rem]" title={`Modelo ${L.name} no celular`} />
          </div>
        )}
        <div className="mt-6 flex justify-end">
          <a href={`/cadastro?modelo=${sel}`} className="group inline-flex items-center gap-2 rounded-[8px] bg-[#111b29] px-5 py-3 text-sm font-bold text-white hover:bg-[#087fb6]">Usar o modelo {L.name} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></a>
        </div>
      </div>
    </div>
  );
}

export function CoverageDemo() {
  return (
    <div className="rounded-[12px] border border-[#33475b] bg-[#111e2d] p-5 sm:p-7 md:p-8">
      <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#33475b] pb-5">
        <div><p className="lp-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#45c1f2]">Teste agora — é real</p><p className="mt-2 max-w-xl text-sm leading-relaxed text-[#a9b8c7]">Demonstração com a cobertura da Vértice Net: alguns bairros de São Paulo e toda Guarulhos. Tente um CEP de lá e outro de fora.</p></div>
        <span className="mt-1 hidden h-2.5 w-2.5 shrink-0 bg-[#20ba5a] sm:block" aria-label="Demonstração ativa" />
      </div>
      <CoverageStandalone site={SEEDS.vertice} dark />
      <ul className="mt-7 grid gap-x-6 gap-y-3 text-sm text-[#a9b8c7] sm:grid-cols-2">
        {['Busca o endereço pelo CEP na hora (ViaCEP)', 'Cruza com as cidades, bairros e faixas de CEP que você cadastrou', 'Mostra só os planos disponíveis naquele endereço', 'Sem cobertura? Vira lista de espera e mapa de expansão no seu CRM'].map((t) => (
          <li key={t} className="flex gap-2.5 leading-relaxed"><Check size={16} className="mt-0.5 shrink-0 text-[#45c1f2]" />{t}</li>
        ))}
      </ul>
    </div>
  );
}
