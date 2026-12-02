import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import gsap from 'gsap'
import { forgiveLag, lockScroll, scrollToTop } from './hooks/useSmoothScroll'
import { CIRC, PreloaderScreen, playPreloaderEnter, playPreloaderExit } from './Preloader'

gsap.registerPlugin(ScrollTrigger)

const MIN_MS = 700 //        tempo mínimo com a tela coberta (o carregamento inicial usa 1400)
const MEDIA_WAIT_MS = 900 // teto de espera pela mídia do hero (nunca prende a transição)
const SMOOTH = 0.1 //        suavização do anel (o carregamento inicial usa 0.08)

export type PageTransitionOptions = {
  /** Imagens do hero da página de destino: baixadas e decodificadas enquanto a tela ainda está cobrindo. */
  preload?: string[]
}

export type PageTransitionHandle = {
  /**
   * Mostra o Preloader, troca a página com a tela coberta e o revela subindo.
   * `swap` é chamado com a tela totalmente coberta (é lá que a rota/página muda).
   * Resolve `true` se animou, `false` se ignorou.
   */
  run: (swap: () => void, options?: PageTransitionOptions) => Promise<boolean>
  /** Há uma transição em andamento. */
  readonly busy: boolean
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** Baixa e decodifica imagens fora da tela, para o hero novo não decodificar durante a revelação. */
function preloadImages(urls: string[] = []): Promise<unknown> {
  return Promise.all(
    urls.map((src) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
      return img.decode().catch(() => {})
    }),
  )
}

/** Garante que o hero da página nova já pode ser pintado (decodificado) antes da cortina subir. */
async function heroReady(): Promise<void> {
  const video = document.querySelector<HTMLVideoElement>('.hero > video')
  if (video) {
    // O poster já cobre o hero: só espera o primeiro quadro por pouco tempo
    if (video.readyState >= 2) return
    await Promise.race([
      new Promise<void>((resolve) => video.addEventListener('loadeddata', () => resolve(), { once: true })),
      wait(400),
    ])
    return
  }
  const img = document.querySelector<HTMLImageElement>('.page-hero > img')
  if (img) await img.decode().catch(() => {})
}

/**
 * Transição entre páginas = o Preloader. A cada troca de rota a mesma tela de carregamento
 * (painel branco, logo, anel de progresso, "% · Conchal — SP" e a borda ondulada do Hero) desce,
 * cobre a tela, a página muda por baixo e o painel sobe revelando a página nova, igual ao carregamento inicial.
 *
 * Todo o trabalho pesado (trocar a página, rolar ao topo, destravar o scroll, decodificar imagens,
 * recalcular o ScrollTrigger) acontece com a tela coberta, nunca durante o movimento do painel.
 *
 * Eventos/classes que o resto do app pode usar:
 *  - html.is-transitioning : durante toda a transição
 *  - html.pt-hold          : da troca até a cortina começar a subir (pausa a animação do texto do hero)
 *  - window 'page-transition:reveal' : disparado quando a cortina já está subindo
 */
