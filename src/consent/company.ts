/**
 * Dados da empresa usados nas políticas.
 * Tudo entre [colchetes] é PLACEHOLDER: preencha com os dados reais antes de publicar.
 * (as páginas destacam os placeholders em amarelo para não passarem despercebidos)
 */
type Localized = { pt: string; en: string }

export const company = {
  tradeName: 'OTTE CITRUS',
  legalName: { pt: '[RAZÃO SOCIAL — preencher]', en: '[LEGAL NAME — fill in]' } as Localized,
  cnpj: { pt: '[CNPJ — preencher]', en: '[CNPJ (tax ID) — fill in]' } as Localized,
  address: { pt: '[ENDEREÇO COMPLETO — preencher], Conchal — SP', en: '[FULL ADDRESS — fill in], Conchal — SP, Brazil' } as Localized,
  /** E-mail já publicado no site (página de Contato). Troque por um canal dedicado à privacidade, se existir. */
  email: 'contato@ottecitrus.com.br',
  dpo: { pt: '[NOME DO ENCARREGADO (DPO) — preencher]', en: '[DATA PROTECTION OFFICER NAME — fill in]' } as Localized,
  hosting: { pt: '[PROVEDOR DE HOSPEDAGEM — preencher]', en: '[HOSTING PROVIDER — fill in]' } as Localized,
  retentionContacts: { pt: '[PRAZO — definir]', en: '[PERIOD — define]' } as Localized,
  retentionLogs: { pt: '[PRAZO — confirmar com o provedor]', en: '[PERIOD — confirm with the provider]' } as Localized,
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
