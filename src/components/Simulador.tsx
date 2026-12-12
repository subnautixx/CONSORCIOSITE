import { useEffect, useState } from 'react'
import { categorias, type Categoria, type CategoriaId } from '../config'
import { ajustarCredito, type Simulacao } from '../lib/sim'
import { partesReais, pct, reaisInteiro, soDigitos } from '../lib/format'
import { IconeWhats, Seta } from './Icones'

type Props = {
  cat: Categoria
  sim: Simulacao
  whatsapp: string
  onCategoria: (id: CategoriaId) => void
  onCredito: (v: number) => void
  onPrazo: (v: number) => void
  onContratar: () => void
}

export default function Simulador({ cat, sim, whatsapp, onCategoria, onCredito, onPrazo, onContratar }: Props) {
  // Texto do campo enquanto a pessoa digita; só vira valor válido ao sair do campo.
  const [texto, setTexto] = useState(reaisInteiro(sim.credito))
  useEffect(() => setTexto(reaisInteiro(sim.credito)), [sim.credito])

  const progresso = ((sim.credito - cat.min) / (cat.max - cat.min)) * 100
  const [inteiro, centavos] = partesReais(sim.parcela)

  function confirmarTexto() {
    const v = ajustarCredito(cat, Number(soDigitos(texto)))
    onCredito(v)
    setTexto(reaisInteiro(v))
  }

  return (
    <div id="simular" className="rounded-[28px] bg-papel p-5 text-tinta sm:p-7">
      <div role="tablist" aria-label="O que você quer conquistar" className="grid grid-cols-4 gap-1 rounded-full bg-papel-2 p-1">
        {categorias.map((c) => (
          <button
            key={c.id} role="tab" aria-selected={c.id === cat.id} onClick={() => onCategoria(c.id)}
            className={`min-h-11 rounded-full text-sm font-semibold transition-colors ${c.id === cat.id ? 'bg-tinta text-papel' : 'text-tinta-2 hover:text-tinta'}`}
          >
            {c.nome}
          </button>
        ))}
      </div>

      <label htmlFor="credito" className="mt-6 block text-sm font-medium text-tinta-2">De quanto você precisa?</label>
      <input
        id="credito" inputMode="numeric" autoComplete="off" value={texto}
        onChange={(e) => setTexto(e.target.value)} onBlur={confirmarTexto}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        className="num mt-1 w-full border-b-2 border-linha bg-transparent pb-1 text-4xl font-bold focus:border-mata focus:outline-none"
      />
      <input
        type="range" aria-label="Valor do crédito" min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
        onChange={(e) => onCredito(Number(e.target.value))}
        style={{ '--p': `${progresso}%` } as React.CSSProperties} className="mt-3"
      />
      <div className="flex justify-between text-xs text-tinta-2">
        <span>{reaisInteiro(cat.min)}</span>
        <span>{reaisInteiro(cat.max)}</span>
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-tinta-2">Em quantos meses?</legend>
        <div className="mt-2 flex gap-2">
          {cat.prazos.map((p) => (
            <button
              key={p} type="button" aria-pressed={p === sim.prazo} onClick={() => onPrazo(p)}
              className={`num min-h-11 flex-1 rounded-xl border-[1.5px] text-base font-semibold transition-colors ${p === sim.prazo ? 'border-tinta bg-tinta text-papel' : 'border-linha hover:border-tinta'}`}
            >
              {p}
            </button>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" className="mt-6 rounded-2xl bg-tinta px-5 py-5 text-papel">
        <p className="text-sm text-papel/75">Parcela estimada</p>
        <p className="num mt-1 flex items-start font-extrabold leading-none">
          <span className="mt-2 mr-1.5 text-xl">R$</span>
          <span className="text-6xl sm:text-7xl">{inteiro}</span>
          <span className="mt-2 text-2xl">,{centavos}</span>
        </p>
        <p className="mt-3 text-sm text-papel/75">
          {sim.prazo} parcelas · taxa de administração de {pct(cat.taxaAdm)} no plano todo · sem juros
        </p>
      </div>

      <button type="button" onClick={onContratar} className="btn btn-ambar mt-4 w-full text-base">
        Quero essa cota <Seta />
      </button>
      <a href={whatsapp} target="_blank" rel="noreferrer" className="btn mt-1 w-full text-sm text-tinta-2 hover:text-tinta">
        <IconeWhats className="h-4 w-4" /> Prefiro falar com um consultor
      </a>
      <p className="mt-2 text-center text-xs text-tinta-2">
        Simulação ilustrativa. Valores finais dependem do grupo e constam no contrato.
      </p>
    </div>
  )
}
