'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Files, LayoutTemplate, Loader2 } from 'lucide-react';
import AuthShell, { inp } from '@/components/app/AuthShell';
import { store } from '@/lib/store';
import { LAYOUTS, formatPhone, onlyDigits } from '@/lib/data';

function Form() {
  const r = useRouter();
  const q = useSearchParams();
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ company: '', name: '', email: '', phone: '', pass: '', layout: LAYOUTS.some((l) => l.id === q.get('modelo')) ? q.get('modelo') : 'pulso' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value });

  function next(e) {
    e.preventDefault(); setErr('');
    if (f.company.trim().length < 2) return setErr('Informe o nome do provedor.');
    if (onlyDigits(f.phone).length < 10) return setErr('Informe um WhatsApp com DDD.');
    if (f.pass.length < 6) return setErr('A senha precisa ter pelo menos 6 caracteres.');
    setStep(2);
  }
  async function create() {
    setBusy(true); setErr('');
    try { await store.signup(f); r.push('/editor?novo=1'); } catch (x) { setErr(x.message); setBusy(false); setStep(1); }
  }

  if (step === 2) return (
    <AuthShell title="Escolha o modelo" subtitle="Você pode trocar quando quiser, sem perder nada.">
      <div className="grid gap-2.5">
        {LAYOUTS.map((l) => (
          <button key={l.id} type="button" onClick={() => setF({ ...f, layout: l.id })}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${f.layout === l.id ? 'border-indigo-600 ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}>
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${f.layout === l.id ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'}`}>{f.layout === l.id && <Check size={13} />}</span>
            <span><span className="flex items-center gap-2 font-semibold">{l.name}
              <span className="flex items-center gap-1 text-xs font-medium text-slate-500">{l.type === 'onepage' ? <LayoutTemplate size={12} /> : <Files size={12} />}{l.type === 'onepage' ? 'One page' : 'Multipage'}</span></span>
              <span className="mt-0.5 block text-sm text-slate-600">{l.summary}</span></span>
          </button>
        ))}
      </div>
      {err && <p className="mt-3 text-sm text-rose-600">{err}</p>}
      <div className="mt-6 flex gap-3">
        <button onClick={() => setStep(1)} className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3.5 font-semibold hover:bg-slate-50"><ArrowLeft size={18} /></button>
        <button onClick={create} disabled={busy} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy ? <Loader2 size={18} className="animate-spin" /> : null}Criar e abrir o editor <ArrowRight size={18} /></button>
      </div>
    </AuthShell>
  );

  return (
    <AuthShell title="Crie o site do seu provedor" subtitle="Grátis para personalizar. Você só paga quando publicar.">
      <form onSubmit={next} className="grid gap-3">
        <input className={inp} placeholder="Nome do provedor (ex.: Fibra Norte)" value={f.company} onChange={set('company')} />
        <input className={inp} placeholder="Seu nome" autoComplete="name" value={f.name} onChange={set('name')} required />
        <input className={inp} type="email" placeholder="E-mail" autoComplete="email" value={f.email} onChange={set('email')} required />
        <input className={inp} inputMode="tel" placeholder="WhatsApp com DDD" value={f.phone} onChange={set('phone')} />
        <input className={inp} type="password" placeholder="Crie uma senha" autoComplete="new-password" value={f.pass} onChange={set('pass')} />
        {err && <p className="text-sm text-rose-600">{err}</p>}
        <button className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-semibold text-white hover:bg-indigo-700">Continuar <ArrowRight size={18} /></button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">Já tem conta? <a href="/entrar" className="font-semibold text-indigo-600">Entrar</a></p>
    </AuthShell>
  );
}

export default function Cadastro() { return <Suspense><Form /></Suspense>; }
