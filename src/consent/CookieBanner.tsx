import { useEffect, useId, useRef, useState, type MouseEvent, type KeyboardEvent } from 'react'
import { lockScroll } from '../hooks/useSmoothScroll'
import { OPEN_EVENT, acceptAll, rejectOptional, revokeConsent, saveConsent, type ConsentRecord, type OptionalCategory } from './consent'
import { useConsent } from './useConsent'
import { consentCopy, type Lang } from './copy'
import { services } from './services'
import './consent.css'

type LegalPageKey = 'privacy' | 'cookies'
type Props = {
  lang: Lang
  /** Só mostra o banner quando o Preloader terminou (nunca por cima da tela de carregamento). */
  ready: boolean
  onNavigate: (page: LegalPageKey) => void
}

const paths: Record<LegalPageKey, string> = { privacy: '/politica-de-privacidade', cookies: '/politica-de-cookies' }

/** Link real (abre em nova aba com Ctrl/Cmd+clique) que navega pelo app com a transição de páginas. */
function PolicyLink({ page, onNavigate, children }: { page: LegalPageKey; onNavigate: (page: LegalPageKey) => void; children: string }) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(page)
  }
  return <a href={paths[page]} onClick={onClick}>{children}</a>
}

export default function CookieBanner({ lang, ready, onNavigate }: Props) {
  const consent = useConsent()
  const [open, setOpen] = useState(false)
  const t = consentCopy[lang]
  const titleId = useId()
  const textId = useId()

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, show)
    return () => window.removeEventListener(OPEN_EVENT, show)
  }, [])

  const goTo = (page: LegalPageKey) => {
    setOpen(false)
    onNavigate(page)
  }

  const showBanner = ready && !consent && !open

  return (
    <>
      {showBanner && (
        <div className="cc-banner" role="dialog" aria-modal="false" aria-labelledby={titleId} aria-describedby={textId}>
          <h2 className="cc-title" id={titleId}>{t.banner.title}</h2>
          <p className="cc-text" id={textId}>
            {t.banner.text} {t.banner.more} <PolicyLink page="privacy" onNavigate={goTo}>{t.banner.privacy}</PolicyLink> {t.banner.and}{' '}
            <PolicyLink page="cookies" onNavigate={goTo}>{t.banner.cookies}</PolicyLink>.
          </p>
          <div className="cc-actions">
            {/* "Aceitar" e "Rejeitar" têm o mesmo peso visual: recusar é tão fácil quanto aceitar */}
            <button type="button" className="cc-btn" onClick={() => acceptAll()}>{t.banner.acceptAll}</button>
            <button type="button" className="cc-btn" onClick={() => rejectOptional()}>{t.banner.rejectOptional}</button>
            <button type="button" className="cc-btn cc-btn--ghost" onClick={() => setOpen(true)}>{t.banner.customize}</button>
          </div>
        </div>
      )}
      {open && <PreferencesDialog lang={lang} consent={consent} onClose={() => setOpen(false)} onNavigate={goTo} />}
    </>
  )
}

type DialogProps = { lang: Lang; consent: ConsentRecord | null; onClose: () => void; onNavigate: (page: LegalPageKey) => void }

function PreferencesDialog({ lang, consent, onClose, onNavigate }: DialogProps) {
  const t = consentCopy[lang].modal
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  // Começa desmarcado (a menos que o visitante já tenha escolhido algo antes)
  const [draft, setDraft] = useState<Record<OptionalCategory, boolean>>({
    analytics: consent?.analytics ?? false,
    marketing: consent?.marketing ?? false,
  })
  const [notice, setNotice] = useState('')
  const canRevoke = !!consent && (consent.analytics || consent.marketing)

  // Foco no painel, rolagem travada (Lenis + CSS) e foco devolvido a quem abriu
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const html = document.documentElement
    lockScroll(true)
    html.classList.add('consent-open')
    dialogRef.current?.focus()
    return () => {
      lockScroll(false)
      html.classList.remove('consent-open')
      opener?.focus?.()
    }
  }, [])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab' || !dialogRef.current) return
    // Mantém o Tab dentro do painel
    const focusable = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])'),
    )
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const finish = (action: () => void) => {
    action()
    onClose()
  }

  const revoke = () => {
    revokeConsent()
    setDraft({ analytics: false, marketing: false })
    setNotice(t.revoked)
    dialogRef.current?.focus()
  }

  const optional: OptionalCategory[] = ['analytics', 'marketing']

  return (
    <div className="cc-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="cc-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={dialogRef} onKeyDown={onKeyDown}>
        <div className="cc-dialog-head">
          <div>
            <h2 className="cc-title cc-title--lg" id={titleId}>{t.title}</h2>
            <p className="cc-text">{t.intro}</p>
          </div>
          <button type="button" className="cc-close" onClick={onClose} aria-label={t.close}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div className="cc-dialog-body" data-lenis-prevent>
          <CategoryRow lang={lang} category="necessary" />
          {optional.map((category) => (
            <CategoryRow
              key={category}
              lang={lang}
              category={category}
              checked={draft[category]}
              onChange={(value) => { setDraft((current) => ({ ...current, [category]: value })); setNotice('') }}
            />
          ))}
          <p className="cc-text cc-links">
            {t.readMore} <PolicyLink page="privacy" onNavigate={onNavigate}>{consentCopy[lang].banner.privacy}</PolicyLink> {t.and}{' '}
            <PolicyLink page="cookies" onNavigate={onNavigate}>{consentCopy[lang].banner.cookies}</PolicyLink>.
          </p>
          <p className="cc-notice" role="status">{notice}</p>
          {canRevoke && <button type="button" className="cc-link" onClick={revoke}>{t.revoke}</button>}
        </div>

        <div className="cc-dialog-foot">
          <button type="button" className="cc-btn" onClick={() => finish(() => saveConsent(draft))}>{t.save}</button>
          <button type="button" className="cc-btn" onClick={() => finish(acceptAll)}>{t.acceptAll}</button>
          <button type="button" className="cc-btn" onClick={() => finish(rejectOptional)}>{t.rejectOptional}</button>
        </div>
      </div>
    </div>
  )
}

type RowProps = { lang: Lang; category: 'necessary' | OptionalCategory; checked?: boolean; onChange?: (value: boolean) => void }

function CategoryRow({ lang, category, checked = false, onChange }: RowProps) {
  const t = consentCopy[lang].modal
  const copy = t.categories[category]
  const titleId = useId()
  const textId = useId()
  const list = services.filter((service) => service.category === category)

  return (
    <section className="cc-cat">
      <div className="cc-cat-head">
        <div>
          <h3 id={titleId}>{copy.title}</h3>
          <p id={textId}>{copy.text}</p>
        </div>
        {category === 'necessary' ? (
          <span className="cc-badge">{t.alwaysOn}</span>
        ) : (
          <span className="cc-switch">
            <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange?.(event.target.checked)} aria-labelledby={titleId} aria-describedby={textId} />
            <i aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="cc-services-label">{t.services}</p>
      {list.length ? (
        <ul className="cc-services">
          {list.map((service) => <li key={service.id}>{service.name[lang]} <span>· {service.provider}</span></li>)}
        </ul>
      ) : (
        <p className="cc-services-empty">{t.noServices}</p>
      )}
    </section>
  )
}
