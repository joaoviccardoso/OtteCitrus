import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null
let locked = false

/** Trava/destrava a rolagem (ex.: durante a tela de carregamento). */
export function lockScroll(value: boolean) {
  locked = value
  if (!lenis) return
  if (value) lenis.stop()
  else lenis.start()
}

/**
 * Sobe a página com Lenis (ou com o scroll nativo se o Lenis estiver desativado).
 * `immediate` pula sem animação, útil ao trocar de página.
 */
export function scrollToTop(immediate = false) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true })
  else window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
}

/**
 * Ligar durante transições longas: se o navegador engasgar (ex.: rasterizando a página nova),
 * o GSAP continua o movimento de onde parou em vez de "pular" para o tempo real, que é o que
 * parece um corte seco. Desligar ao terminar restaura a configuração normal.
 */
export function forgiveLag(on: boolean) {
  if (on) gsap.ticker.lagSmoothing(100, 16)
  else if (lenis) gsap.ticker.lagSmoothing(0) // mesma configuração que o useSmoothScroll aplica
  else gsap.ticker.lagSmoothing(500, 33) //      padrão do GSAP (Lenis desativado)
}

/**
 * Rolagem suave com Lenis, sincronizada com o ticker do GSAP/ScrollTrigger.
 * Chamar uma única vez, no topo da aplicação.
 *
 * Requer no CSS: remover `scroll-behavior: smooth` do html e incluir as regras `.lenis` (index.css).
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const instance = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      autoRaf: false, // o loop é do ticker do GSAP
    })
    lenis = instance
    if (locked) instance.stop() // a tela de carregamento pode ter travado antes do Lenis existir

    // 1) Lenis avisa o ScrollTrigger a cada frame de scroll
    instance.on('scroll', ScrollTrigger.update)

    // 2) O ticker do GSAP passa a ser o único requestAnimationFrame (GSAP usa segundos, Lenis ms)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)

    // 3) Sem suavização de lag, para o Lenis e o GSAP não ficarem dessincronizados
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      instance.destroy()
      if (lenis === instance) lenis = null
    }
  }, [])
}