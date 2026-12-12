import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'

/** Leva o número exibido até o alvo em vez de saltar. */
export function useValorAnimado(alvo: number, duracao = 0.45): number {
  const reduzido = useReducedMotion()
  const [valor, setValor] = useState(alvo)
  const atual = useRef(alvo)
  useEffect(() => {
    if (reduzido) { atual.current = alvo; setValor(alvo); return }
    const controle = animate(atual.current, alvo, {
      duration: duracao, ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => { atual.current = v; setValor(v) },
    })
    return () => controle.stop()
  }, [alvo, duracao, reduzido])
  return valor
}
