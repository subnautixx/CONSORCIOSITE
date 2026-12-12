import type { Simulacao } from '../lib/sim'
import { reais, reaisInteiro } from '../lib/format'

/** Barra fixa no celular: o valor e a ação principal sempre à mão. */
export default function BarraMovel({ sim, onContratar }: { sim: Simulacao; onContratar: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-linha bg-papel px-4 py-3 md:hidden">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-tinta-2">{sim.plano ? `perto de, em ${sim.prazo} meses` : 'carta de'}</p>
        <p className="num truncate text-xl font-extrabold">{sim.plano ? reais(sim.parcela) : reaisInteiro(sim.credito)}</p>
      </div>
      <button type="button" onClick={onContratar} className="btn btn-ambar !px-4">Simulação oficial</button>
    </div>
  )
}
