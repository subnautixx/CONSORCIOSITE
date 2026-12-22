import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * Carrega uma cena 3D depois da página, quando ela chega perto da tela.
 * Sem WebGL, mostra `reserva` no lugar.
 */
export function useCena<T extends { destruir: () => void }>(
  carregar: () => Promise<(canvas: HTMLCanvasElement, parado: boolean, aoPronto: () => void) => T>,
) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [cena, setCena] = useState<T | null>(null)
  const [pronta, setPronta] = useState(false)
  const [falhou, setFalhou] = useState(false)
  const parado = !!useReducedMotion()

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    let viva = true
    let criada: T | null = null
    const olho = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      olho.disconnect()
      carregar()
        .then((criar) => {
          if (!viva) return
          criada = criar(el, parado, () => viva && setPronta(true))
          setCena(criada)
        })
        .catch(() => viva && setFalhou(true))
    }, { rootMargin: '300px' })
    olho.observe(el)
    return () => {
      viva = false
      olho.disconnect()
      criada?.destruir()
      setCena(null)
      setPronta(false)
    }
  }, [parado])

  return { canvas, cena, pronta, falhou }
}
