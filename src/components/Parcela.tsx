import { useState } from 'react'
import { motion } from 'motion/react'
import type { Categoria } from '../config'
import { pct, reais, reaisInteiro } from '../lib/format'
import type { Simulacao } from '../lib/sim'

/** O que tem dentro da parcela e como o lance muda a conta, com os números da simulação. */
export default function Parcela({ cat, sim }: { cat: Categoria; sim: Simulacao }) {
  const [proprio, setProprio] = useState(10)
  const [embutido, setEmbutido] = useState(20)
  const f = sim.plano?.fracao ?? 1, mes = (v: number) => (v / sim.prazo) * f
  const partes = [
    { nome: 'Fundo comum', valor: mes(sim.credito), cor: 'bg-mata', texto: 'É a parte que vira carta. Vai para o caixa do grupo e compra os bens de todos, inclusive o seu.' },
    { nome: 'Taxa de administração', valor: mes(sim.credito * cat.taxaAdm), cor: 'bg-ambar', texto: `É o que o Itaú cobra para cuidar do grupo${sim.plano ? `: ${pct(cat.taxaAdm)} da carta, somados no plano inteiro` : ''}. Entra no lugar dos juros.` },
    { nome: 'Fundo de reserva', valor: mes(sim.credito * cat.fundoReserva), cor: 'bg-folha', texto: `Uma poupança do grupo para cobrir atrasos${sim.plano ? `, ${pct(cat.fundoReserva)} no plano inteiro` : ''}.` },
    { nome: 'Seguro', valor: sim.seguro, cor: 'bg-tinta', texto: 'Quita o que falta em caso de morte ou invalidez do titular, conforme a apólice. É opcional.' },
  ]
  const total = partes.reduce((a, p) => a + p.valor, 0)
  const lProprio = sim.credito * proprio / 100, lEmbutido = sim.credito * embutido / 100

  return (
    <section id="parcela" aria-labelledby="t-parcela" className="relative bg-papel text-tinta">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-32">
        <h2 id="t-parcela" className="max-w-4xl text-4xl font-bold leading-[1.04] lg:text-7xl">Para onde vai cada real da sua parcela.</h2>
        {sim.plano && (
          <>
            <p className="mt-6 max-w-2xl text-lg text-tinta-2 lg:text-xl">
              Na sua simulação, {reais(sim.parcela)} por mês{f < 1 && ' até a contemplação'}: carta de {reaisInteiro(sim.credito)} em {sim.prazo} meses.
            </p>
            <div className="mt-10 flex h-14 gap-1 lg:h-20" aria-hidden="true">
              {partes.map((p) => (
                <motion.div key={p.nome} className={`${p.cor} min-w-1.5 origin-left`} initial={{ width: 0 }} whileInView={{ width: `${(p.valor / total) * 100}%` }} animate={{ width: `${(p.valor / total) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} />
              ))}
            </div>
          </>
        )}
        <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {partes.map((p) => (
            <div key={p.nome}>
              <dt className="flex items-center gap-2.5 text-lg font-semibold"><span className={`h-3.5 w-3.5 shrink-0 ${p.cor}`} aria-hidden="true" />{p.nome}</dt>
              {sim.plano && <dd className="num mt-1 text-3xl font-bold">{reais(p.valor)}</dd>}
              <dd className="mt-2 text-tinta-2">{p.texto}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-14 grid gap-x-16 gap-y-6 border-t border-linha pt-8 text-lg text-tinta-2 lg:grid-cols-2">
          {f < 1 && <p><strong className="text-tinta">A parcela reduzida</strong> é {pct(1 - f)} menor até você ser contemplado. Não diminui a sua chance. Depois, o que deixou de ser pago entra nas parcelas seguintes, e elas sobem. A parcela cheia hoje seria de {reais(sim.parcelaCheia)}.</p>}
          <p><strong className="text-tinta">Carta e parcela são reajustadas</strong>{cat.reajuste ? ` ${cat.reajuste}` : ' conforme o contrato'}. Serve para a carta continuar comprando o mesmo bem daqui a alguns anos. Não há entrada nem taxa de adesão.</p>
        </div>

        <div className="mt-20 grid gap-x-16 gap-y-10 border-t-2 border-tinta pt-10 lg:mt-28 lg:grid-cols-2">
          <div>
            <h3 className="text-3xl font-bold leading-tight lg:text-5xl">Lance, com números.</h3>
            <div className="mt-5 max-w-xl space-y-4 text-lg text-tinta-2">
              <p>O lance pode vir do seu bolso{cat.id === 'imovel' ? ', do seu FGTS' : ''} ou da própria carta. Quando vem da carta, chama-se lance embutido e vai até 30%: você não tira dinheiro do bolso, mas recebe uma carta menor.</p>
              <p>Ganha o maior percentual do mês, então nenhum valor garante a contemplação. Se não ganhar, você não paga nada e pode tentar de novo no mês seguinte.</p>
            </div>
          </div>
          <div>
            {([['Do seu bolso', proprio, setProprio, 60, lProprio], ['Da própria carta', embutido, setEmbutido, 30, lEmbutido]] as const).map(([nome, v, set, max, reaisLance]) => (
              <label key={nome} className="mb-5 block">
                <span className="flex items-baseline justify-between gap-4 text-lg font-semibold">{nome}<span className="num text-2xl font-bold">{reaisInteiro(reaisLance)}</span></span>
                <input type="range" min={0} max={max} step={5} value={v} aria-valuetext={`${v}% da carta`} onChange={(e) => set(Number(e.target.value))} style={{ '--p': `${(v / max) * 100}%` } as React.CSSProperties} />
              </label>
            ))}
            <dl className="mt-6 grid grid-cols-2 gap-6 border-t border-linha pt-5" aria-live="polite">
              <div><dt className="text-tinta-2">Seu lance</dt><dd className="num text-3xl font-bold text-mata lg:text-4xl">{proprio + embutido}%</dd><dd className="text-tinta-2">{reaisInteiro(lProprio + lEmbutido)}</dd></div>
              <div><dt className="text-tinta-2">Carta para comprar</dt><dd className="num text-3xl font-bold text-mata lg:text-4xl">{reaisInteiro(sim.credito - lEmbutido)}</dd><dd className="text-tinta-2">se for contemplado</dd></div>
            </dl>
            <p className="mt-4 text-sm text-tinta-2">Exemplo sobre a carta de {reaisInteiro(sim.credito)}. Alguns grupos têm lance fixo, limite próprio ou não aceitam lance embutido: a equipe confirma o seu.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
