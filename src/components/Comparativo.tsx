import { motion } from 'motion/react'
import type { Categoria } from '../config'
import type { Simulacao } from '../lib/sim'
import { pct, reais, reaisInteiro } from '../lib/format'
import { useValorAnimado } from '../lib/animado'

export default function Comparativo({ cat, sim }: { cat: Categoria; sim: Simulacao }) {
  const fin = sim.financiamento
  const maior = Math.max(fin.total, sim.totalConsorcio)
  const economia = useValorAnimado(sim.economia)
  const linhas = [
    { nome: 'Consórcio', total: sim.totalConsorcio, cor: 'bg-mata', detalhe: `${sim.prazo} meses, parcela cheia de ${reais(sim.parcelaCheia)}`, extra: `${reaisInteiro(sim.custoConsorcio)} de taxas${sim.plano?.comSeguro ? ' e seguro' : ''}` },
    { nome: 'Financiamento', total: fin.total, cor: 'bg-tinta', detalhe: `${fin.prazo} parcelas de ${reais(fin.parcela)}`, extra: `${reaisInteiro(fin.juros)} de juros` },
  ]
  return (
    <section id="comparativo" aria-labelledby="t-comp" className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <h2 id="t-comp" className="max-w-3xl text-4xl font-extrabold lg:text-6xl">A mesma compra, duas contas.</h2>
      <p className="mt-4 max-w-xl text-lg text-tinta-2">
        Quanto você paga ao todo por {reaisInteiro(sim.credito)} em cada caminho, usando a simulação que você fez lá em cima.
      </p>

      <div className="mt-12 space-y-8">
        {linhas.map((l) => (
          <div key={l.nome}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h3 className="text-2xl font-bold">{l.nome}</h3>
              <p className="num text-3xl font-extrabold lg:text-4xl">{reaisInteiro(l.total)}</p>
            </div>
            <div className="mt-3 h-7 bg-papel-2 lg:h-9">
              <motion.div
                className={`h-full origin-left ${l.cor}`}
                initial={{ width: 0 }} whileInView={{ width: `${(l.total / maior) * 100}%` }} animate={{ width: `${(l.total / maior) * 100}%` }}
                viewport={{ once: true, amount: 0.8 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </div>
            <p className="mt-2 text-tinta-2">{l.detalhe} · {l.extra}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 border-t-2 border-tinta pt-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        {sim.economia > 0 && (
          <p>
            <span className="block text-lg font-medium">No consórcio você paga</span>
            <span className="num block text-[clamp(2rem,11vw,3.75rem)] font-extrabold leading-none text-mata lg:text-7xl">{reaisInteiro(economia)}</span>
            <span className="block text-lg font-medium">a menos.</span>
          </p>
        )}
        <div className="space-y-3 text-tinta-2">
          <p>
            <strong className="text-tinta">O outro lado da conta:</strong> no financiamento você leva o bem na hora. No consórcio, só quando
            for contemplado, por sorteio ou lance. Se você não tem pressa, a diferença fica no seu bolso.
          </p>
          <p className="text-sm">
            Conta ilustrativa. O financiamento é uma hipótese nossa: tabela Price a {pct(cat.jurosFinanciamento, 2)} ao mês em{' '}
            {fin.prazo} meses, sem entrada, sem IOF e sem tarifas. O consórcio usa a referência do Itaú mostrada acima
            {sim.plano?.comSeguro ? ', com seguro' : ', sem seguro'}, sem contar os reajustes anuais da carta e das parcelas.
          </p>
        </div>
      </div>
    </section>
  )
}
