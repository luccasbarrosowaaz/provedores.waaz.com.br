'use client';
import { useEffect, useState } from 'react';
import { Check, Files, LayoutTemplate, Plus, ImageUp, Trash2, Search, Loader2, Eye, EyeOff, Star } from 'lucide-react';
import { LAYOUTS, layoutById, FONTS, BENEFIT_ICONS, SECTION_LABELS, uid, checkCoverage, lookupCep, formatCep, onlyDigits, money } from '@/lib/data';
import { Text, Toggle, Segmented, RowActions, Section, Field, inpCls, move } from './fields';

const PRESETS = [['#4f46e5', '#06b6d4'], ['#6d28d9', '#22d3ee'], ['#0f766e', '#f59e0b'], ['#2563eb', '#f43f5e'], ['#b91c1c', '#0ea5e9'], ['#16a34a', '#a3e635'], ['#ea580c', '#0f172a'], ['#0f172a', '#22c55e']];

export function LayoutPanel({ site, set }) {
  return (
    <Section title="Modelo do site" desc="Trocar de modelo mantém textos, planos e cobertura.">
      {LAYOUTS.map((l) => (
        <button key={l.id} onClick={() => set((s) => ({ ...s, layout: l.id, header: { ...s.header, ...l.header } }))}
          className={`w-full rounded-xl border p-3.5 text-left transition ${site.layout === l.id ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}>
          <span className="flex items-center justify-between">
            <span className="font-semibold">{l.name}</span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">{l.type === 'onepage' ? <LayoutTemplate size={12} /> : <Files size={12} />}{l.type === 'onepage' ? 'One page' : 'Multipage'}</span>
          </span>
          <span className="mt-1 block text-[13px] leading-snug text-slate-600">{l.summary}</span>
        </button>
      ))}
    </Section>
  );
}

export function VisualPanel({ site, setPath }) {
  const t = site.theme;
  return (
    <>
      <Section title="Cores">
        <div className="grid grid-cols-4 gap-2">
          {PRESETS.map(([p, a]) => (
            <button key={p + a} onClick={() => { setPath('theme.primary', p); setPath('theme.accent', a); }} aria-label={`Paleta ${p}`}
              className={`flex h-10 overflow-hidden rounded-lg ring-offset-2 ${t.primary === p && t.accent === a ? 'ring-2 ring-indigo-600' : 'ring-1 ring-slate-200'}`}>
              <span className="flex-[2]" style={{ background: p }} /><span className="flex-1" style={{ background: a }} />
            </button>
          ))}
        </div>
        {[['theme.primary', 'Cor principal'], ['theme.accent', 'Cor de destaque']].map(([k, l]) => (
          <Field key={k} label={l}>
            <div className="flex gap-2">
              <input type="color" value={k === 'theme.primary' ? t.primary : t.accent} onChange={(e) => setPath(k, e.target.value)} className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1" />
              <input className={inpCls} value={k === 'theme.primary' ? t.primary : t.accent} onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && setPath(k, e.target.value)} />
            </div>
          </Field>
        ))}
        <Field label="Fundo"><Segmented value={t.mode} onChange={(v) => setPath('theme.mode', v)} options={[['light', 'Claro'], ['dark', 'Escuro']]} /></Field>
      </Section>
      <Section title="Tipografia e formas">
        <Field label="Fonte">
          <select className={inpCls} value={t.font} onChange={(e) => setPath('theme.font', e.target.value)}>{FONTS.map((f) => <option key={f}>{f}</option>)}</select>
        </Field>
        <Field label={`Arredondamento: ${t.radius}px`}>
          <input type="range" min="0" max="28" value={t.radius} onChange={(e) => setPath('theme.radius', Number(e.target.value))} className="w-full accent-indigo-600" />
        </Field>
      </Section>
      <Section title="Logo e marca">
        <Text label="Nome do provedor" value={site.brand.name} onChange={(v) => setPath('brand.name', v)} />
        <p className="text-xs text-slate-500">Para trocar o logo, clique nele na prévia ao lado.</p>
        {site.brand.logo && <button onClick={() => setPath('brand.logo', null)} className="flex items-center gap-1.5 text-sm font-medium text-rose-600"><Trash2 size={14} /> Remover logo enviado</button>}
        {site.content.hero.image && <button onClick={() => setPath('content.hero.image', null)} className="flex items-center gap-1.5 text-sm font-medium text-rose-600"><Trash2 size={14} /> Remover imagem de fundo</button>}
      </Section>
    </>
  );
}

export function HeaderPanel({ site, setPath }) {
  const h = site.header;
  return (
    <Section title="Cabeçalho" desc="Combine como quiser. Cada modelo já vem com uma combinação sugerida.">
      <Field label="Posição do menu">
        <Segmented value={h.menu} onChange={(v) => setPath('header.menu', v)} options={[['inline', 'Na linha'], ['center', 'Centro'], ['stacked', 'Embaixo'], ['pill', 'Cápsula']]} />
      </Field>
      <Toggle label="Cabeçalho fixo" hint="Acompanha a rolagem da página" checked={h.sticky} onChange={(v) => setPath('header.sticky', v)} />
      <Toggle label="Sobreposto ao destaque" hint="Transparente no topo, ganha fundo ao rolar" checked={h.overlay} onChange={(v) => setPath('header.overlay', v)} />
      <Toggle label="Barra de atendimento" hint="Telefone, 2ª via e Central do Assinante" checked={h.topbar} onChange={(v) => setPath('header.topbar', v)} />
      <Text label="Texto do botão" value={h.cta} onChange={(v) => setPath('header.cta', v)} />
    </Section>
  );
}

export function SectionsPanel({ site, set }) {
  const multi = layoutById(site.layout).type === 'multipage';
  const list = site.sections;
  const upd = (fn) => set((s) => ({ ...s, sections: fn(s.sections) }));
  return (
    <Section title="Seções da página" desc={multi ? 'No modelo multipage, as seções ligadas aparecem nas páginas correspondentes.' : 'Ligue, desligue e reordene. A ordem vale para a página inteira.'}>
      {list.map((sec, i) => (
        <div key={sec.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
          <button onClick={() => upd((l) => l.map((x) => (x.id === sec.id ? { ...x, on: !x.on } : x)))} className={`flex items-center gap-2 text-sm font-medium ${sec.on ? 'text-slate-800' : 'text-slate-400 line-through'}`} disabled={sec.id === 'hero'}>
            {sec.on ? <Eye size={15} /> : <EyeOff size={15} />}{SECTION_LABELS[sec.id]}
          </button>
          {!multi && <RowActions onUp={i > 1 ? () => upd((l) => move(l, i, -1)) : null} onDown={i > 0 && i < list.length - 1 ? () => upd((l) => move(l, i, 1)) : null} />}
        </div>
      ))}
    </Section>
  );
}

export function PlansPanel({ site, set, focusId, clearFocus }) {
  const [open, setOpen] = useState(focusId);
  const plans = site.plans;
  const upd = (fn) => set((s) => ({ ...s, plans: fn(s.plans) }));
  const add = () => {
    const p = { id: uid(), name: 'Novo plano', speed: 300, unit: 'Mega', price: 79.9, category: 'residencial', badge: '', featured: false, active: true, features: ['Wi-Fi incluso', 'Instalação grátis'], cities: [] };
    upd((l) => [...l, p]); setOpen(p.id);
  };
  useEffect(() => {
    if (focusId === 'new') { add(); clearFocus(); } else if (focusId) setOpen(focusId);
  }, [focusId]);
  const pu = (id, k, v) => upd((l) => l.map((p) => (p.id === id ? { ...p, [k]: v } : p)));
  return (
    <Section title={`Planos (${plans.length})`} desc="Clique num plano na prévia para editá-lo aqui.">
      {plans.map((p, i) => (
        <div key={p.id} className={`rounded-xl border ${open === p.id ? 'border-indigo-300 bg-indigo-50/30' : 'border-slate-200'}`}>
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <button onClick={() => setOpen(open === p.id ? null : p.id)} className="min-w-0 flex-1 text-left">
              <span className={`flex items-center gap-1.5 truncate text-sm font-semibold ${p.active === false ? 'text-slate-400' : ''}`}>{p.featured && <Star size={13} className="fill-amber-400 text-amber-400" />}{p.name} · {p.speed} {p.unit}</span>
              <span className="text-xs text-slate-500">{money(p.price)} · {p.category}{p.active === false ? ' · oculto' : ''}</span>
            </button>
            <RowActions onUp={i > 0 ? () => upd((l) => move(l, i, -1)) : null} onDown={i < plans.length - 1 ? () => upd((l) => move(l, i, 1)) : null}
              onCopy={() => upd((l) => [...l.slice(0, i + 1), { ...p, id: uid(), name: p.name + ' (cópia)', featured: false }, ...l.slice(i + 1)])}
              onDelete={() => confirm(`Excluir o plano ${p.name}?`) && upd((l) => l.filter((x) => x.id !== p.id))} />
          </div>
          {open === p.id && (
            <div className="space-y-3 border-t border-slate-200 p-3">
              <Text label="Nome" value={p.name} onChange={(v) => pu(p.id, 'name', v)} />
              <div className="grid grid-cols-[1fr_110px] gap-2">
                <Text label="Velocidade" type="number" value={p.speed} onChange={(v) => pu(p.id, 'speed', Number(v))} />
                <Field label="Unidade"><Segmented value={p.unit} onChange={(v) => pu(p.id, 'unit', v)} options={[['Mega', 'Mega'], ['Giga', 'Giga']]} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Text label="Preço mensal (R$)" type="number" step="0.01" value={p.price} onChange={(v) => pu(p.id, 'price', Number(v))} />
                <Field label="Categoria"><select className={inpCls} value={p.category} onChange={(e) => pu(p.id, 'category', e.target.value)}><option value="residencial">Residencial</option><option value="empresarial">Empresarial</option><option value="rural">Rural</option></select></Field>
              </div>
              <Text label="Selo (opcional)" placeholder="Ex.: Mais vendido" value={p.badge} onChange={(v) => pu(p.id, 'badge', v)} />
              <Text label="Benefícios (um por linha)" multi={4} value={p.features.join('\n')} onChange={(v) => pu(p.id, 'features', v.split('\n'))} onBlur={() => pu(p.id, 'features', p.features.map((x) => x.trim()).filter(Boolean))} />
              <Field label="Disponível em" hint="Nenhuma marcada = todas as cidades atendidas">
                <div className="flex flex-wrap gap-1.5">
                  {site.coverage.areas.map((a) => {
                    const on = (p.cities || []).includes(a.city);
                    return <button key={a.id} type="button" onClick={() => pu(p.id, 'cities', on ? p.cities.filter((c) => c !== a.city) : [...(p.cities || []), a.city])}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200'}`}>{a.city}</button>;
                  })}
                </div>
              </Field>
              <Toggle label="Plano em destaque" checked={p.featured} onChange={(v) => upd((l) => l.map((x) => ({ ...x, featured: x.id === p.id ? v : v ? false : x.featured })))} />
              <Toggle label="Visível no site" checked={p.active !== false} onChange={(v) => pu(p.id, 'active', v)} />
            </div>
          )}
        </div>
      ))}
      <button onClick={add} className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600"><Plus size={16} /> Adicionar plano</button>
    </Section>
  );
}

