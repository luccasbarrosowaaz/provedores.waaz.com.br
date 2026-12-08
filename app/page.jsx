import {
  ArrowRight, Check, MousePointerClick, KanbanSquare, Wallet, Search, MonitorSmartphone, Globe, MessageCircle, MapPinned,
  Palette, ListChecks, Rocket, UserPlus, X, ShieldCheck, Zap, LayoutTemplate, Files, TrendingUp, ChevronDown, Sparkles,
} from 'lucide-react';
import { HeroPreview, LayoutGallery, CoverageDemo } from '@/components/lp/Interactive';
import { WAAZ, waLink } from '@/lib/data';

export const metadata = {
  title: { absolute: 'WAAZ Provedores | Site, CRM e ERP para provedores de internet' },
  alternates: { canonical: '/' },
  openGraph: { title: 'WAAZ Provedores', description: 'Site profissional com consulta de cobertura por CEP, CRM e ERP para provedores de internet. R$ 129,90/mês.', locale: 'pt_BR', type: 'website' },
};

const WA = waLink(WAAZ.whatsapp, 'Olá! Quero saber mais sobre o WAAZ Provedores.');
const H2 = ({ children, light }) => <h2 className={`text-[1.65rem] font-bold leading-tight tracking-tight md:text-[2.1rem] ${light ? 'text-white' : ''}`}>{children}</h2>;
const Eyebrow = ({ children, light }) => <p className={`mb-3 text-sm font-semibold uppercase tracking-[.14em] ${light ? 'text-cyan-300' : 'text-indigo-600'}`}>{children}</p>;

