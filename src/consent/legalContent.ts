import { company } from './company'
import type { Lang } from './copy'
import { services } from './services'

export type LegalSection = {
  heading: string
  paragraphs?: string[]
  list?: string[]
  /** Mostra a tabela de serviços (gerada de services.ts, então nunca fica diferente do que o site realmente usa). */
  table?: boolean
  closing?: string[]
  /** Link interno para a outra política. */
  link?: { label: string; page: 'privacy' | 'cookies' }
  /** Botão que reabre o painel de preferências de cookies. */
  prefsButton?: string
}

export type LegalDoc = { title: string; updatedLabel: string; sections: LegalSection[] }

const has = (category: 'analytics' | 'marketing') => services.some((service) => service.category === category)

export function getLegalDocs(lang: Lang): { privacy: LegalDoc; cookies: LegalDoc } {
  const pt = lang === 'pt'
  const c = company
  const legalName = c.legalName[lang]
  const cnpj = c.cnpj[lang]
  const address = c.address[lang]
  const hosting = c.hosting[lang]
  const email = c.email

  const privacy: LegalDoc = pt
    ? {
        title: 'Política de Privacidade',
        updatedLabel: 'Última atualização',
        sections: [
          {
            heading: '1. Quem somos',
            paragraphs: [
              `A ${c.tradeName} (${legalName}, CNPJ ${cnpj}), com sede em ${address}, é a responsável (controladora) pelo tratamento dos dados pessoais descritos nesta política. Este site tem caráter institucional e apresenta a empresa e sua atuação na intermediação comercial de citrus.`,
              'Tratamos dados pessoais de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a LGPD).',
            ],
          },
          {
            heading: '2. Quais dados coletamos',
            paragraphs: ['O site não possui formulários de cadastro nem área de login. Os dados que podem ser tratados são:'],
            list: [
              'Dados que você nos envia ao entrar em contato por e-mail, WhatsApp ou Instagram, como nome, telefone, e-mail e o conteúdo da mensagem. Esses canais também seguem as políticas de privacidade de cada plataforma.',
              `Dados técnicos de acesso (endereço IP, data e hora, navegador e páginas acessadas), que podem ser registrados em logs de servidor pelo provedor de hospedagem do site (${hosting}).`,
              'Suas preferências de cookies, guardadas apenas no seu dispositivo (localStorage). Elas não são enviadas a nós nem a terceiros.',
              'Dados técnicos recebidos pelo Google (como endereço IP e informações do navegador) quando as fontes do site são baixadas ou quando você autoriza o carregamento do mapa.',
            ],
          },
          {
            heading: '3. Para que usamos os dados e em que base legal',
            list: [
              'Responder a solicitações, conduzir negociações e manter o relacionamento comercial: procedimentos preliminares relacionados a contrato, a pedido do titular (LGPD, art. 7º, V), e execução de contrato (art. 7º, V).',
              'Manter a segurança e o funcionamento do site, por meio de logs técnicos: legítimo interesse (art. 7º, IX).',
              'Exibir conteúdos de terceiros opcionais, como o mapa do Google, e, se algum dia houver, medição de audiência e marketing: consentimento (art. 7º, I), que você pode recusar ou revogar a qualquer momento sem prejuízo ao uso do site.',
              'Cumprir obrigações legais ou regulatórias e exercer direitos em processos: art. 7º, II e VI.',
            ],
            closing: ['Usamos os dados somente para essas finalidades. Não vendemos dados pessoais.'],
          },
          {
            heading: '4. Com quem compartilhamos',
            paragraphs: ['Compartilhamos dados apenas quando necessário e na medida necessária, com:'],
            list: [
              `Provedor de hospedagem do site (${hosting}).`,
              'Google LLC, quando as fontes do site são carregadas ou quando o mapa é autorizado.',
              'Plataformas de comunicação que você escolhe usar para falar conosco (e-mail, WhatsApp e Instagram, da Meta).',
              'Autoridades públicas, quando exigido por lei ou ordem judicial.',
            ],
            closing: ['Alguns desses prestadores podem tratar dados fora do Brasil. Nesses casos, observamos as regras de transferência internacional da LGPD (art. 33).'],
          },
          {
            heading: '5. Cookies e tecnologias semelhantes',
            paragraphs: ['Explicamos quais cookies e tecnologias semelhantes o site usa, para que servem e como você controla cada categoria na Política de Cookies. No primeiro acesso, você escolhe o que autoriza no aviso de cookies.'],
            link: { label: 'Ler a Política de Cookies', page: 'cookies' },
          },
          {
            heading: '6. Por quanto tempo guardamos os dados',
            paragraphs: [
              'Guardamos os dados pelo tempo necessário para cumprir a finalidade para a qual foram coletados, atender obrigações legais e regulatórias e exercer direitos em processos. Depois disso, eles são excluídos ou anonimizados.',
              `Conversas e informações de contato comerciais: ${c.retentionContacts.pt}. Logs de acesso do servidor: ${c.retentionLogs.pt}. Preferências de cookies: até 12 meses no seu dispositivo.`,
            ],
          },
          {
            heading: '7. Seus direitos',
            paragraphs: ['Nos termos do art. 18 da LGPD, você pode solicitar, a qualquer momento:'],
            list: [
              'confirmação de que tratamos seus dados e acesso a eles;',
              'correção de dados incompletos, inexatos ou desatualizados;',
              'anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei;',
              'portabilidade dos dados, nos termos da regulamentação;',
              'eliminação dos dados tratados com base no seu consentimento;',
              'informação sobre com quem compartilhamos seus dados;',
              'informação sobre a possibilidade de não consentir e sobre as consequências da recusa;',
              'revogação do consentimento e oposição a tratamentos feitos sem consentimento, quando houver descumprimento da lei.',
            ],
          },
          {
            heading: '8. Como exercer seus direitos',
            paragraphs: [
              `Envie sua solicitação para ${email}, com o assunto "Direitos LGPD" e as informações necessárias para identificá-lo. Podemos pedir a confirmação da sua identidade para proteger seus dados.`,
              'Respondemos de forma simplificada imediatamente, quando possível, ou com uma declaração completa em até 15 dias (LGPD, art. 19). Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD), em www.gov.br/anpd.',
            ],
          },
          {
            heading: '9. Segurança',
            paragraphs: ['Adotamos medidas técnicas e administrativas razoáveis para proteger os dados contra acessos não autorizados, perda e alteração. Nenhum sistema é totalmente imune a riscos; por isso, evite enviar dados sensíveis por canais abertos.'],
          },
          {
            heading: '10. Contato sobre privacidade',
            paragraphs: [`Encarregado pelo tratamento de dados pessoais (DPO): ${c.dpo.pt}. Canal de contato: ${email}.`],
          },
          {
            heading: '11. Atualizações desta política',
            paragraphs: ['Podemos atualizar esta política para refletir mudanças no site ou na legislação. A data da última atualização aparece no topo desta página.'],
          },
        ],
      }
    : {
        title: 'Privacy Policy',
        updatedLabel: 'Last updated',
        sections: [
          {
            heading: '1. Who we are',
            paragraphs: [
              `${c.tradeName} (${legalName}, CNPJ ${cnpj}), based at ${address}, is the controller of the personal data described in this policy. This website is institutional and presents the company and its citrus commercial brokerage activity.`,
              'We process personal data in accordance with Brazil’s General Data Protection Law (Law No. 13,709/2018, the LGPD).',
            ],
          },
          {
            heading: '2. What data we collect',
            paragraphs: ['The website has no sign-up forms or login area. The data that may be processed is:'],
            list: [
              'Data you send us when you contact us by email, WhatsApp or Instagram, such as name, phone number, email and the content of your message. Those channels also follow each platform’s own privacy policy.',
              `Technical access data (IP address, date and time, browser and pages visited), which may be recorded in server logs by the website’s hosting provider (${hosting}).`,
              'Your cookie preferences, stored only on your device (localStorage). They are not sent to us or to third parties.',
              'Technical data received by Google (such as IP address and browser information) when the site’s fonts are downloaded or when you allow the map to load.',
            ],
          },
          {
            heading: '3. Why we use the data and on what legal basis',
            list: [
              'Answer requests, conduct negotiations and maintain the business relationship: preliminary procedures related to a contract at the data subject’s request (LGPD, art. 7, V), and performance of a contract (art. 7, V).',
              'Keep the website secure and working, through technical logs: legitimate interest (art. 7, IX).',
              'Show optional third-party content, such as the Google map, and, if ever used, audience measurement and marketing: consent (art. 7, I), which you may refuse or withdraw at any time without affecting your use of the site.',
              'Comply with legal or regulatory obligations and exercise rights in proceedings: art. 7, II and VI.',
            ],
            closing: ['We use the data only for these purposes. We do not sell personal data.'],
          },
          {
            heading: '4. Who we share data with',
            paragraphs: ['We share data only when necessary and to the extent necessary, with:'],
            list: [
              `The website’s hosting provider (${hosting}).`,
              'Google LLC, when the site’s fonts load or when the map is allowed.',
              'Communication platforms you choose to use to reach us (email, and WhatsApp and Instagram, by Meta).',
              'Public authorities, when required by law or court order.',
            ],
            closing: ['Some of these providers may process data outside Brazil. In those cases we follow the LGPD’s international transfer rules (art. 33).'],
          },
          {
            heading: '5. Cookies and similar technologies',
            paragraphs: ['The Cookie Policy explains which cookies and similar technologies the site uses, what they are for and how you control each category. On your first visit you choose what to allow in the cookie notice.'],
            link: { label: 'Read the Cookie Policy', page: 'cookies' },
          },
          {
            heading: '6. How long we keep data',
            paragraphs: [
              'We keep data for as long as needed to fulfil the purpose for which it was collected, meet legal and regulatory obligations and exercise rights in proceedings. After that, it is deleted or anonymized.',
              `Business conversations and contact details: ${c.retentionContacts.en}. Server access logs: ${c.retentionLogs.en}. Cookie preferences: up to 12 months on your device.`,
            ],
          },
          {
            heading: '7. Your rights',
            paragraphs: ['Under article 18 of the LGPD, you may request at any time:'],
            list: [
              'confirmation that we process your data, and access to it;',
              'correction of incomplete, inaccurate or outdated data;',
              'anonymization, blocking or deletion of unnecessary or excessive data, or data processed in breach of the law;',
              'data portability, under the applicable regulation;',
              'deletion of data processed on the basis of your consent;',
              'information about who we share your data with;',
              'information about the option to refuse consent and the consequences of refusing;',
              'withdrawal of consent, and objection to processing carried out without consent where the law is not being followed.',
            ],
          },
          {
            heading: '8. How to exercise your rights',
            paragraphs: [
              `Send your request to ${email} with the subject "LGPD rights" and the information needed to identify you. We may ask you to confirm your identity to protect your data.`,
              'We reply in a simplified format immediately where possible, or with a full statement within 15 days (LGPD, art. 19). You may also file a complaint with Brazil’s National Data Protection Authority (ANPD) at www.gov.br/anpd.',
            ],
          },
          {
            heading: '9. Security',
            paragraphs: ['We adopt reasonable technical and administrative measures to protect data against unauthorized access, loss and alteration. No system is completely risk-free, so please avoid sending sensitive data over open channels.'],
          },
          {
            heading: '10. Privacy contact',
            paragraphs: [`Data Protection Officer (DPO): ${c.dpo.en}. Contact channel: ${email}.`],
          },
          {
            heading: '11. Changes to this policy',
            paragraphs: ['We may update this policy to reflect changes to the site or to the law. The date of the latest update appears at the top of this page.'],
          },
        ],
      }

  const noAnalytics = pt
    ? 'No momento, o site não usa ferramentas de análise de audiência.'
    : 'At the moment the site does not use audience analytics tools.'
  const noMarketing = pt
    ? 'Também não usa publicidade, remarketing ou pixels de redes sociais.'
    : 'It also does not use advertising, remarketing or social media pixels.'
  const analyticsLine = has('analytics') ? '' : noAnalytics
  const marketingLine = has('marketing') ? '' : noMarketing

  const cookies: LegalDoc = pt
    ? {
        title: 'Política de Cookies',
        updatedLabel: 'Última atualização',
        sections: [
          {
            heading: '1. O que são cookies',
            paragraphs: [
              'Cookies são pequenos arquivos de texto que um site salva no seu navegador para lembrar informações, como preferências. Nesta política, o termo também cobre tecnologias semelhantes, como o armazenamento local do navegador (localStorage).',
              'Alguns cookies são "próprios" (definidos por este site) e outros são "de terceiros" (definidos por outras empresas cujo conteúdo aparece no site, como o Google).',
            ],
          },
          {
            heading: '2. Categorias e diferenças',
            list: [
              'Necessários: garantem o funcionamento básico do site e guardam suas escolhas de privacidade. Não dependem de consentimento e não podem ser desativados por aqui.',
              'Analíticos: medem como o site é usado (páginas visitadas, tempo de navegação) para melhorar o conteúdo. Dependem do seu consentimento.',
              'Marketing: servem para publicidade, remarketing e também para exibir conteúdos de terceiros, como o mapa do Google. Dependem do seu consentimento.',
            ],
            closing: ['Cookies analíticos e de marketing ficam desativados até você autorizar, e você pode mudar de ideia quando quiser.'],
          },
          {
            heading: '3. O que este site usa hoje',
            paragraphs: [
              `O código do site não grava cookies próprios: ele guarda apenas a sua escolha de privacidade no localStorage. ${analyticsLine} ${marketingLine}`.replace(/\s+/g, ' ').trim(),
              'A tabela abaixo lista tudo o que o site usa no momento:',
            ],
            table: true,
          },
          {
            heading: '4. Como alterar suas preferências',
            paragraphs: [
              'Você pode reabrir o painel de preferências a qualquer momento, aqui ou pelo link "Preferências de cookies" no rodapé de todas as páginas, para mudar suas escolhas ou revogar o consentimento.',
              'Cookies que um terceiro já tenha gravado no seu navegador não podem ser apagados por este site. Para removê-los, use as configurações do seu navegador (limpar cookies e dados de sites). Você também pode configurar o navegador para bloquear cookies, mas algumas partes do site podem deixar de funcionar.',
            ],
            prefsButton: 'Abrir preferências de cookies',
          },
          {
            heading: '5. Atualizações e contato',
            paragraphs: [
              'Quando o site passar a usar novos cookies ou serviços, esta política e o aviso de cookies serão atualizados e você será consultado novamente.',
              `Dúvidas sobre cookies ou privacidade: ${email}. Veja também a Política de Privacidade.`,
            ],
            link: { label: 'Ler a Política de Privacidade', page: 'privacy' },
          },
        ],
      }
    : {
        title: 'Cookie Policy',
        updatedLabel: 'Last updated',
        sections: [
          {
            heading: '1. What cookies are',
            paragraphs: [
              'Cookies are small text files that a website saves in your browser to remember information, such as preferences. In this policy the term also covers similar technologies, such as the browser’s local storage (localStorage).',
              'Some cookies are "first-party" (set by this site) and others are "third-party" (set by other companies whose content appears on the site, such as Google).',
            ],
          },
          {
            heading: '2. Categories and differences',
            list: [
              'Necessary: keep the site working and store your privacy choices. They do not depend on consent and cannot be turned off here.',
              'Analytics: measure how the site is used (pages visited, time on site) so we can improve it. They depend on your consent.',
              'Marketing: used for advertising, remarketing and also to display third-party content, such as the Google map. They depend on your consent.',
            ],
            closing: ['Analytics and marketing cookies stay off until you allow them, and you can change your mind at any time.'],
          },
          {
            heading: '3. What this site uses today',
            paragraphs: [
              `The site’s code does not write its own cookies: it only stores your privacy choice in localStorage. ${analyticsLine} ${marketingLine}`.replace(/\s+/g, ' ').trim(),
              'The table below lists everything the site currently uses:',
            ],
            table: true,
          },
          {
            heading: '4. How to change your preferences',
            paragraphs: [
              'You can reopen the preferences panel at any time, here or through the "Cookie preferences" link in the footer of every page, to change your choices or withdraw consent.',
              'Cookies that a third party has already stored in your browser cannot be deleted by this site. To remove them, use your browser settings (clear cookies and site data). You can also set your browser to block cookies, but parts of the site may stop working.',
            ],
            prefsButton: 'Open cookie preferences',
          },
          {
            heading: '5. Updates and contact',
            paragraphs: [
              'When the site starts using new cookies or services, this policy and the cookie notice will be updated and you will be asked again.',
              `Questions about cookies or privacy: ${email}. See also the Privacy Policy.`,
            ],
            link: { label: 'Read the Privacy Policy', page: 'privacy' },
          },
        ],
      }

  return { privacy, cookies }
}
