import { useState } from 'react'
import { categorias, imagens, site, type Categoria, type CategoriaId, type PlanoId } from '../config'
import { ajustarCredito, simular, tetoInicial, type porOrcamento, type Simulacao } from '../lib/sim'
import { partesReais, pct, reais, reaisInteiro, soDigitos } from '../lib/format'
import { motion, useReducedMotion } from 'motion/react'
import { IconeWhats, Seta } from './Icones'

const opcao = 'relative cursor-pointer rounded-lg border border-linha py-2 text-center text-sm sm:text-base hover:border-mata has-checked:bg-mata has-checked:text-papel has-checked:border-mata has-focus-visible:outline-2 has-focus-visible:outline-ambar has-focus-visible:outline-offset-2 motion-safe:transition-colors'

type Props = {
  cat: Categoria
  sim: Simulacao
  orcamento: string | null
  opcoes: ReturnType<typeof porOrcamento> | null
  onOrcamento: (valor: string | null) => void
  whatsapp: string
  onCategoria: (id: CategoriaId) => void
  onCredito: (v: number) => void
  onPrazo: (v: number) => void
  onPlano: (id: PlanoId) => void
  onContratar: () => void
}

export default function Hero({ cat, sim, orcamento, opcoes, onOrcamento, whatsapp, onCategoria, onCredito, onPrazo, onPlano, onContratar }: Props) {
  // Texto do campo enquanto a pessoa digita; só vira valor válido ao sair do campo.
  const [edicao, setEdicao] = useState<string | null>(null)
  const texto = edicao ?? reaisInteiro(sim.credito)

  const [inteiro, centavos] = partesReais(sim.parcela)
  const semOpcao = !!opcoes && !opcoes.some(o => o.resultado)
  const minimo = Math.min(...(opcoes ?? []).map(o => o.minimo))
  const maximo = Math.max(...(opcoes ?? []).map(o => o.maximo))
  const limite = Math.round(Number(orcamento?.replace(',', '.') || 0) * 100)
  const progresso = opcoes ? Math.min(limite / maximo, 1) * 100 : ((sim.credito - cat.min) / (cat.max - cat.min)) * 100
  const reduzir = useReducedMotion()
  const angulo = (progresso / 100 - 0.5) * 64
  const imagem = imagens[cat.id]
  const plano = sim.plano
  const reduzida = !!plano && plano.fracao < 1

  function confirmarTexto() {
    const v = ajustarCredito(cat, Number(soDigitos(texto)))
    onCredito(v)
    setEdicao(null)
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
            <h1 className="text-3xl font-extrabold leading-none sm:text-5xl lg:text-[clamp(3.25rem,5.5vw,4.5rem)]">
              Planeje a compra de <motion.span key={cat.id} className="block text-ambar"
                initial={reduzir ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32 }}>{cat.artigo}.</motion.span>
            </h1>
            <p className="mt-4 hidden max-w-md text-papel/80 lg:block">{cat.oQueCompra}</p>
          </div>
          <div className="relative isolate w-[36%] shrink-0 sm:max-w-60 lg:mt-4 lg:w-full lg:max-w-none">
            <svg aria-hidden="true" viewBox="0 0 500 375" className="absolute inset-0 -z-10 w-full text-ambar">
              <path d="M144 72 A200 200 0 0 1 356 72" fill="none" stroke="currentColor" strokeDasharray="2 6" />
              <motion.g style={{ transformBox: 'view-box', originX: '250px', originY: '242px' }}
                initial={reduzir ? false : { rotate: -32 }} animate={{ rotate: angulo }}
                transition={reduzir ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 24 }}>
                <circle cx="250" cy="42" r="25" fill="currentColor" />
                <circle cx="250" cy="42" r="32" fill="none" stroke="currentColor" opacity=".5" />
              </motion.g>
            </svg>
            <img key={imagem} src={imagem} alt="" width="1200" height="800" fetchPriority="high"
              className="w-full pt-[8%]" onLoad={event => {
                if (!reduzir) event.currentTarget.animate(
                  { clipPath: ['circle(0% at 50% 85%)', 'circle(110% at 50% 85%)'] },
                  { duration: 580, easing: 'cubic-bezier(.25,.75,.25,1)' },
                )
              }} />
          </div>
        </div>

        <div className="min-w-0 rounded-3xl bg-papel p-4 text-tinta shadow-xl sm:p-8">
          <div role="group" aria-label="Tipo de bem" className="grid grid-cols-4 rounded-xl bg-papel-2 p-1">
            {categorias.map(c => (
              <button key={c.id} type="button" aria-pressed={cat.id === c.id}
                onClick={() => c.id !== cat.id && onCategoria(c.id)}
                className="relative min-h-11 cursor-pointer rounded-lg text-[13px] font-semibold hover:underline aria-pressed:bg-mata aria-pressed:text-papel sm:text-base">
                {c.nome}
                {c.id === cat.id && (
                  <motion.span layoutId={reduzir ? undefined : 'categoria-ativa'} aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-[3px] bg-ambar"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
                )}
              </button>
            ))}
          </div>
          {plano && (
            <div role="group" aria-label="Simular por" className="mt-3 flex border-b border-linha">
              {['Por carta', 'Por parcela'].map((nome, i) => (
                <button key={nome} type="button" aria-pressed={i === Number(!!opcoes)}
                  className="min-h-11 flex-1 cursor-pointer border-b-2 border-transparent font-semibold text-tinta-2 aria-pressed:border-ambar aria-pressed:text-mata"
                  onClick={() => {
                    if (i === Number(!!opcoes)) return
                    onOrcamento(i ? (tetoInicial(sim) / 100).toFixed(2).replace('.', ',') : null)
                  }}>{nome}</button>
              ))}
            </div>
          )}
          {opcoes ? (
            <div className="mt-4">
              <label className="flex flex-wrap items-center justify-between gap-1 font-semibold">
                Meu limite mensal inicial
                <span className="num border-b-2 border-ambar text-xl font-bold text-mata">R$
                  <input inputMode="decimal" value={orcamento ?? ''} placeholder="0,00"
                    className="w-[7em] text-right" onFocus={e => e.target.select()}
                    onBlur={() => onOrcamento((limite / 100).toFixed(2).replace('.', ','))}
                    onChange={e => {
                      const entrada = e.target.value.replace(/^R\$\s*/, '')
                      const valor = entrada.includes(',') ? entrada.replace(/\./g, '') : entrada.replace(/^(\d{1,3})\.(\d{3})$/, '$1$2').replace('.', ',')
                      if (/^\d{0,6}(,\d{0,2})?$/.test(valor)) onOrcamento(valor)
                    }} />
                </span>
              </label>
              <input type="range" className="mt-2" aria-label="Ajustar orçamento mensal"
                min={0} max={maximo} step={1} value={Math.min(limite, maximo)}
                aria-valuetext={reais(Math.min(limite, maximo) / 100)}
                style={{ '--p': `${progresso}%` } as React.CSSProperties}
                onChange={e => onOrcamento((Number(e.target.value) / 100).toFixed(2).replace('.', ','))} />
              <div className="flex justify-between text-sm text-tinta-2">
                <span>R$ 0</span><span>{reais(maximo / 100)}</span>
              </div>
              <p className="mt-2 text-sm text-tinta-2">
                {cat.maxReferencia && <>Cartas de até {reaisInteiro(cat.maxReferencia)}. Usamos o maior valor da faixa inicial. </>}
                O limite vale para a primeira parcela. As seguintes podem aumentar.
              </p>
            </div>
          ) : (
            <>
              <label className="mt-5 flex flex-wrap items-center justify-between gap-1 font-semibold">
                Valor da carta
                <input inputMode="numeric" autoComplete="off" value={texto} maxLength={14}
                  className="num w-[9em] max-w-full border-b-2 border-ambar text-right text-xl font-bold text-mata sm:text-2xl"
                  onChange={e => setEdicao(soDigitos(e.target.value))} onBlur={confirmarTexto} onFocus={e => e.target.select()}
                  onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
              </label>
              <input className="mt-2" type="range" aria-label="Ajustar o valor da carta" aria-valuetext={reaisInteiro(sim.credito)}
                min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
                onChange={e => onCredito(Number(e.target.value))} style={{ '--p': `${progresso}%` } as React.CSSProperties} />
              <div className="flex justify-between text-sm text-tinta-2">
                <span>{reaisInteiro(cat.min)}</span><span>{reaisInteiro(cat.max)}</span>
              </div>
            </>
          )}
          <p className="mt-2 text-sm text-tinta-2 lg:hidden">{cat.oQueCompra}</p>

          {semOpcao ? (
            <div className="my-4 border-l-4 border-ambar pl-3" role="status">
              <p className="font-semibold">Nenhuma carta cabe nesse limite inicial.</p>
              <button type="button" className="min-h-11 cursor-pointer text-left font-semibold text-mata underline"
                onClick={() => onOrcamento((minimo / 100).toFixed(2).replace('.', ','))}>
                Simular com o mínimo de {reais(minimo / 100)}
              </button>
            </div>
          ) : plano ? (
            <>
              {opcoes ? (
                <fieldset className="my-4">
                  <legend className="mb-2 font-semibold">Maior carta estimada por opção</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {opcoes.map(o => (
                      <label key={o.plano.id + o.prazo} className={opcao + ' has-disabled:cursor-default has-disabled:text-tinta-2'}>
                        <input className="sr-only" type="radio" name="opcao" disabled={!o.resultado}
                          checked={o.resultado === sim} onChange={() => { onPlano(o.plano.id); onPrazo(o.prazo) }} />
                        {cat.planos.length > 1 ? o.plano.nome : `${o.prazo} meses`}
                        <span className="num block font-bold">
                          {o.resultado ? reaisInteiro(o.resultado.credito) : `Mín. ${reais(o.minimo / 100)}/mês`}
                        </span>
                      </label>
                    ))}
                  </div>
                  {cat.prazos.length === 1 && <p className="mt-2 text-sm">Prazo de {sim.prazo} meses</p>}
                </fieldset>
              ) : cat.prazos.length > 1 ? (
                <fieldset className="my-4">
                  <legend className="mb-2 font-semibold">
                    {reduzida ? 'Parcela estimada até a contemplação' : 'Parcela mensal estimada'}
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    {cat.prazos.map(p => (
                      <label key={p} className={opcao}>
                        <input className="sr-only" type="radio" name="prazo" value={p}
                          checked={p === sim.prazo} onChange={() => onPrazo(p)} />
                        {p} meses
                        <span className="num block font-bold">{reais(simular(cat, plano, sim.credito, p).parcela)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <p className="my-4 flex justify-between font-semibold">Prazo <span>{sim.prazo} meses</span></p>
              )}
              {!opcoes && cat.planos.length > 1 && (
                <fieldset className="mb-4">
                  <legend className="mb-2 font-semibold">Parcela inicial estimada</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {cat.planos.map(p => (
                      <label key={p.id} className={opcao}>
                        <input className="sr-only" type="radio" name="plano" value={p.id}
                          checked={p.id === plano.id} onChange={() => onPlano(p.id)} />
                        {p.nome}
                        <span className="num block font-bold">{reais(simular(cat, p, sim.credito, sim.prazo).parcela)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              <div className="border-t border-linha pt-4">
                {opcoes && (
                  <div aria-hidden="true">
                    <p className="text-tinta-2">Crédito estimado em {sim.prazo} meses</p>
                    <p className="num text-[clamp(2rem,9vw,3.25rem)] font-extrabold leading-tight text-mata">
                      {reaisInteiro(sim.credito)}
                    </p>
                  </div>
                )}
                <p className="text-tinta-2">{reduzida ? 'Até ser contemplado, você paga perto de' : 'Sua parcela fica perto de'}</p>
                <p aria-live="polite" className="sr-only">{opcoes && `Carta de ${reaisInteiro(sim.credito)}, `}{reais(sim.parcela)} por mês</p>
                <p aria-hidden="true" className={`num font-extrabold leading-tight text-mata ${opcoes ? 'text-2xl' : 'text-[clamp(2rem,10vw,4rem)]'}`}>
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
            {!semOpcao && <button type="button" onClick={onContratar} className="btn px-3 btn-ambar flex-[1.4] whitespace-nowrap text-base">Pedir simulação oficial <Seta /></button>}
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
