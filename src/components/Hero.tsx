import { useEffect, useState } from 'react'
import { categorias, FUNDO_RESERVA, imagens, type Categoria, type CategoriaId } from '../config'
import { ajustarCredito, type Simulacao } from '../lib/sim'
import { partesReais, pct, reais, reaisInteiro, soDigitos } from '../lib/format'
import { useValorAnimado } from '../lib/animado'
import { IconeWhats, Seta } from './Icones'

const artigo: Record<CategoriaId, string> = { carro: 'um carro', moto: 'uma moto', imovel: 'um imóvel', pesados: 'um caminhão' }

type Props = {
  cat: Categoria
  sim: Simulacao
  whatsapp: string
  onCategoria: (id: CategoriaId) => void
  onCredito: (v: number) => void
  onPrazo: (v: number) => void
  onContratar: () => void
}

export default function Hero({ cat, sim, whatsapp, onCategoria, onCredito, onPrazo, onContratar }: Props) {
  // Texto do campo enquanto a pessoa digita; só vira valor válido ao sair do campo.
  const [texto, setTexto] = useState(reaisInteiro(sim.credito))
  useEffect(() => setTexto(reaisInteiro(sim.credito)), [sim.credito])

  const [inteiro, centavos] = partesReais(useValorAnimado(sim.parcela))
  const progresso = ((sim.credito - cat.min) / (cat.max - cat.min)) * 100
  const imagem = imagens[cat.id]

  const total = 1 + cat.taxaAdm + FUNDO_RESERVA
  const partes = [
    { nome: 'O bem', valor: sim.credito / sim.prazo, fracao: 1 / total, cor: 'bg-mata' },
    { nome: `Taxa de administração (${pct(cat.taxaAdm)} no plano)`, valor: (sim.credito * cat.taxaAdm) / sim.prazo, fracao: cat.taxaAdm / total, cor: 'bg-ambar' },
    { nome: `Fundo de reserva (${pct(FUNDO_RESERVA)} no plano)`, valor: (sim.credito * FUNDO_RESERVA) / sim.prazo, fracao: FUNDO_RESERVA / total, cor: 'bg-tinta' },
  ]

  function confirmarTexto() {
    const v = ajustarCredito(cat, Number(soDigitos(texto)))
    onCredito(v)
    setTexto(reaisInteiro(v))
  }

  return (
    <section id="simular" className="bg-mata text-papel">
      <div className="mx-auto grid max-w-6xl items-center gap-5 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:py-12">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-folha">Simulador de consórcio</p>
            <h1 className="text-3xl font-extrabold leading-none sm:text-5xl lg:text-7xl">
              Planeje a compra de <span className="text-ambar">{artigo[cat.id]}.</span>
            </h1>
          </div>
          <img key={imagem} src={imagem} alt="" width="1200" height="800" fetchPriority="high"
            className="troca w-[36%] shrink-0 sm:max-w-60 lg:mt-6 lg:w-full lg:max-w-none" />
        </div>

        <div className="min-w-0 rounded-3xl bg-papel p-4 text-tinta shadow-xl sm:p-8">
          <div role="group" aria-label="Tipo de bem" className="grid grid-cols-4 rounded-xl bg-papel-2 p-1">
            {categorias.map(c => (
              <button key={c.id} type="button" aria-pressed={cat.id === c.id}
                onClick={() => c.id !== cat.id && onCategoria(c.id)}
                className="min-h-11 cursor-pointer rounded-lg text-[13px] font-semibold hover:underline aria-pressed:bg-mata aria-pressed:text-papel sm:text-base">
                {c.nome}
              </button>
            ))}
          </div>
          <label className="mt-5 flex flex-wrap items-center justify-between gap-1 font-semibold">
            Valor do crédito
            <input inputMode="numeric" autoComplete="off" value={texto} maxLength={14}
              className="num w-[9em] max-w-full border-b-2 border-ambar text-right text-xl font-bold text-mata sm:text-2xl"
              onChange={e => setTexto(soDigitos(e.target.value))} onBlur={confirmarTexto} onFocus={e => e.target.select()}
              onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
          </label>
          <input className="mt-2" type="range" aria-label="Ajustar o valor do crédito" aria-valuetext={reaisInteiro(sim.credito)}
            min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
            onChange={e => onCredito(Number(e.target.value))} style={{ '--p': `${progresso}%` } as React.CSSProperties} />
          <div className="flex justify-between text-sm text-tinta-2">
            <span>{reaisInteiro(cat.min)}</span><span>{reaisInteiro(cat.max)}</span>
          </div>
          <label className="my-4 flex items-center justify-between font-semibold">
            Prazo
            <select className="min-h-11 cursor-pointer rounded-lg border border-linha bg-white px-3"
              value={sim.prazo} onChange={e => onPrazo(Number(e.target.value))}>
              {cat.prazos.map(p => <option key={p} value={p}>{p} meses</option>)}
            </select>
          </label>
          <div className="border-t border-linha pt-4">
            <p className="text-tinta-2">Parcela mensal estimada</p>
            <p aria-live="polite" className="sr-only">{reais(sim.parcela)} por mês</p>
            <p aria-hidden="true" className="num text-[clamp(2rem,10vw,4rem)] font-extrabold leading-tight text-mata">
              <span className="text-[0.55em]">R$ </span>{inteiro}<span className="text-[0.55em]">,{centavos}</span>
            </p>
          </div>
          <details className="mt-2">
            <summary className="cursor-pointer py-2 font-semibold text-mata">Ver composição da parcela</summary>
          <dl className="mt-4 divide-y divide-linha border-b border-linha">
            {partes.map((p) => (
              <div key={p.nome} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="flex items-center gap-2.5 text-tinta-2"><span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 ${p.cor}`} />{p.nome}</dt>
                <dd className="num font-semibold">{reais(p.valor)}</dd>
              </div>
            ))}
          </dl>
          </details>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
            <button type="button" onClick={onContratar} className="btn px-3 btn-ambar flex-1 text-base">Quero essa cota <Seta /></button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn px-3 btn-linha flex-1 text-base"><IconeWhats /> Tirar dúvidas</a>
          </div>
          <p className="mt-3 text-sm text-tinta-2">Simulação ilustrativa. Os valores finais dependem do grupo e constam no contrato.</p>
        </div>
      </div>
    </section>
  )
}
