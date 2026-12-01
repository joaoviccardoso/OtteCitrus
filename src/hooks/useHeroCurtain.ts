import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Efeito cortina dos heros (Home `.hero` e páginas internas `.page-hero`).
 *
 * O hero fica fixo por CSS (position: sticky) e a seção seguinte (o próximo irmão no DOM) sobe por cima.
 * Na Home, a onda branca fica na borda superior dessa seção (`.wave-curtain`), então ela sobe junto
 * com a cortina e o recorte ondulado se mantém durante toda a transição.
 *
 * Aqui o ScrollTrigger só anima o hero enquanto ele é coberto: a mídia sobe devagar com zoom,
 * o conteúdo sobe mais rápido e o conjunto escurece (--hero-dim).
 * Todo o movimento é feito pelo GSAP (nenhum transform vem do CSS), então não há conflito.
 *
 * @param pageKey  muda a cada troca de página para reconstruir os gatilhos
 */
export function useHeroCurtain(pageKey: string) {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero, .page-hero')
    const curtain = hero?.nextElementSibling as HTMLElement | null
    if (!hero || !curtain) return

    const isHome = hero.classList.contains('hero')
    const media = hero.querySelector<HTMLElement>(':scope > img, :scope > video')
    const content = hero.querySelector<HTMLElement>('.hero-content, .page-hero-content')

    // Home: o hero gruda em top:0. Páginas internas: gruda logo abaixo do header.
    const stickTop = () => (isHome ? 0 : document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 82)

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: curtain,
          start: 'top bottom', //                 a cortina começa a entrar na tela
          end: () => `top ${stickTop()}px`, //    a cortina cobriu o hero por completo
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      if (media) {
        tl.fromTo(
          media,
          { yPercent: 0, scale: 1 },
          { yPercent: isHome ? -6 : -5, scale: isHome ? 1.05 : 1.06 },
          0,
        )
      }
      if (content) tl.fromTo(content, { yPercent: 0 }, { yPercent: -12 }, 0)
      tl.fromTo(hero, { '--hero-dim': 0 }, { '--hero-dim': 0.7 }, 0)
    })

    // Fontes e mídia alteram a altura das seções: recalcula os gatilhos
    let cancelled = false
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh()
    })
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)

    return () => {
      cancelled = true
      window.removeEventListener('load', onLoad)
      mm.revert()
    }
  }, [pageKey])
}