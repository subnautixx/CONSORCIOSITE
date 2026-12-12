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
    <section id="simular" className="bg-mata text-papel">
      <div className="mx-auto grid max-w-6xl items-center gap-5 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:py-12">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-folha">Consórcio Itaú com a {site.marca}</p>
            <h1 className="text-3xl font-extrabold leading-none sm:text-5xl lg:text-7xl">
              Planeje a compra de <span className="text-ambar">{cat.artigo}.</span>
            </h1>
            <p className="mt-4 hidden max-w-md text-papel/80 lg:block">{cat.oQueCompra}</p>
          </div>
          <img key={imagem} src={imagem} alt="" width="1200" height="800" fetchPriority="high"
            className="troca w-[36%] shrink-0 sm:max-w-60 lg:mt-6 lg:w-full lg:max-w-none" />
        </div>

        <div className="min-w-0 rounded-3xl bg-papel p-4 text-tinta shadow-xl sm:p-8">
          <div role="group" aria-label="Tipo de bem" className="grid grid-cols-4 rounded-xl bg-papel-2 p-1">
            {categorias.map(c => (
              <button key={c.id} type="button" aria-pressed={cat.id === c.id}
                onClick={() => c.id !== cat.id && onCategoria(c.id)}
                className="min-h-11 cursor-pointer rounded-lg text-[13px] font-semibold hover:underline aria-pressed:bg-mata aria-pressed:text-papel sm:text-base">
                {c.nome}
              </button>
            ))}
          </div>
          <label className="mt-5 flex flex-wrap items-center justify-between gap-1 font-semibold">
            Valor da carta
            <input inputMode="numeric" autoComplete="off" value={texto} maxLength={14}
              className="num w-[9em] max-w-full border-b-2 border-ambar text-right text-xl font-bold text-mata sm:text-2xl"
              onChange={e => setTexto(soDigitos(e.target.value))} onBlur={confirmarTexto} onFocus={e => e.target.select()}
              onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
          </label>
          <input className="mt-2" type="range" aria-label="Ajustar o valor da carta" aria-valuetext={reaisInteiro(sim.credito)}
            min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
            onChange={e => onCredito(Number(e.target.value))} style={{ '--p': `${progresso}%` } as React.CSSProperties} />
          <div className="flex justify-between text-sm text-tinta-2">
            <span>{reaisInteiro(cat.min)}</span><span>{reaisInteiro(cat.max)}</span>
          </div>
          <p className="mt-2 text-sm text-tinta-2 lg:hidden">{cat.oQueCompra}</p>

          {plano ? (
            <>
              <div className="my-4 flex items-center justify-between font-semibold">
                <label htmlFor="prazo">Prazo</label>
                {cat.prazos.length > 1 ? (
                  <select id="prazo" className="min-h-11 cursor-pointer rounded-lg border border-linha bg-white px-3"
                    value={sim.prazo} onChange={e => onPrazo(Number(e.target.value))}>
                    {cat.prazos.map(p => <option key={p} value={p}>{p} meses</option>)}
                  </select>
                ) : (
                  <span id="prazo" className="num">{sim.prazo} meses</span>
                )}
              </div>
              {cat.planos.length > 1 && (
                <div role="radiogroup" aria-label="Plano" className="mb-4 grid grid-cols-2 rounded-xl bg-papel-2 p-1">
                  {cat.planos.map(p => (
                    <button key={p.id} type="button" role="radio" aria-checked={p.id === plano.id} onClick={() => onPlano(p.id)}
                      className="min-h-11 cursor-pointer rounded-lg text-sm font-semibold hover:underline aria-checked:bg-tinta aria-checked:text-papel sm:text-base">
                      {p.nome}
                    </button>
                  ))}
                </div>
              )}
              <div className="border-t border-linha pt-4">
                <p className="text-tinta-2">{reduzida ? 'Até ser contemplado, você paga perto de' : 'Sua parcela fica perto de'}</p>
                <p aria-live="polite" className="sr-only">{reais(sim.parcela)} por mês</p>
                <p aria-hidden="true" className="num text-[clamp(2rem,10vw,4rem)] font-extrabold leading-tight text-mata">
                  <span className="text-[0.55em]">R$ </span>{inteiro}<span className="text-[0.55em]">,{centavos}</span>
                </p>
                <p className="text-sm text-tinta-2">
                  por mês{sim.faixa && <>, numa faixa de {reais(sim.faixa[0])} a {reais(sim.faixa[1])}</>}.
                </p>
                {reduzida && (
                  <p className="mt-3 border-l-4 border-ambar pl-3 text-sm">
                    É a parcela reduzida: {pct(1 - plano.fracao)} menor até a contemplação. Depois, o que você deixou de pagar
                    entra nas parcelas seguintes e elas sobem. A parcela cheia deste plano hoje seria de {reais(sim.parcelaCheia)}.
                  </p>
                )}
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer py-2 font-semibold text-mata">Ver o que entra nessa conta</summary>
                <dl className="divide-y divide-linha border-y border-linha">
                  {linhas.map(([nome, valor]) => (
                    <div key={nome} className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="text-tinta-2">{nome}</dt>
                      <dd className="text-right font-semibold">{valor}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </>
          ) : (
            <div className="mt-4 border-t border-linha pt-4">
              <p className="text-tinta-2">Para {cat.nome.toLowerCase()}, a parcela</p>
              <p className="font-display text-3xl font-extrabold leading-tight tracking-tight text-mata sm:text-4xl">sai na simulação oficial.</p>
              <p className="mt-2 text-tinta-2">
                O valor depende do grupo e do seu CPF. Peça a simulação e a equipe responde no seu WhatsApp, {site.horarioEquipe}.
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
            <button type="button" onClick={onContratar} className="btn px-3 btn-ambar flex-[1.4] whitespace-nowrap text-base">Pedir simulação oficial <Seta /></button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn px-3 btn-linha flex-1 text-base"><IconeWhats /> Tirar dúvidas</a>
          </div>
          <p className="mt-3 text-sm text-tinta-2">
            {cat.fonte} Não é oferta: o valor exato depende do grupo e do seu CPF e sai na simulação oficial.
          </p>
        </div>
      </div>
    </section>
  )
}
