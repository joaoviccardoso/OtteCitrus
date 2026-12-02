import { loadScript, runWhenAllowed } from './consent'

/**
 * Ponto ÚNICO para ligar ferramentas de análise e marketing.
 * Hoje o site NÃO usa nenhuma (por isso nada é registrado aqui). Quando for usar, registre dentro de
 * `runWhenAllowed`: a ferramenta só carrega depois que o visitante autoriza a categoria e é desligada se ele revogar.
 * Registre também o serviço em `services.ts`, para o painel e a Política de Cookies continuarem verdadeiros,
 * e aumente CONSENT_VERSION em `consent.ts` para consultar de novo quem já tinha escolhido.
 *
 * Exemplo (Google Analytics 4) — mantenha comentado até haver um ID real:
 *
 *   stops.push(
 *     runWhenAllowed('analytics', () => {
 *       const id = 'G-XXXXXXXXXX'
 *       const w = window as unknown as Record<string, unknown>
 *       w[`ga-disable-${id}`] = false
 *       w.dataLayer = w.dataLayer || []
 *       const gtag = (...args: unknown[]) => (w.dataLayer as unknown[]).push(args)
 *       gtag('js', new Date()); gtag('config', id, { anonymize_ip: true })
 *       const remove = loadScript(`https://www.googletagmanager.com/gtag/js?id=${id}`)
 *       return () => { w[`ga-disable-${id}`] = true; remove() }   // ao revogar: desliga a coleta
 *     }),
 *   )
 */
export function initTrackers(): () => void {
  const stops: Array<() => void> = []
  void loadScript // referência para o exemplo acima; remova junto com ele
  void runWhenAllowed
  return () => stops.forEach((stop) => stop())
}
