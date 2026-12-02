/**
 * Consentimento de cookies (LGPD) — 100% frontend.
 *
 * O que é guardado: apenas as escolhas do visitante (analíticos/marketing), a versão das regras e a data,
 * em `localStorage`, no próprio navegador. Nada é enviado a servidor algum e nenhum dado pessoal é gravado.
 *
 * IMPORTANTE: este registro serve para o site lembrar as escolhas. Ele NÃO é prova jurídica de consentimento,
 * pois fica sob controle do visitante e pode ser apagado ou alterado por ele.
 */

export type ConsentCategory = 'necessary' | 'analytics' | 'marketing'
export type OptionalCategory = Exclude<ConsentCategory, 'necessary'>
export type ConsentChoices = Record<OptionalCategory, boolean>
export type ConsentRecord = ConsentChoices & { necessary: true; version: number; updatedAt: string }

export const CONSENT_KEY = 'otte-citrus:cookie-consent'
/** Aumente este número quando categorias ou serviços mudarem: todos os visitantes serão consultados de novo. */
export const CONSENT_VERSION = 1
/** Depois deste prazo a escolha expira e o banner volta a perguntar. */
export const CONSENT_MAX_AGE_DAYS = 365
/** Evento que reabre o painel de preferências (o botão do rodapé dispara este evento). */
export const OPEN_EVENT = 'cookie-consent:open'

const DAY_MS = 86_400_000

type Listener = () => void
const listeners = new Set<Listener>()
let cache: ConsentRecord | null = null
let loaded = false

function emit() {
  listeners.forEach((listener) => listener())
}

function parse(raw: string | null): ConsentRecord | null {
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as Partial<ConsentRecord> | null
    if (!data || typeof data !== 'object') return null
    if (data.version !== CONSENT_VERSION) return null
    if (typeof data.analytics !== 'boolean' || typeof data.marketing !== 'boolean') return null
    const time = Date.parse(String(data.updatedAt))
    if (Number.isNaN(time) || Date.now() - time > CONSENT_MAX_AGE_DAYS * DAY_MS) return null
    return {
      necessary: true,
      analytics: data.analytics,
      marketing: data.marketing,
      version: CONSENT_VERSION,
      updatedAt: new Date(time).toISOString(),
    }
  } catch {
    return null
  }
}

function read(): ConsentRecord | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY)
    const record = parse(raw)
    // Registro inválido, de versão antiga ou vencido: remove, para o banner perguntar de novo
    if (raw && !record) window.localStorage.removeItem(CONSENT_KEY)
    return record
  } catch {
    return null // localStorage bloqueado (ex.: navegação privada restrita): trata como "sem escolha"
  }
}

/** Escolha atual do visitante, ou `null` se ainda não escolheu (ou se a escolha expirou). */
export function getConsent(): ConsentRecord | null {
  if (!loaded) {
    cache = read()
    loaded = true
  }
  return cache
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function write(choices: ConsentChoices): ConsentRecord {
  const next: ConsentRecord = {
    necessary: true,
    analytics: choices.analytics,
    marketing: choices.marketing,
    version: CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next))
  } catch {
    /* sem localStorage a escolha vale só até recarregar a página */
  }
  cache = next
  loaded = true
  emit()
  return next
}

export const saveConsent = (choices: ConsentChoices) => write({ analytics: choices.analytics, marketing: choices.marketing })
export const acceptAll = () => write({ analytics: true, marketing: true })
export const rejectOptional = () => write({ analytics: false, marketing: false })
/** Revogar = desativar tudo o que não é necessário, mantendo o registro de que o visitante já decidiu. */
export const revokeConsent = () => write({ analytics: false, marketing: false })

/** Apaga a escolha e faz o banner perguntar de novo. */
export function clearConsent() {
  try {
    window.localStorage.removeItem(CONSENT_KEY)
  } catch {
    /* ignora */
  }
  cache = null
  loaded = true
  emit()
}

/** Reabre o painel de preferências (usado pelo rodapé e pela Política de Cookies). */
export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

/** `necessary` é sempre verdadeiro; as demais só com autorização explícita. */
export function hasConsent(category: ConsentCategory): boolean {
  if (category === 'necessary') return true
  return getConsent()?.[category] === true
}

/**
 * Executa `start` somente enquanto a categoria estiver autorizada: logo que o visitante aceitar (ou se já tinha aceitado)
 * e, se ele revogar depois, chama a função de limpeza devolvida por `start`. Retorna uma função que cancela tudo.
 * É a forma de ligar qualquer ferramenta de análise/marketing sem que ela carregue antes da autorização.
 */
export function runWhenAllowed(category: OptionalCategory, start: () => void | (() => void)): () => void {
  let running = false
  let stop: void | (() => void)
  const sync = () => {
    const allowed = hasConsent(category)
    if (allowed && !running) {
      running = true
      stop = start()
    } else if (!allowed && running) {
      running = false
      if (typeof stop === 'function') stop()
      stop = undefined
    }
  }
  sync()
  const unsubscribe = subscribe(sync)
  return () => {
    unsubscribe()
    if (running && typeof stop === 'function') stop()
    running = false
  }
}

/** Insere um <script> externo. Chame só de dentro de `runWhenAllowed`. A função devolvida remove a tag. */
export function loadScript(src: string, attrs: Record<string, string> = {}): () => void {
  const el = document.createElement('script')
  el.src = src
  el.async = true
  Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value))
  document.head.appendChild(el)
  return () => el.remove()
}

// Sincroniza várias abas abertas: se o visitante muda a escolha numa, as outras acompanham
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== null && event.key !== CONSENT_KEY) return
    loaded = false
    emit()
  })
}
