import { useEffect, useState } from 'react'
import type { Simulacao } from '../lib/sim'
import { reais, reaisInteiro } from '../lib/format'

/** Barra fixa depois que o simulador sai da tela: o valor e a ação principal sempre à mão. */
export default function BarraMovel({ sim, onContratar }: { sim: Simulacao; onContratar: () => void }) {
  const [mostrar, setMostrar] = useState(false)
  useEffect(() => {
    const visiveis = new Set<Element>(['simular', 'sua-vez'].map((id) => document.getElementById(id)!).filter(Boolean))
    const olho = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) visiveis.add(e.target); else visiveis.delete(e.target)
      setMostrar(visiveis.size === 0)
    }, { rootMargin: '0px 0px -30% 0px' })
    ;[...visiveis].forEach((e) => olho.observe(e))
    return () => olho.disconnect()
  }, [])
  if (!mostrar) return null
  return (
    <div data-solido className="troca fixed inset-x-0 bottom-0 z-20 border-t border-papel/15 bg-noite text-papel">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-2.5 lg:px-8">
        <p className="min-w-0 flex-1 leading-tight lg:flex lg:items-baseline lg:gap-3">
          <span className="num block truncate text-xl font-bold">{sim.plano ? `${reais(sim.parcela)}/mês` : `Carta de ${reaisInteiro(sim.credito)}`}</span>
          {sim.plano && <span className="block truncate text-sm text-papel/75">{reaisInteiro(sim.credito)} em {sim.prazo} meses</span>}
        </p>
        <a href="#simular" className="hidden min-h-11 items-center font-semibold underline sm:inline-flex">Mudar valores</a>
        <button type="button" onClick={onContratar} className="btn btn-ambar !min-h-12 whitespace-nowrap !px-4">Simulação oficial</button>
      </div>
    </div>
  )
}
