import { useEffect, useState } from 'react'
import type { Simulacao } from '../lib/sim'
import { reais } from '../lib/format'

/** Barra fixa no celular: a parcela e a ação principal sempre à mão. */
export default function BarraMovel({ sim, onContratar }: { sim: Simulacao; onContratar: () => void }) {
  const [mostrar, setMostrar] = useState(false)
  useEffect(() => {
    const simulador = document.getElementById('simular')
    if (!simulador) return
    const observer = new IntersectionObserver(([entry]) => {
      setMostrar(entry.boundingClientRect.bottom <= 0)
    })
    observer.observe(simulador)
    return () => observer.disconnect()
  }, [])
  if (!mostrar) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-linha bg-papel px-4 py-3 md:hidden">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-tinta-2">{sim.prazo}x de</p>
        <p className="num truncate text-xl font-extrabold">{reais(sim.parcela)}</p>
      </div>
      <button type="button" onClick={onContratar} className="btn btn-ambar">Continuar</button>
    </div>
  )
}
