'use client';
import { Check } from 'lucide-react';

export const inp = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <a href="/" className="flex items-center gap-2.5 font-bold"><img src="/icon.svg" alt="" className="h-8 w-8" />WAAZ <span className="font-medium text-slate-500">Provedores</span></a>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-[#0b1020] p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_10%,rgba(6,182,212,.35),transparent),radial-gradient(60%_60%_at_10%_90%,rgba(79,70,229,.5),transparent)]" />
        <div className="relative max-w-md">
          <p className="text-2xl font-bold leading-snug">Personalize tudo de graça. Assine só quando for publicar.</p>
          <ul className="mt-6 space-y-3 text-white/80">
            {['5 modelos prontos, com o seu visual', 'Consulta de cobertura por CEP', 'CRM e ERP inclusos', 'R$ 129,90/mês, sem fidelidade'].map((t) => <li key={t} className="flex gap-2.5"><Check size={18} className="mt-0.5 text-cyan-300" />{t}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
