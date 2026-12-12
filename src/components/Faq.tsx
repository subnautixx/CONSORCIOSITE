import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { site } from '../config'
import { linkWhatsApp } from '../lib/lead'

const loja = linkWhatsApp('Oi, vim do consórcio da 4F e quero ver os carros da loja', site.whatsappLoja)

const perguntas: [string, React.ReactNode][] = [
  ['Consórcio tem juros?', 'Não. No lugar dos juros existe a taxa de administração, diluída nas parcelas junto com o fundo de reserva. O Consórcio Itaú não cobra entrada nem taxa de adesão, e você não precisa ter conta no Itaú.'],
  ['Quando eu recebo a carta?', 'Quando for contemplado, por sorteio ou por lance. Até o fim do grupo todo participante recebe, mas não dá para saber em que mês, nem qual lance vai ganhar.'],
  ['Como funciona o lance?', 'É uma oferta para antecipar a contemplação: ganha o maior percentual, não o maior valor em reais. Dá para usar dinheiro próprio, parte da própria carta (lance embutido, até 30%) e, no imóvel, o FGTS. Você só paga se for contemplado.'],
  ['O que é a parcela reduzida?', 'Um plano em que você paga menos até ser contemplado: metade da parcela no carro, 30% menos no imóvel. Depois da contemplação, o que deixou de ser pago é somado às parcelas seguintes, que ficam mais altas. Pagar a reduzida não diminui sua chance de contemplação.'],
  ['A parcela muda com o tempo?', 'Sim. Carta e parcelas são reajustadas para manter o poder de compra: no imóvel pelo INCC, uma vez por ano (ou 3% ao ano pré-fixado na parcela reduzida); em veículos, pelo preço médio do veículo ou pelo IPCA, conforme o grupo.'],
  ['Posso comprar carro usado? E de particular?', 'Pode. Carro 0 km ou usado com até 8 anos, de qualquer loja ou particular. O veículo passa por avaliação e não pode ter histórico de leilão. No imóvel, vale casa, apartamento, sala comercial, terreno urbano, construção e reforma.'],
  ['Posso usar o FGTS?', 'Só no consórcio de imóvel, para imóvel residencial urbano onde você vai morar. Serve para lance, para completar a carta e para abater parcelas. Quem aprova o uso é a Caixa.'],
  ['E se eu atrasar uma parcela?', 'Há juros de 1% ao mês e multa de 2% sobre o valor em atraso, e quem está com parcela atrasada não concorre naquele mês. Três parcelas sem pagar levam ao cancelamento da cota.'],
  ['Posso desistir?', 'Em até 7 dias da contratação, sem ter sido contemplado, você recebe de volta tudo o que pagou. Depois disso, recebe o que pagou ao fundo comum, menos 15% de multa, por sorteio entre os desistentes ou no fim do grupo. Antes de cancelar, dá para reduzir a carta ou passar a cota para outra pessoa.'],
  ['Quero ver os carros da loja. É por aqui?', <>A 4F Motors também é loja de veículos, e o estoque fica com o time de vendas, em outro WhatsApp. <a className="font-semibold text-mata underline" href={loja} target="_blank" rel="noreferrer">Falar com o time de vendas</a>.</>],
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
