import { notFound } from 'next/navigation';
import Site from '@/components/site/Site';
import LocalSite from '@/components/site/LocalSite';
import { SEEDS, PAGES, layoutById } from '@/lib/data';

const pageLabel = (p) => PAGES.find((x) => x.id === p)?.label;

export function generateStaticParams() {
  return Object.values(SEEDS).flatMap((s) =>
    layoutById(s.layout).type === 'multipage' ? PAGES.map((p) => ({ slug: s.slug, page: p.id ? [p.id] : [] })) : [{ slug: s.slug, page: [] }]);
}

export async function generateMetadata({ params }) {
  const { slug, page = [] } = await params;
  const s = SEEDS[slug];
  if (!s) return { title: 'Site do provedor', robots: { index: false } };
  const p = page[0] || '';
  const title = p ? `${pageLabel(p)} | ${s.brand.name}` : s.seo.title;
  return {
    title: { absolute: title }, description: s.seo.description, keywords: s.seo.keywords,
    alternates: { canonical: `/s/${slug}${p ? '/' + p : ''}` },
    openGraph: { title, description: s.seo.description, type: 'website', locale: 'pt_BR', siteName: s.brand.name },
  };
}

export default async function Page({ params }) {
  const { slug, page = [] } = await params;
  const p = page[0] || '';
  if (p && !pageLabel(p)) notFound();
  const s = SEEDS[slug];
  if (!s) return <LocalSite slug={slug} page={p} />;
  const ld = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness',
    name: s.brand.name, telephone: s.contact.phone, email: s.contact.email,
    address: { '@type': 'PostalAddress', streetAddress: s.contact.address, addressCountry: 'BR' },
    areaServed: s.coverage.areas.map((a) => ({ '@type': 'City', name: `${a.city} - ${a.uf}` })),
    makesOffer: s.plans.filter((x) => x.active).map((x) => ({
      '@type': 'Offer', name: `${x.name} ${x.speed} ${x.unit}`, price: x.price.toFixed(2), priceCurrency: 'BRL',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: x.price.toFixed(2), priceCurrency: 'BRL', unitText: 'MONTH' },
    })),
  };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.content.faq.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <Site site={s} page={p} />
    </>
  );
}
