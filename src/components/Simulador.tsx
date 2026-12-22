import { useEffect, useRef, useState, type ReactNode } from 'react'
import { categorias, type Categoria, type CategoriaId, type Plano, type PlanoId } from '../config'
import { ajustarCredito, simular, tetoInicial, type porOrcamento, type Simulacao } from '../lib/sim'
import { reais, reaisInteiro, soDigitos } from '../lib/format'

const opcao = 'relative cursor-pointer rounded-lg border border-linha px-2 py-2.5 text-center text-sm hover:border-mata has-checked:bg-mata has-checked:text-papel has-checked:border-mata has-focus-visible:outline-2 has-focus-visible:outline-ambar has-focus-visible:outline-offset-2 has-disabled:cursor-default has-disabled:text-tinta-2 has-disabled:hover:border-linha motion-safe:transition-colors'

export type PropsSimulador = {
  cat: Categoria
  sim: Simulacao
  orcamento: string | null
  opcoes: ReturnType<typeof porOrcamento> | null
  onOrcamento: (valor: string | null) => void
  onCategoria: (id: CategoriaId) => void
  onCredito: (v: number) => void
  onPrazo: (v: number) => void
  onPlano: (id: PlanoId) => void
}

function Folha({ titulo, onFechar, children }: { titulo: string; onFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} className="folha" aria-label={titulo} onClose={onFechar} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="p-5 pb-7 sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">{titulo}</h2>
          <button type="button" onClick={() => ref.current?.close()} className="min-h-11 cursor-pointer px-2 font-semibold text-mata underline">Pronto</button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

/** A simulação escrita como uma frase. Tocar em uma parte abre as opções dela. */
export default function Simulador({ cat, sim, orcamento, opcoes, onOrcamento, onCategoria, onCredito, onPrazo, onPlano }: PropsSimulador) {
  const [aberta, setAberta] = useState<'bem' | 'valor' | 'prazo' | null>(null)
  const [edicao, setEdicao] = useState<string | null>(null)
  const plano = sim.plano
  const semOpcao = !!opcoes && !opcoes.some((o) => o.resultado)
  const minimo = Math.min(...(opcoes ?? []).map((o) => o.minimo)), maximo = Math.max(...(opcoes ?? []).map((o) => o.maximo))
  const limite = Math.round(Number(orcamento?.replace(',', '.') || 0) * 100)
  const p = opcoes ? Math.min(limite / maximo, 1) * 100 : ((sim.credito - cat.min) / (cat.max - cat.min)) * 100
  const texto = edicao ?? reaisInteiro(sim.credito)

  const naOpcao = (pl: Plano, prazo: number) => {
    const o = opcoes?.find((x) => x.plano.id === pl.id && x.prazo === prazo)
    if (!opcoes) return { texto: `${reais(simular(cat, pl, sim.credito, prazo).parcela)}`, cabe: true }
    return { texto: o?.resultado ? reaisInteiro(o.resultado.credito) : `mín. ${reaisInteiro((o?.minimo ?? 0) / 100)}/mês`, cabe: !!o?.resultado }
  }
  const lacuna = (id: 'bem' | 'valor' | 'prazo', t: string, rotulo: string) => (
    <button type="button" className="lacuna" aria-haspopup="dialog" aria-expanded={aberta === id} aria-label={`${rotulo}: ${t}. Mudar`} onClick={() => setAberta(id)}>{t}</button>
  )

  return (
    <>
      <p className="frase">
        Quero {lacuna('bem', cat.artigo, 'Bem')}
        {' de '}{semOpcao ? lacuna('valor', `até ${reais(limite / 100)} por mês`, 'Limite') : lacuna('valor', reaisInteiro(sim.credito), 'Valor')}
        {plano && !semOpcao && <> em {lacuna('prazo', `${sim.prazo} meses`, 'Prazo e plano')}</>}.
      </p>

      {aberta === 'bem' && (
        <Folha titulo="O que você quer comprar?" onFechar={() => setAberta(null)}>
          <div className="space-y-2">
            {categorias.map((c) => (
              <button key={c.id} type="button" aria-pressed={c.id === cat.id} onClick={() => { if (c.id !== cat.id) onCategoria(c.id); setAberta(null) }}
                className="block w-full cursor-pointer rounded-xl border border-linha px-4 py-3 text-left hover:border-mata aria-pressed:border-mata aria-pressed:bg-mata aria-pressed:text-papel">
                <span className="block text-lg font-semibold">{c.nome}</span>
                <span className="block text-sm opacity-80">{c.oQueCompra}</span>
              </button>
            ))}
          </div>
        </Folha>
      )}

      {aberta === 'valor' && (
        <Folha titulo={opcoes ? 'Quanto cabe por mês?' : 'Quanto custa o que você quer?'} onFechar={() => setAberta(null)}>
          {cat.planos.length > 0 && (
            <div role="group" aria-label="Simular por" className="flex border-b border-linha">
              {['Pelo valor do bem', 'Pela parcela'].map((nome, i) => (
                <button key={nome} type="button" aria-pressed={i === Number(!!opcoes)}
                  className="min-h-11 flex-1 cursor-pointer border-b-2 border-transparent font-semibold text-tinta-2 aria-pressed:border-ambar aria-pressed:text-mata"
                  onClick={() => { if (i !== Number(!!opcoes)) onOrcamento(i ? (tetoInicial(sim) / 100).toFixed(2).replace('.', ',') : null) }}>{nome}</button>
              ))}
            </div>
          )}
          {opcoes ? (
            <>
              <label className="mt-5 flex flex-wrap items-center justify-between gap-1 font-semibold">
                Meu limite mensal inicial
                <span className="num border-b-2 border-ambar text-2xl font-bold text-mata">R$
                  <input inputMode="decimal" value={orcamento ?? ''} placeholder="0,00" className="ml-1 text-right" style={{ width: `${Math.max(4, orcamento?.length ?? 0) + 0.5}ch` }}
                    onFocus={(e) => e.target.select()} onBlur={() => onOrcamento((limite / 100).toFixed(2).replace('.', ','))}
                    onChange={(e) => {
                      const entrada = e.target.value.replace(/^R\$\s*/, '')
                      const valor = entrada.includes(',') ? entrada.replace(/\./g, '') : entrada.replace(/^(\d{1,3})\.(\d{3})$/, '$1$2').replace('.', ',')
                      if (/^\d{0,6}(,\d{0,2})?$/.test(valor)) onOrcamento(valor)
                    }} />
                </span>
              </label>
              <input type="range" className="mt-3" aria-label="Ajustar orçamento mensal" min={0} max={maximo} step={1} value={Math.min(limite, maximo)}
                aria-valuetext={reais(Math.min(limite, maximo) / 100)} style={{ '--p': `${p}%` } as React.CSSProperties}
                onChange={(e) => onOrcamento((Number(e.target.value) / 100).toFixed(2).replace('.', ','))} />
              <div className="flex justify-between text-sm text-tinta-2"><span>R$ 0</span><span>{reais(maximo / 100)}</span></div>
              {semOpcao ? (
                <div className="mt-4 border-l-4 border-ambar pl-3" role="status">
                  <p className="font-semibold">Nenhuma carta cabe nesse limite inicial.</p>
                  <button type="button" className="min-h-11 cursor-pointer text-left font-semibold text-mata underline" onClick={() => onOrcamento((minimo / 100).toFixed(2).replace('.', ','))}>
                    Simular com o mínimo de {reais(minimo / 100)}
                  </button>
                </div>
              ) : <p className="mt-4 text-tinta-2">Dá para uma carta de <strong className="num text-tinta">{reaisInteiro(sim.credito)}</strong>. O limite vale para a primeira parcela; as seguintes podem aumentar.</p>}
            </>
          ) : (
            <>
              <label className="mt-5 flex flex-wrap items-center justify-between gap-1 font-semibold">
                Valor da carta de crédito
                <input inputMode="numeric" autoComplete="off" value={texto} maxLength={14} className="num w-[8em] max-w-full border-b-2 border-ambar text-right text-2xl font-bold text-mata"
                  onChange={(e) => setEdicao(soDigitos(e.target.value))} onFocus={(e) => e.target.select()}
                  onBlur={() => { onCredito(ajustarCredito(cat, Number(soDigitos(texto)))); setEdicao(null) }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }} />
              </label>
              <input className="mt-3" type="range" aria-label="Ajustar o valor da carta" aria-valuetext={reaisInteiro(sim.credito)} min={cat.min} max={cat.max} step={cat.passo} value={sim.credito}
                onChange={(e) => onCredito(Number(e.target.value))} style={{ '--p': `${p}%` } as React.CSSProperties} />
              <div className="flex justify-between text-sm text-tinta-2"><span>{reaisInteiro(cat.min)}</span><span>{reaisInteiro(cat.max)}</span></div>
              {plano && <p className="mt-4 text-tinta-2">Parcela perto de <strong className="num text-tinta">{reais(sim.parcela)}</strong> por mês.</p>}
            </>
          )}
        </Folha>
      )}

      {aberta === 'prazo' && plano && (
        <Folha titulo="Em quanto tempo e como?" onFechar={() => setAberta(null)}>
          <fieldset>
            <legend className="mb-2 font-semibold">{opcoes ? 'Maior carta em cada prazo' : 'Prazo'}</legend>
            <div className="grid grid-cols-3 gap-2">
              {cat.prazos.map((x) => { const o = naOpcao(plano, x); return (
                <label key={x} className={opcao}>
                  <input className="sr-only" type="radio" name="prazo" value={x} disabled={!o.cabe} checked={x === sim.prazo} onChange={() => onPrazo(x)} />
                  {x} meses<span className="num block font-bold">{o.texto}</span>
                </label>) })}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="mb-2 font-semibold">Como pagar até ser contemplado</legend>
            <div className="grid grid-cols-2 gap-2">
              {cat.planos.map((x) => { const o = naOpcao(x, sim.prazo); return (
                <label key={x.id} className={opcao}>
                  <input className="sr-only" type="radio" name="plano" value={x.id} disabled={!o.cabe} checked={x.id === plano.id} onChange={() => onPlano(x.id)} />
                  {x.nome}<span className="num block font-bold">{o.texto}</span>
                </label>) })}
            </div>
          </fieldset>
          <p className="mt-4 text-sm text-tinta-2">Na reduzida você paga menos até receber a carta. Depois, a diferença entra nas parcelas seguintes, que ficam mais altas.</p>
        </Folha>
      )}
    </>
  )
}
