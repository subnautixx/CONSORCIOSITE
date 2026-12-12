import { useEffect, useState } from 'react'
import { categorias, imagens, site, type Categoria, type CategoriaId, type PlanoId } from '../config'
import { ajustarCredito, type Simulacao } from '../lib/sim'
import { partesReais, pct, reais, reaisInteiro, soDigitos } from '../lib/format'
import { useValorAnimado } from '../lib/animado'
import { IconeWhats, Seta } from './Icones'

type Props = {
  cat: Categoria
  sim: Simulacao
  whatsapp: string
  onCategoria: (id: CategoriaId) => void
  onCredito: (v: number) => void
  onPrazo: (v: number) => void
  onPlano: (id: PlanoId) => void
  onContratar: () => void
}

const Chevron = () => (
  <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1.5 3.5 5 7l3.5-3.5" />
  </svg>
)

export default function Hero({ cat, sim, whatsapp, onCategoria, onCredito, onPrazo, onPlano, onContratar }: Props) {
  // Texto do campo enquanto a pessoa digita; só vira valor válido ao sair do campo.
  const [texto, setTexto] = useState(reaisInteiro(sim.credito))
  useEffect(() => setTexto(reaisInteiro(sim.credito)), [sim.credito])

  const [inteiro, centavos] = partesReais(useValorAnimado(sim.parcela))
  const progresso = ((sim.credito - cat.min) / (cat.max - cat.min)) * 100
  const imagem = imagens[cat.id]
  const plano = sim.plano
  const reduzida = !!plano && plano.fracao < 1

  function confirmarTexto() {
    const v = ajustarCredito(cat, Number(soDigitos(texto)))
    onCredito(v)
    setTexto(reaisInteiro(v))
  }

  const linhas: [string, string][] = plano
    ? [
        ['Taxa de administração', plano.taxaAdm ? `${pct(plano.taxaAdm, 2)} no plano todo` : 'definida na simulação oficial'],
        ['Fundo de reserva', plano.fundoReserva ? `${pct(plano.fundoReserva)} no plano todo` : 'definido na simulação oficial'],
        ['Seguro (opcional)', plano.comSeguro ? 'já incluído no valor' : `com ele, ${reais(sim.parcelaComSeguro!)}`],
        ['Reajuste', plano.reajuste],
        ['Juros, entrada e taxa de adesão', 'não tem'],
      ]
    : []

  return (
    <section id="simular" className="mx-auto max-w-6xl px-5 pb-16 pt-10 lg:pb-24 lg:pt-16">
      <h1 className="sr-only">Consórcio Itaú com a 4F Motors: simule sua carta de crédito</h1>

      <div className="frase max-w-6xl">
        Quero{' '}
        <label className="lacuna">
          <span className="sr-only">O que você quer comprar</span>
          <span aria-hidden="true">{cat.artigo}</span>
          <Chevron />
          <select value={cat.id} onChange={(e) => onCategoria(e.target.value as CategoriaId)}>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.artigo}</option>)}
          </select>
        </label>{' '}
        de{' '}
        <label className="lacuna">
          <span className="sr-only">Valor da carta de crédito</span>
          <span aria-hidden="true" className="num invisible whitespace-pre">{texto || '0'}</span>
          <input
            inputMode="numeric" autoComplete="off" value={texto} className="absolute inset-0 w-full"
            onChange={(e) => setTexto(e.target.value)} onBlur={confirmarTexto} onFocus={(e) => e.target.select()}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
        </label>
        {plano && (
          <>
            {' '}em{' '}
            <span className="whitespace-nowrap">
            {cat.prazos.length > 1 ? (
              <label className="lacuna">
                <span className="sr-only">Prazo em meses</span>
                <span aria-hidden="true" className="num">{sim.prazo} meses</span>
                <Chevron />
                <select value={sim.prazo} onChange={(e) => onPrazo(Number(e.target.value))}>
                  {cat.prazos.map((p) => <option key={p} value={p}>{p} meses</option>)}
                </select>
              </label>
            ) : (
              <span className="num">{sim.prazo} meses</span>
            )}
            .
            </span>
          </>
        )}
        {!plano && '.'}
      </div>

      <div className="mt-7 max-w-xl">
        <input
          type="range" aria-label="Ajustar o valor da carta" min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
          onChange={(e) => onCredito(Number(e.target.value))} style={{ '--p': `${progresso}%` } as React.CSSProperties}
        />
        <div className="flex justify-between text-sm text-tinta-2">
          <span>{reaisInteiro(cat.min)}</span>
          <span>{reaisInteiro(cat.max)}</span>
        </div>
        <p className="mt-3 text-tinta-2">{cat.oQueCompra}</p>
      </div>

      <div className="mt-12 grid gap-10 border-t-2 border-tinta pt-8 lg:mt-14 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        {plano ? (
          <div>
            <p className="text-lg font-medium">{reduzida ? 'Até ser contemplado, você paga perto de' : 'Sua parcela fica perto de'}</p>
            <p aria-live="polite" aria-atomic="true" className="num mt-1 flex items-start font-extrabold leading-[0.85] text-mata">
              <span className="mr-2 mt-[0.35em] text-[clamp(1.25rem,3vw,2rem)]">R$</span>
              <span className="text-[clamp(4.5rem,21vw,11rem)]">{inteiro}</span>
              <span className="mt-[0.3em] text-[clamp(1.5rem,4vw,2.75rem)]">,{centavos}</span>
            </p>
            <p className="mt-4 text-lg text-tinta-2">
              por mês{sim.faixa && <>, numa faixa de {reais(sim.faixa[0])} a {reais(sim.faixa[1])}</>}.
            </p>
            {reduzida && (
              <p className="mt-4 max-w-lg border-l-4 border-ambar pl-4 text-lg">
                É a parcela reduzida: {pct(1 - plano.fracao)} menor até a contemplação. Depois, o que você deixou de pagar entra
                nas parcelas seguintes e elas sobem. A parcela cheia deste plano hoje seria de {reais(sim.parcelaCheia)}.
              </p>
            )}
            {imagem && <img key={imagem} src={imagem} alt="" className="troca mt-8 w-full max-w-md" />}
          </div>
        ) : (
          <div>
            <p className="text-lg font-medium">Para {cat.nome.toLowerCase()}, a parcela</p>
            <p className="mt-1 font-display text-[clamp(2.5rem,7vw,4.5rem)] font-extrabold leading-[0.95] tracking-tight text-mata">
              sai na simulação oficial.
            </p>
            <p className="mt-4 max-w-lg text-lg text-tinta-2">
              O valor depende do grupo e do seu CPF. Peça a simulação e a equipe responde no seu WhatsApp, {site.horarioEquipe}.
            </p>
          </div>
        )}

        <div>
          {cat.planos.length > 1 && (
            <div role="radiogroup" aria-label="Plano" className="mb-5 grid grid-cols-2 gap-2">
              {cat.planos.map((p) => (
                <button
                  key={p.id} type="button" role="radio" aria-checked={p.id === plano?.id} onClick={() => onPlano(p.id)}
                  className={`min-h-12 rounded-[10px] border-[1.5px] px-3 font-semibold transition-colors ${p.id === plano?.id ? 'border-tinta bg-tinta text-papel' : 'border-linha hover:border-tinta'}`}
                >
                  {p.nome}
                </button>
              ))}
            </div>
          )}
          {plano && (
            <>
              <p className="font-semibold">O que entra nessa conta</p>
              <dl className="mt-2 divide-y divide-linha border-y border-linha">
                {linhas.map(([nome, valor]) => (
                  <div key={nome} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-tinta-2">{nome}</dt>
                    <dd className="text-right font-semibold">{valor}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onContratar} className="btn btn-ambar flex-[1.4] whitespace-nowrap text-base">Pedir simulação oficial <Seta /></button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-linha flex-1 text-base"><IconeWhats /> Tirar dúvidas</a>
          </div>
          <p className="mt-3 text-sm text-tinta-2">
            {cat.fonte} Não é oferta: o valor exato depende do grupo e do seu CPF e sai na simulação oficial.
          </p>
        </div>
      </div>
    </section>
  )
}
