import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const perguntas = [
  ['Consórcio tem juros?', 'Não. Você paga o valor do bem dividido pelo prazo, mais a taxa de administração e o fundo de reserva, que também são diluídos nas parcelas.'],
  ['Quando eu recebo o bem?', 'Quando for contemplado. Todo mês há assembleia com sorteio e lances. Não é possível garantir em que mês a contemplação acontece.'],
  ['O que é lance?', 'É uma oferta de antecipação de parcelas. Quem oferece o maior lance na assembleia é contemplado. Dá para usar recursos próprios e, em alguns planos, parte do próprio crédito ou o FGTS (imóveis).'],
  ['A parcela muda com o tempo?', 'Sim. O crédito e as parcelas são reajustados periodicamente pelo índice previsto em contrato, para que a carta mantenha o poder de compra.'],
  ['E se eu atrasar uma parcela?', 'Há multa e juros de mora previstos em contrato, e a cota em atraso não participa das assembleias. Regularizando, você volta a concorrer.'],
  ['Posso desistir?', 'Pode. Quem desiste passa a concorrer à devolução dos valores pagos nos sorteios de cotas canceladas, com os descontos previstos em contrato.'],
  ['Preciso dar entrada?', 'Não. Você começa pagando a primeira parcela.'],
]

export default function Faq() {
  const [aberta, setAberta] = useState<number | null>(0)
  return (
    <section id="duvidas" aria-labelledby="t-faq" className="mx-auto grid max-w-6xl gap-8 px-5 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-24">
      <h2 id="t-faq" className="text-4xl font-extrabold lg:text-6xl">O que todo mundo pergunta.</h2>
      <div className="border-t-2 border-tinta">
        {perguntas.map(([p, r], i) => {
          const ativa = aberta === i
          return (
            <div key={p} className="border-b border-linha">
              <h3>
                <button
                  type="button" aria-expanded={ativa} aria-controls={`r-${i}`} onClick={() => setAberta(ativa ? null : i)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left font-sans text-xl font-semibold tracking-normal"
                >
                  {p}
                  <motion.span aria-hidden="true" animate={{ rotate: ativa ? 45 : 0 }} transition={{ duration: 0.2 }} className="text-3xl font-normal leading-none text-tinta-2">+</motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {ativa && (
                  <motion.div
                    id={`r-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden"
                  >
                    <p className="max-w-xl pb-6 text-lg text-tinta-2">{r}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
