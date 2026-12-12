const passos = [
  ['Escolha o plano', 'Defina o valor do bem e a parcela que cabe no seu mês. Sem entrada e sem juros.'],
  ['Entre no grupo', 'Você passa a fazer parte de um grupo de pessoas com o mesmo objetivo e paga as parcelas mensais.'],
  ['Seja contemplado', 'Todo mês há assembleia. Você pode ser contemplado por sorteio ou antecipar oferecendo um lance.'],
  ['Use sua carta', 'Com a carta de crédito você compra à vista, com poder de negociação, o bem que planejou.'],
]

export default function ComoFunciona() {
  return (
    <section id="como-funciona" aria-labelledby="t-como" className="bg-papel-2">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
        <h2 id="t-como" className="max-w-xl text-4xl font-extrabold lg:text-5xl">Consórcio em quatro passos.</h2>
        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {passos.map(([titulo, texto], i) => (
            <li key={titulo} className="border-t-2 border-tinta pt-5">
              <span className="num text-5xl font-extrabold text-mata">{i + 1}</span>
              <h3 className="mt-3 text-xl font-bold">{titulo}</h3>
              <p className="mt-2 text-tinta-2">{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
