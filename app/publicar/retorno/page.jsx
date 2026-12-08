'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, Loader2, XCircle, ExternalLink, LayoutDashboard } from 'lucide-react';
import { store } from '@/lib/store';

function Retorno() {
  const q = useSearchParams();
  const [st, setSt] = useState({ loading: true });
  useEffect(() => {
    const site = store.mySite();
    const id = q.get('preapproval_id') || site?.subscription?.id;
    if (!id) return setSt({ error: 'Não encontramos a assinatura.' });
    fetch(`/api/checkout/status?id=${encodeURIComponent(id)}`).then((r) => r.json()).then((d) => {
      if (d.error) return setSt({ error: d.error });
      if (site && d.siteId === site.id) {
        store.saveSite({ ...site, status: d.status === 'authorized' ? 'publicado' : site.status, subscription: { ...site.subscription, id: d.id, status: d.status, next: d.next } });
      }
      setSt({ status: d.status, site: store.mySite() });
    }).catch(() => setSt({ error: 'Falha ao consultar o Mercado Pago.' }));
  }, []);
  const s = st.site;
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {st.loading ? <Loader2 className="mx-auto animate-spin text-slate-400" size={32} /> :
          st.error ? <><XCircle className="mx-auto text-rose-500" size={44} /><p className="mt-4 text-lg font-bold">{st.error}</p></> :
          st.status === 'authorized' ? <><CheckCircle2 className="mx-auto text-emerald-500" size={48} /><p className="mt-4 text-xl font-bold">Seu site está no ar!</p>
            <p className="mt-2 text-slate-600">Assinatura confirmada. {s?.domain?.has === 'sim' ? `Assim que o DNS de ${s.domain.domain} propagar, ele abre no seu domínio.` : 'Ele já abre no endereço provisório.'}</p></> :
          <><Clock className="mx-auto text-amber-500" size={44} /><p className="mt-4 text-xl font-bold">Pagamento em processamento</p>
            <p className="mt-2 text-slate-600">Assim que o Mercado Pago confirmar, seu site é publicado automaticamente.</p></>}
        <div className="mt-6 flex justify-center gap-2">
          {s && <a href={`/s/${s.slug}`} target="_blank" className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold">Ver site <ExternalLink size={15} /></a>}
          <a href="/painel" className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><LayoutDashboard size={15} /> Ir ao painel</a>
        </div>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Retorno /></Suspense>; }
