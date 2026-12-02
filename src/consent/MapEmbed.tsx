import { useEffect, useState } from 'react'
import { openCookiePreferences } from './consent'
import { useConsent } from './useConsent'
import { consentCopy, type Lang } from './copy'
import './consent.css'

type Props = { lang: Lang; src: string; title: string }

/**
 * Mapa do Google que só carrega com autorização (categoria "marketing e conteúdo de terceiros").
 * Sem ela, nenhum pedido ao Google é feito: o <iframe> nem existe no DOM.
 * "Carregar o mapa agora" libera só esta visita (não grava nada e não vira consentimento geral).
 */
export default function MapEmbed({ lang, src, title }: Props) {
  const consent = useConsent()
  const [session, setSession] = useState(false)
  const t = consentCopy[lang].map

  // Se o visitante mudar a escolha (ex.: rejeitar), a liberação avulsa deixa de valer
  useEffect(() => setSession(false), [consent])

  if (consent?.marketing || session) {
    return <iframe title={title} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
  }

  return (
    <div className="map-consent" role="group" aria-label={t.title}>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
      <h3>{t.title}</h3>
      <p>{t.text}</p>
      <div className="map-consent-actions">
        <button type="button" className="cc-btn" onClick={() => setSession(true)}>{t.load}</button>
        <button type="button" className="cc-btn cc-btn--ghost" onClick={openCookiePreferences}>{t.manage}</button>
      </div>
    </div>
  )
}
