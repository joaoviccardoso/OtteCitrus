import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { scrollToTop, useSmoothScroll } from './hooks/useSmoothScroll'
import { useHeroCurtain } from './hooks/useHeroCurtain'
import Preloader from './Preloader'
import PageTransition, { type PageTransitionHandle } from './PageTransition'
import CookieBanner from './consent/CookieBanner'
import LegalPage from './consent/LegalPage'
import MapEmbed from './consent/MapEmbed'
import { openCookiePreferences } from './consent/consent'
import { initTrackers } from './consent/trackers'

type Lang = 'pt' | 'en'
type Page = 'home' | 'company' | 'citrus' | 'operations' | 'contact' | 'privacy' | 'cookies' | 'terms'

// Dados de contato (altere aqui se precisar mudar no futuro)
const WHATSAPP_NUMBER = '5519999934832' // formato internacional, só números (wa.me)
const WHATSAPP_DISPLAY = '+55 19 99993-4832'
const CONTACT_EMAIL = 'contato.ottecitrus@gmail.com'

// Imagens do hero de cada página: a transição as baixa e decodifica enquanto a cortina ainda está entrando
const heroImages: Record<Page, string[]> = {
  home: ['/media/orchard-hero.png'], // imagem do hero no desktop (no mobile, ver preloadFor)
  company: ['/media/orchard-sunset.png'],
  citrus: ['/media/orange-cluster.png'],
  operations: ['/images/industry.png'],
  contact: [],
  privacy: [],
  cookies: [],
  terms: [],
}

/** true em telas de desktop (acima de 980px, mesmo breakpoint do menu mobile no CSS) */
const DESKTOP_QUERY = '(min-width: 981px)'

/** Imagens a pré-carregar na transição. Na home depende do dispositivo: desktop usa a imagem, mobile usa o poster do vídeo. */
const preloadFor = (page: Page): string[] =>
  page === 'home' && !window.matchMedia(DESKTOP_QUERY).matches ? ['/media/orchard-aisle.webp'] : heroImages[page]

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY)
    const onChange = () => setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return isDesktop
}

const pathToPage: Record<string, Page> = {
  '/': 'home',
  '/a-empresa': 'company',
  '/citrus': 'citrus',
  '/nossa-atuacao': 'operations',
  '/contato': 'contact',
  '/politica-de-privacidade': 'privacy',
  '/politica-de-cookies': 'cookies',
  '/termos-de-uso': 'terms',
}

const pageToPath = Object.fromEntries(Object.entries(pathToPage).map(([path, page]) => [page, path])) as Record<Page, string>

/** Descobre a página pela URL, aceitando barra final (/contato/) e caindo na home se não existir. */
const pageFromPath = (path: string): Page => pathToPage[path.length > 1 ? path.replace(/\/+$/, '') : path] || 'home'

