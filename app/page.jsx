import {
  ArrowRight, ArrowUpRight, Check, MousePointerClick, KanbanSquare, Wallet, Search,
  MonitorSmartphone, Globe, MessageCircle, MapPinned, Palette, ListChecks, Rocket,
  UserPlus, X, ShieldCheck, Zap, LayoutTemplate, Files, TrendingUp, ChevronDown,
} from 'lucide-react';
import { HeroPreview, LayoutGallery, CoverageDemo } from '@/components/lp/Interactive';
import { WAAZ, waLink } from '@/lib/data';

export const metadata = {
  title: { absolute: 'WAAZ Provedores | Site, CRM e ERP para provedores de internet' },
  alternates: { canonical: '/' },
  openGraph: { title: 'WAAZ Provedores', description: 'Site profissional com consulta de cobertura por CEP, CRM e ERP para provedores de internet. R$ 129,90/mês.', locale: 'pt_BR', type: 'website' },
};

const WA = waLink(WAAZ.whatsapp, 'Olá! Quero saber mais sobre o WAAZ Provedores.');

const H2 = ({ children, light = false, className = '' }) => (
  <h2 className={`lp-heading text-[2.25rem] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[3.5rem] ${light ? 'text-white' : 'text-[#111b29]'} ${className}`}>{children}</h2>
);
const Eyebrow = ({ children, light = false }) => (
  <p className={`lp-mono mb-5 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] ${light ? 'text-[#58c7f3]' : 'text-[#087fb6]'}`}>
    <span className="h-2 w-2 bg-[#0da2e7]" aria-hidden="true" />{children}
  </p>
);
const Button = ({ href, children, secondary = false, dark = false, className = '', ...props }) => (
  <a href={href} className={`lp-button group inline-flex min-h-12 items-center justify-center gap-3 rounded-[10px] px-5 py-3 text-sm font-bold ${secondary ? 'border border-[#b8c5cf] bg-transparent text-[#152233] hover:border-[#0da2e7] hover:text-[#087fb6]' : dark ? 'bg-[#111b29] text-white hover:bg-[#203147]' : 'bg-[#0da2e7] text-[#071421] hover:bg-[#43b9ec]'} ${className}`} {...props}>
    {children}<ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
  </a>
);

const FEATURES = [
  { icon: MousePointerClick, t: 'Editor visual de verdade', d: 'Clique no logo para trocar, clique no texto para editar. Tudo salva sozinho, sem botão de salvar.' },
  { icon: MapPinned, t: 'Cobertura real por CEP', d: 'Cidade, bairro ou faixa de CEP. O visitante descobre na hora se é atendido e quais planos pode contratar.' },
  { icon: KanbanSquare, t: 'CRM comercial', d: 'Cada consulta e pedido vira um card no funil: novo, em contato, instalação agendada, cliente.' },
  { icon: Wallet, t: 'ERP do provedor', d: 'Assinantes, mensalidades, receitas, despesas e MRR calculado automaticamente.' },
  { icon: TrendingUp, t: 'Mapa de expansão', d: 'Quem consultou e não tem cobertura vira lista de espera agrupada por bairro. Você sabe onde puxar fibra.' },
  { icon: Search, t: 'SEO técnico', d: 'Título e descrição editáveis, dados estruturados de empresa, planos e dúvidas, páginas rápidas.' },
  { icon: MonitorSmartphone, t: 'Responsivo de verdade', d: 'Prévia em computador, tablet e celular dentro do editor. Nada quebra.' },
  { icon: Globe, t: 'Domínio e SSL', d: 'Usa o seu domínio com certificado de segurança. Se precisar, a nossa equipe configura.' },
  { icon: MessageCircle, t: 'WhatsApp flutuante', d: 'Número, mensagem e posição configuráveis. Dá para desligar quando quiser.' },
];

const FAQ = [
  ['Preciso pagar para testar?', 'Não. Você cria a conta, escolhe o modelo e personaliza tudo de graça. Só paga quando clicar em publicar.'],
  ['O que está incluso nos R$ 129,90?', 'Site com os 5 modelos à disposição, hospedagem, SSL, editor visual, CRM, ERP, SEO e suporte pelo WhatsApp. Sem taxa de instalação.'],
  ['Já tenho domínio. Como faço?', 'No momento de publicar perguntamos se você consegue alterar o DNS sozinho. Se sim, mostramos os dois registros para copiar. Se não, nossa equipe faz por você: no Registro.br basta incluir o ID técnico LUB248.'],
  ['E se eu ainda não tenho domínio?', 'Seu site já fica no ar em um endereço provisório e te ajudamos a registrar o .com.br ideal.'],
  ['Posso trocar de modelo depois?', 'Pode, a qualquer momento. Seus textos, planos e cobertura continuam lá, só muda o visual.'],
  ['Tem fidelidade?', 'Não. A assinatura é mensal pelo Mercado Pago e você cancela quando quiser.'],
];