const rangesToText = (ceps = []) => ceps.map((r) => r.split('-').map(formatCep).join(' a ')).join('\n');
const textToRanges = (t) => t.split('\n').map((l) => {
  const parts = l.split(/\s*(?:a|até|-|–)\s*(?=\d{5})/i).map(onlyDigits).filter((x) => x.length >= 5);
  return parts.length ? `${parts[0]}-${parts[1] || parts[0]}` : null;
}).filter(Boolean);

function AreaEditor({ a, onChange, onDelete }) {
  const [ceps, setCeps] = useState(rangesToText(a.ceps));
  const [bairros, setBairros] = useState((a.bairros || []).join(', '));
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 p-3">
      <div className="grid grid-cols-[1fr_64px_auto] items-end gap-2">
        <Text label="Cidade" value={a.city} onChange={(v) => onChange({ city: v })} />
        <Text label="UF" maxLength={2} value={a.uf} onChange={(v) => onChange({ uf: v.toUpperCase() })} />
        <RowActions onDelete={onDelete} />
      </div>
      <Segmented value={a.mode} onChange={(v) => onChange({ mode: v })} options={[['all', 'Cidade inteira'], ['bairros', 'Só alguns bairros']]} />
      {a.mode === 'bairros' && (
        <Text label="Bairros atendidos" hint="Separe por vírgula" multi={3} value={bairros}
          onChange={(v) => { setBairros(v); onChange({ bairros: v.split(',').map((x) => x.trim()).filter(Boolean) }); }} />
      )}
      <Text label="Faixas de CEP (opcional)" hint="Uma por linha. Ex.: 02400-000 a 02499-999" multi={2} value={ceps}
        onChange={(v) => { setCeps(v); onChange({ ceps: textToRanges(v) }); }} />
    </div>
  );
}

