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
  return (
    <section id="duvidas" aria-labelledby="t-faq" className="mx-auto max-w-3xl px-5 py-16 lg:py-24">
      <h2 id="t-faq" className="text-4xl font-extrabold lg:text-5xl">Dúvidas frequentes.</h2>
      <div className="mt-8 border-t border-linha">
        {perguntas.map(([p, r]) => (
          <details key={p} className="group border-b border-linha">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {p}
              <span aria-hidden="true" className="text-2xl font-normal text-tinta-2 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 text-tinta-2">{r}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
