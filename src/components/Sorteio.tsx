import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import type { Galpao } from '../capa/galpao'
import { embaralhar, mesesPorCota, POR_MES } from '../lib/sorteio'

/** A pessoa avança os meses do grupo e vê a própria cota sair num mês diferente a cada sorteio. */
export default function Sorteio({ prazo, galpao, falhou, parado }: { prazo: number; galpao: Galpao | null; falhou: boolean; parado: boolean }) {
  const cotas = prazo * POR_MES, voce = Math.floor(cotas * 0.37)
  const [rodada, setRodada] = useState(0)
  const [mes, setMes] = useState(0)
  const meses = useMemo(() => mesesPorCota(embaralhar(cotas)), [cotas, rodada])
  const ref = useRef<HTMLElement>(null)
  const visivel = useInView(ref, { amount: 0.4 })
  const animacao = useRef<ReturnType<typeof animate> | null>(null)
  const meu = meses[voce], contemplado = mes >= meu

  useEffect(() => {
    if (!visivel) return
    galpao?.sortear(meses, voce)
    if (parado) { setMes(prazo); return }
    setMes(0)
    animacao.current = animate(0, prazo, { duration: Math.min(14, prazo / 9), ease: 'linear', delay: 1.4, onUpdate: (v) => setMes(Math.round(v)) })
    return () => animacao.current?.stop()
  }, [visivel, meses, galpao, parado, prazo, voce])
  useEffect(() => { if (visivel) galpao?.mes(mes) }, [galpao, mes, visivel])
  useEffect(() => { if (visivel && galpao) { if (contemplado) galpao.puxar(); else galpao.cobrir() } }, [galpao, contemplado, visivel])

  const descricao = `Grupo de ${cotas} cotas. No mês ${mes}, ${Math.min(mes * POR_MES, cotas)} já foram contempladas.`
  return (
    <section ref={ref} data-cena="sorteio" aria-labelledby="t-sorteio" className="sobre-cena flex min-h-[125svh] items-end lg:items-center">
      <div className="veu lg:bg-[linear-gradient(to_right,rgb(7_19_14/0.92)_0%,rgb(7_19_14/0.7)_36%,transparent_58%)]" />
      <div className="base relative mx-auto w-full max-w-7xl px-5 pb-24 lg:px-8 lg:pb-0">
        <div className="max-w-lg">
          <h2 id="t-sorteio" className="text-[clamp(2rem,8vw,2.75rem)] font-bold leading-[1.04] lg:text-6xl">Veja um grupo do primeiro ao último mês.</h2>
          {falhou && (
            <div role="img" aria-label={descricao} className="mt-6 flex flex-wrap gap-[5px]">
              {meses.map((m, i) => <span key={i} className={`h-2.5 w-2.5 rounded-full ${mes >= m ? 'bg-ambar' : 'bg-papel/20'} ${i === voce ? 'outline outline-2 outline-offset-2 outline-papel' : ''}`} />)}
            </div>
          )}
          <div className="mt-6 flex items-end justify-between gap-4">
            <p style={{ textWrap: 'nowrap' }} className="num text-5xl font-bold leading-none lg:text-6xl">Mês {mes}<span className="ml-2 font-sans text-lg font-normal tracking-normal text-papel/75">de {prazo}</span></p>
            <button type="button" onClick={() => setRodada((r) => r + 1)} className="btn btn-linha !min-h-11 whitespace-nowrap !px-4 text-sm">Sortear de novo</button>
          </div>
          <input type="range" aria-label="Avançar os meses do grupo" min={0} max={prazo} value={mes} className="escuro mt-5" style={{ '--p': `${(mes / prazo) * 100}%` } as React.CSSProperties}
            onChange={(e) => { animacao.current?.stop(); setMes(Number(e.target.value)) }} />
          <p aria-live="polite" className="mt-3 text-xl">
            {contemplado ? <>Neste sorteio, <strong className="text-ambar">a sua cota saiu no mês {meu}</strong>.</> : <span className="text-papel/85">A sua ainda está concorrendo.</span>}
          </p>
          <p className="mt-5 text-sm text-papel/75">
            Ilustração com {cotas} cotas e duas contemplações por mês. Nos grupos reais o número varia com o caixa do grupo, e o mês não pode ser previsto.
          </p>
        </div>
      </div>
    </section>
  )
}
