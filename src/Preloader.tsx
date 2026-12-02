import { useEffect, useRef, type Ref } from 'react'
import gsap from 'gsap'
import { lockScroll } from './hooks/useSmoothScroll'

const MIN_MS = 1400 // tempo mínimo na tela, para a marca respirar
const MAX_MS = 5000 // nunca prende o visitante: libera mesmo que algo demore
export const RADIUS = 92
export const CIRC = 2 * Math.PI * RADIUS

/** Altura da onda do painel (mesmo clamp do CSS: clamp(58px, 7vw, 100px)). */
export const waveSpace = () => Math.min(Math.max(window.innerWidth * 0.07, 58), 100)

/** Espera uma imagem ou vídeo do hero ficar pronto (ou falhar, sem travar). */
function mediaReady(): Promise<void> {
  return new Promise((resolve) => {
    const video = document.querySelector<HTMLVideoElement>('.hero > video')
    if (video) {
      if (video.readyState >= 3) return resolve()
      video.addEventListener('canplay', () => resolve(), { once: true })
      video.addEventListener('error', () => resolve(), { once: true })
      return
    }
    const img = document.querySelector<HTMLImageElement>('.page-hero > img')
    if (!img || img.complete) return resolve()
    img.addEventListener('load', () => resolve(), { once: true })
    img.addEventListener('error', () => resolve(), { once: true })
  })
}

/**
 * Saída da tela de carregamento: o logo some e o painel branco sobe revelando o site
 * com a mesma borda ondulada do Hero. `onRelease` dispara quando a cortina já está subindo.
 * É a mesma animação usada no carregamento inicial e na troca de páginas.
 */
export function playPreloaderExit(
  panel: HTMLElement | null,
  content: HTMLElement | null,
  { reduce, onRelease, onComplete }: { reduce: boolean; onRelease: () => void; onComplete: () => void },
) {
  const tl = gsap.timeline({ onComplete })
  if (reduce) return tl.to(panel, { opacity: 0, duration: 0.3 })
  return tl
    .to(content, { opacity: 0, y: -18, scale: 0.97, duration: 0.45, ease: 'power2.in' })
    .to(panel, { y: -(window.innerHeight + waveSpace() + 4), duration: 1.05, ease: 'power3.inOut' }, '-=0.1')
    // o texto do hero começa a entrar quando a cortina já está subindo
    .call(onRelease, [], '-=0.75')
}

/**
 * Entrada da tela de carregamento na troca de páginas: o espelho da saída.
 * O painel desce de cima (a onda é a borda de baixo) e o logo aparece quando a tela cobre.
 */
export function playPreloaderEnter(
  panel: HTMLElement | null,
  content: HTMLElement | null,
  { reduce, onComplete }: { reduce: boolean; onComplete: () => void },
) {
  const tl = gsap.timeline({ onComplete })
  if (reduce) {
    gsap.set(content, { opacity: 1, y: 0, scale: 1 })
    gsap.set(panel, { y: 0, opacity: 0 })
    return tl.to(panel, { opacity: 1, duration: 0.2 })
  }
  gsap.set(panel, { y: -(window.innerHeight + waveSpace() + 4), opacity: 1, force3D: true })
  gsap.set(content, { opacity: 0, y: 18, scale: 0.97 })
  return tl
    .to(panel, { y: 0, duration: 1.05, ease: 'power3.inOut' })
    .to(content, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out' }, '-=0.35')
}

type ScreenProps = {
  panelRef: Ref<HTMLDivElement>
  contentRef: Ref<HTMLDivElement>
  barRef: Ref<SVGCircleElement>
  pctRef: Ref<HTMLSpanElement>
}

/** O visual do Preloader (painel, logo, anel de progresso, % e onda). Usado também pela transição de páginas. */
export function PreloaderScreen({ panelRef, contentRef, barRef, pctRef }: ScreenProps) {
  return (
    <div className="preloader-panel" ref={panelRef}>
      <div className="preloader-content" ref={contentRef}>
        <div className="preloader-mark">
          <svg className="preloader-ring" viewBox="0 0 200 200" aria-hidden="true">
            <circle className="track" cx="100" cy="100" r={RADIUS} />
            <circle className="bar" ref={barRef} cx="100" cy="100" r={RADIUS} strokeDasharray={CIRC} strokeDashoffset={CIRC} />
          </svg>
          <img src="/media/otte-citrus-logo.png" alt="OTTE CITRUS" />
        </div>
        <div className="preloader-meta"><span ref={pctRef}>00</span>% · Conchal — SP</div>
      </div>
      <svg className="preloader-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,62 C210,118 370,105 548,70 C748,30 900,12 1088,48 C1235,77 1340,94 1440,63 L1440,120 L0,120 Z" fill="#ffffff" />
      </svg>
    </div>
  )
}

/**
 * Tela de carregamento: logo no centro, anel de progresso laranja e, ao terminar,
 * o painel branco sobe revelando o site com a mesma borda ondulada do Hero.
 * O progresso é real: fontes + página + mídia do hero.
 */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<SVGCircleElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const html = document.documentElement
    html.classList.add('is-loading')
    lockScroll(true)

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const startedAt = performance.now()
    let target = 6
    let shown = 0
    let raf = 0
    let exiting = false
    let tl: gsap.core.Timeline | null = null

    // Cada tarefa concluída empurra o alvo do progresso
    let done = 6
    const track = (promise: Promise<unknown>, weight: number) =>
      promise.catch(() => {}).then(() => {
        done += weight
        target = Math.min(done, 100)
      })

    const fonts = document.fonts?.ready ?? Promise.resolve()
    const pageLoaded = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') resolve()
      else window.addEventListener('load', () => resolve(), { once: true })
    })
    track(fonts, 28)
    track(pageLoaded, 30)
    track(mediaReady(), 36)

    const failSafe = window.setTimeout(() => { target = 100 }, MAX_MS)

    const exit = () => {
      if (exiting) return
      exiting = true
      const finish = () => { lockScroll(false); html.classList.remove('is-loading'); onDone() }
      tl = playPreloaderExit(panelRef.current, contentRef.current, {
        reduce: reduceMotion,
        onRelease: () => { html.classList.remove('is-loading'); lockScroll(false) },
        onComplete: finish,
      })
    }

    const loop = () => {
      shown += (target - shown) * 0.08
      if (target - shown < 0.15) shown = target
      if (barRef.current) barRef.current.style.strokeDashoffset = String(CIRC * (1 - shown / 100))
      if (pctRef.current) pctRef.current.textContent = String(Math.round(shown)).padStart(2, '0')
      if (shown >= 100 && performance.now() - startedAt >= MIN_MS) exit()
      else raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(failSafe)
      tl?.kill()
      lockScroll(false)
      html.classList.remove('is-loading')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="preloader" role="status" aria-live="polite" aria-label="Carregando">
      <PreloaderScreen panelRef={panelRef} contentRef={contentRef} barRef={barRef} pctRef={pctRef} />
    </div>
  )
}