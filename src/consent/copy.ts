export type Lang = 'pt' | 'en'

/** Textos do banner, do painel de preferências e do mapa bloqueado (PT/EN, como o resto do site). */
export const consentCopy = {
  pt: {
    banner: {
      title: 'Sua privacidade em primeiro lugar',
      text: 'Este site usa apenas o necessário para funcionar. Conteúdos de terceiros (como o mapa do Google) e eventuais ferramentas de análise ou marketing só são ativados com a sua autorização.',
      more: 'Saiba mais na',
      and: 'e na',
      privacy: 'Política de Privacidade',
      cookies: 'Política de Cookies',
      acceptAll: 'Aceitar todos',
      rejectOptional: 'Rejeitar não necessários',
      customize: 'Personalizar',
    },
    modal: {
      title: 'Preferências de cookies',
      intro: 'Escolha o que você autoriza. Você pode mudar de ideia quando quiser, pelo link "Preferências de cookies" no rodapé do site.',
      close: 'Fechar',
      save: 'Salvar preferências',
      acceptAll: 'Aceitar todos',
      rejectOptional: 'Rejeitar não necessários',
      revoke: 'Revogar consentimento',
      revoked: 'Consentimento revogado. Os recursos não necessários foram desativados.',
      alwaysOn: 'Sempre ativos',
      services: 'Serviços nesta categoria',
      noServices: 'Nenhum serviço desta categoria está ativo neste site no momento.',
      readMore: 'Detalhes na',
      and: 'e na',
      categories: {
        necessary: {
          title: 'Cookies necessários',
          short: 'Necessário',
          text: 'Garantem o funcionamento básico do site e guardam as suas escolhas de privacidade. Não podem ser desativados.',
        },
        analytics: {
          title: 'Cookies analíticos',
          short: 'Analítico',
          text: 'Medem como o site é usado (páginas visitadas, tempo de navegação) para melhorar o conteúdo. Ficam desativados até você permitir.',
        },
        marketing: {
          title: 'Cookies de marketing e conteúdo de terceiros',
          short: 'Marketing',
          text: 'Permitem conteúdos de terceiros, como o mapa do Google, e publicidade ou remarketing, se houver. Ficam desativados até você permitir.',
        },
      },
    },
    map: {
      title: 'Mapa bloqueado',
      text: 'O mapa é fornecido pelo Google, que pode coletar dados do seu navegador (como o IP) ao carregá-lo. Ele só aparece com a sua autorização.',
      load: 'Carregar o mapa agora',
      manage: 'Gerenciar preferências',
    },
  },
  en: {
    banner: {
      title: 'Your privacy comes first',
      text: 'This site uses only what it needs to work. Third-party content (such as the Google map) and any analytics or marketing tools are turned on only with your permission.',
      more: 'Learn more in our',
      and: 'and',
      privacy: 'Privacy Policy',
      cookies: 'Cookie Policy',
      acceptAll: 'Accept all',
      rejectOptional: 'Reject non-essential',
      customize: 'Customize',
    },
    modal: {
      title: 'Cookie preferences',
      intro: 'Choose what you allow. You can change your mind at any time using the "Cookie preferences" link in the site footer.',
      close: 'Close',
      save: 'Save preferences',
      acceptAll: 'Accept all',
      rejectOptional: 'Reject non-essential',
      revoke: 'Withdraw consent',
      revoked: 'Consent withdrawn. Non-essential features have been turned off.',
      alwaysOn: 'Always active',
      services: 'Services in this category',
      noServices: 'No service in this category is currently active on this site.',
      readMore: 'Details in our',
      and: 'and',
      categories: {
        necessary: {
          title: 'Necessary cookies',
          short: 'Necessary',
          text: 'They keep the site working and store your privacy choices. They cannot be turned off.',
        },
        analytics: {
          title: 'Analytics cookies',
          short: 'Analytics',
          text: 'They measure how the site is used (pages visited, time on site) so we can improve it. Off until you allow them.',
        },
        marketing: {
          title: 'Marketing and third-party content cookies',
          short: 'Marketing',
          text: 'They allow third-party content, such as the Google map, and advertising or remarketing, if any. Off until you allow them.',
        },
      },
    },
    map: {
      title: 'Map blocked',
      text: 'The map is provided by Google, which may collect data from your browser (such as the IP address) when it loads. It only appears with your permission.',
      load: 'Load the map now',
      manage: 'Manage preferences',
    },
  },
} as const