const FEATURES = [
  { icon: MousePointerClick, t: 'Editor visual de verdade', d: 'Clique no logo para trocar, clique no texto para editar. Tudo salva sozinho, sem botão de salvar.', big: true },
  { icon: MapPinned, t: 'Cobertura real por CEP', d: 'Cidade, bairro ou faixa de CEP. O visitante descobre na hora se é atendido e quais planos pode contratar.', big: true },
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
    <div className="overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      {/* Navegação */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5">
          <a href="/" className="flex items-center gap-2.5 font-bold"><img src="/icon.svg" alt="" className="h-8 w-8" /><span>WAAZ <span className="font-medium text-slate-500">Provedores</span></span></a>
          <nav className="hidden items-center gap-7 text-[15px] font-medium text-slate-600 lg:flex">
            <a href="#recursos" className="hover:text-slate-900">Recursos</a><a href="#modelos" className="hover:text-slate-900">Modelos</a>
            <a href="#cobertura" className="hover:text-slate-900">Cobertura</a><a href="#preco" className="hover:text-slate-900">Preço</a><a href="#duvidas" className="hover:text-slate-900">Dúvidas</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href="/entrar" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 sm:block">Entrar</a>
            <a href="/cadastro" className="rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Criar meu site</a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative px-5 pb-20 pt-14 md:pt-20">
        <div className="absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(60%_60%_at_20%_0%,rgba(79,70,229,.14),transparent),radial-gradient(40%_50%_at_90%_20%,rgba(6,182,212,.14),transparent)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
          <div className="wz-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-[13px] font-semibold text-indigo-700"><Sparkles size={14} /> Para provedores de internet</span>
            <h1 className="mt-5 text-[2rem] font-extrabold leading-[1.12] tracking-tight md:text-[2.5rem]">Site, CRM e ERP do seu provedor, prontos para vender.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">Escolha um dos 5 modelos, personalize clicando direto na página e publique com seu domínio. O visitante consulta a cobertura pelo CEP e o pedido cai no seu CRM.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/cadastro" className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-700">Criar meu site grátis <ArrowRight size={18} /></a>
              <a href="#modelos" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3.5 font-semibold hover:bg-slate-50">Ver os 5 modelos</a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {['Personalize grátis, pague só para publicar', 'Sem fidelidade', 'Suporte no WhatsApp'].map((t) => <span key={t} className="flex items-center gap-1.5"><Check size={16} className="text-emerald-500" />{t}</span>)}
            </div>
          </div>
          <div className="wz-rise [animation-delay:.15s]"><HeroPreview /></div>
        </div>
      </section>

      {/* Faixa */}
      <section className="border-y border-slate-200 bg-slate-50 px-5 py-6">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 text-center md:grid-cols-4">
          {[['5', 'modelos de layout'], ['100%', 'responsivo'], ['R$ 129,90', 'por mês, tudo incluso'], ['0', 'taxa de instalação']].map(([n, l]) => (
            <div key={l}><p className="text-2xl font-extrabold tracking-tight text-slate-900">{n}</p><p className="text-sm text-slate-500">{l}</p></div>
          ))}
        </div>
      </section>

      {/* Antes x depois */}
      <section className="px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center"><Eyebrow>O problema</Eyebrow><H2>Site de provedor não pode ser um folheto com formulário</H2>
            <p className="mt-4 text-lg text-slate-600">O cliente quer saber em segundos se a fibra chega na casa dele e quanto custa. Cada clique a mais é um cliente que vai para o concorrente.</p></div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-8">
              <p className="flex items-center gap-2 font-semibold text-slate-500"><X size={18} className="text-rose-500" /> O jeito antigo</p>
              <ul className="mt-5 space-y-3 text-slate-600">{['Formulário de "consulte a viabilidade" que manda e-mail', 'Cliente espera horas por uma resposta', 'Planos em imagem, sem SEO', 'Pedidos perdidos no e-mail e no WhatsApp', 'Para mudar um preço, precisa chamar o programador'].map((t) => <li key={t} className="flex gap-2.5"><X size={18} className="mt-0.5 shrink-0 text-rose-400" />{t}</li>)}</ul>
            </div>
            <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-cyan-50 p-8">
              <p className="flex items-center gap-2 font-semibold text-indigo-700"><Zap size={18} /> Com o WAAZ Provedores</p>
              <ul className="mt-5 space-y-3 text-slate-700">{['Consulta instantânea por CEP, cidade ou bairro', 'Mostra só os planos que existem naquele endereço', 'Planos em texto, indexáveis no Google', 'Todo pedido vira um card no CRM com plano e endereço', 'Você mesmo edita tudo, clicando na página'].map((t) => <li key={t} className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-emerald-500" />{t}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* Cobertura ao vivo */}
      <section id="cobertura" className="scroll-mt-16 bg-[#0b1020] px-5 py-24 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <Eyebrow light>Consulta de cobertura</Eyebrow><H2 light>Viabilidade em 2 segundos, não em 2 dias</H2>
            <p className="mt-4 text-lg leading-relaxed text-white/70">Você cadastra onde atende: a cidade inteira, uma lista de bairros ou faixas de CEP. Cada plano pode valer para todas as cidades ou só para algumas. O site faz o resto.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[['Por CEP', 'endereço completo na hora'], ['Por cidade', 'lista do que você atende'], ['Por bairro', 'precisão de rua em rua']].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-white/60">{d}</p></div>
              ))}
            </div>
          </div>
          <CoverageDemo />
        </div>
      </section>

      {/* Modelos */}
      <section id="modelos" className="scroll-mt-16 bg-slate-50 px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 max-w-3xl"><Eyebrow>5 modelos</Eyebrow><H2>Cinco estruturas de verdade, não cinco paletas de cor</H2>
            <p className="mt-4 text-lg text-slate-600">Cada modelo muda o cabeçalho, o destaque, a navegação e a forma de vender. Todos são sites reais: clique e navegue.</p></div>
          <div className="mb-10 grid gap-4 md:grid-cols-2">
            <div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-50 text-cyan-700"><LayoutTemplate size={20} /></span>
              <div><p className="font-semibold">One page (Aurora, Pulso, Prisma)</p><p className="mt-1 text-sm leading-relaxed text-slate-600">Tudo em uma página só, com o menu rolando até cada seção. Mais rápido para o cliente decidir, ótimo para anúncios e para provedores com poucos planos.</p></div>
            </div>
            <div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700"><Files size={20} /></span>
              <div><p className="font-semibold">Multipage (Atlas, Nexo)</p><p className="mt-1 text-sm leading-relaxed text-slate-600">Planos, Cobertura, Empresa e Contato em páginas próprias, cada uma com título e endereço. Mais páginas indexadas no Google e melhor para quem tem muitos planos ou cidades.</p></div>
            </div>
          </div>
          <LayoutGallery />
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="scroll-mt-16 px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center"><Eyebrow>Tudo incluso</Eyebrow><H2>Não é só um site. É o comercial do seu provedor.</H2></div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Ic, t, d, big }) => (
              <div key={t} className={`rounded-3xl border border-slate-200 p-7 ${big ? 'bg-gradient-to-br from-slate-900 to-indigo-950 text-white lg:col-span-1' : 'bg-white'}`}>
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${big ? 'bg-white/10 text-cyan-300' : 'bg-indigo-50 text-indigo-600'}`}><Ic size={22} /></span>
                <p className="mt-5 text-lg font-semibold">{t}</p>
                <p className={`mt-2 leading-relaxed ${big ? 'text-white/70' : 'text-slate-600'}`}>{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[[KanbanSquare, 'Por que um CRM?', 'Provedor perde venda por esquecer de retornar. Com o funil, cada interessado tem status, plano escolhido, endereço e um botão para chamar no WhatsApp.'],
              [Wallet, 'Por que um ERP?', 'Saber quanto entra por mês (MRR), quanto sai e o ticket médio é o que separa crescer de apagar incêndio. Simples, sem planilha.'],
              [Search, 'Por que SEO?', 'Quem pesquisa "internet fibra em Santana" está pronto para contratar. Páginas rápidas, com dados estruturados e textos editáveis, aparecem para essa busca.']].map(([Ic, t, d]) => (
              <div key={t}><Ic className="text-indigo-600" /><p className="mt-3 font-semibold">{t}</p><p className="mt-2 leading-relaxed text-slate-600">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="bg-slate-50 px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center"><Eyebrow>Como funciona</Eyebrow><H2>Do cadastro ao site no ar, em uma tarde</H2></div>
          <ol className="grid gap-5 md:grid-cols-4">
            {[[UserPlus, 'Crie sua conta', 'Nome do provedor, e-mail e WhatsApp. O site já nasce com seus dados.'],
              [Palette, 'Escolha e personalize', 'Modelo, cores, fonte, logo e textos. Clique e edite direto na página.'],
              [ListChecks, 'Planos e cobertura', 'Cadastre velocidades, preços e as cidades e bairros que você atende.'],
              [Rocket, 'Publique', 'Assine por R$ 129,90/mês, conecte seu domínio e pronto.']].map(([Ic, t, d], i) => (
              <li key={t} className="relative rounded-3xl border border-slate-200 bg-white p-6">
                <span className="text-sm font-bold text-indigo-600">0{i + 1}</span>
                <Ic className="mt-3 text-slate-900" /><p className="mt-4 font-semibold">{t}</p><p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center text-slate-600">Travou em algo? <a href={WA} target="_blank" rel="noopener" className="font-semibold text-indigo-600 underline-offset-4 hover:underline">Nossa equipe ajuda pelo WhatsApp</a>, inclusive a personalizar para você.</p>
        </div>
      </section>

      {/* Preço */}
      <section id="preco" className="scroll-mt-16 px-5 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div><Eyebrow>Preço</Eyebrow><H2>Um plano. Tudo dentro.</H2>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">Sem taxa de setup, sem cobrança por visita, sem módulo escondido. Você personaliza de graça e só assina quando decidir publicar.</p>
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-500"><ShieldCheck size={18} className="text-emerald-500" /> Pagamento seguro pelo Mercado Pago. Cancele quando quiser.</div></div>
          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-indigo-500 to-cyan-400 opacity-25 blur-2xl" />
            <div className="relative rounded-[1.75rem] border border-slate-200 bg-white p-8 shadow-xl">
              <p className="font-semibold text-slate-500">WAAZ Provedores</p>
              <p className="mt-2 flex items-baseline gap-1"><span className="text-5xl font-extrabold tracking-tight">R$ 129,90</span><span className="text-slate-500">/mês</span></p>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {['5 modelos de layout', 'Editor visual com salvamento automático', 'Consulta de cobertura por CEP', 'CRM com funil de vendas', 'ERP: clientes e financeiro', 'SEO técnico e dados estruturados', 'Hospedagem e SSL', 'Seu domínio próprio', 'WhatsApp flutuante', 'Suporte pelo WhatsApp'].map((t) => (
                  <li key={t} className="flex gap-2 text-[15px]"><Check size={18} className="mt-0.5 shrink-0 text-emerald-500" />{t}</li>
                ))}
              </ul>
              <a href="/cadastro" className="mt-8 flex items-center justify-center gap-2 rounded-full bg-indigo-600 py-4 font-semibold text-white hover:bg-indigo-700">Começar grátis agora <ArrowRight size={18} /></a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="scroll-mt-16 bg-slate-50 px-5 py-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10 text-center"><Eyebrow>Dúvidas</Eyebrow><H2>Perguntas frequentes</H2></div>
          <div className="space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-slate-200 bg-white px-6 py-4 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{q}<ChevronDown size={20} className="shrink-0 transition group-open:rotate-180" /></summary>
                <p className="mt-3 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#0b1020] px-8 py-14 text-white md:px-14">
          <div className="absolute inset-0 bg-[radial-gradient(50%_80%_at_100%_0%,rgba(6,182,212,.35),transparent),radial-gradient(50%_80%_at_0%_100%,rgba(79,70,229,.45),transparent)]" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div><p className="text-2xl font-bold md:text-3xl">Monte o site do seu provedor agora.</p><p className="mt-2 text-white/70">Grátis para personalizar. Leva menos tempo que um café.</p></div>
            <div className="flex flex-wrap gap-3">
              <a href="/cadastro" className="rounded-full bg-white px-6 py-3.5 font-semibold text-slate-900 hover:bg-slate-100">Criar meu site</a>
              <a href={WA} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-semibold hover:bg-white/10"><MessageCircle size={18} /> Falar com a WAAZ</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 px-5 py-10 text-sm text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
          <p>© {new Date().getFullYear()} WAAZ Tecnologia · CNPJ 57.657.318/0001-67 · Desde 2005 no mercado</p>
          <div className="flex gap-5"><a href="https://waaz.com.br" className="hover:text-slate-900">waaz.com.br</a><a href={WA} className="hover:text-slate-900">(11) 92141-5762</a></div>
        </div>
      </footer>

      <a href={WA} target="_blank" rel="noopener" aria-label="WhatsApp da WAAZ" className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-xl transition hover:scale-105"><MessageCircle size={26} /></a>
    </div>
  );
}
