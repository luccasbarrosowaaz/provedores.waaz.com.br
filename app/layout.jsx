import './globals.css';

export const metadata = {
  metadataBase: new URL('https://provedores.waaz.com.br'),
  title: { default: 'WAAZ Provedores | Site, CRM e ERP para provedores de internet', template: '%s | WAAZ Provedores' },
  description: 'Crie o site do seu provedor de internet em minutos: 5 modelos, editor visual, consulta de cobertura por CEP, CRM e ERP inclusos por R$ 129,90/mês.',
};
export const viewport = { themeColor: '#0b1421', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700&family=Figtree:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body className="bg-white text-[#0b1020] antialiased">{children}</body>
    </html>
  );
}
