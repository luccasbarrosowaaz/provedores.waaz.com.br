'use client';
import { useEffect, useState } from 'react';
import Site from './Site';
import { store } from '@/lib/store';

export default function LocalSite({ slug, page }) {
  const [site, setSite] = useState(undefined);
  useEffect(() => {
    const s = store.siteBySlug(slug);
    setSite(s);
    if (s) document.title = s.seo?.title || s.brand.name;
  }, [slug]);
  if (site === undefined) return <div className="grid min-h-screen place-items-center text-sm text-slate-400">Carregando…</div>;
  if (!site) return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div><p className="text-xl font-bold">Site não encontrado</p>
        <p className="mt-2 text-slate-500">Neste protótipo, sites criados ficam salvos no navegador em que foram editados.</p>
        <a href="/" className="mt-5 inline-block rounded-full bg-indigo-600 px-5 py-2.5 font-semibold text-white">Ir para WAAZ Provedores</a></div>
    </div>
  );
  return <Site site={site} page={page} />;
}
