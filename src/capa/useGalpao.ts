import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Estado, Galpao } from './galpao'

/** Carrega o cenário depois que a página já funciona. Sem 3D, `falhou` liga as imagens. */
export function useGalpao() {
  const tela = useRef<HTMLCanvasElement>(null)
  const [galpao, setGalpao] = useState<Galpao | null>(null)
  const [estado, setEstado] = useState<Estado>('coberto')
  const [pronto, setPronto] = useState(false)
  const [falhou, setFalhou] = useState(false)
  const parado = !!useReducedMotion()

  useEffect(() => {
    let vivo = true, criado: Galpao | null = null
    import('./galpao').then(({ criarGalpao }) => {
      if (!vivo || !tela.current) return
      criado = criarGalpao(tela.current, parado, {
        estado: (e) => vivo && setEstado(e),
        pronto: () => vivo && setPronto(true),
        falhou: () => vivo && setFalhou(true),
      })
      setGalpao(criado)
    }).catch(() => vivo && setFalhou(true))
    return () => { vivo = false; criado?.destruir(); setGalpao(null); setPronto(false) }
  }, [parado])

  return { tela, galpao, estado, pronto, falhou, parado }
}
