import { motion, useReducedMotion } from 'motion/react'
import type { Categoria } from '../config'
import type { Simulacao } from '../lib/sim'
import { pct, reais, reaisInteiro } from '../lib/format'
import { useValorAnimado } from '../lib/animado'

export default function Comparativo({ cat, sim }: { cat: Categoria; sim: Simulacao }) {
  const reduzir = useReducedMotion()
  const fin = sim.financiamento
  const maior = Math.max(fin.total, sim.totalConsorcio)
  const economia = useValorAnimado(sim.economia)
  const linhas = [
    { nome: 'Consórcio', total: sim.totalConsorcio, cor: 'bg-mata', detalhe: `${sim.prazo} parcelas de ${reais(sim.parcela)}`, extra: `${reaisInteiro(sim.custoConsorcio)} de taxas` },
    { nome: 'Financiamento', total: fin.total, cor: 'bg-mata', detalhe: `${fin.prazo} parcelas de ${reais(fin.parcela)}`, extra: `${reaisInteiro(fin.juros)} de juros` },
  ]
  return (
    <section id="comparativo" aria-labelledby="t-comp" className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <h2 id="t-comp" className="max-w-3xl text-3xl font-semibold lg:text-5xl">Quanto custa uma carta de {reaisInteiro(sim.credito)}?</h2>
      <p className="mt-4 max-w-xl text-lg text-tinta-2">
        Compare o total estimado do consórcio com o de um financiamento do mesmo valor.
      </p>

      <p className="mt-4 flex items-center gap-2 text-sm">
        <span aria-hidden="true" className="size-3 bg-ambar" /> A parte em âmbar mostra as taxas do consórcio ou os juros do financiamento.
      </p>
      <div className="mt-8 space-y-8">
        {linhas.map((l, i) => (
          <div key={l.nome}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h3 className="text-2xl font-bold">{l.nome}</h3>
              <p className="num text-3xl font-extrabold lg:text-4xl">{reaisInteiro(l.total)}</p>
            </div>
            <div aria-hidden="true" className="mt-3 flex h-4 bg-papel-2">
              <motion.div className={`origin-left ${l.cor}`} style={{ width: `${sim.credito / maior * 100}%` }}
                initial={reduzir ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }}
                viewport={{ once: true }} transition={{ duration: 0.48, delay: i * 0.1, ease: 'easeOut' }} />
              <motion.div className="origin-left bg-ambar" style={{ width: `${(l.total - sim.credito) / maior * 100}%` }}
                initial={reduzir ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }}
                viewport={{ once: true }} transition={{ duration: 0.38, delay: 0.48 + i * 0.1, ease: 'easeOut' }} />
            </div>
            <p className="mt-2 text-tinta-2">{l.detalhe} · {l.extra}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 border-t-2 border-tinta pt-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        {sim.economia > 0 && (
          <p>
            <span className="block text-lg font-medium">Diferença estimada</span>
            <span className="num block text-[clamp(2rem,11vw,3.75rem)] font-extrabold leading-none text-mata lg:text-7xl">{reaisInteiro(economia)}</span>
          </p>
        )}
        <div className="space-y-3 text-tinta-2">
          <p>
            O financiamento permite comprar após a aprovação do crédito. No consórcio, você precisa esperar pela contemplação.
            Compare também os prazos, que podem ser diferentes.
          </p>
          <p className="text-sm">
            Exemplo ilustrativo. Financiamento pela tabela Price a {pct(cat.jurosFinanciamento, 2)} ao mês em {fin.prazo} meses, sem
            entrada, sem IOF e sem tarifas. Consórcio com taxa de administração de {pct(cat.taxaAdm)} e fundo de reserva de 2% no plano
            todo, sem considerar reajustes.
          </p>
        </div>
      </div>
    </section>
  )
}
