'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, Check, Copy, Globe, Loader2, ShieldCheck, Wrench, UserCog, Search, MessageCircle, CreditCard, Lock, ExternalLink, Info,
} from 'lucide-react';
import { store } from '@/lib/store';
import { WAAZ, money, waLink } from '@/lib/data';

const btn = 'flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-semibold transition disabled:opacity-50';
const inp = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15';

function Choice({ active, onClick, icon: Ic, title, text }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition ${active ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}><Ic size={20} /></span>
      <span><span className="block font-semibold">{title}</span><span className="mt-0.5 block text-sm text-slate-600">{text}</span></span>
    </button>
  );
}

function CopyRow({ label, value }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <div className="min-w-0"><p className="text-xs text-slate-500">{label}</p><p className="truncate font-mono text-sm font-semibold">{value}</p></div>
      <button onClick={() => { navigator.clipboard.writeText(value); setOk(true); setTimeout(() => setOk(false), 1500); }} className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold">{ok ? <Check size={13} /> : <Copy size={13} />}{ok ? 'Copiado' : 'Copiar'}</button>
    </div>
  );
}

export default function Publicar() {
  const r = useRouter();
  const [site, setSite] = useState(null);
  const [me, setMe] = useState(null);
  const [step, setStep] = useState(1);
  const [d, setD] = useState({});
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cred, setCred] = useState({ registrar: '', user: '', pass: '' });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const u = store.me(); if (!u) return r.replace('/entrar');
    const s = store.mySite(); setMe(u); setSite(s); setD(s.domain || {}); setEmail(u.email.includes('provedores.waaz') ? '' : u.email);
  }, []);
  const upd = (p) => { const nd = { ...d, ...p }; setD(nd); const s = { ...store.mySite(), domain: nd }; store.saveSite(s); setSite(s); };
  if (!site) return <div className="h-screen bg-slate-50" />;

  const domain = (d.domain || '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  const isBr = domain.endsWith('.br');
  const domainDone = d.has === 'nao' || (d.has === 'sim' && domain.includes('.') && (d.mode === 'self' || (d.mode === 'help' && (d.registrar === 'registrobr' ? d.techOk : sent))));

  async function sendCreds(e) {
    e.preventDefault(); setErr('');
    if (!cred.registrar || !cred.user || !cred.pass) return setErr('Preencha o registrador, o usuário e a senha.');
    setBusy(true);
    try {
      const res = await fetch('/api/dominio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ siteId: site.id, provider: site.brand.name, domain, ...cred, contact: me.email }) });
      if (!res.ok) throw new Error('Não foi possível enviar agora. Tente de novo ou chame no WhatsApp.');
      setSent(true); upd({ credsSent: true, registrarName: cred.registrar }); setCred({ ...cred, pass: '' });
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }

  async function pay() {
    setErr('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Informe o e-mail da sua conta Mercado Pago.');
    setBusy(true);
    try {
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, siteId: site.id, name: site.brand.name }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Não foi possível iniciar o pagamento.');
      store.saveSite({ ...store.mySite(), subscription: { status: 'pending', id: j.id, email } });
      window.location.href = j.init_point;
    } catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <a href="/editor" className="flex items-center gap-1.5 text-sm font-semibold text-slate-600"><ArrowLeft size={17} /> Voltar ao editor</a>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {['Domínio', 'Pagamento'].map((t, i) => (
              <span key={t} className={`flex items-center gap-1.5 ${step === i + 1 ? 'text-indigo-600' : step > i + 1 ? 'text-emerald-600' : 'text-slate-400'}`}>
                <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${step === i + 1 ? 'bg-indigo-600 text-white' : step > i + 1 ? 'bg-emerald-500 text-white' : 'bg-slate-200'}`}>{step > i + 1 ? <Check size={13} /> : i + 1}</span>{t}
                {i === 0 && <span className="mx-1 h-px w-6 bg-slate-300" />}
              </span>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10">
        {step === 1 && (
          <div className="space-y-8">
            <div><h1 className="text-2xl font-bold tracking-tight">Vamos colocar o site da {site.brand.name} no ar</h1>
              <p className="mt-2 text-slate-600">Primeiro, o endereço. Responda com calma, a gente explica cada passo.</p></div>

            <section className="space-y-3">
              <p className="font-semibold">Você já tem um domínio registrado? <span className="font-normal text-slate-500">(ex.: seuprovedor.com.br)</span></p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Choice active={d.has === 'sim'} onClick={() => upd({ has: 'sim' })} icon={Globe} title="Sim, já tenho" text="Vou usar o domínio que já é meu." />
                <Choice active={d.has === 'nao'} onClick={() => upd({ has: 'nao', mode: null })} icon={Search} title="Ainda não tenho" text="Quero começar com o endereço provisório." />
              </div>
            </section>

            {d.has === 'nao' && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="font-semibold">Sem problema.</p>
                <p className="mt-1 text-slate-600">Seu site vai ao ar em <strong>{site.slug}.provedores.waaz.com.br</strong>. Quando quiser, registre seu .com.br e nós conectamos.</p>
                <div className="mt-4 flex gap-2">
                  <input className={inp} placeholder="Teste um nome: seuprovedor.com.br" value={d.wish || ''} onChange={(e) => upd({ wish: e.target.value })} />
                  <a href={`https://registro.br/busca-dominio/?fqdn=${encodeURIComponent(d.wish || site.slug + '.com.br')}`} target="_blank" rel="noopener" className={btn + ' shrink-0 bg-slate-900 text-white'}>Verificar <ExternalLink size={16} /></a>
                </div>
              </section>
            )}

            {d.has === 'sim' && (
              <>
                <section className="space-y-3">
                  <p className="font-semibold">Qual é o domínio?</p>
                  <input className={inp} placeholder="seuprovedor.com.br" value={d.domain || ''} onChange={(e) => upd({ domain: e.target.value.trim() })} />
                </section>
                {domain.includes('.') && (
                  <section className="space-y-3">
                    <p className="font-semibold">Você consegue alterar o DNS do domínio sozinho?</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Choice active={d.mode === 'self'} onClick={() => upd({ mode: 'self' })} icon={Wrench} title="Consigo sozinho" text="Me mostre o que precisa ser configurado." />
                      <Choice active={d.mode === 'help'} onClick={() => upd({ mode: 'help', registrar: isBr ? 'registrobr' : d.registrar })} icon={UserCog} title="Preciso de ajuda" text="Quero que a equipe da WAAZ configure." />
                    </div>
                  </section>
                )}

                {d.mode === 'self' && domain.includes('.') && (
                  <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
                    <p className="font-semibold">Crie estes dois registros no DNS de {domain}</p>
                    <p className="text-sm text-slate-600">No painel onde o domínio está registrado, procure por “DNS”, “Zona de DNS” ou “Editar zona”.</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <CopyRow label="Tipo A · Nome: @ (ou vazio)" value={WAAZ.dns.a} />
                      <CopyRow label="Tipo CNAME · Nome: www" value={WAAZ.dns.cname} />
                    </div>
                    <p className="flex gap-2 text-sm text-slate-500"><Info size={16} className="mt-0.5 shrink-0" />Apague outros registros A do “@” se existirem. A propagação leva de alguns minutos até 24 horas. O certificado de segurança (cadeado) é emitido automaticamente.</p>
                  </section>
                )}

                {d.mode === 'help' && (
                  <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
                    <p className="font-semibold">Onde o domínio está registrado?</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Choice active={d.registrar === 'registrobr'} onClick={() => upd({ registrar: 'registrobr' })} icon={Globe} title="Registro.br" text="Domínios .br (ex.: .com.br, .net.br)" />
                      <Choice active={d.registrar === 'outro'} onClick={() => upd({ registrar: 'outro' })} icon={Globe} title="Outro" text="GoDaddy, Hostinger, Locaweb, HostGator…" />
                    </div>
                    {d.registrar === 'registrobr' && (
                      <div className="space-y-4 pt-2">
                        <p className="text-slate-600">No Registro.br você não precisa passar sua senha. Basta incluir a WAAZ como <strong>contato técnico</strong>:</p>
                        <ol className="space-y-3">
                          {[['Acesse registro.br e entre na sua conta', 'Clique em “Acessar conta” e entre com CPF/CNPJ ou ID e senha.'],
                            [`Abra o domínio ${domain}`, 'Na lista de domínios, clique no nome dele.'],
                            ['Vá em “Contatos” e altere o Contato Técnico', 'Clique em “Alterar” ao lado de Contato Técnico.'],
                            [`Digite o ID ${WAAZ.techId} e salve`, 'Esse é o ID da equipe técnica da WAAZ. Você pode removê-lo quando quiser.']].map(([t, s], i) => (
                            <li key={t} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-600 text-sm font-bold text-white">{i + 1}</span><div><p className="font-medium">{t}</p><p className="text-sm text-slate-500">{s}</p></div></li>
                          ))}
                        </ol>
                        <CopyRow label="ID técnico da WAAZ" value={WAAZ.techId} />
                        <div className="flex flex-wrap gap-2">
                          <a href="https://registro.br/" target="_blank" rel="noopener" className={btn + ' border border-slate-200 bg-white'}>Abrir o Registro.br <ExternalLink size={16} /></a>
                          <button onClick={() => upd({ techOk: !d.techOk })} className={btn + ` ${d.techOk ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white'}`}>{d.techOk ? <><Check size={18} /> ID incluído</> : 'Já incluí o ID'}</button>
                        </div>
                      </div>
                    )}
                    {d.registrar === 'outro' && (sent || d.credsSent ? (
                      <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800"><Check size={18} /> Acesso recebido. Nossa equipe configura o DNS de {domain} e avisa pelo WhatsApp.</p>
                    ) : (
                      <form onSubmit={sendCreds} className="space-y-3 pt-2">
                        <p className="text-slate-600">Envie o acesso do painel onde o domínio está. Usamos só para apontar o DNS.</p>
                        <input className={inp} placeholder="Nome do registrador (ex.: GoDaddy)" value={cred.registrar} onChange={(e) => setCred({ ...cred, registrar: e.target.value })} />
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input className={inp} placeholder="Usuário ou e-mail de acesso" autoComplete="off" value={cred.user} onChange={(e) => setCred({ ...cred, user: e.target.value })} />
                          <input className={inp} type="password" placeholder="Senha" autoComplete="new-password" value={cred.pass} onChange={(e) => setCred({ ...cred, pass: e.target.value })} />
                        </div>
                        <p className="flex gap-2 text-xs text-slate-500"><Lock size={14} className="shrink-0" />Envio criptografado (HTTPS) direto para a equipe WAAZ. Recomendamos trocar a senha depois que avisarmos que terminou.</p>
                        <button disabled={busy} className={btn + ' bg-slate-900 text-white'}>{busy && <Loader2 size={18} className="animate-spin" />}Enviar acesso para a WAAZ</button>
                      </form>
                    ))}
                  </section>
                )}
              </>
            )}
            {err && <p className="text-sm text-rose-600">{err}</p>}
            <div className="flex justify-end"><button disabled={!domainDone} onClick={() => { setErr(''); setStep(2); }} className={btn + ' bg-indigo-600 text-white hover:bg-indigo-700'}>Continuar para o pagamento <ArrowRight size={18} /></button></div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-8 md:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              <div><h1 className="text-2xl font-bold tracking-tight">Assinatura WAAZ Provedores</h1><p className="mt-2 text-slate-600">Cobrança mensal pelo Mercado Pago. Cancele quando quiser.</p></div>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {['Site com os 5 modelos', 'Hospedagem e SSL', 'Editor visual', 'CRM e lista de espera', 'ERP: clientes e financeiro', 'SEO técnico', 'Domínio próprio', 'Suporte no WhatsApp'].map((t) => <li key={t} className="flex gap-2 text-[15px]"><Check size={18} className="mt-0.5 text-emerald-500" />{t}</li>)}
              </ul>
              <label className="block"><span className="mb-1.5 block text-sm font-medium">E-mail para a assinatura</span>
                <input className={inp} type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                <span className="mt-1 block text-xs text-slate-500">Use o mesmo e-mail da sua conta Mercado Pago, se tiver.</span></label>
              {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
              <button onClick={() => setStep(1)} className="flex items-center gap-1.5 text-sm font-semibold text-slate-600"><ArrowLeft size={16} /> Voltar ao domínio</button>
            </div>
            <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Total mensal</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight">{money(WAAZ.price)}</p>
              <div className="my-5 space-y-2 border-y border-slate-100 py-4 text-sm">
                <p className="flex justify-between"><span className="text-slate-500">Provedor</span><span className="font-medium">{site.brand.name}</span></p>
                <p className="flex justify-between gap-3"><span className="text-slate-500">Endereço</span><span className="truncate font-medium">{domain && d.has === 'sim' ? domain : `${site.slug}.provedores…`}</span></p>
                <p className="flex justify-between"><span className="text-slate-500">Taxa de setup</span><span className="font-medium text-emerald-600">Grátis</span></p>
              </div>
              <button onClick={pay} disabled={busy} className={btn + ' w-full bg-[#009ee3] text-white hover:brightness-105'}>{busy ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}Assinar com Mercado Pago</button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500"><ShieldCheck size={14} /> Pagamento processado pelo Mercado Pago</p>
              <a href={waLink(WAAZ.whatsapp, `Olá! Estou publicando o site da ${site.brand.name} e tenho uma dúvida.`)} target="_blank" rel="noopener" className="mt-4 flex items-center justify-center gap-1.5 text-sm font-semibold text-emerald-700"><MessageCircle size={15} /> Dúvidas? Fale com a gente</a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
