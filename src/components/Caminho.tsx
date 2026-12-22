import { site } from '../config'

const sim = [
  'Você quer planejar e pode esperar a sua vez.',
  'Não quer pagar juros nem dar entrada.',
  'Tem dificuldade de guardar dinheiro sozinho e uma parcela por mês ajuda.',
  'Pensa em dar um lance para tentar adiantar.',
  'Quer trocar de carro, comprar um imóvel, construir, reformar ou comprar pela empresa.',
]
const nao = [
  'Você precisa do bem agora, com data marcada.',
  'A parcela só cabe se nada mudar: ela é reajustada e, na reduzida, sobe depois da contemplação.',
  'Você quer um investimento para resgatar quando quiser. Consórcio não é isso.',
]
const etapas: [string, string, string][] = [
  ['Hoje', 'Você pede a simulação oficial', `A equipe da ${site.marca} roda no Itaú com o seu CPF e manda os valores exatos no WhatsApp.`],
  ['Contratação', 'Você entra no grupo', 'O contrato é com o Itaú, e a cobrança vem no nome dele. Se mudar de ideia em até 7 dias, sem ter sido contemplado, recebe tudo de volta.'],
  ['Todo mês', 'Você paga a parcela e concorre', 'Com a parcela em dia, participa do sorteio e pode dar lance até a véspera da assembleia. A equipe ajuda a registrar.'],
  ['Na sua vez', 'O Itaú avisa que você foi contemplado', 'Por e-mail e SMS. Você não precisa comprar na hora: a carta fica aplicada, e o rendimento é seu.'],
  ['Até 10 dias úteis', 'O Itaú analisa o seu crédito e o bem', 'Conta a partir da entrega de todos os documentos. Se o crédito não passar de primeira, você não perde a contemplação.'],
  ['Até 10 dias úteis', 'O vendedor recebe à vista', 'Com tudo aprovado, o Itaú paga direto a ele. O bem fica no seu nome, em garantia até a última parcela.'],
]

export default function Caminho() {
  return (
    <section aria-labelledby="t-quem" className="relative bg-noite">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-32">
        <h2 id="t-quem" className="max-w-4xl text-4xl font-bold leading-[1.04] lg:text-7xl">Consórcio não é para todo mundo.</h2>
        <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-[1.25fr_1fr]">
          {([['Combina com você se', sim], ['Melhor pensar em outro caminho se', nao]] as const).map(([t, l]) => (
            <div key={t}>
              <h3 className="text-2xl font-semibold text-ambar">{t}</h3>
              <ul className="mt-4 divide-y divide-papel/15 border-y border-papel/15 text-lg text-papel/90">{l.map((x) => <li key={x} className="py-4">{x}</li>)}</ul>
            </div>
          ))}
        </div>

        <h2 className="mt-28 max-w-4xl text-4xl font-bold leading-[1.04] lg:mt-40 lg:text-7xl">Do primeiro contato até a chave na mão.</h2>
        <ol className="mt-12 border-t border-papel/25">
          {etapas.map(([quando, t, d]) => (
            <li key={t} className="grid gap-x-10 gap-y-1 border-b border-papel/15 py-7 lg:grid-cols-[12rem_1fr_1.2fr] lg:py-9">
              <span className="text-ambar">{quando}</span>
              <h3 className="text-2xl font-semibold leading-snug">{t}</h3>
              <p className="text-lg text-papel/80">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-papel/75">Na hora de usar a carta pode haver tarifa de avaliação do bem e de faturamento, além das despesas de documento ou cartório. A equipe informa os valores vigentes antes de você contratar.</p>
      </div>
    </section>
  )
}