const PageTransition = forwardRef<PageTransitionHandle>(function PageTransition(_, ref) {
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<SVGCircleElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const busyRef = useRef(false)
  const abortRef = useRef<(() => void) | null>(null)

  useImperativeHandle(
    ref,
    () => ({
      get busy() {
        return busyRef.current
      },
      run(swap, options) {
        const root = rootRef.current
        const panel = panelRef.current
        const content = contentRef.current
        const bar = barRef.current
        const pct = pctRef.current
        const html = document.documentElement

        if (busyRef.current) return Promise.resolve(false)
        // Sem DOM pronto ou com o Preloader inicial na tela: troca direto, sem animar
        if (!root || !panel || !content || !bar || !pct || html.classList.contains('is-loading')) {
          swap()
          return Promise.resolve(false)
        }

        return new Promise<boolean>((resolve) => {
          busyRef.current = true

          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          root.classList.add('active')
          html.classList.add('is-transitioning', 'pt-hold')
          forgiveLag(true) // se o navegador engasgar, o GSAP continua de onde parou em vez de "pular" o movimento

          // Anel zerado e progresso real: troca da página + imagens do hero + hero pintável
          bar.style.strokeDashoffset = String(CIRC)
          pct.textContent = '00'
          let target = 6
          let done = 6
          let shown = 0
          let raf = 0
          let failSafe = 0
          let revealed = false
          let tl: gsap.core.Timeline | null = null

          const track = (promise: Promise<unknown>, weight: number) =>
            promise.catch(() => {}).then(() => {
              done += weight
              target = Math.min(done, 100)
            })

          // Começa a baixar o hero novo já na descida do painel
          const warm = preloadImages(options?.preload)

          // Anel de progresso: mesma suavização do Preloader
          let coveredAt = 0
          let fullResolve: () => void = () => {}
          const full = new Promise<void>((resolveFull) => {
            fullResolve = resolveFull
          })
          const loop = () => {
            shown += (target - shown) * SMOOTH
            if (target - shown < 0.15) shown = target
            bar.style.strokeDashoffset = String(CIRC * (1 - shown / 100))
            pct.textContent = String(Math.round(shown)).padStart(2, '0')
            if (shown >= 100 && performance.now() - coveredAt >= MIN_MS) fullResolve()
            else raf = requestAnimationFrame(loop)
          }

          // Cortina começando a subir: o texto do hero e os .reveal entram por baixo dela
          const release = () => {
            html.classList.remove('pt-hold')
            if (!revealed) {
              revealed = true
              window.dispatchEvent(new Event('page-transition:reveal'))
            }
          }

          const finish = () => {
            cancelAnimationFrame(raf)
            window.clearTimeout(failSafe)
            release()
            root.classList.remove('active')
            gsap.set([root, panel, content], { clearProps: 'all' })
            html.classList.remove('is-transitioning', 'pt-hold')
            lockScroll(false)
            forgiveLag(false)
            tl = null
            abortRef.current = null
            busyRef.current = false
            resolve(true)
          }

          abortRef.current = () => {
            cancelAnimationFrame(raf)
            window.clearTimeout(failSafe)
            tl?.kill()
            html.classList.remove('is-transitioning', 'pt-hold')
            forgiveLag(false)
          }

          // Tela coberta: troca a página, mostra o progresso e, quando o hero novo está pronto, sobe
          const cover = async () => {
            coveredAt = performance.now()
            raf = requestAnimationFrame(loop)
            failSafe = window.setTimeout(() => {
              target = 100
            }, MEDIA_WAIT_MS)

            lockScroll(true)
            try {
              swap()
            } catch (error) {
              console.error('[PageTransition] falha ao trocar de página', error)
            }
            scrollToTop(true)
            done += 30
            target = Math.min(done, 100)
            track(warm, 30)
            track(heroReady(), 34)

            await full
            lockScroll(false) // destrava (e o scrollbar volta) ainda sob a cortina, não durante o movimento
            await nextFrame()
            await nextFrame() // a página nova é pintada pelo menos uma vez antes da revelação
            ScrollTrigger.refresh() // a altura das seções mudou com a página nova
            await nextFrame()

            tl = playPreloaderExit(panel, content, { reduce, onRelease: release, onComplete: finish })
          }

          tl = playPreloaderEnter(panel, content, { reduce, onComplete: () => void cover() })
        })
      },
    }),
    [],
  )

  useEffect(
    () => () => {
      abortRef.current?.()
    },
    [],
  )

  return (
    <div className="page-transition" ref={rootRef} aria-hidden="true">
      <PreloaderScreen panelRef={panelRef} contentRef={contentRef} barRef={barRef} pctRef={pctRef} />
    </div>
  )
})

export default PageTransition