export default function Home() {
  const ld = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'WAAZ Provedores', applicationCategory: 'BusinessApplication', operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '129.90', priceCurrency: 'BRL' },
    publisher: { '@type': 'Organization', name: 'WAAZ Tecnologia', url: 'https://waaz.com.br' },
  };

  return (
    <div className="lp-root overflow-x-hidden bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <div className="bg-[#0da2e7] px-5 py-2 text-[#071421]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 text-[11px] font-bold uppercase tracking-[0.12em]">
          <span>Tecnologia WAAZ para provedores de internet</span>
          <span className="hidden sm:inline">Na Av. Paulista, desde 2005</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-[#dce4e9] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-5 py-4 md:gap-6">
          <a href="/" className="flex items-center gap-2.5" aria-label="WAAZ Provedores — início">
            <img src="/icon.svg" alt="" className="h-8 w-8 sm:h-9 sm:w-9" />
            <span className="lp-heading whitespace-nowrap text-base font-bold tracking-[-0.03em] sm:text-lg">WAAZ <span className="font-medium text-[#637284]">Provedores</span></span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-[#536273] lg:flex" aria-label="Navegação principal">
            {[['Recursos', '#recursos'], ['Modelos', '#modelos'], ['Cobertura', '#cobertura'], ['Preço', '#preco'], ['Dúvidas', '#duvidas']].map(([label, href]) => (
              <a key={href} href={href} className="lp-nav-link">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="/entrar" className="hidden px-4 py-2 text-sm font-bold text-[#334255] hover:text-[#087fb6] sm:block">Entrar</a>
            <Button href="/cadastro" className="min-h-10 px-3 py-2 sm:px-4">Criar <span className="hidden sm:inline">meu </span>site</Button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#0b1421] px-5 pt-16 text-white md:pt-24">
        <div className="lp-outline-word pointer-events-none absolute -right-5 top-4 hidden select-none lg:block" aria-hidden="true">WAAZ</div>
        <div className="relative mx-auto max-w-[1280px]">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="wz-rise lg:col-span-8">
              <Eyebrow light>Site + CRM + ERP</Eyebrow>
              <h1 className="lp-heading max-w-[850px] text-[3.1rem] font-semibold leading-[0.96] tracking-[-0.055em] sm:text-[4.4rem] lg:text-[5.6rem]">
                Seu provedor inteiro.<br /><span className="text-[#45c1f2]">Em uma plataforma.</span>
              </h1>
            </div>
            <div className="wz-rise [animation-delay:.12s] lg:col-span-4 lg:pb-2">
              <p className="max-w-md text-lg leading-relaxed text-[#b9c5d1]">Escolha um dos 5 modelos, personalize clicando direto na página e publique com seu domínio. O visitante consulta a cobertura pelo CEP e o pedido cai no seu CRM.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/cadastro">Criar meu site grátis</Button>
                <a href="#modelos" className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-[#405064] px-5 py-3 text-sm font-bold text-white hover:border-[#45c1f2] hover:text-[#45c1f2]">Ver os modelos <ArrowUpRight size={17} /></a>
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-5 border-t border-[#283748] pt-5 md:grid-cols-[180px_1fr] md:gap-8">
            <div className="flex flex-row flex-wrap gap-x-5 gap-y-2 md:flex-col md:gap-3 md:pt-3">
              {['Site profissional', 'Cobertura por CEP', 'Funil comercial', 'Gestão financeira'].map((item, i) => (
                <div key={item} className="lp-mono flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#8fa0b2]"><span className="text-[#45c1f2]">0{i + 1}</span>{item}</div>
              ))}
            </div>
            <div className="wz-rise pb-14 [animation-delay:.2s] md:pb-20"><HeroPreview /></div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#dce4e9] bg-white px-5" aria-label="Resumo da plataforma">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 md:grid-cols-4">
          {[['05', 'modelos de layout'], ['100%', 'responsivo'], ['R$ 129,90', 'por mês, tudo incluso'], ['R$ 0', 'taxa de instalação']].map(([n, l], i) => (
            <div key={l} className={`py-7 md:py-9 ${i > 0 ? 'md:border-l md:border-[#dce4e9] md:pl-8' : ''} ${i % 2 ? 'border-l border-[#dce4e9] pl-5 md:pl-8' : ''}`}>
              <p className="lp-heading text-3xl font-semibold tracking-[-0.04em] text-[#111b29] md:text-4xl">{n}</p>
              <p className="mt-1 text-sm text-[#637284]">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#f3f6f8] px-5 py-20 md:py-28">
        <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>O problema</Eyebrow>
            <H2>Cliente quer resposta.<br />Não um formulário.</H2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-[#59697a]">Ele quer saber em segundos se a fibra chega na casa dele e quanto custa. Cada clique a mais é um cliente que vai para o concorrente.</p>
          </div>
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-7">
            <div className="border-t-2 border-[#a9b5bf] pt-5">
              <p className="lp-mono flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#73808c]"><X size={16} /> O jeito antigo</p>
              <ul className="mt-7 space-y-5 text-[#667585]">
                {['Formulário de "consulte a viabilidade" que manda e-mail', 'Cliente espera horas por uma resposta', 'Planos em imagem, sem SEO', 'Pedidos perdidos no e-mail e no WhatsApp', 'Para mudar um preço, precisa chamar o programador'].map((t) => <li key={t} className="flex gap-3 leading-relaxed"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#a9b5bf]" />{t}</li>)}
              </ul>
            </div>
            <div className="border-t-2 border-[#0da2e7] pt-5">
              <p className="lp-mono flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#087fb6]"><Zap size={16} /> Com o WAAZ</p>
              <ul className="mt-7 space-y-5 text-[#26384a]">
                {['Consulta instantânea por CEP, cidade ou bairro', 'Mostra só os planos que existem naquele endereço', 'Planos em texto, indexáveis no Google', 'Todo pedido vira um card no CRM com plano e endereço', 'Você mesmo edita tudo, clicando na página'].map((t) => <li key={t} className="flex gap-3 leading-relaxed"><Check size={17} className="mt-1 shrink-0 text-[#087fb6]" />{t}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="cobertura" className="scroll-mt-20 bg-[#0b1421] px-5 py-20 text-white md:py-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid items-end gap-8 border-b border-[#2a3a4c] pb-10 lg:grid-cols-12">
            <div className="lg:col-span-7"><Eyebrow light>Consulta de cobertura</Eyebrow><H2 light>Viabilidade em 2 segundos.<br /><span className="text-[#45c1f2]">Não em 2 dias.</span></H2></div>
            <p className="max-w-lg text-lg leading-relaxed text-[#a9b8c7] lg:col-span-5">Você cadastra onde atende: a cidade inteira, uma lista de bairros ou faixas de CEP. Cada plano pode valer para todas as cidades ou só para algumas. O site faz o resto.</p>
          </div>
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
            <div className="grid gap-px bg-[#2a3a4c] sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              {[['01', 'Por CEP', 'Endereço completo na hora.'], ['02', 'Por cidade', 'A lista exata do que você atende.'], ['03', 'Por bairro', 'Precisão para crescer rua a rua.']].map(([n, t, d]) => (
                <div key={t} className="flex gap-5 bg-[#0b1421] py-5 sm:px-4 lg:px-0">
                  <span className="lp-mono text-xs text-[#45c1f2]">{n}</span><div><p className="lp-heading text-xl font-semibold">{t}</p><p className="mt-1 text-sm text-[#93a4b5]">{d}</p></div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-7"><CoverageDemo /></div>
          </div>
        </div>
      </section>

      <section id="modelos" className="scroll-mt-20 bg-white px-5 py-20 md:py-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7"><Eyebrow>5 modelos</Eyebrow><H2>Cinco estruturas.<br />Não cinco paletas.</H2></div>
            <p className="max-w-lg text-lg leading-relaxed text-[#59697a] lg:col-span-5">Cada modelo muda o cabeçalho, o destaque, a navegação e a forma de vender. Todos são sites reais: clique e navegue.</p>
          </div>
          <div className="my-12 grid gap-px border-y border-[#dce4e9] bg-[#dce4e9] md:grid-cols-2">
            <div className="flex gap-5 bg-white py-6 md:pr-8">
              <LayoutTemplate size={24} className="shrink-0 text-[#087fb6]" />
              <div><p className="lp-heading text-xl font-semibold">One page <span className="ml-1 text-sm font-normal text-[#758494]">Aurora, Pulso, Prisma</span></p><p className="mt-2 leading-relaxed text-[#637284]">Tudo em uma página só, com o menu rolando até cada seção. Mais rápido para o cliente decidir, ótimo para anúncios e para provedores com poucos planos.</p></div>
            </div>
            <div className="flex gap-5 bg-white py-6 md:pl-8">
              <Files size={24} className="shrink-0 text-[#087fb6]" />
              <div><p className="lp-heading text-xl font-semibold">Multipage <span className="ml-1 text-sm font-normal text-[#758494]">Atlas, Nexo</span></p><p className="mt-2 leading-relaxed text-[#637284]">Planos, Cobertura, Empresa e Contato em páginas próprias. Mais páginas indexadas no Google e melhor para quem tem muitos planos ou cidades.</p></div>
            </div>
          </div>
          <LayoutGallery />
        </div>
      </section>

      <section id="recursos" className="scroll-mt-20 bg-[#f3f6f8] px-5 py-20 md:py-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7"><Eyebrow>Tudo incluso</Eyebrow><H2>Não é só um site.<br />É o seu comercial.</H2></div>
            <p className="max-w-md text-lg leading-relaxed text-[#59697a] lg:col-span-5">Da primeira busca no Google à mensalidade do assinante: uma operação conectada, sem planilhas paralelas.</p>
          </div>
          <div className="mt-14 grid border-t border-[#cbd6de] md:grid-cols-2 md:gap-x-12">
            {FEATURES.map(({ icon: Ic, t, d }, i) => (
              <article key={t} className="lp-feature group grid grid-cols-[34px_1fr_auto] gap-4 border-b border-[#cbd6de] py-6 md:py-7">
                <span className="lp-mono pt-1 text-[11px] font-semibold text-[#087fb6]">{String(i + 1).padStart(2, '0')}</span>
                <div><h3 className="lp-heading text-xl font-semibold tracking-[-0.02em] text-[#172435]">{t}</h3><p className="mt-2 leading-relaxed text-[#637284]">{d}</p></div>
                <Ic size={22} strokeWidth={1.6} className="mt-1 text-[#7c8b99] transition-colors group-hover:text-[#0da2e7]" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 md:py-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-3xl"><Eyebrow>Como funciona</Eyebrow><H2>Do cadastro ao ar.<br />Em uma tarde.</H2></div>
          <ol className="mt-14 grid gap-10 md:grid-cols-4 md:gap-0">
            {[[UserPlus, 'Crie sua conta', 'Nome do provedor, e-mail e WhatsApp. O site já nasce com seus dados.'],
              [Palette, 'Escolha e personalize', 'Modelo, cores, fonte, logo e textos. Clique e edite direto na página.'],
              [ListChecks, 'Planos e cobertura', 'Cadastre velocidades, preços e as cidades e bairros que você atende.'],
              [Rocket, 'Publique', 'Assine por R$ 129,90/mês, conecte seu domínio e pronto.']].map(([Ic, t, d], i) => (
              <li key={t} className="relative border-t-2 border-[#0da2e7] pt-5 md:pr-8">
                <div className="flex items-center justify-between"><span className="lp-heading text-4xl font-semibold tracking-[-0.05em] text-[#c2d0da]">0{i + 1}</span><Ic size={23} strokeWidth={1.7} className="text-[#087fb6]" /></div>
                <h3 className="lp-heading mt-8 text-xl font-semibold">{t}</h3><p className="mt-3 text-sm leading-relaxed text-[#637284]">{d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 border-l-2 border-[#0da2e7] pl-4 text-[#59697a]">Travou em algo? <a href={WA} target="_blank" rel="noopener" className="font-bold text-[#087fb6] underline decoration-[#8bd7f5] underline-offset-4 hover:text-[#075e88]">Nossa equipe ajuda pelo WhatsApp</a>, inclusive a personalizar para você.</p>
        </div>
      </section>

      <section id="preco" className="scroll-mt-20 bg-[#0da2e7] px-5 py-20 text-[#071421] md:py-28">
        <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="lp-mono mb-5 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]"><span className="h-2 w-2 bg-[#071421]" />Preço único</p>
            <H2 className="!text-[#071421]">Um plano.<br />Tudo dentro.</H2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-[#12445d]">Sem taxa de setup, sem cobrança por visita, sem módulo escondido. Você personaliza de graça e só assina quando decidir publicar.</p>
            <div className="mt-7 flex items-center gap-3 text-sm font-semibold"><ShieldCheck size={19} /> Pagamento seguro pelo Mercado Pago.<br className="sm:hidden" /> Cancele quando quiser.</div>
          </div>
          <div className="border border-[#071421] bg-white p-6 shadow-[10px_10px_0_#071421] sm:p-9 lg:col-span-7">
            <div className="flex flex-col justify-between gap-5 border-b border-[#dce4e9] pb-7 sm:flex-row sm:items-end">
              <div><p className="lp-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#637284]">WAAZ Provedores</p><p className="lp-heading mt-3 text-[3.2rem] font-semibold leading-none tracking-[-0.055em] text-[#111b29] sm:text-[4.3rem]">R$ 129,90</p></div>
              <span className="pb-1 font-semibold text-[#637284]">por mês</span>
            </div>
            <ul className="mt-7 grid gap-x-7 gap-y-4 sm:grid-cols-2">
              {['5 modelos de layout', 'Editor visual com salvamento automático', 'Consulta de cobertura por CEP', 'CRM com funil de vendas', 'ERP: clientes e financeiro', 'SEO técnico e dados estruturados', 'Hospedagem e SSL', 'Seu domínio próprio', 'WhatsApp flutuante', 'Suporte pelo WhatsApp'].map((t) => (
                <li key={t} className="flex gap-2.5 text-[15px] text-[#334255]"><Check size={17} className="mt-0.5 shrink-0 text-[#087fb6]" />{t}</li>
              ))}
            </ul>
            <Button href="/cadastro" dark className="mt-8 w-full">Começar grátis agora</Button>
          </div>
        </div>
      </section>

      <section id="duvidas" className="scroll-mt-20 bg-[#f3f6f8] px-5 py-20 md:py-28">
        <div className="mx-auto grid max-w-[1100px] gap-12 md:grid-cols-[280px_1fr]">
          <div><Eyebrow>Dúvidas</Eyebrow><H2 className="!text-[2.5rem]">Antes de<br />começar.</H2><p className="mt-5 text-[#637284]">O que você precisa saber, sem letra miúda.</p></div>
          <div className="border-t border-[#bfcbd4]">
            {FAQ.map(([q, a], i) => (
              <details key={q} className="lp-faq group border-b border-[#bfcbd4]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 font-semibold text-[#1b2a3a]"><span className="flex gap-4"><span className="lp-mono pt-1 text-[10px] text-[#087fb6]">0{i + 1}</span>{q}</span><ChevronDown size={20} className="shrink-0 text-[#087fb6] transition-transform group-open:rotate-180" /></summary>
                <p className="max-w-2xl pb-6 pl-9 leading-relaxed text-[#59697a]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0b1421] px-5 py-20 text-white md:py-28">
        <div className="mx-auto max-w-[1280px]">
          <Eyebrow light>Seu próximo cliente está buscando</Eyebrow>
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <h2 className="lp-heading text-[2.8rem] font-semibold leading-[0.98] tracking-[-0.05em] sm:text-[4rem] lg:col-span-8 lg:text-[5rem]">Coloque seu provedor<br /><span className="text-[#45c1f2]">no caminho dele.</span></h2>
            <div className="lg:col-span-4"><p className="mb-6 text-lg text-[#a9b8c7]">Grátis para personalizar. Leva menos tempo que um café.</p><div className="flex flex-wrap gap-3"><Button href="/cadastro">Criar meu site</Button><a href={WA} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-[#405064] px-5 py-3 text-sm font-bold hover:border-[#45c1f2] hover:text-[#45c1f2]"><MessageCircle size={18} /> Falar com a WAAZ</a></div></div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#283748] bg-[#0b1421] px-5 py-9 text-sm text-[#8fa0b2]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} WAAZ Tecnologia · CNPJ 57.657.318/0001-67 · Desde 2005</p>
          <div className="flex gap-6"><a href="https://waaz.com.br" className="hover:text-[#45c1f2]">waaz.com.br</a><a href={WA} className="hover:text-[#45c1f2]">(11) 92141-5762</a></div>
        </div>
      </footer>

      <a href={WA} target="_blank" rel="noopener" aria-label="WhatsApp da WAAZ" className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-[12px] bg-[#20ba5a] text-white shadow-[4px_4px_0_#071421] transition-transform hover:-translate-y-1"><MessageCircle size={26} /></a>
    </div>
  );
}