const content = {
  pt: {
    nav: [
      ['home', 'Início'],
      ['company', 'A empresa'],
      ['citrus', 'Citrus'],
      ['operations', 'Nossa atuação'],
      ['contact', 'Contato'],
    ] as [Page, string][],
    contact: 'Fale conosco',
    eyebrow: 'Intermediação comercial de citrus',
    heroTitle: 'Nosso mundo?',
    heroAccent: 'É Citrus!',
    heroText: 'Atuamos na intermediação comercial de citrus, realizando a aquisição de frutas junto a produtores rurais e negociando o fornecimento para packing house do mercado in natura e indústrias de suco e processamento.',
    discover: 'Conheça a OTTE',
    national: 'Atuação nacional',
    homeIntroTitle: 'Negócios que começam no campo e chegam mais longe.',
    homeIntroText: 'A OTTE CITRUS atua na intermediação de frutas cítricas para o mercado in natura e a indústria. Cuidamos de cada negociação com transparência, agilidade e presença em todas as etapas.',
    since: 'De Conchal para o Brasil',
    sinceText: 'No coração de uma das regiões citrícolas mais relevantes do país, construímos pontes comerciais sólidas para toda a cadeia.',
    strengths: [
      ['01', 'Proximidade', 'Relações diretas, escuta ativa e acompanhamento próximo de cada operação.'],
      ['02', 'Conhecimento', 'Leitura de mercado e experiência prática na cadeia citrícola.'],
      ['03', 'Confiança', 'Negociações claras, responsáveis e orientadas a relações duradouras.'],
    ],
    marketsTitle: 'Do pomar a cada mercado',
    marketsText: 'Estratégias comerciais específicas para diferentes destinos da fruta.',
    fresh: 'Mercado in natura',
    freshText: 'Conectamos produtores a packing houses e compradores que exigem padrão, variedade e regularidade.',
    industry: 'Indústria',
    industryText: 'Organizamos operações para processamento, alinhando colheita, qualidade e logística contratada pela OTTE.',
    learn: 'Saiba mais',
    ctaTitle: 'Seu próximo negócio em citrus começa aqui.',
    ctaText: 'Converse com quem entende o campo, o mercado e o valor de uma boa parceria.',
    companyEyebrow: 'A empresa',
    companyTitle: 'Uma história construída entre pomares e boas relações.',
    companyLead: 'A OTTE CITRUS nasceu da vivência do seu fundador no agronegócio e da convicção de que uma negociação bem conduzida gera valor para todos os lados.',
    companyStoryTitle: 'Nossa história',
    companyStory: [
      'A história da OTTE CITRUS começou a ser construída ainda na juventude de seu fundador, por volta dos 17 anos, quando passou a acompanhar seu avô nas atividades do campo e nas colheitas de citrus.',
      'Foi nesse contato direto com o ambiente rural que nasceu o interesse pelo setor citrícola. Ao longo desse período, conheceu propriedades, produtores e profissionais do setor, desenvolvendo uma compreensão cada vez maior sobre a atividade e o mercado.',
      'Com a orientação de um primo que já atuava no ramo, começou a aprofundar seus conhecimentos e a dar os primeiros passos nas negociações de citrus. Com o tempo, adquiriu experiência, desenvolveu seus próprios relacionamentos comerciais e passou a conduzir sua trajetória de forma independente.',
      'Dessa vivência e do desejo de construir seu próprio caminho nasceu a OTTE CITRUS. O nome OTTE representa o sobrenome de seu fundador, enquanto CITRUS expressa sua ligação com o setor citrícola e com a atividade que deu origem à empresa.',
      'Atualmente, a OTTE CITRUS atua na intermediação comercial de citrus, realizando a compra de frutas diretamente de produtores rurais e a venda para barracões, que destinam os frutos ao mercado in natura, além de atender diretamente indústrias de suco e processamento.',
      'Com raízes no campo e foco no setor citrícola, a empresa busca desenvolver sua atuação com seriedade, compromisso e dedicação em cada negociação, construindo relações comerciais duradouras.',
      'Uma história que começou no campo e continua sendo construída a cada nova etapa.',
    ],
    nameTitle: 'A origem do nome',
    nameText: 'OTTE é a assinatura de uma origem familiar e de um compromisso pessoal com cada negociação. CITRUS declara, de forma direta, o universo ao qual a empresa dedica seu conhecimento, sua energia e seu futuro.',
    pillars: [
      ['Missão', 'Atuar na intermediação comercial de citrus, atendendo produtores, packing house e indústrias com seriedade e compromisso.'],
      ['Visão', 'Ser referência nacional em intermediação de citrus, reconhecida pela confiança e excelência em cada operação.'],
      ['Valores', 'Ética, proximidade, transparência, compromisso, conhecimento e respeito pelo campo.'],
    ],
    citrusEyebrow: 'Nosso portfólio',
    citrusTitle: 'Citrus em toda a sua diversidade.',
    citrusLead: 'Conhecemos as características, a sazonalidade e os destinos de cada fruta para construir negociações mais assertivas.',
    categories: [
      ['Laranjas', '/media/fruit-laden-tree.webp', [
        'Pera Rio',
        'Natal',
        'Valência',
        'Hamlin',
        'Folha Murcha',
        'Bahia',
        'Baianinha',
        'Lima',
        'Rubi',
        'Westin',
        'Seleta',
        'Charmute',
        'Cara Cara',
        'Sanguínea'
      ]],
      ['Limões', '/images/lemons.png', [
        'Tahiti',
        'Siciliano',
        'Galego',
        'Cravo',
        'Rosa'
      ]],
      ['Tangerinas', '/images/tangerines.png', [
        'Ponkan',
        'Murcott',
        'Mexerica Rio',
        'Mexerica Cravo',
        'Tangerina Cravo',
        'Clementina',
        'Dekopon'
      ]],
    ] as [string, string, string[]][],
    fruitNote: 'Disponibilidade sujeita à safra, região e padrão comercial.',
    galleryEyebrow: 'Direto do pomar',
    galleryTitle: 'A fruta em seu melhor momento.',
    galleryText: 'Registros reais dos pomares que traduzem a qualidade, o cuidado e a força da citricultura.',
    operationsEyebrow: 'Nossa atuação',
    operationsTitle: 'Coordenação precisa. Negócios mais fluidos.',
    operationsLead: 'Atuamos como elo comercial e operacional, coordenando as etapas necessárias para que cada negociação aconteça com clareza e eficiência.',
    packingTitle: 'Atendimento aos packing house',
    packingSteps: [
      ['Intermediação', 'Aproximamos produtores e compradores, alinhando variedade, volume, padrão e condições comerciais.'],
      ['Organização da colheita', 'Coordenamos o planejamento e o ritmo da colheita junto às partes envolvidas.'],
      ['Carregamento pelo comprador', 'O comprador é responsável pela retirada e pelo carregamento da fruta na propriedade.'],
    ],
    industryTitle: 'Atendimento à indústria',
    industrySteps: [
      ['Intermediação', 'Conectamos a oferta dos pomares às demandas de processamento industrial.'],
      ['Organização da colheita', 'Planejamos a operação para atender volumes e janelas acordadas.'],
      ['Contratação do transporte', 'A OTTE contrata e coordena o transporte com parceiros especializados até a indústria.'],
    ],
    operationNote: 'A OTTE CITRUS não atua como transportadora. Coordenamos a contratação de prestadores especializados para operações destinadas à indústria.',
    contactEyebrow: 'Contato',
    contactTitle: 'Vamos falar de citrus?',
    contactLead: 'Estamos em Conchal-SP, conectados às principais regiões produtoras e aos mercados de todo o Brasil.',
    whatsapp: 'WhatsApp',
    whatsappMessage: 'Olá, OTTE CITRUS! Vim pelo site e gostaria de conversar sobre negociação de citrus.',
    email: 'E-mail',
    emailSubject: 'Contato pelo site - OTTE CITRUS',
    emailBody: 'Olá, OTTE CITRUS!\n\nVim pelo site e gostaria de conversar sobre negociação de citrus.\n\nNome:\nTelefone:\nMensagem:',
    instagram: 'Instagram',
    location: 'Localização',
    locationText: 'Conchal — São Paulo, Brasil',
    openMap: 'Abrir no Google Maps',
    footerText: 'Intermediação de Citrus para o mercado in natura e a indústria.',
    privacy: 'Política de Privacidade',
    cookiesPolicy: 'Política de Cookies',
    cookiePrefs: 'Preferências de cookies',
    terms: 'Termos de Uso',
    rights: 'Todos os direitos reservados.',
    legalUpdated: 'Última atualização: maio de 2025',
    termsTitle: 'Termos de Uso',
    termsBody: [
      ['1. Uso do site', 'Este site apresenta informações institucionais da OTTE CITRUS. Ao acessá-lo, você concorda em utilizá-lo de forma lícita e responsável.'],
      ['2. Conteúdo', 'Os conteúdos têm caráter informativo e podem ser atualizados sem aviso prévio. Disponibilidade de frutas, condições e operações são definidas em cada negociação.'],
      ['3. Propriedade intelectual', 'Textos, elementos visuais, marca e demais conteúdos pertencem à OTTE CITRUS ou são utilizados sob licença e não podem ser reproduzidos sem autorização.'],
      ['4. Responsabilidade', 'A OTTE CITRUS busca manter informações corretas, mas não garante disponibilidade ininterrupta do site nem se responsabiliza por links e serviços de terceiros.'],
    ],
  },
  en: {
    nav: [
      ['home', 'Home'],
      ['company', 'Our company'],
      ['citrus', 'Citrus'],
      ['operations', 'What we do'],
      ['contact', 'Contact'],
    ] as [Page, string][],
    contact: 'Talk to us',
    eyebrow: 'Citrus commercial brokerage',
    heroTitle: 'Our world?',
    heroAccent: 'It’s Citrus!',
    heroText: 'We connect producers, storage facilities, and industries through proximity, commercial intelligence, and deep, on-the-ground expertise.',
    discover: 'Discover OTTE',
    national: 'Nationwide reach',
    homeIntroTitle: 'Business that starts in the field and goes further.',
    homeIntroText: 'OTTE CITRUS brokers citrus fruit for the fresh market and industry. We handle every negotiation with transparency, agility and a close presence throughout the process.',
    since: 'From Conchal to Brazil',
    sinceText: 'At the heart of one of Brazil’s most important citrus-growing regions, we build strong commercial bridges across the entire chain.',
    strengths: [
      ['01', 'Proximity', 'Direct relationships, active listening and close support in every operation.'],
      ['02', 'Expertise', 'Market intelligence and hands-on experience across the citrus chain.'],
      ['03', 'Trust', 'Clear, responsible negotiations focused on long-term relationships.'],
    ],
    marketsTitle: 'From the orchard to every market',
    marketsText: 'Dedicated commercial strategies for each fruit destination.',
    fresh: 'Fresh market',
    freshText: 'We connect growers to packing houses and buyers who value quality, variety and consistency.',
    industry: 'Industry',
    industryText: 'We organize processing operations by aligning harvesting, quality and transportation contracted by OTTE.',
    learn: 'Learn more',
    ctaTitle: 'Your next citrus deal starts here.',
    ctaText: 'Talk to people who understand the field, the market and the value of a strong partnership.',
    companyEyebrow: 'Our company',
    companyTitle: 'A story built among orchards and trusted relationships.',
    companyLead: 'OTTE CITRUS was born from its founder’s experience in agribusiness and the belief that a well-led negotiation creates value for everyone.',
    companyStoryTitle: 'Our story',
    companyStory: [
      'The story of OTTE CITRUS began to take shape during its founder’s youth, at around the age of 17, when he started accompanying his grandfather in fieldwork and citrus harvests.',
      'It was through this direct contact with rural life that his interest in the citrus sector was born. During this period, he met properties, growers and industry professionals, developing an increasingly deep understanding of the activity and the market.',
      'With guidance from a cousin who already worked in the business, he began expanding his knowledge and taking his first steps in citrus negotiations. Over time, he gained experience, developed his own commercial relationships and began pursuing his path independently.',
      'OTTE CITRUS grew from this experience and the desire to build his own path. The name OTTE represents its founder’s surname, while CITRUS expresses his connection to the citrus sector and the activity that gave rise to the company.',
      'Today, OTTE CITRUS works in citrus commercial brokerage, purchasing fruit directly from rural growers and selling it to packing houses that supply the fresh fruit market, while also serving juice and processing industries directly.',
      'With roots in the field and a focus on the citrus sector, the company strives to work with integrity, commitment and dedication in every negotiation, building lasting commercial relationships.',
      'A story that began in the field and continues to be built with every new chapter.',
    ],
    nameTitle: 'The origin of our name',
    nameText: 'OTTE is the signature of a family origin and a personal commitment to every negotiation. CITRUS directly expresses the world to which the company dedicates its expertise, energy and future.',
    pillars: [
      ['Mission', 'Engage in the commercial intermediation of citrus, serving producers, packing houses, and industrial processors with seriousness and commitment.'],
      ['Vision', 'Become a nationwide reference in citrus brokerage, recognized for trust and excellence in every operation.'],
      ['Values', 'Ethics, proximity, transparency, commitment, expertise and respect for the field.'],
    ],
    citrusEyebrow: 'Our portfolio',
    citrusTitle: 'Citrus in all its diversity.',
    citrusLead: 'We understand the characteristics, seasonality and destinations of each fruit to build better negotiations.',
    categories: [
      ['Oranges', '/media/fruit-laden-tree.webp', [
        'Pera Rio',
        'Natal',
        'Valencia',
        'Hamlin',
        'Folha Murcha',
        'Bahia',
        'Baianinha',
        'Lima',
        'Rubi',
        'Westin',
        'Seleta',
        'Charmute',
        'Cara Cara',
        'Blood orange'
      ]],
      ['Lemons & limes', '/images/lemons.png', [
        'Tahiti lime',
        'Sicilian lemon',
        'Galego lime',
        'Cravo lemon',
        'Rosa lemon'
      ]],
      ['Tangerines', '/images/tangerines.png', [
        'Ponkan',
        'Murcott',
        'Rio tangerine',
        'Cravo tangerine',
        'Cravo mandarin',
        'Clementine',
        'Dekopon'
      ]],
    ] as [string, string, string[]][],
    fruitNote: 'Availability is subject to season, region and commercial grade.',
    galleryEyebrow: 'Straight from the orchard',
    galleryTitle: 'Fruit at its finest.',
    galleryText: 'Real orchard imagery that reflects the quality, care and strength of citrus growing.',
    operationsEyebrow: 'What we do',
    operationsTitle: 'Precise coordination. Smoother business.',
    operationsLead: 'We act as a commercial and operational link, coordinating the stages required for each negotiation to happen clearly and efficiently.',
    packingTitle: 'Support for packing houses',
    packingSteps: [
      ['Brokerage', 'We connect growers and buyers, aligning variety, volume, grade and commercial terms.'],
      ['Harvest organization', 'We coordinate harvest planning and pace with all parties involved.'],
      ['Buyer pickup', 'The buyer is responsible for fruit pickup and loading at the farm.'],
    ],
    industryTitle: 'Industry service',
    industrySteps: [
      ['Brokerage', 'We connect orchard supply with industrial processing demand.'],
      ['Harvest organization', 'We plan the operation according to agreed volumes and delivery windows.'],
      ['Transportation contracting', 'OTTE hires and coordinates specialized transportation partners to the industry.'],
    ],
    operationNote: 'OTTE CITRUS is not a transportation company. We coordinate the hiring of specialized service providers for operations serving the industry.',
    contactEyebrow: 'Contact',
    contactTitle: 'Let’s talk citrus?',
    contactLead: 'We are based in Conchal, São Paulo, connected to key growing regions and markets throughout Brazil.',
    whatsapp: 'WhatsApp',
    whatsappMessage: 'Hello, OTTE CITRUS! I found you through your website and would like to talk about citrus brokerage.',
    email: 'Email',
    emailSubject: 'Website contact - OTTE CITRUS',
    emailBody: 'Hello, OTTE CITRUS!\n\nI found you through your website and would like to talk about citrus brokerage.\n\nName:\nPhone:\nMessage:',
    instagram: 'Instagram',
    location: 'Location',
    locationText: 'Conchal — São Paulo, Brazil',
    openMap: 'Open in Google Maps',
    footerText: 'Citrus brokerage for the fresh market and industry.',
    privacy: 'Privacy Policy',
    cookiesPolicy: 'Cookie Policy',
    cookiePrefs: 'Cookie preferences',
    terms: 'Terms of Use',
    rights: 'All rights reserved.',
    legalUpdated: 'Last updated: May 2025',
    termsTitle: 'Terms of Use',
    termsBody: [
      ['1. Website use', 'This website provides institutional information about OTTE CITRUS. By accessing it, you agree to use it lawfully and responsibly.'],
      ['2. Content', 'Content is informational and may be updated without notice. Fruit availability, terms and operations are defined in each negotiation.'],
      ['3. Intellectual property', 'Texts, visual elements, brand and other content belong to OTTE CITRUS or are used under license and may not be reproduced without authorization.'],
      ['4. Liability', 'OTTE CITRUS strives to maintain accurate information but does not guarantee uninterrupted website availability and is not responsible for third-party links or services.'],
    ],
  },
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    whatsapp: <><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 20.5 11.7Z" /><path d="M8.2 7.8c.3-.6.7-.6 1-.1l.8 1.8c.2.4 0 .7-.3 1l-.5.5c.8 1.7 2 2.9 3.8 3.7l.6-.7c.3-.3.6-.4 1-.2l1.7.8c.5.2.5.7.3 1.1-.5.9-1.4 1.4-2.4 1.3-3.5-.4-7.4-4-7.8-7.5-.1-.7.8-1.5 1.8-1.7Z" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    insta: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    leaf: <><path d="M19 4C11 4 5 8 5 15c0 2 1 4 3 5 1-6 4-10 9-13-4 4-6 8-7 13 7 0 10-7 9-16Z" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Flag({ code }: { code: 'pt' | 'en' }) {
  return (
    <svg className="flag" width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
      {code === 'pt' ? (
        <>
          <rect width="20" height="14" fill="#009c3b" />
          <path d="M10 1.6 18 7l-8 5.4L2 7Z" fill="#ffdf00" />
          <circle cx="10" cy="7" r="3" fill="#002776" />
          <path d="M7.1 6.3c1.9-.5 4.1-.2 5.8 1" stroke="#fff" strokeWidth=".5" fill="none" />
        </>
      ) : (
        <>
          <rect width="20" height="14" fill="#012169" />
          <path d="M0 0l20 14M20 0 0 14" stroke="#fff" strokeWidth="2.6" />
          <path d="M0 0l20 14M20 0 0 14" stroke="#c8102e" strokeWidth="1.2" />
          <path d="M10 0v14M0 7h20" stroke="#fff" strokeWidth="4.4" />
          <path d="M10 0v14M0 7h20" stroke="#c8102e" strokeWidth="2.4" />
        </>
      )}
    </svg>
  )
}

