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
  ['A parcela muda com o tempo?', 'Sim. Carta e parcelas são reajustadas para manter o poder de compra: no imóvel pelo INCC ou por um índice pré-fixado, conforme o grupo; em veículos, pelo preço médio do veículo ou pelo IPCA, conforme o grupo.'],
  ['Posso comprar carro usado? E de particular?', 'Pode. Carro 0 km ou usado com até 8 anos, de qualquer loja ou particular. O veículo passa por avaliação e não pode ter histórico de leilão. No imóvel, vale casa, apartamento, sala comercial, terreno urbano, construção e reforma.'],
  ['Posso usar o FGTS?', 'Só no consórcio de imóvel, para imóvel residencial urbano onde você vai morar. Serve para lance, para completar a carta e para abater parcelas. Quem aprova o uso é a Caixa.'],
  ['E se eu atrasar uma parcela?', 'Há juros de 1% ao mês e multa de 2% sobre o valor em atraso, e quem está com parcela atrasada não concorre naquele mês. Três parcelas sem pagar levam ao cancelamento da cota.'],
  ['Posso desistir?', 'Em até 7 dias da contratação, sem ter sido contemplado, você recebe de volta tudo o que pagou. Depois disso, recebe o que pagou ao fundo comum, menos 15% de multa, por sorteio entre os desistentes ou no fim do grupo. Antes de cancelar, dá para reduzir a carta ou passar a cota para outra pessoa.'],
  ['Existe algum custo além da parcela?', 'Não há entrada nem taxa de adesão. Na hora de usar a carta, pode haver tarifa de avaliação do bem e de faturamento, e as despesas normais da compra, como documento do carro ou escritura e registro do imóvel.'],
  ['E se meu nome tiver restrição?', 'A análise de crédito acontece quando você vai usar a carta. Se o crédito não passar nesse momento, você não perde a contemplação: a carta é liberada quando você reunir as condições.'],
  ['Quem é a 4F Motors nisso?', 'Somos representante autorizada do Consórcio Itaú, com loja no Tatuapé, em São Paulo. A gente simula, tira dúvidas e acompanha você. O contrato, o grupo e a cobrança são do Itaú.'],
  ['Quero ver os carros da loja. É por aqui?', <>A 4F Motors também é loja de veículos, e o estoque fica com o time de vendas, em outro WhatsApp. <a className="font-semibold text-mata underline" href={loja} target="_blank" rel="noreferrer">Falar com o time de vendas</a>.</>],
]

const palavras: [string, string][] = [
  ['Administradora', 'A empresa que cuida do grupo e do dinheiro. Aqui, o Itaú.'],
  ['Assembleia', 'O encontro mensal do grupo em que saem o sorteio e os lances.'],
  ['Carta de crédito', 'O valor que você recebe para comprar o bem à vista.'],
  ['Contemplação', 'O momento em que você ganha o direito de usar a carta.'],
  ['Cota', 'O seu lugar no grupo.'],
  ['Lance', 'Oferta em percentual da carta para tentar adiantar a sua vez.'],
  ['Lance embutido', 'Lance feito com uma parte da própria carta, até 30%.'],
  ['Alienação fiduciária', 'O bem é seu, mas fica em garantia para o Itaú até você quitar.'],
]

export default function Faq() {
  const [aberta, setAberta] = useState<number | null>(0)
  return (
    <section id="duvidas" aria-labelledby="t-faq" className="relative bg-papel text-tinta">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-32">
      <h2 id="t-faq" className="max-w-4xl text-4xl font-bold leading-[1.04] lg:text-7xl">Pergunte sem vergonha.</h2>
      <div className="mt-12 grid gap-x-16 gap-y-16 lg:grid-cols-[1.6fr_1fr]">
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
      <div>
        <h3 className="border-t-2 border-tinta pt-4 text-2xl font-bold">As palavras do consórcio</h3>
        <dl className="mt-2 divide-y divide-linha">
          {palavras.map(([p, d]) => <div key={p} className="py-3.5"><dt className="font-semibold">{p}</dt><dd className="text-tinta-2">{d}</dd></div>)}
        </dl>
      </div>
      </div>
      </div>
    </section>
  )
}
