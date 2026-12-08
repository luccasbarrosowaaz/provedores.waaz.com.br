import { SEEDS, PAGES, layoutById } from '@/lib/data';
const base = 'https://provedores.waaz.com.br';
export default function sitemap() {
  return [{ url: base, priority: 1 }, ...Object.values(SEEDS).flatMap((s) =>
    (layoutById(s.layout).type === 'multipage' ? PAGES : [PAGES[0]]).map((p) => ({ url: `${base}/s/${s.slug}${p.id ? '/' + p.id : ''}`, priority: 0.5 })))];
}
