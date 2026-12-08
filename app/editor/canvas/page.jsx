'use client';
import { useCallback, useEffect, useState } from 'react';
import Site from '@/components/site/Site';

// Roda dentro do iframe do editor. Recebe o site do editor e devolve as edições.
export default function Canvas() {
  const [site, setSite] = useState(null);
  const [page, setPage] = useState('');
  const post = (msg) => window.parent?.postMessage({ wz: 1, ...msg }, window.location.origin);
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || !e.data?.wz) return;
      if (e.data.type === 'site') setSite(e.data.site);
      if (e.data.type === 'page') { setPage(e.data.page); window.scrollTo(0, 0); }
      if (e.data.type === 'scroll') document.getElementById(e.data.id)?.scrollIntoView({ behavior: 'smooth' });
    };
    window.addEventListener('message', onMsg);
    post({ type: 'ready' });
    return () => window.removeEventListener('message', onMsg);
  }, []);
  const patch = useCallback((path, value) => post({ type: 'patch', path, value }), []);
  const pick = useCallback((path) => post({ type: 'pick', path }), []);
  const focus = useCallback((panel, id) => post({ type: 'focus', panel, id }), []);
  const go = useCallback((p) => { setPage(p); window.scrollTo(0, 0); post({ type: 'page', page: p }); }, []);
  if (!site) return <div className="grid min-h-screen place-items-center text-sm text-slate-400">Carregando prévia…</div>;
  return <Site site={site} edit page={page} patch={patch} pick={pick} focus={focus} go={go} />;
}