function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className={`logo ${inverted ? 'logo-inverted' : ''}`}>
      <img src="/media/otte-citrus-logo.png" alt="OTTE CITRUS" />
    </span>
  )
}

function SectionIntro({ eyebrow, title, text, light = false }: { eyebrow: string; title: string; text?: string; light?: boolean }) {
  return <div className={`section-intro reveal ${light ? 'light' : ''}`}><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>
}

function WaveDivider({ color, className = '' }: { color: string; className?: string }) {
  return (
    <div className={`wave-divider ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d="M0,62 C210,118 370,105 548,70 C748,30 900,12 1088,48 C1235,77 1340,94 1440,63 L1440,120 L0,120 Z" fill={color} />
      </svg>
    </div>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>('pt')
  const [page, setPage] = useState<Page>(() => pageFromPath(window.location.pathname))
  const [menuOpen, setMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const isDesktop = useIsDesktop()
  const t = content[lang]

  // Links de contato com mensagem padrão (acompanham o idioma selecionado)
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t.whatsappMessage)}`
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(t.emailBody)}`

  // Lenis (uma única vez) + efeito cortina/parallax dos heros (reconstruído a cada troca de página)
  useSmoothScroll()
  useHeroCurtain(page)

  // Ferramentas de análise/marketing só entram aqui, e só depois da autorização (ver consent/trackers.ts)
  useEffect(() => initTrackers(), [])

  // Transição entre páginas: a cortina cobre a tela, a rota troca por baixo e a cortina segue para a direita
  const transition = useRef<PageTransitionHandle>(null)
  const pageRef = useRef(page) // página realmente exibida (evita closures antigas no popstate)

  // Troca a página de forma síncrona (flushSync) para o DOM novo já existir quando a cortina revelar
  const commit = useCallback((next: Page, push: boolean) => {
    if (push) window.history.pushState({}, '', pageToPath[next])
    pageRef.current = next
    flushSync(() => {
      setPage(next)
      setMenuOpen(false)
    })
  }, [])

  // Se o usuário usou voltar/avançar durante uma transição, a URL pode estar à frente da tela
  const syncWithUrl = useCallback(() => {
    const target = pageFromPath(window.location.pathname)
    if (target !== pageRef.current) commit(target, false)
  }, [commit])

  const navigate = (next: Page) => {
    setMenuOpen(false)
    if (next === pageRef.current) {
      scrollToTop() // já está nela: só sobe suavemente
      return
    }
    void transition.current?.run(() => commit(next, true), { preload: preloadFor(next) }).then(syncWithUrl)
  }

  useEffect(() => {
    const pop = () => {
      const next = pageFromPath(window.location.pathname)
      if (next === pageRef.current) return
      const handle = transition.current
      if (!handle) return commit(next, false)
      if (handle.busy) return // o syncWithUrl ao fim da transição atual acerta a tela
      void handle.run(() => commit(next, false), { preload: preloadFor(next) }).then(syncWithUrl)
    }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [commit, syncWithUrl])

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible')
    }), { threshold: 0.12 })
    let timer = 0
    const start = () => { timer = window.setTimeout(() => document.querySelectorAll('.reveal').forEach((el) => observer.observe(el)), 30) }
    // Em troca de página, espera a cortina começar a sair para os .reveal animarem à vista
    const holding = document.documentElement.classList.contains('pt-hold')
    if (holding) window.addEventListener('page-transition:reveal', start, { once: true })
    else start()
    return () => { window.clearTimeout(timer); window.removeEventListener('page-transition:reveal', start); observer.disconnect() }
  }, [page, lang])

  const LinkButton = ({ to, children, className = '' }: { to: Page; children: React.ReactNode; className?: string }) =>
    <button className={className} onClick={() => navigate(to)}>{children}</button>

  const Home = () => (
    <>
      <section className="hero">
        {isDesktop ? (
          // Desktop: imagem fixa (sem vídeo, que nem é baixado)
          <img src="/images/orchard-hero.png" alt="" />
        ) : (
          // Mobile: continua com o vídeo
          <video autoPlay muted loop playsInline preload="auto" poster="/media/orchard-aisle.webp" aria-label={lang === 'pt' ? 'Pomar de laranjas' : 'Orange orchard'}>
            <source src="/media/orchard-tour.mp4" type="video/mp4" />
          </video>
        )}
        <div className="hero-shade" />
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="hero-kicker">{t.eyebrow}</span>
            <h1>{t.heroTitle}<br /><em>{t.heroAccent}</em></h1>
            <p>{t.heroText}</p>
            <div className="hero-actions">
              <LinkButton to="company" className="btn btn-orange">{t.discover}<Icon name="arrow" /></LinkButton>
              <LinkButton to="operations" className="text-link text-link-light">{t.national}<Icon name="arrow" /></LinkButton>
            </div>
          </div>
          <div className="hero-stamp"><Icon name="leaf" size={26} /><span>OTTE<br />CITRUS</span><small>CONCHAL · SP</small></div>
        </div>
        <div className="scroll-hint"><span />SCROLL</div>
      </section>

      <section className="section intro-section">
        <WaveDivider color="#ffffff" className="wave-curtain" />
        <div className="container intro-grid">
          <SectionIntro eyebrow="OTTE CITRUS" title={t.homeIntroTitle} text={t.homeIntroText} />
          <div className="origin-card reveal">
            <div className="origin-number">BR</div>
            <div><h3>{t.since}</h3><p>{t.sinceText}</p></div>
          </div>
        </div>
        <div className="container strengths">
          {t.strengths.map(([number, title, text]) => <article className="strength reveal" key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="section markets">
        <WaveDivider color="#f4f2eb" className="wave-top" />
        <div className="container">
          <SectionIntro eyebrow={t.national} title={t.marketsTitle} text={t.marketsText} />
          <div className="market-grid">
            <article className="market-card reveal"><img src="/media/orange-branch.webp" alt={lang === 'pt' ? 'Laranjas maduras no pomar' : 'Ripe oranges in the orchard'} /><div className="market-overlay" /><div className="market-copy"><span>01</span><h3>{t.fresh}</h3><p>{t.freshText}</p><LinkButton to="operations" className="text-link text-link-light">{t.learn}<Icon name="arrow" /></LinkButton></div></article>
            <article className="market-card reveal"><img src="/images/industry.png" alt="" /><div className="market-overlay" /><div className="market-copy"><span>02</span><h3>{t.industry}</h3><p>{t.industryText}</p><LinkButton to="operations" className="text-link text-link-light">{t.learn}<Icon name="arrow" /></LinkButton></div></article>
          </div>
        </div>
        <WaveDivider color="#236b3a" className="wave-bottom" />
      </section>
      {Cta()}
    </>
  )

  const Company = () => (
    <>
      {PageHero({ eyebrow: t.companyEyebrow, title: t.companyTitle, text: t.companyLead, image: "/media/orchard-sunset.webp", })}
      <section className="section"><div className="container story-grid">
        <div className="story-image reveal"><img src="/media/orange-tree.webp" alt={lang === 'pt' ? 'Pé de laranja carregado' : 'Fruit-laden orange tree'} /><span>CONCHAL<br />SÃO PAULO</span></div>
        <div className="story-copy reveal"><span className="eyebrow">01 — {t.companyStoryTitle}</span><h2>{t.companyStoryTitle}</h2><div className="story-paragraphs">{t.companyStory.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div><div className="name-block"><span className="eyebrow">02 — OTTE CITRUS</span><h3>{t.nameTitle}</h3><p>{t.nameText}</p></div></div>
      </div></section>
      <section className="section pillars-section"><WaveDivider color="#f4f2eb" className="wave-top" /><div className="container"><div className="pillars">{t.pillars.map(([title, text], i) => <article className="pillar reveal" key={title}><span>0{i + 1}</span><Icon name="leaf" size={28} /><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
      {Cta()}
    </>
  )

  const Citrus = () => (
    <>
      {PageHero({ eyebrow: t.citrusEyebrow, title: t.citrusTitle, text: t.citrusLead, image: "/media/orange-cluster.webp", })}
      <section className="section citrus-section"><div className="container">
        <div className="fruit-list">{t.categories.map(([name, image, fruits], i) => <article className="fruit-row reveal" key={name}>
          <div className="fruit-image"><img src={image} alt={name} /><span>0{i + 1}</span></div>
          <div className="fruit-copy"><span className="eyebrow">CITRUS / 0{i + 1}</span><h2>{name}</h2><div className="fruit-tags">{fruits.map((fruit) => <span key={fruit}>{fruit}</span>)}</div><p>{t.fruitNote}</p></div>
        </article>)}</div>
        <div className="orchard-gallery">
          <div className="gallery-copy reveal"><span className="eyebrow">{t.galleryEyebrow}</span><h2>{t.galleryTitle}</h2><p>{t.galleryText}</p></div>
          <figure className="gallery-image gallery-image-tall reveal"><img src="/media/orange-closeup.webp" alt={lang === 'pt' ? 'Detalhe de laranjas no pé' : 'Close-up of oranges on the tree'} /></figure>
          <figure className="gallery-image reveal"><img src="/media/orchard-canopy.webp" alt={lang === 'pt' ? 'Laranjeira carregada sob o céu' : 'Fruit-laden orange tree under the sky'} /></figure>
        </div>
      </div></section>
      {Cta()}
    </>
  )

  const Operations = () => (
    <>
      {PageHero({ eyebrow: t.operationsEyebrow, title: t.operationsTitle, text: t.operationsLead, image: "/images/industry.png", })}
      <section className="section operations-section"><div className="container">
        {OperationBlock({ number: "01", title: t.packingTitle, image: "/images/packing-house.png", steps: t.packingSteps })}
        {OperationBlock({ number: "02", title: t.industryTitle, image: "/images/industry.png", steps: t.industrySteps, reverse: true })}
        <div className="operation-note reveal"><Icon name="leaf" size={30} /><p>{t.operationNote}</p></div>
      </div></section>
      {Cta()}
    </>
  )

  const Contact = () => (
    <>
      <section className="contact-hero"><div className="container contact-head"><SectionIntro eyebrow={t.contactEyebrow} title={t.contactTitle} text={t.contactLead} light /></div></section>
      <section className="contact-section"><div className="container contact-grid">
        <div className="contact-list">
          <a className="contact-item reveal" href={whatsappHref} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={25} /><div><span>{t.whatsapp}</span><strong>{WHATSAPP_DISPLAY}</strong></div><Icon name="arrow" /></a>
          <a className="contact-item reveal" href={mailHref}><Icon name="mail" size={25} /><div><span>{t.email}</span><strong>{CONTACT_EMAIL}</strong></div><Icon name="arrow" /></a>
          <a className="contact-item reveal" href="https://instagram.com/otte_citrus" target="_blank" rel="noreferrer"><Icon name="insta" size={25} /><div><span>{t.instagram}</span><strong>@otte_citrus</strong></div><Icon name="arrow" /></a>
          <div className="contact-location reveal"><Icon name="pin" size={25} /><div><span>{t.location}</span><strong>{t.locationText}</strong></div></div>
        </div>
        <div className="map-wrap reveal"><MapEmbed lang={lang} title="Conchal - SP" src="https://www.google.com/maps?q=Conchal%20SP%20Brasil&z=12&output=embed" /><a href="https://maps.google.com/?q=Conchal+SP+Brasil" target="_blank" rel="noreferrer">{t.openMap}<Icon name="arrow" /></a></div>
      </div></section>
    </>
  )

  const Legal = ({ type }: { type: 'privacy' | 'cookies' | 'terms' }) => {
    if (type !== 'terms') return <LegalPage kind={type} lang={lang} onNavigate={navigate} />
    const title = t.termsTitle
    const body = t.termsBody
    return <><section className="legal-hero"><div className="container"><span className="eyebrow">OTTE CITRUS</span><h1>{title}</h1><p>{t.legalUpdated}</p></div></section><section className="legal-content"><div className="container legal-inner">{body.map(([heading, text]) => <article key={heading}><h2>{heading}</h2><p>{text}</p></article>)}</div></section></>
  }

  function Cta() {
    return <section className="cta"><div className="cta-fruit" /><div className="container cta-inner"><div><span className="eyebrow">OTTE CITRUS</span><h2>{t.ctaTitle}</h2><p>{t.ctaText}</p></div><LinkButton to="contact" className="btn btn-orange">{t.contact}<Icon name="arrow" /></LinkButton></div></section>
  }

  function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text: string; image: string }) {
    return <section className="page-hero"><img src={image} alt="" /><div className="page-hero-shade" /><div className="container page-hero-content"><span className="hero-kicker">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div></section>
  }

  function OperationBlock({ number, title, image, steps, reverse = false }: { number: string; title: string; image: string; steps: string[][]; reverse?: boolean }) {
    return <article className={`operation-block ${reverse ? 'reverse' : ''}`}>
      <div className="operation-image reveal"><img src={image} alt="" /><span>{number}</span></div>
      <div className="operation-copy reveal"><span className="eyebrow">{t.operationsEyebrow} / {number}</span><h2>{title}</h2><div>{steps.map(([heading, text], i) => <div className="step" key={heading}><span>{i + 1}</span><div><h3>{heading}</h3><p>{text}</p></div></div>)}</div></div>
    </article>
  }

  // Chamados como funções (e não como <Componente />) para o React não remontar a página a cada re-render
  const pages: Record<Page, () => React.ReactNode> = { home: Home, company: Company, citrus: Citrus, operations: Operations, contact: Contact, privacy: () => Legal({ type: 'privacy' }), cookies: () => Legal({ type: 'cookies' }), terms: () => Legal({ type: 'terms' }) }

  return (
    <div>
      <CookieBanner lang={lang} ready={!loading} onNavigate={navigate} />
      <header className="header">
        <div className="container header-inner">
          <button className="logo-button" onClick={() => navigate('home')}><Logo /></button>
          <nav className={`nav ${menuOpen ? 'open' : ''}`}>
            {t.nav.map(([key, label]) => <button key={key} className={page === key ? 'active' : ''} onClick={() => navigate(key)}>{label}</button>)}
            <div className="mobile-contact"><LinkButton to="contact" className="btn btn-green">{t.contact}<Icon name="arrow" /></LinkButton></div>
          </nav>
          <div className="header-actions">
            <div className="lang-switch">
              <button className={lang === 'pt' ? 'active' : ''} onClick={() => setLang('pt')} aria-label="Português">
                <Flag code="pt" />PT
              </button>
              <i />
              <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')} aria-label="English">
                <Flag code="en" />EN
              </button>
            </div>
            <LinkButton to="contact" className="btn btn-green desktop-contact">{t.contact}<Icon name="arrow" /></LinkButton>
            <button className="menu-button" aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} size={25} /></button>
          </div>
        </div>
      </header>
      <main>{pages[page]()}</main>
      <footer className="footer"><div className="container footer-main"><Logo inverted /><p>{t.footerText}</p><div className="footer-nav">{t.nav.map(([key, label]) => <button key={key} onClick={() => navigate(key)}>{label}</button>)}</div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} OTTE CITRUS. {t.rights}</span><div><button onClick={() => navigate('privacy')}>{t.privacy}</button><button onClick={() => navigate('cookies')}>{t.cookiesPolicy}</button><button onClick={openCookiePreferences}>{t.cookiePrefs}</button><button onClick={() => navigate('terms')}>{t.terms}</button></div></div></footer>
      <a className="whatsapp-float" href={whatsappHref} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Icon name="whatsapp" size={27} /></a>
      <PageTransition ref={transition} />
      {loading && <Preloader onDone={() => setLoading(false)} />}
    </div>
  )
}