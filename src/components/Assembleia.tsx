import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { embaralhar, mesesPorCota, POR_MES } from '../lib/sorteio'

/**
 * Mostra o que "ser contemplado" quer dizer: um grupo, um mês por vez, cotas acendendo.
 * A cota da pessoa cai num mês diferente a cada sorteio, porque a data não pode ser prevista.
 */
export default function Assembleia({ prazo }: { prazo: number }) {
  const cotas = prazo * POR_MES
  const voce = Math.floor(cotas * 0.37)

  const [rodada, setRodada] = useState(0)
  const meses = useMemo(() => mesesPorCota(embaralhar(cotas)), [cotas, rodada])
  const [mes, setMes] = useState(0)

  const ref = useRef<HTMLDivElement>(null)
  const visivel = useInView(ref, { once: true, amount: 0.4 })
  const reduzido = useReducedMotion()
  const animacao = useRef<ReturnType<typeof animate> | null>(null)

  useEffect(() => {
    if (!visivel) return
    if (reduzido) { setMes(prazo); return }
    setMes(0)
    animacao.current = animate(0, prazo, {
      duration: Math.min(9, prazo / 12), ease: 'linear',
      onUpdate: (v) => setMes(Math.round(v)),
    })
    return () => animacao.current?.stop()
  }, [visivel, prazo, rodada, reduzido])

  const meuMes = meses[voce]
  const contemplado = mes >= meuMes

  return (
    <section id="contemplacao" aria-labelledby="t-assembleia" className="bg-mata text-papel">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:py-24">
        <div>
          <h2 id="t-assembleia" className="text-4xl font-extrabold lg:text-6xl">Todo mês, o grupo contempla alguém.</h2>
          <div className="mt-8 max-w-md space-y-4 text-lg text-papel/85">
            <p>
              Você entra num grupo de pessoas que querem a mesma coisa. Todos pagam a parcela, e o dinheiro do mês compra o bem de alguns.
            </p>
            <p>
              <strong className="text-papel">Por sorteio:</strong> toda cota com a parcela em dia concorre, e o número vem da Loteria
              Federal. <strong className="text-papel">Por lance:</strong> ganha o maior percentual. Dá para usar dinheiro próprio, até 30%
              da própria carta e, no imóvel, o FGTS. Você só paga o lance se for contemplado.
            </p>
            <p>
              Contemplado, você recebe a <strong className="text-papel">carta de crédito</strong>, compra de qualquer vendedor e o Itaú
              paga direto a ele. Depois, segue pagando as parcelas até o fim do plano.
            </p>
          </div>
        </div>

        <div ref={ref}>
          <div className="flex items-end justify-between gap-4">
            <p className="num whitespace-nowrap text-4xl font-extrabold leading-none sm:text-5xl lg:text-6xl">
              Mês {mes}
              <span className="text-xl font-bold text-papel/60 sm:text-2xl"> de {prazo}</span>
            </p>
            <button type="button" onClick={() => setRodada((r) => r + 1)} className="btn btn-linha !min-h-11 shrink-0 whitespace-nowrap !px-4 text-sm">
              Sortear de novo
            </button>
          </div>

          <div role="img" aria-label={`Grupo de ${cotas} cotas. No mês ${mes}, ${Math.min(mes * POR_MES, cotas)} já foram contempladas.`} className="mt-6 flex flex-wrap gap-[5px] lg:gap-[7px]">
            {meses.map((m, i) => {
              const aceso = mes >= m
              const eu = i === voce
              return (
                <span
                  key={i}
                  className={`h-2.5 w-2.5 rounded-full lg:h-3.5 lg:w-3.5 transition-colors duration-300 ${aceso ? 'bg-ambar' : 'bg-papel/20'} ${eu ? 'outline outline-2 outline-offset-2 outline-papel' : ''}`}
                />
              )
            })}
          </div>

          <input
            type="range" aria-label="Avançar os meses do grupo" min={0} max={prazo} value={mes}
            onChange={(e) => { animacao.current?.stop(); setMes(Number(e.target.value)) }}
            style={{ '--p': `${(mes / prazo) * 100}%` } as React.CSSProperties} className="escuro mt-6"
          />

          <p aria-live="polite" className="mt-4 flex items-center gap-3 text-lg">
            <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full outline outline-2 outline-offset-2 outline-papel ${contemplado ? 'bg-ambar' : 'bg-papel/20'}`} />
            {contemplado
              ? <span>Neste sorteio, <strong>sua cota saiu no mês {meuMes}</strong>.</span>
              : <span className="text-papel/80">Sua cota ainda está concorrendo.</span>}
          </p>
          <p className="mt-4 text-sm text-papel/60">
            Ilustração com um grupo de {cotas} cotas e duas contemplações por mês. Nos grupos reais, o número de contemplações varia
            com o caixa do grupo. Até o fim, todos recebem a carta, mas ninguém pode prever ou prometer em que mês.
          </p>
        </div>
      </div>
    </section>
  )
}
