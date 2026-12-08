'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, PlayCircle } from 'lucide-react';
import AuthShell, { inp } from '@/components/app/AuthShell';
import { store } from '@/lib/store';

export default function Entrar() {
  const r = useRouter();
  const [f, setF] = useState({ email: '', pass: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await store.login(f.email, f.pass); r.push('/painel'); } catch (x) { setErr(x.message); setBusy(false); }
  }
  async function demo() { await store.demoLogin(); r.push('/painel'); }
  return (
    <AuthShell title="Entrar" subtitle="Acesse o painel do seu provedor.">
      <form onSubmit={submit} className="grid gap-3">
        <input className={inp} type="email" placeholder="E-mail" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <input className={inp} type="password" placeholder="Senha" autoComplete="current-password" value={f.pass} onChange={(e) => setF({ ...f, pass: e.target.value })} required />
        {err && <p className="text-sm text-rose-600">{err}</p>}
        <button disabled={busy} className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy && <Loader2 size={18} className="animate-spin" />}Entrar</button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-slate-400"><span className="h-px flex-1 bg-slate-200" />ou<span className="h-px flex-1 bg-slate-200" /></div>
      <button onClick={demo} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3.5 font-semibold hover:bg-slate-50"><PlayCircle size={18} /> Explorar com conta demonstração</button>
      <p className="mt-6 text-center text-sm text-slate-600">Ainda não tem conta? <a href="/cadastro" className="font-semibold text-indigo-600">Criar grátis</a></p>
    </AuthShell>
  );
}
