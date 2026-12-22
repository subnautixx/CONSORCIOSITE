import type { Categoria } from '../config'
import { useValorAnimado } from '../lib/animado'
import { pct, reais, reaisInteiro } from '../lib/format'
import type { Simulacao } from '../lib/sim'

export default function Comparativo({ cat, sim, falhou }: { cat: Categoria; sim: Simulacao; falhou: boolean }) {
  const fin = sim.financiamento, economia = useValorAnimado(Math.abs(sim.economia)), maior = Math.max(fin.total, sim.totalConsorcio)
  const linhas = [
    { nome: 'Consórcio', cor: 'bg-[#f7d9a0]', total: sim.totalConsorcio, extra: `${reaisInteiro(sim.custoConsorcio)} de taxas e seguro`, detalhe: `${sim.prazo} meses, parcela cheia de ${reais(sim.parcelaCheia)}`, quando: 'O bem chega quando você for contemplado.' },
    { nome: 'Financiamento', cor: 'bg-[#c0392b]', total: fin.total, extra: `${reaisInteiro(fin.juros)} de juros`, detalhe: `${fin.prazo} parcelas de ${reais(fin.parcela)}`, quando: 'O bem chega no primeiro dia.' },
  ]
  return (
    <section id="comparativo" data-cena="comparar" aria-labelledby="t-comp" className="sobre-cena flex min-h-[125svh] items-end max-lg:pt-[50svh] lg:items-center">
      <div className="veu lg:bg-[linear-gradient(to_right,rgb(7_19_14/0.94)_0%,rgb(7_19_14/0.76)_38%,transparent_60%)]" />
      <div className="base relative mx-auto w-full max-w-7xl px-5 pb-24 lg:px-8 lg:pt-16 lg:pb-12">
        <div className="max-w-lg">
          <h2 id="t-comp" className="text-[clamp(2rem,8vw,2.75rem)] font-bold leading-[1.04] lg:text-5xl">O mesmo bem, duas contas.</h2>
          <p className="mt-4 text-lg text-papel/85">Quanto sai {reaisInteiro(sim.credito)} em cada caminho. {falhou ? 'Cada barra' : 'No chão, cada faixa'} tem o comprimento do total pago.</p>
          <div className="mt-6 space-y-4">
            {linhas.map((l) => (
              <div key={l.nome} className="border-t border-papel/25 pt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h3 className="text-xl font-semibold">{l.nome}</h3><p className="num text-3xl font-bold">{reaisInteiro(l.total)}</p></div>
                {falhou && <div className="my-2 h-4 bg-papel/10"><div className={`h-full ${l.cor}`} style={{ width: `${(l.total / maior) * 100}%` }} /></div>}
                <p className="mt-1 text-papel/80"><span className={`mr-2 inline-block h-3 w-3 ${l.cor}`} aria-hidden="true" />{l.extra}. {l.detalhe}.</p>
                <p className="text-papel/80">{l.quando}</p>
              </div>
            ))}
          </div>
          {sim.economia > 0 && <p className="mt-5 text-xl">No consórcio você paga <strong className="num whitespace-nowrap text-3xl text-ambar">{reaisInteiro(economia)}</strong> a menos, em troca de esperar a sua vez.</p>}
          <p className="mt-5 text-sm text-papel/75">
            Conta ilustrativa. O financiamento é uma hipótese nossa: tabela Price a {pct(cat.jurosFinanciamento, 2)} ao mês em {fin.prazo} meses, sem entrada, IOF ou tarifas. O consórcio usa a referência desta página, com seguro e sem os reajustes anuais.
          </p>
        </div>
      </div>
    </section>
  )
}
