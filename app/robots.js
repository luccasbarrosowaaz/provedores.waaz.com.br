export default function robots() {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/painel', '/editor', '/publicar', '/api'] }], sitemap: 'https://provedores.waaz.com.br/sitemap.xml' };
}