export function CoveragePanel({ site, set }) {
  const areas = site.coverage.areas;
  const upd = (fn) => set((s) => ({ ...s, coverage: { ...s.coverage, areas: fn(s.coverage.areas) } }));
  const [cep, setCep] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  async function test(e) {
    e.preventDefault(); setBusy(true); setRes(null);
    try { const a = await lookupCep(cep); const r = checkCoverage(site, a); setRes({ ok: r.status === 'ok', text: `${a.bairro || '(sem bairro)'}, ${a.city}-${a.uf}: ${r.status === 'ok' ? `atendido, ${r.plans.length} plano(s)` : r.status === 'partial' ? 'cidade atendida, bairro não' : 'fora da cobertura'}` }); }
    catch (x) { setRes({ ok: false, text: x.message }); } finally { setBusy(false); }
  }
  return (
    <>
      <Section title="Testar um CEP">
        <form onSubmit={test} className="flex gap-2">
          <input className={inpCls} placeholder="00000-000" value={cep} onChange={(e) => setCep(formatCep(e.target.value))} />
          <button className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white">{busy ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}Testar</button>
        </form>
        {res && <p className={`rounded-lg px-3 py-2 text-sm ${res.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>{res.text}</p>}
      </Section>
      <Section title={`Áreas atendidas (${areas.length})`} desc="A consulta do site confere primeiro as faixas de CEP, depois cidade e bairro.">
        {areas.map((a) => <AreaEditor key={a.id} a={a} onChange={(p) => upd((l) => l.map((x) => (x.id === a.id ? { ...x, ...p } : x)))} onDelete={() => confirm(`Remover ${a.city}?`) && upd((l) => l.filter((x) => x.id !== a.id))} />)}
        <button onClick={() => upd((l) => [...l, { id: uid(), city: '', uf: '', mode: 'all', bairros: [], ceps: [] }])} className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600"><Plus size={16} /> Adicionar cidade</button>
      </Section>
    </>
  );
}

export function ContentPanel({ site, set, setPath }) {
  const c = site.content;
  const listUpd = (key, fn) => set((s) => ({ ...s, content: { ...s.content, [key]: { ...s.content[key], items: fn(s.content[key].items) } } }));
  return (
    <>
      <Section title="Textos" desc="Dica: qualquer texto pode ser editado clicando nele na prévia." />
      <Section title="Vantagens">
        {c.beneficios.items.map((b, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-slate-200 p-3">
            <div className="flex items-center justify-between">
              <select className={inpCls + ' !w-auto'} value={b.icon} onChange={(e) => setPath(`content.beneficios.items.${i}.icon`, e.target.value)}>{BENEFIT_ICONS.map((n) => <option key={n}>{n}</option>)}</select>
              <RowActions onDelete={() => listUpd('beneficios', (l) => l.filter((_, j) => j !== i))} />
            </div>
            <Text label="Título" value={b.title} onChange={(v) => setPath(`content.beneficios.items.${i}.title`, v)} />
          </div>
        ))}
        <button onClick={() => listUpd('beneficios', (l) => [...l, { icon: 'Zap', title: 'Nova vantagem', text: 'Descreva aqui.' }])} className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600"><Plus size={15} /> Adicionar vantagem</button>
      </Section>
      <Section title="Dúvidas frequentes">
        {c.faq.items.map((f, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-slate-200 p-3">
            <div className="flex items-start gap-2"><div className="flex-1"><Text label="Pergunta" value={f.q} onChange={(v) => setPath(`content.faq.items.${i}.q`, v)} /></div><RowActions onDelete={() => listUpd('faq', (l) => l.filter((_, j) => j !== i))} /></div>
            <Text label="Resposta" multi value={f.a} onChange={(v) => setPath(`content.faq.items.${i}.a`, v)} />
          </div>
        ))}
        <button onClick={() => listUpd('faq', (l) => [...l, { q: 'Nova pergunta?', a: 'Resposta.' }])} className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600"><Plus size={15} /> Adicionar pergunta</button>
      </Section>
      <Section title="Contato e atendimento">
        <Text label="Telefone" value={site.contact.phone} onChange={(v) => setPath('contact.phone', v)} />
        <Text label="WhatsApp de vendas" value={site.contact.whatsapp} onChange={(v) => setPath('contact.whatsapp', v)} />
        <Text label="E-mail" value={site.contact.email} onChange={(v) => setPath('contact.email', v)} />
        <Text label="Endereço" value={site.contact.address} onChange={(v) => setPath('contact.address', v)} />
        <Text label="Horário" value={site.contact.hours} onChange={(v) => setPath('contact.hours', v)} />
        <Text label="Link da Central do Assinante" placeholder="https://" value={site.contact.centralUrl} onChange={(v) => setPath('contact.centralUrl', v)} />
        <Text label="Link da 2ª via" placeholder="https://" value={site.contact.boletoUrl} onChange={(v) => setPath('contact.boletoUrl', v)} />
        {['instagram', 'facebook', 'youtube'].map((k) => <Text key={k} label={k[0].toUpperCase() + k.slice(1)} placeholder="https://" value={site.contact.social?.[k]} onChange={(v) => setPath(`contact.social.${k}`, v)} />)}
      </Section>
    </>
  );
}

export function WhatsPanel({ site, setPath }) {
  const w = site.whatsapp;
  return (
    <Section title="Botão flutuante de WhatsApp">
      <Toggle label="Mostrar botão" checked={w.enabled} onChange={(v) => setPath('whatsapp.enabled', v)} />
      <Text label="Número com DDD" value={w.number} onChange={(v) => setPath('whatsapp.number', v)} />
      <Text label="Mensagem inicial" multi value={w.message} onChange={(v) => setPath('whatsapp.message', v)} />
      <Field label="Posição"><Segmented value={w.position} onChange={(v) => setPath('whatsapp.position', v)} options={[['left', 'Esquerda'], ['right', 'Direita']]} /></Field>
    </Section>
  );
}

export function FooterPanel({ site, setPath }) {
  return (
    <Section title="Rodapé" desc="O crédito “Desenvolvido por WAAZ” e o copyright com o ano atual são automáticos.">
      <Text label="Texto sobre a empresa" multi value={site.footer.text} onChange={(v) => setPath('footer.text', v)} />
      <Text label="CNPJ (opcional)" value={site.contact.cnpj} onChange={(v) => setPath('contact.cnpj', v)} />
    </Section>
  );
}

export function SeoPanel({ site, setPath }) {
  const s = site.seo;
  return (
    <>
      <Section title="Como aparece no Google">
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">{site.slug}.com.br</p>
          <p className="mt-0.5 truncate text-[17px] text-[#1a0dab]">{s.title || site.brand.name}</p>
          <p className="mt-1 line-clamp-2 text-[13px] text-slate-600">{s.description}</p>
        </div>
      </Section>
      <Section title="SEO">
        <Text label="Título" max={60} value={s.title} onChange={(v) => setPath('seo.title', v)} />
        <Text label="Descrição" max={160} multi value={s.description} onChange={(v) => setPath('seo.description', v)} />
        <Text label="Palavras-chave" hint="Ex.: internet fibra Santana, provedor zona norte" value={s.keywords} onChange={(v) => setPath('seo.keywords', v)} />
        <Text label="Google Analytics (ID)" placeholder="G-XXXXXXX" value={s.ga} onChange={(v) => setPath('seo.ga', v)} />
        <Text label="Verificação do Search Console" placeholder="código da meta tag" value={s.gsc} onChange={(v) => setPath('seo.gsc', v)} />
        <p className="text-xs leading-relaxed text-slate-500">Geramos automaticamente sitemap, dados estruturados de empresa local, ofertas (planos) e perguntas frequentes.</p>
      </Section>
    </>
  );
}
