// Núcleo de dados: modelos de layout, site padrão, demos e regras de cobertura.

export const WAAZ = {
  lp: 'https://provedores.waaz.com.br',
  whatsapp: '5511921415762',
  price: 129.9,
  techId: 'LUB248',
  dns: { a: '76.76.21.21', cname: 'cname.vercel-dns.com' },
};

export const LAYOUTS = [
  {
    id: 'aurora', name: 'Aurora', type: 'onepage',
    summary: 'Cabeçalho transparente sobreposto ao destaque, que ganha fundo ao rolar.',
    detail: 'Destaque em tela cheia com a consulta de CEP logo abaixo do título. Ideal para marcas com foto ou identidade forte.',
    header: { sticky: true, overlay: true, menu: 'inline', topbar: false },
  },
  {
    id: 'pulso', name: 'Pulso', type: 'onepage',
    summary: 'Cabeçalho fixo sólido, menu ao lado do logo e destaque dividido.',
    detail: 'Texto à esquerda e cartão de cobertura à direita. O mais direto para conversão.',
    header: { sticky: true, overlay: false, menu: 'inline', topbar: false },
  },
  {
    id: 'prisma', name: 'Prisma', type: 'onepage',
    summary: 'Logo e menu centralizados em duas linhas, layout leve e editorial.',
    detail: 'Destaque centralizado com a consulta no meio da página e atalhos de planos logo abaixo.',
    header: { sticky: false, overlay: false, menu: 'stacked', topbar: false },
  },
  {
    id: 'atlas', name: 'Atlas', type: 'multipage',
    summary: 'Barra de atendimento no topo e páginas separadas para cada assunto.',
    detail: 'Início, Planos, Cobertura, Empresa e Contato com endereço próprio. Mais páginas no Google, mais buscas atendidas.',
    header: { sticky: true, overlay: false, menu: 'inline', topbar: true },
  },
  {
    id: 'nexo', name: 'Nexo', type: 'multipage',
    summary: 'Menu flutuante em cápsula centralizada e plano em destaque no topo.',
    detail: 'Visual de app, com navegação em cápsula e páginas próprias. Moderno e muito forte no celular.',
    header: { sticky: true, overlay: true, menu: 'pill', topbar: false },
  },
];
export const layoutById = (id) => LAYOUTS.find((l) => l.id === id) || LAYOUTS[0];

export const PAGES = [
  { id: '', label: 'Início' },
  { id: 'planos', label: 'Planos' },
  { id: 'cobertura', label: 'Cobertura' },
  { id: 'empresa', label: 'Empresa' },
  { id: 'contato', label: 'Contato' },
];

export const SECTION_LABELS = {
  hero: 'Destaque', cobertura: 'Consulta de cobertura', planos: 'Planos', beneficios: 'Vantagens',
  sobre: 'Sobre a empresa', faq: 'Dúvidas frequentes', cta: 'Chamada final', contato: 'Contato',
};

export const FONTS = ['Plus Jakarta Sans', 'Inter', 'Manrope', 'Sora', 'Outfit'];
export const BENEFIT_ICONS = ['Zap', 'Wifi', 'Headphones', 'ShieldCheck', 'Gauge', 'Router', 'Tv', 'Gamepad2', 'Clock', 'Home'];

