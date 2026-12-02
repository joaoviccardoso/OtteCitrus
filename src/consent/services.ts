import type { ConsentCategory } from './consent'

/**
 * Inventário REAL de serviços/armazenamento do site, por categoria.
 * É a fonte única da verdade: alimenta o painel de preferências e a tabela da Política de Cookies.
 * Ao adicionar uma ferramenta (ex.: Google Analytics), registre-a aqui E ligue-a em `trackers.ts`.
 */
export type Localized = { pt: string; en: string }

export type ServiceDef = {
  id: string
  category: ConsentCategory
  name: Localized
  provider: string
  purpose: Localized
  data: Localized
  duration: Localized
  privacyUrl?: string
}

export const services: ServiceDef[] = [
  {
    id: 'cookie-preferences',
    category: 'necessary',
    name: { pt: 'Registro das suas preferências de cookies', en: 'Record of your cookie preferences' },
    provider: 'OTTE CITRUS',
    purpose: { pt: 'Lembrar as escolhas feitas no aviso de cookies.', en: 'Remember the choices made in the cookie notice.' },
    data: {
      pt: 'Chave "otte-citrus:cookie-consent" no localStorage do navegador, com suas escolhas, a versão das regras e a data. Fica só no seu dispositivo e não é enviada a nenhum servidor.',
      en: 'Key "otte-citrus:cookie-consent" in the browser’s localStorage, with your choices, the rules version and the date. It stays on your device only and is not sent to any server.',
    },
    duration: { pt: 'Até 12 meses, ou até você limpar os dados do navegador.', en: 'Up to 12 months, or until you clear your browser data.' },
  },
  {
    id: 'google-fonts',
    category: 'necessary',
    name: { pt: 'Google Fonts (fontes DM Sans e Manrope)', en: 'Google Fonts (DM Sans and Manrope fonts)' },
    provider: 'Google LLC',
    purpose: { pt: 'Exibir a tipografia do site.', en: 'Display the site’s typography.' },
    data: {
      pt: 'Ao abrir o site, o navegador baixa as fontes dos servidores do Google, que recebem o endereço IP e dados técnicos da requisição (como navegador e página de origem).',
      en: 'When the site opens, the browser downloads the fonts from Google’s servers, which receive the IP address and technical request data (such as browser and referring page).',
    },
    duration: { pt: 'Definido pelo Google.', en: 'Defined by Google.' },
    privacyUrl: 'https://policies.google.com/privacy',
  },
  {
    id: 'google-maps',
    category: 'marketing',
    name: { pt: 'Google Maps (mapa da página de Contato)', en: 'Google Maps (map on the Contact page)' },
    provider: 'Google LLC',
    purpose: { pt: 'Mostrar a localização da empresa em um mapa interativo.', en: 'Show the company’s location on an interactive map.' },
    data: {
      pt: 'Só é carregado com a sua autorização. Ao carregar, o Google recebe o endereço IP e dados do navegador e pode definir cookies e identificadores próprios.',
      en: 'Only loaded with your permission. Once loaded, Google receives the IP address and browser data and may set its own cookies and identifiers.',
    },
    duration: { pt: 'Definido pelo Google.', en: 'Defined by Google.' },
    privacyUrl: 'https://policies.google.com/privacy',
  },
]
