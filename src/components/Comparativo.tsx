import type { Categoria } from '../config'
import type { Simulacao } from '../lib/sim'
import { pct, reais, reaisInteiro } from '../lib/format'

export default function Comparativo({ cat, sim }: { cat: Categoria; sim: Simulacao }) {
  const fin = sim.financiamento
  const maior = Math.max(fin.total, sim.totalConsorcio)
  const linhas = [
    { nome: 'Consórcio', total: sim.totalConsorcio, extra: sim.custoConsorcio, rotulo: 'de taxas no plano todo', cor: 'bg-mata', detalhe: `${sim.prazo}x de ${reais(sim.parcela)}` },
    { nome: 'Financiamento', total: fin.total, extra: fin.juros, rotulo: 'só de juros', cor: 'bg-tinta-2', detalhe: `${fin.prazo}x de ${reais(fin.parcela)}` },
  ]
  return (
    <section id="comparativo" aria-labelledby="t-comp" className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
        <div>
          <h2 id="t-comp" className="text-4xl font-extrabold lg:text-5xl">Quanto custa cada caminho.</h2>
          <p className="mt-4 max-w-md text-lg text-tinta-2">
            Para {reaisInteiro(sim.credito)} em {cat.nome.toLowerCase()}, com os valores da sua simulação acima.
          </p>
          {sim.economia > 0 && (
            <p className="mt-8">
              <span className="block text-sm font-medium text-tinta-2">Diferença no total pago</span>
              <span className="num block text-5xl font-extrabold text-mata lg:text-6xl">{reaisInteiro(sim.economia)}</span>
              <span className="block text-tinta-2">a menos no consórcio</span>
            </p>
          )}
        </div>
        <div className="space-y-6">
          {linhas.map((l) => (
            <div key={l.nome}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-bold">{l.nome}</h3>
                <span className="num text-2xl font-bold">{reaisInteiro(l.total)}</span>
              </div>
              <div className="mt-2 h-4 rounded-full bg-papel-2">
                <div className={`h-4 rounded-full ${l.cor} transition-[width] duration-300`} style={{ width: `${(l.total / maior) * 100}%` }} />
              </div>
              <p className="mt-2 text-sm text-tinta-2">
                {l.detalhe} · {reaisInteiro(l.extra)} {l.rotulo}
              </p>
            </div>
          ))}
          <p className="border-t border-linha pt-4 text-xs text-tinta-2">
            Exemplo ilustrativo. Financiamento calculado pela tabela Price a {pct(cat.jurosFinanciamento, 2)} ao mês em {fin.prazo} meses,
            sem entrada, sem IOF e sem tarifas. Consórcio com taxa de administração de {pct(cat.taxaAdm)} e fundo de reserva de 2% no
            plano todo. No consórcio o bem é recebido na contemplação, por sorteio ou lance; no financiamento, na contratação.
          </p>
        </div>
      </div>
    </section>
  )
}