// ---------- utilidades ----------
export const uid = () => Math.random().toString(36).slice(2, 10);
export const onlyDigits = (s = '') => String(s).replace(/\D/g, '');
export const norm = (s = '') => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const money = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatCep = (v) => { const d = onlyDigits(v).slice(0, 8); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; };
export const formatPhone = (v) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
export const waLink = (num, msg = '') => {
  let d = onlyDigits(num);
  if (d.length <= 11) d = '55' + d;
  return `https://wa.me/${d}${msg ? '?text=' + encodeURIComponent(msg) : ''}`;
};
export const slugify = (s = '') => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40) || 'provedor';
export const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
export const setIn = (obj, path, value) => {
  const out = structuredClone(obj);
  const keys = path.split('.');
  let cur = out;
  keys.slice(0, -1).forEach((k, i) => {
    if (cur[k] == null) cur[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    cur = cur[k];
  });
  cur[keys.at(-1)] = value;
  return out;
};

// ---------- cobertura ----------
// Área: { city, uf, mode: 'all' | 'bairros', bairros: [], ceps: ['02400000-02499999'] }
const cepIn = (cep, range) => {
  const [a, b] = range.split('-').map(onlyDigits);
  const n = Number(onlyDigits(cep));
  return a && n >= Number(a.padEnd(8, '0')) && n <= Number((b || a).padEnd(8, '9'));
};

export function checkCoverage(site, { cep = '', city = '', uf = '', bairro = '' }) {
  const areas = site.coverage?.areas || [];
  const plans = (site.plans || []).filter((p) => p.active !== false);
  const byCep = cep && areas.find((a) => (a.ceps || []).some((r) => cepIn(cep, r)));
  if (byCep) return { status: 'ok', area: byCep, plans: plansFor(plans, byCep) };
  const area = areas.find((a) => norm(a.city) === norm(city) && (!uf || !a.uf || norm(a.uf) === norm(uf)));
  if (!area) return { status: 'no', plans: [] };
  if (area.mode === 'all') return { status: 'ok', area, plans: plansFor(plans, area) };
  const hit = (area.bairros || []).some((b) => norm(b) === norm(bairro) || (norm(bairro).length > 3 && norm(bairro).includes(norm(b))));
  if (hit) return { status: 'ok', area, plans: plansFor(plans, area) };
  return { status: 'partial', area, plans: [] };
}
const plansFor = (plans, area) => plans.filter((p) => !p.cities?.length || p.cities.map(norm).includes(norm(area.city)));

export async function lookupCep(cep) {
  const d = onlyDigits(cep);
  if (d.length !== 8) throw new Error('Digite um CEP com 8 números.');
  const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
  const j = await r.json();
  if (j.erro) throw new Error('CEP não encontrado. Confira os números.');
  return { cep: formatCep(d), street: j.logradouro, bairro: j.bairro, city: j.localidade, uf: j.uf };
}

// ---------- site padrão ----------
const SP_BAIRROS = ['Santana', 'Mandaqui', 'Tucuruvi', 'Casa Verde', 'Vila Guilherme', 'Vila Maria', 'Jaçanã', 'Tremembé', 'Lauzane Paulista', 'Parada Inglesa', 'Imirim', 'Limão', 'Tatuapé', 'Mooca', 'Penha', 'Vila Mariana', 'Pinheiros', 'Bela Vista'];

export function defaultSite({ name = 'Seu Provedor', email = '', phone = '', layout = 'pulso' } = {}) {
  const L = layoutById(layout);
  const now = new Date().toISOString();
  return {
    id: uid(), slug: slugify(name), ownerEmail: email, layout, status: 'rascunho', createdAt: now, updatedAt: now,
    brand: { name, logo: null, tagline: 'Internet fibra óptica' },
    theme: { primary: '#4f46e5', accent: '#06b6d4', mode: 'light', font: 'Plus Jakarta Sans', radius: 16 },
    header: { ...L.header, cta: 'Assine agora' },
    sections: ['hero', 'cobertura', 'planos', 'beneficios', 'sobre', 'faq', 'cta', 'contato'].map((id) => ({ id, on: !(id === 'cobertura' && layout === 'aurora') })),
    content: {
      hero: {
        eyebrow: '100% fibra óptica até a sua casa',
        title: `Internet de verdade, do jeito que a ${name} entrega.`,
        subtitle: 'Velocidade estável para trabalhar, estudar, jogar e maratonar. Instalação rápida e suporte que atende de verdade.',
        image: null,
      },
      cobertura: { title: 'Veja se já chegamos até você', subtitle: 'Digite seu CEP e descubra na hora os planos disponíveis no seu endereço.' },
      planos: { title: 'Escolha o plano ideal', subtitle: 'Sem letras miúdas. Wi-Fi incluso e instalação grátis em todos os planos.' },
      beneficios: {
        title: 'Por que escolher a gente', subtitle: 'Tecnologia de ponta com atendimento de gente perto de você.',
        items: [
          { icon: 'Zap', title: 'Velocidade real', text: 'Fibra até a sua casa, com a velocidade contratada no download e no upload.' },
          { icon: 'Router', title: 'Wi-Fi de última geração', text: 'Roteador dual band incluso para cobrir a casa toda.' },
          { icon: 'Headphones', title: 'Suporte humano', text: 'Atendimento por WhatsApp e telefone com técnicos da região.' },
          { icon: 'ShieldCheck', title: 'Sem fidelidade abusiva', text: 'Contrato transparente e sem surpresas na fatura.' },
        ],
      },
      sobre: {
        title: 'Somos daqui, conectando quem é daqui',
        text: `A ${name} nasceu para levar internet de qualidade com atendimento próximo. Rede própria, equipe local e monitoramento 24 horas.`,
        stats: [{ n: '12 mil+', l: 'clientes conectados' }, { n: '98%', l: 'de satisfação' }, { n: '24h', l: 'de monitoramento' }],
      },
      faq: {
        title: 'Dúvidas frequentes',
        items: [
          { q: 'A instalação é paga?', a: 'Não. A instalação é gratuita em todos os planos residenciais.' },
          { q: 'Em quanto tempo instalam?', a: 'Na maioria dos endereços a instalação acontece em até 48 horas após a contratação.' },
          { q: 'O roteador está incluso?', a: 'Sim, todos os planos incluem roteador Wi-Fi em comodato.' },
          { q: 'Como pago minha fatura?', a: 'Por boleto, Pix ou cartão. A 2ª via fica disponível na Central do Assinante.' },
        ],
      },
      cta: { title: 'Pronto para navegar sem travar?', subtitle: 'Fale com a gente e agende sua instalação ainda hoje.' },
      contato: { title: 'Fale com a gente', subtitle: 'Atendimento de segunda a sábado. Responderemos rapidinho.' },
    },
    plans: [
      { id: uid(), name: 'Essencial', speed: 400, unit: 'Mega', price: 89.9, category: 'residencial', badge: '', featured: false, active: true, features: ['Wi-Fi dual band', 'Instalação grátis', 'Suporte por WhatsApp'] },
      { id: uid(), name: 'Turbo', speed: 600, unit: 'Mega', price: 109.9, category: 'residencial', badge: 'Mais vendido', featured: true, active: true, features: ['Wi-Fi 6 incluso', 'Instalação grátis', 'Ideal para home office', 'Suporte prioritário'] },
      { id: uid(), name: 'Ultra', speed: 1, unit: 'Giga', price: 149.9, category: 'residencial', badge: '', featured: false, active: true, features: ['Wi-Fi 6 + repetidor', 'Instalação grátis', 'Para gamers e streamers', 'Atendimento VIP'] },
      { id: uid(), name: 'Empresa 500', speed: 500, unit: 'Mega', price: 199.9, category: 'empresarial', badge: 'Empresas', featured: false, active: true, features: ['IP fixo opcional', 'SLA de atendimento', 'Nota fiscal'] },
    ],
    coverage: {
      areas: [
        { id: uid(), city: 'São Paulo', uf: 'SP', mode: 'bairros', bairros: SP_BAIRROS, ceps: [] },
        { id: uid(), city: 'Guarulhos', uf: 'SP', mode: 'all', bairros: [], ceps: [] },
      ],
    },
    contact: {
      phone: phone || '(11) 4000-0000', whatsapp: phone || '11921415762', email: email || 'contato@seuprovedor.com.br',
      address: 'Rua Exemplo, 100 - Centro', hours: 'Seg a sáb, 8h às 20h', cnpj: '', centralUrl: '', boletoUrl: '',
      social: { instagram: '', facebook: '', youtube: '' },
    },
    whatsapp: { enabled: true, number: phone || '11921415762', message: `Olá! Vim pelo site da ${name} e quero saber dos planos.`, position: 'right' },
    footer: { text: `${name}: internet fibra óptica com atendimento próximo e transparente.` },
    seo: {
      title: `${name} | Internet Fibra Óptica`,
      description: `Planos de internet fibra óptica da ${name}. Consulte a cobertura pelo CEP e contrate online.`,
      keywords: 'internet fibra, provedor de internet, banda larga', ogImage: '', ga: '', gsc: '',
    },
    domain: { step: null },
    subscription: { status: 'none' },
  };
}

// ---------- demos (um por layout) ----------
const DEMO = [
  { slug: 'lumen', name: 'Lumen Fibra', layout: 'aurora', primary: '#6d28d9', accent: '#22d3ee', mode: 'dark', font: 'Sora', title: 'A internet que acompanha o seu ritmo.' },
  { slug: 'vertice', name: 'Vértice Net', layout: 'pulso', primary: '#0f766e', accent: '#f59e0b', mode: 'light', font: 'Plus Jakarta Sans', title: 'Fibra de verdade para a casa toda.' },
  { slug: 'onda', name: 'Onda Telecom', layout: 'prisma', primary: '#2563eb', accent: '#f43f5e', mode: 'light', font: 'Outfit', title: 'Conexão leve, rápida e sem complicação.' },
  { slug: 'atlas', name: 'Atlas Conecta', layout: 'atlas', primary: '#b91c1c', accent: '#0ea5e9', mode: 'light', font: 'Inter', title: 'Internet fibra para casa e empresa.' },
  { slug: 'nexo', name: 'Nexo Fibra', layout: 'nexo', primary: '#16a34a', accent: '#a3e635', mode: 'dark', font: 'Manrope', title: 'Ultra velocidade, zero enrolação.' },
];

export const SEEDS = Object.fromEntries(DEMO.map((d) => {
  const s = defaultSite({ name: d.name, layout: d.layout, phone: '11921415762', email: `contato@${d.slug}.com.br` });
  s.id = 'demo-' + d.slug; s.slug = d.slug; s.status = 'publicado'; s.demo = true;
  s.theme = { ...s.theme, primary: d.primary, accent: d.accent, mode: d.mode, font: d.font };
  s.content.hero.title = d.title;
  s.contact.phone = '(11) 4000-1234';
  s.contact.centralUrl = '#'; s.contact.boletoUrl = '#';
  s.contact.social = { instagram: '#', facebook: '#', youtube: '' };
  s.plans.forEach((p, i) => (p.id = `${d.slug}-p${i}`));
  s.coverage.areas.forEach((a, i) => (a.id = `${d.slug}-a${i}`));
  s.createdAt = s.updatedAt = '2026-12-01T12:00:00.000Z';
  return [d.slug, s];
}));
