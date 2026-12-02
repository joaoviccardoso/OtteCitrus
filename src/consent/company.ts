/**
 * Dados da empresa usados nas políticas.
 * Tudo entre [colchetes] é PLACEHOLDER: preencha com os dados reais antes de publicar.
 * (as páginas destacam os placeholders em amarelo para não passarem despercebidos)
 */
type Localized = { pt: string; en: string }

export const company = {
  tradeName: 'OTTE CITRUS',
  legalName: {
    pt: 'Arthur Guilherme de Oliveira Otte',
    en: 'Arthur Guilherme de Oliveira Otte',
  } as Localized,
  // Pessoa física: o documento é CPF, não CNPJ. Preencha o CPF completo (ou o CNPJ, se houver).
  cnpj: {
    pt: 'CPF 55666964810 ',
    en: 'CPF (individual tax ID) 55666964810 ',
  } as Localized,
  address: {
    pt: 'Rua Cândida Batel, [NÚMERO — preencher], Conchal — SP',
    en: 'Rua Cândida Batel, [NUMBER — fill in], Conchal — SP, Brazil',
  } as Localized,
  /** E-mail já publicado no site (página de Contato). Troque por um canal dedicado à privacidade, se existir. */
  email: 'contato@ottecitrus.com.br',
  // Sem DPO separado: o próprio titular atua como encarregado (permitido a pequenos agentes, Res. CD/ANPD nº 2/2022).
  dpo: {
    pt: 'Arthur Guilherme de Oliveira Otte (contato@ottecitrus.com.br)',
    en: 'Arthur Guilherme de Oliveira Otte (contato@ottecitrus.com.br)',
  } as Localized,
  hosting: {
    pt: 'Hostinger International Ltd.',
    en: 'Hostinger International Ltd.',
  } as Localized,
  retentionContacts: {
    pt: '24 (vinte e quatro) meses após o último contato, ou até o titular solicitar a exclusão',
    en: '24 (twenty-four) months after the last contact, or until the data subject requests deletion',
  } as Localized,
  retentionLogs: {
    pt: '6 (seis) meses, conforme o Marco Civil da Internet (Lei nº 12.965/2014, art. 15)',
    en: '6 (six) months, as required by Brazil’s Internet Civil Framework (Law No. 12,965/2014, art. 15)',
  } as Localized,
  /** Data da revisão atual das políticas (AAAA-MM-DD). Atualize a cada mudança de texto. */
  updatedAt: '2026-12-02',
}

export function formatUpdated(lang: 'pt' | 'en'): string {
  return new Date(`${company.updatedAt}T12:00:00Z`).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}