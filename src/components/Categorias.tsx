import { categorias, type CategoriaId } from '../config'
import { simular } from '../lib/sim'
import { reaisInteiro } from '../lib/format'
import { Seta } from './Icones'

export default function Categorias({ ativa, onEscolher }: { ativa: CategoriaId; onEscolher: (id: CategoriaId) => void }) {
  return (
    <section aria-labelledby="t-categorias" className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <h2 id="t-categorias" className="max-w-xl text-4xl font-extrabold lg:text-5xl">Um plano para cada conquista.</h2>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categorias.map((c) => {
          // Menor parcela possível: crédito mínimo no prazo mais longo.
          const menor = simular(c, c.min, Math.max(...c.prazos)).parcela
          return (
            <li key={c.id}>
              <button
                type="button" onClick={() => onEscolher(c.id)} aria-current={c.id === ativa}
                className="group flex h-full w-full flex-col rounded-3xl border-[1.5px] border-linha bg-white p-6 text-left transition-colors hover:border-tinta aria-[current=true]:border-tinta"
              >
                <h3 className="text-2xl font-bold">{c.nome}</h3>
                <p className="mt-1 text-tinta-2">{c.chamada}</p>
                <p className="mt-8 text-sm text-tinta-2">parcelas a partir de</p>
                <p className="num text-4xl font-extrabold">{reaisInteiro(Math.ceil(menor))}</p>
                <p className="mt-1 text-sm text-tinta-2">
                  créditos de {reaisInteiro(c.min)} a {reaisInteiro(c.max)}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 font-semibold text-mata">
                  Simular <Seta className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
