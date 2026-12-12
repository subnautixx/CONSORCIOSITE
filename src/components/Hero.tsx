import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { categorias, FUNDO_RESERVA, imagens, type Categoria, type CategoriaId } from '../config'
import { ajustarCredito, type Simulacao } from '../lib/sim'
import { partesReais, pct, reais, reaisInteiro, soDigitos } from '../lib/format'
import { IconeWhats, Seta } from './Icones'

const bem: Record<CategoriaId, string> = { carro: 'carro', moto: 'moto', imovel: 'imóvel', pesados: 'pesados' }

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
  const [edicao, setEdicao] = useState<string | null>(null)
  const texto = edicao ?? reaisInteiro(sim.credito)

  const [inteiro, centavos] = partesReais(sim.parcela)
  const progresso = ((sim.credito - cat.min) / (cat.max - cat.min)) * 100
  const reduzir = useReducedMotion()
  const angulo = (progresso / 100 - 0.5) * 64
  const imagem = imagens[cat.id]

  const partes = [
    { nome: 'Crédito', valor: sim.credito / sim.prazo, cor: 'bg-mata' },
    { nome: `Taxa de administração (${pct(cat.taxaAdm)} no plano)`, valor: (sim.credito * cat.taxaAdm) / sim.prazo, cor: 'bg-ambar' },
    { nome: `Fundo de reserva (${pct(FUNDO_RESERVA)} no plano)`, valor: (sim.credito * FUNDO_RESERVA) / sim.prazo, cor: 'bg-tinta' },
  ]

  function confirmarTexto() {
    const v = ajustarCredito(cat, Number(soDigitos(texto)))
    onCredito(v)
    setEdicao(null)
  }

  return (
    <section id="simular" className="mx-auto grid max-w-6xl items-center gap-4 px-4 py-5 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-12">
        <div className="flex items-center justify-between lg:block">
          <h1 className="text-[clamp(1.7rem,6vw,3rem)] font-semibold leading-[1.02] tracking-tight text-mata lg:text-[4.4rem]">
            Consórcio de <span className="block overflow-clip pb-[0.12em]">
              <motion.em key={cat.id} className="block font-serif text-[1.16em] font-normal"
                initial={reduzir ? false : { y: '112%' }} animate={{ y: 0 }}
                transition={{ duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}>
                {bem[cat.id]}
              </motion.em>
            </span>
          </h1>
          <div className="relative isolate w-[42%] max-w-64 lg:mt-5 lg:w-full lg:max-w-none">
            <div aria-hidden="true" className="absolute inset-x-[8%] top-0 bottom-[17%] -z-10 rounded-t-[50%_72%] bg-mata" />
            <svg aria-hidden="true" viewBox="0 0 500 375" className="absolute inset-0 -z-10 w-full text-ambar">
              <path d="M144 72 A200 200 0 0 1 356 72" fill="none" stroke="currentColor" strokeDasharray="2 6" />
              <motion.g style={{ transformBox: 'view-box', originX: '250px', originY: '242px' }}
                initial={reduzir ? false : { rotate: -32 }} animate={{ rotate: angulo }}
                transition={reduzir ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 24 }}>
                <circle cx="250" cy="42" r="25" fill="currentColor" />
                <circle cx="250" cy="42" r="32" fill="none" stroke="currentColor" opacity=".5" />
              </motion.g>
            </svg>
            <img key={imagem} src={imagem} alt="" width="1200" height="800" fetchPriority="high"
              className="w-full pt-[8%]" onLoad={event => {
                if (!reduzir) event.currentTarget.animate(
                  { clipPath: ['circle(0% at 50% 85%)', 'circle(110% at 50% 85%)'] },
                  { duration: 580, easing: 'cubic-bezier(.25,.75,.25,1)' },
                )
              }} />
          </div>
        </div>

        <div className="min-w-0">
          <div role="group" aria-label="Tipo de bem" className="grid grid-cols-4 border-b border-linha">
            {categorias.map(c => (
              <button key={c.id} type="button" aria-pressed={cat.id === c.id}
                onClick={() => c.id !== cat.id && onCategoria(c.id)}
                className="relative min-h-11 cursor-pointer text-sm font-semibold text-tinta-2 hover:text-mata aria-pressed:text-mata sm:text-lg">
                {c.nome}
                {c.id === cat.id && (
                  <motion.span layoutId={reduzir ? undefined : 'categoria-ativa'} aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] bg-ambar"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
                )}
              </button>
            ))}
          </div>
          <label className="mt-5 flex flex-wrap items-center justify-between gap-1 font-semibold">
            Valor do crédito
            <input inputMode="numeric" autoComplete="off" value={texto} maxLength={14}
              className="num w-[7.2em] max-w-full border-b-2 border-ambar text-right text-xl font-bold text-mata sm:text-2xl"
              onChange={e => setEdicao(soDigitos(e.target.value))} onBlur={confirmarTexto} onFocus={e => e.target.select()}
              onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
          </label>
          <input className="mt-2" type="range" aria-label="Ajustar o valor do crédito" aria-valuetext={reaisInteiro(sim.credito)}
            min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
            onChange={e => onCredito(Number(e.target.value))} style={{ '--p': `${progresso}%` } as React.CSSProperties} />
          <div className="flex justify-between text-sm text-tinta-2">
            <span>{reaisInteiro(cat.min)}</span><span>{reaisInteiro(cat.max)}</span>
          </div>
          <fieldset className="my-5">
            <legend className="mb-2 font-semibold">Prazo em meses</legend>
            <div className="grid grid-cols-2 gap-1.5 sm:flex">
              {cat.prazos.map(p => (
                <label key={p} className="relative flex-1 cursor-pointer motion-safe:transition-colors motion-safe:duration-200 hover:border-mata border border-linha py-2 text-center has-checked:border-mata has-checked:bg-mata has-checked:text-papel has-focus-visible:outline-2 has-focus-visible:outline-ambar">
                  {sim.prazo === p && (
                    <motion.span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-ambar"
                      initial={reduzir ? false : { scaleX: 0 }} animate={{ scaleX: 1 }}
                      transition={{ duration: 0.32, ease: 'easeOut' }} />
                  )}
                  <input type="radio" name="prazo" className="sr-only" value={p} checked={sim.prazo === p} onChange={() => onPrazo(p)} />
                  <span className="num block text-xl font-bold">{p}</span>
                  <span className="block text-xs tabular-nums sm:text-sm">{reais(sim.totalConsorcio / p)}</span>
                </label>
              ))}
            </div>
          </fieldset>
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
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="button" onClick={onContratar} className="btn btn-ambar grow text-base">Continuar <Seta /></button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-mata hover:underline"><IconeWhats /> Tirar dúvidas</a>
          </div>
          <p className="mt-3 text-sm text-tinta-2">Valores ilustrativos. O contrato define as taxas e os reajustes.</p>
        </div>
    </section>
  )
}
