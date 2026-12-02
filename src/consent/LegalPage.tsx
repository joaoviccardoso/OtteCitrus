import { Fragment, type MouseEvent, type ReactNode } from 'react'
import { formatUpdated } from './company'
import { openCookiePreferences } from './consent'
import { consentCopy, type Lang } from './copy'
import { getLegalDocs } from './legalContent'
import { services } from './services'
import './consent.css'

type Kind = 'privacy' | 'cookies'
type Props = { kind: Kind; lang: Lang; onNavigate: (page: Kind) => void }

const paths: Record<Kind, string> = { privacy: '/politica-de-privacidade', cookies: '/politica-de-cookies' }

/** Destaca em amarelo os [placeholders] que ainda precisam ser preenchidos com dados reais da empresa. */
function withPlaceholders(text: string): ReactNode {
  return text.split(/(\[[^\]]+\])/g).map((part, index) =>
    /^\[[^\]]+\]$/.test(part) ? <mark className="legal-placeholder" key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>,
  )
}

/** Páginas /politica-de-privacidade e /politica-de-cookies, no mesmo layout das páginas legais existentes. */
export default function LegalPage({ kind, lang, onNavigate }: Props) {
  const doc = getLegalDocs(lang)[kind]
  const copy = consentCopy[lang].modal
  const pt = lang === 'pt'

  const go = (page: Kind) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(page)
  }

  return (
    <>
      <section className="legal-hero">
        <div className="container">
          <span className="eyebrow">OTTE CITRUS</span>
          <h1>{doc.title}</h1>
          <p>{doc.updatedLabel}: {formatUpdated(lang)}</p>
        </div>
      </section>
      <section className="legal-content">
        <div className="container legal-inner">
          {doc.sections.map((section) => (
            <article key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs?.map((text) => <p key={text}>{withPlaceholders(text)}</p>)}
              {section.list && <ul>{section.list.map((item) => <li key={item}>{withPlaceholders(item)}</li>)}</ul>}
              {section.table && (
                <div className="legal-table-wrap" role="region" tabIndex={0} aria-label={pt ? 'Tabela de serviços e armazenamento' : 'Services and storage table'}>
                  <table className="legal-table">
                    <thead>
                      <tr>
                        <th scope="col">{pt ? 'Serviço' : 'Service'}</th>
                        <th scope="col">{pt ? 'Categoria' : 'Category'}</th>
                        <th scope="col">{pt ? 'Finalidade' : 'Purpose'}</th>
                        <th scope="col">{pt ? 'Dados e armazenamento' : 'Data and storage'}</th>
                        <th scope="col">{pt ? 'Duração' : 'Duration'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((service) => (
                        <tr key={service.id}>
                          <td><strong>{service.name[lang]}</strong><br />{service.provider}{service.privacyUrl && <> · <a href={service.privacyUrl} target="_blank" rel="noreferrer">{pt ? 'política do provedor' : 'provider policy'}</a></>}</td>
                          <td>{copy.categories[service.category].short}</td>
                          <td>{service.purpose[lang]}</td>
                          <td>{service.data[lang]}</td>
                          <td>{service.duration[lang]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {section.closing?.map((text) => <p key={text}>{withPlaceholders(text)}</p>)}
              {section.prefsButton && <p><button type="button" className="cc-btn cc-btn--inline" onClick={openCookiePreferences}>{section.prefsButton}</button></p>}
              {section.link && <p><a className="legal-link" href={paths[section.link.page]} onClick={go(section.link.page)}>{section.link.label}</a></p>}
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
