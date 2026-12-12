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

const Chevron = () => (
  <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1.5 3.5 5 7l3.5-3.5" />
  </svg>
)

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
    <section id="simular" className="mx-auto max-w-6xl px-5 pb-16 pt-10 lg:pb-24 lg:pt-16">
      <h1 className="sr-only">Simule seu consórcio sem juros</h1>

      <div className="frase max-w-5xl">
        Quero{' '}
        <label className="lacuna">
          <span className="sr-only">O que você quer comprar</span>
          <span aria-hidden="true">{artigo[cat.id]}</span>
          <Chevron />
          <select value={cat.id} onChange={(e) => onCategoria(e.target.value as CategoriaId)}>
            {categorias.map((c) => <option key={c.id} value={c.id}>{artigo[c.id]}</option>)}
          </select>
        </label>{' '}
        de{' '}
        <label className="lacuna">
          <span className="sr-only">Valor do crédito</span>
          <span aria-hidden="true" className="num invisible whitespace-pre">{texto || '0'}</span>
          <input
            inputMode="numeric" autoComplete="off" value={texto} className="absolute inset-0 w-full"
            onChange={(e) => setTexto(e.target.value)} onBlur={confirmarTexto} onFocus={(e) => e.target.select()}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
        </label>{' '}
        em{' '}
        <label className="lacuna">
          <span className="sr-only">Prazo em meses</span>
          <span aria-hidden="true" className="num">{sim.prazo} meses</span>
          <Chevron />
          <select value={sim.prazo} onChange={(e) => onPrazo(Number(e.target.value))}>
            {cat.prazos.map((p) => <option key={p} value={p}>{p} meses</option>)}
          </select>
        </label>
        .
      </div>

      <div className="mt-7 max-w-xl">
        <input
          type="range" aria-label="Ajustar o valor do crédito" min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
          onChange={(e) => onCredito(Number(e.target.value))} style={{ '--p': `${progresso}%` } as React.CSSProperties}
        />
        <div className="flex justify-between text-sm text-tinta-2">
          <span>{reaisInteiro(cat.min)}</span>
          <span>{reaisInteiro(cat.max)}</span>
        </div>
      </div>

      <div className="mt-12 grid gap-10 border-t-2 border-tinta pt-8 lg:mt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <p className="text-lg font-medium">Sua parcela fica em</p>
          <p aria-live="polite" aria-atomic="true" className="num mt-1 flex items-start font-extrabold leading-[0.85] text-mata">
            <span className="mr-2 mt-[0.35em] text-[clamp(1.25rem,3vw,2rem)]">R$</span>
            <span className="text-[clamp(4.5rem,21vw,11rem)]">{inteiro}</span>
            <span className="mt-[0.3em] text-[clamp(1.5rem,4vw,2.75rem)]">,{centavos}</span>
          </p>
          <p className="mt-4 text-lg text-tinta-2">por mês. Sem juros e sem entrada.</p>
          {imagem && <img key={imagem} src={imagem} alt="" className="troca mt-8 w-full max-w-md" />}
        </div>

        <div>
          <p className="font-semibold">Do que essa parcela é feita</p>
          <div className="mt-3 flex h-3 gap-0.5" aria-hidden="true">
            {partes.map((p) => <span key={p.nome} className={p.cor} style={{ width: `${p.fracao * 100}%` }} />)}
          </div>
          <dl className="mt-4 divide-y divide-linha border-b border-linha">
            {partes.map((p) => (
              <div key={p.nome} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="flex items-center gap-2.5 text-tinta-2"><span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 ${p.cor}`} />{p.nome}</dt>
                <dd className="num font-semibold">{reais(p.valor)}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onContratar} className="btn btn-ambar flex-1 text-base">Quero essa cota <Seta /></button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-linha flex-1 text-base"><IconeWhats /> Tirar dúvidas</a>
          </div>
          <p className="mt-3 text-sm text-tinta-2">Simulação ilustrativa. Os valores finais dependem do grupo e constam no contrato.</p>
        </div>
      </div>
    </section>
  )
}
