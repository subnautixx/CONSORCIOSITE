import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { useCena } from '../tresd/useCena'
import { embaralhar, mesesPorCota, POR_MES } from '../lib/sorteio'

const carregarGrupo = () => import('../tresd/grupo').then((m) => m.criarGrupo)

/**
 * Mostra o que "ser contemplado" quer dizer: um grupo, um mês por vez, cartas se levantando.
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

  const { canvas, cena, pronta, falhou } = useCena(carregarGrupo)
  useEffect(() => cena?.sortear(meses, voce), [cena, meses, voce])
  useEffect(() => cena?.mes(mes), [cena, mes])

  const meuMes = meses[voce]
  const contemplado = mes >= meuMes

  const descricao = `Grupo de ${cotas} cotas. No mês ${mes}, ${Math.min(mes * POR_MES, cotas)} já foram contempladas.`
  return (
    <section id="contemplacao" aria-labelledby="t-assembleia" className="overflow-hidden bg-mata-2 text-papel">
      <div className="mx-auto max-w-6xl px-5 pt-16 lg:pt-24">
        <h2 id="t-assembleia" className="max-w-4xl text-4xl font-extrabold lg:text-7xl">Todo mês, o grupo contempla alguém.</h2>
        <p className="mt-5 max-w-xl text-lg text-papel/85">
          Cada carta aqui é uma pessoa do grupo. Todos pagam a parcela, e o dinheiro do mês compra o bem de alguns. A sua é a branca.
        </p>
      </div>

      <div ref={ref} className="mt-6 lg:mt-2">
        {falhou ? (
          <div role="img" aria-label={descricao} className="mx-auto flex max-w-6xl flex-wrap gap-[5px] px-5 py-8 lg:gap-[7px]">
            {meses.map((m, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 lg:h-3.5 lg:w-3.5 ${mes >= m ? 'bg-ambar' : 'bg-papel/20'} ${i === voce ? 'outline outline-2 outline-offset-2 outline-papel' : ''}`} />
            ))}
          </div>
        ) : (
          <canvas ref={canvas} role="img" aria-label={descricao}
            className={`mx-auto block h-[21rem] w-full max-w-[90rem] transition-opacity duration-500 sm:h-[26rem] lg:h-[29rem] ${pronta ? '' : 'opacity-0'}`} />
        )}
      </div>

      <div className="mx-auto max-w-6xl px-5 pb-16 lg:pb-24">
        <div className="flex items-end justify-between gap-4">
          <p className="num whitespace-nowrap text-4xl font-extrabold leading-none sm:text-5xl lg:text-6xl">
            Mês {mes}
            <span className="text-xl font-bold text-papel/60 sm:text-2xl"> de {prazo}</span>
          </p>
          <button type="button" onClick={() => setRodada((r) => r + 1)} className="btn btn-linha !min-h-11 shrink-0 whitespace-nowrap !px-4 text-sm">
            Sortear de novo
          </button>
        </div>
        <input
          type="range" aria-label="Avançar os meses do grupo" min={0} max={prazo} value={mes}
          onChange={(e) => { animacao.current?.stop(); setMes(Number(e.target.value)) }}
          style={{ '--p': `${(mes / prazo) * 100}%` } as React.CSSProperties} className="escuro mt-5"
        />
        <p aria-live="polite" className="mt-3 text-xl">
          {contemplado
            ? <>Neste sorteio, <strong className="text-ambar">sua cota saiu no mês {meuMes}</strong>.</>
            : <span className="text-papel/80">Sua cota ainda está concorrendo.</span>}
        </p>

        <div className="mt-12 grid gap-8 border-t border-papel/20 pt-8 text-lg text-papel/85 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <div className="space-y-4">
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
          <p className="text-sm text-papel/65">
            Ilustração com um grupo de {cotas} cotas e duas contemplações por mês. Nos grupos reais, o número de contemplações varia
            com o caixa do grupo. Até o fim, todos recebem a carta, mas ninguém pode prever ou prometer em que mês.
          </p>
        </div>
      </div>
    </section>
  )
}
