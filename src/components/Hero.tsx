import { useEffect, useState } from 'react'
import { categorias, imagens, site, type Categoria, type CategoriaId, type Plano, type PlanoId } from '../config'
import { ajustarCredito, simular, tetoInicial, type porOrcamento, type Simulacao } from '../lib/sim'
import { partesReais, pct, reais, reaisInteiro, soDigitos } from '../lib/format'
import { motion, useReducedMotion } from 'motion/react'
import { useValorAnimado } from '../lib/animado'
import { useCena } from '../tresd/useCena'
import { IconeWhats, Seta } from './Icones'

const opcao = 'relative cursor-pointer rounded-lg border border-linha px-1 py-2 text-center text-sm hover:border-mata has-checked:bg-mata has-checked:text-papel has-checked:border-mata has-focus-visible:outline-2 has-focus-visible:outline-ambar has-focus-visible:outline-offset-2 has-disabled:cursor-default has-disabled:text-tinta-2 has-disabled:hover:border-linha motion-safe:transition-colors'

const carregarPalco = () => import('../tresd/palco').then((m) => m.criarPalco)

function Palco({ cat, credito, progresso }: { cat: Categoria; credito: number; progresso: number }) {
  const { canvas, cena, pronta, falhou } = useCena(carregarPalco)
  useEffect(() => cena?.mostrar(cat.id, credito), [cena, cat.id, credito])
  useEffect(() => cena?.progresso(progresso), [cena, progresso])
  if (falhou) return <img src={imagens[cat.id]} alt="" width="1200" height="800" className="mx-auto h-full w-auto object-contain" />
  return (
    <canvas ref={canvas} role="img" aria-label={`Maquete 3D: ${cat.artigo}. Arraste para girar.`}
      className={`h-full w-full cursor-grab touch-pan-y transition-opacity duration-500 active:cursor-grabbing ${pronta ? '' : 'opacity-0'}`} />
  )
}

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

  const [inteiro, centavos] = partesReais(useValorAnimado(sim.parcela, 0.35))
  const semOpcao = !!opcoes && !opcoes.some(o => o.resultado)
  const minimo = Math.min(...(opcoes ?? []).map(o => o.minimo))
  const maximo = Math.max(...(opcoes ?? []).map(o => o.maximo))
  const limite = Math.round(Number(orcamento?.replace(',', '.') || 0) * 100)
  const progresso = opcoes ? Math.min(limite / maximo, 1) * 100 : ((sim.credito - cat.min) / (cat.max - cat.min)) * 100
  const reduzir = useReducedMotion()
  const plano = sim.plano
  const reduzida = !!plano && plano.fracao < 1

  function confirmarTexto() {
    const v = ajustarCredito(cat, Number(soDigitos(texto)))
    onCredito(v)
    setEdicao(null)
  }

  const linhas: [string, string][] = [
    ['Taxa de administração', `${pct(cat.taxaAdm)} no plano todo`],
    ['Fundo de reserva', `${pct(cat.fundoReserva)} no plano todo`],
    ['Seguro', `${reais(sim.seguro)} por mês, já incluído`],
    ['Reajuste', cat.reajuste],
    ['Juros, entrada e taxa de adesão', 'não tem'],
  ]
  /** O que cada botão mostra: a parcela da carta escolhida ou a maior carta que cabe no limite. */
  const naOpcao = (p: Plano, prazo: number) => {
    const o = opcoes?.find(x => x.plano.id === p.id && x.prazo === prazo)
    if (!opcoes) return { texto: reais(simular(cat, p, sim.credito, prazo).parcela), cabe: true }
    return { texto: o?.resultado ? reaisInteiro(o.resultado.credito) : `mín. ${reaisInteiro((o?.minimo ?? 0) / 100)}/mês`, cabe: !!o?.resultado }
  }

  return (
    <section id="simular" className="bg-mata text-papel lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(30rem,42%)]">
      <div className="flex flex-col px-5 pt-7 lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:max-h-[62rem] lg:min-h-[36rem] lg:pt-12 lg:pl-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]">
        <h1 className="text-[clamp(2.5rem,11vw,3.5rem)] font-extrabold leading-[0.95] lg:text-[clamp(3.5rem,5.6vw,5.5rem)]">
          Planeje a compra de <motion.span key={cat.id} className="inline-block text-ambar"
            initial={reduzir ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32 }}>{cat.artigo}.</motion.span>
        </h1>
        <p className="mt-4 hidden max-w-md text-papel/80 lg:block">{cat.oQueCompra}</p>
        <div className="-mx-5 h-[17rem] sm:h-[22rem] lg:mr-0 lg:min-h-0 lg:flex-1">
          <Palco cat={cat} credito={sim.credito} progresso={progresso / 100} />
        </div>
      </div>

      <div className="min-w-0 rounded-t-3xl bg-papel px-5 py-6 text-tinta sm:px-8 lg:rounded-none lg:px-12 lg:py-10">
        <div className="mx-auto max-w-xl lg:mx-0 lg:max-w-lg">
          <div role="group" aria-label="Tipo de bem" className="grid grid-cols-4 rounded-xl bg-papel-2 p-1">
            {categorias.map(c => (
              <button key={c.id} type="button" aria-pressed={cat.id === c.id}
                onClick={() => c.id !== cat.id && onCategoria(c.id)}
                className="relative min-h-11 cursor-pointer rounded-lg text-sm font-semibold hover:underline aria-pressed:bg-mata aria-pressed:text-papel sm:text-base">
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
                    className="ml-1 text-right" style={{ width: `${Math.max(4, orcamento?.length ?? 0) + 0.5}ch` }} onFocus={e => e.target.select()}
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
              <fieldset className="mt-5">
                <legend className="mb-2 font-semibold">{opcoes ? 'Maior carta em cada prazo' : 'Prazo'}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {cat.prazos.map(p => {
                    const o = naOpcao(plano, p)
                    return (
                      <label key={p} className={opcao}>
                        <input className="sr-only" type="radio" name="prazo" value={p} disabled={!o.cabe}
                          checked={p === sim.prazo} onChange={() => onPrazo(p)} />
                        {p} meses
                        <span className="num block font-bold">{o.texto}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              <fieldset className="mt-4 mb-5">
                <legend className="mb-2 font-semibold">Como pagar até a contemplação</legend>
                <div className="grid grid-cols-2 gap-2">
                  {cat.planos.map(p => {
                    const o = naOpcao(p, sim.prazo)
                    return (
                      <label key={p.id} className={opcao}>
                        <input className="sr-only" type="radio" name="plano" value={p.id} disabled={!o.cabe}
                          checked={p.id === plano.id} onChange={() => onPlano(p.id)} />
                        {p.nome}
                        <span className="num block font-bold">{o.texto}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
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
                <p aria-hidden="true" className={`num font-extrabold leading-tight text-mata ${opcoes ? 'text-2xl' : 'text-[clamp(3rem,14vw,5rem)] !leading-none'}`}>
                  <span className="text-[0.55em]">R$ </span>{inteiro}<span className="text-[0.55em]">,{centavos}</span>
                </p>
                <p className="text-sm text-tinta-2">
                  por mês, com taxas e seguro.
                </p>
                {reduzida && (
                  <p className="mt-3 border-l-4 border-ambar pl-3 text-sm">
                    É a parcela reduzida: {pct(1 - plano.fracao)} menor até a contemplação. Depois, o que você deixou de pagar
                    entra nas parcelas seguintes e elas sobem. A parcela cheia hoje seria de {reais(sim.parcelaCheia)}.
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

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            {!semOpcao && <button type="button" onClick={onContratar} className="btn px-3 btn-ambar flex-[1.4] whitespace-nowrap text-base">Pedir simulação oficial <Seta /></button>}
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn px-3 btn-linha flex-1 text-base"><IconeWhats /> Tirar dúvidas</a>
          </div>
          <p className="mt-3 text-sm text-tinta-2">
            {plano && 'Valor de referência. '}Não é oferta: o valor exato depende do grupo e do seu CPF e sai na simulação oficial.
          </p>
        </div>
      </div>
    </section>
  )
}
