'use client';
// Camada de dados do protótipo. Hoje persiste no navegador (localStorage);
// a interface é assíncrona para trocar por Supabase sem mexer nas telas.
import { defaultSite, SEEDS, slugify, uid } from './data';

const P = 'wzp:';
const read = (k, d) => { try { const v = localStorage.getItem(P + k); return v ? JSON.parse(v) : d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch { return false; } };

async function hash(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wzp|' + s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const sites = () => read('sites', {});
const uniqueSlug = (base) => {
  const all = Object.values(sites()).map((s) => s.slug);
  let s = base, i = 2;
  while (all.includes(s) || SEEDS[s]) s = `${base}-${i++}`;
  return s;
};

export const store = {
  me() {
    const email = read('session', null);
    if (!email) return null;
    const u = read('users', {})[email];
    return u ? { ...u, pass: undefined } : null;
  },
  async signup({ name, email, phone, company, pass, layout }) {
    email = email.trim().toLowerCase();
    const users = read('users', {});
    if (users[email]) throw new Error('Este e-mail já tem conta. Faça login.');
    const site = defaultSite({ name: company, email, phone, layout });
    site.slug = uniqueSlug(slugify(company));
    users[email] = { name, email, phone, company, pass: await hash(pass), siteId: site.id, createdAt: new Date().toISOString() };
    write('users', users);
    this.saveSite(site);
    write('session', email);
    return users[email];
  },
  async login(email, pass) {
    email = email.trim().toLowerCase();
    const u = read('users', {})[email];
    if (!u || u.pass !== (await hash(pass))) throw new Error('E-mail ou senha incorretos.');
    write('session', email);
    return u;
  },
  logout() { localStorage.removeItem(P + 'session'); },

  async demoLogin() {
    const email = 'demo@provedores.waaz.com.br';
    const users = read('users', {});
    if (!users[email]) {
      const site = structuredClone(SEEDS.vertice);
      Object.assign(site, { id: uid(), slug: uniqueSlug('vertice-demo'), demo: false, status: 'rascunho', ownerEmail: email, subscription: { status: 'none' } });
      users[email] = { name: 'Conta demonstração', email, company: site.brand.name, pass: await hash('demo'), siteId: site.id };
      write('users', users);
      this.saveSite(site);
      seedLeads(site);
    }
    write('session', email);
  },

  getSite(id) { return sites()[id] || null; },
  mySite() { const u = this.me(); return u ? this.getSite(u.siteId) : null; },
  siteBySlug(slug) { return Object.values(sites()).find((s) => s.slug === slug) || SEEDS[slug] || null; },
  saveSite(site) {
    const all = sites();
    all[site.id] = { ...site, updatedAt: new Date().toISOString() };
    if (!write('sites', all)) throw new Error('Espaço local cheio. Use imagens menores.');
    return all[site.id];
  },

  leads(siteId) { return read('leads:' + siteId, []); },
  addLead(siteId, lead) {
    const l = { id: uid(), status: 'novo', createdAt: new Date().toISOString(), notes: '', ...lead };
    write('leads:' + siteId, [l, ...this.leads(siteId)]);
    return l;
  },
  updateLead(siteId, id, patch) {
    write('leads:' + siteId, this.leads(siteId).map((l) => (l.id === id ? { ...l, ...patch } : l)));
  },
  removeLead(siteId, id) { write('leads:' + siteId, this.leads(siteId).filter((l) => l.id !== id)); },

  metric(siteId, key) { const m = read('m:' + siteId, {}); m[key] = (m[key] || 0) + 1; write('m:' + siteId, m); },
  metrics(siteId) { return read('m:' + siteId, {}); },

  finance(siteId) { return read('fin:' + siteId, []); },
  saveFinance(siteId, list) { write('fin:' + siteId, list); },
};

function seedLeads(site) {
  const p = site.plans;
  const day = (n) => new Date(Date.now() - n * 864e5).toISOString();
  const L = [
    ['Mariana Souza', 'Santana', 'São Paulo', p[1], 'novo', 'site-cobertura', 0],
    ['Carlos Lima', 'Tucuruvi', 'São Paulo', p[2], 'contato', 'site-plano', 1],
    ['Fernanda Alves', 'Centro', 'Guarulhos', p[0], 'agendado', 'site-cobertura', 2],
    ['João Pereira', 'Mandaqui', 'São Paulo', p[1], 'ativo', 'site-plano', 9],
    ['Patrícia Rocha', 'Vila Maria', 'São Paulo', p[2], 'ativo', 'site-cobertura', 14],
    ['Lucas Martins', 'Picanço', 'Guarulhos', p[1], 'ativo', 'whatsapp', 20],
    ['Renata Dias', 'Perdizes', 'São Paulo', null, 'novo', 'sem-cobertura', 1],
    ['Bruno Costa', 'Perdizes', 'São Paulo', null, 'novo', 'sem-cobertura', 3],
    ['Aline Ramos', 'Lapa', 'São Paulo', null, 'novo', 'sem-cobertura', 4],
    ['Diego Nunes', 'Centro', 'Osasco', null, 'novo', 'sem-cobertura', 5],
    ['Tatiane Melo', 'Perdizes', 'São Paulo', null, 'novo', 'sem-cobertura', 6],
    ['Rafael Gomes', 'Casa Verde', 'São Paulo', p[0], 'perdido', 'site-plano', 8],
  ];
  const leads = L.map(([name, bairro, city, plan, status, source, d], i) => ({
    id: uid(), name, phone: `(11) 9${8100 + i * 37}-${1200 + i * 53}`, email: '', cep: '', bairro, city, uf: 'SP',
    planId: plan?.id || null, planName: plan ? `${plan.name} ${plan.speed} ${plan.unit}` : null, price: plan?.price || null,
    status, source, createdAt: day(d), notes: '', dueDay: 10,
  }));
  write('leads:' + site.id, leads);
  write('m:' + site.id, { checks: 184, waitlist: 5 });
  write('fin:' + site.id, [
    { id: uid(), type: 'despesa', desc: 'Link de trânsito IP', value: 2800, date: day(5).slice(0, 10) },
    { id: uid(), type: 'despesa', desc: 'Equipe técnica (instalações)', value: 1900, date: day(7).slice(0, 10) },
    { id: uid(), type: 'receita', desc: 'Taxas de instalação empresarial', value: 450, date: day(3).slice(0, 10) },
  ]);
}
