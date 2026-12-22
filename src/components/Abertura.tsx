import { bens, carrocerias, type BemId } from '../capa/bens'
import type { Estado } from '../capa/galpao'
import { site } from '../config'
import { useValorAnimado } from '../lib/animado'
import { partesReais, pct, reais } from '../lib/format'
import { IconeWhats, Seta } from './Icones'
import Simulador, { type PropsSimulador } from './Simulador'

type Props = PropsSimulador & {
  bem: BemId
  estado: Estado
  falhou: boolean
  whatsapp: string
  onCarroceria: (id: BemId) => void
  onCapa: () => void
  onContratar: () => void
}

export function ImagemReserva({ bem, estado }: { bem: BemId | 'grupo'; estado?: Estado }) {
  const nome = bem === 'grupo' ? '/img/capa/grupo' : `/img/capa/${bem}-${estado === 'coberto' ? 'coberta' : 'aberta'}`
  return (
    <picture>
      <source media="(max-aspect-ratio: 85/100)" srcSet={`${nome}-pe.webp`} />
      <img src={`${nome}.webp`} alt="" className="pointer-events-none absolute inset-x-0 top-0 h-svh w-full object-cover" />
    </picture>
  )
}

export default function Abertura({ bem, estado, falhou, whatsapp, onCarroceria, onCapa, onContratar, ...s }: Props) {
  const { cat, sim, opcoes } = s
  const [inteiro, centavos] = partesReais(useValorAnimado(sim.parcela, 0.35))
  const semOpcao = !!opcoes && !opcoes.some((o) => o.resultado)
  const plano = sim.plano, reduzida = !!plano && plano.fracao < 1
  const coberto = estado === 'coberto'

  return (
    <section id="simular" data-cena="abertura" className="sobre-cena flex min-h-svh touch-pan-y flex-col justify-between select-none">
      {falhou && <ImagemReserva bem={bem} estado={estado} />}
      <div className="veu bg-[linear-gradient(to_top,rgb(7_19_14/0.94)_0%,rgb(7_19_14/0.72)_30%,transparent_52%)] lg:bg-[linear-gradient(to_top,rgb(7_19_14/0.92)_0%,rgb(7_19_14/0.55)_24%,transparent_42%)]" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pt-20 lg:px-8 lg:pt-28">
        <h1 aria-live="polite" className="min-h-[2lh] text-[clamp(2.3rem,9.6vw,3.2rem)] font-bold leading-[0.98] lg:text-[clamp(3.6rem,5.6vw,5.6rem)]">
          {coberto ? <>Já tem o seu nome.<br />Só falta o dia.</> : <>Chegou o dia.</>}
        </h1>
        <p className="mt-3 min-h-[3lh] max-w-xs text-papel/80 lg:mt-5 lg:max-w-sm lg:text-lg">
          {coberto ? 'Consórcio Itaú: compra em grupo, sem juros. Você recebe por sorteio ou lance, sem data garantida.' : 'Demonstração. A contemplação é por sorteio ou lance, sem data garantida.'}
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-5 pt-[23svh] pb-6 lg:px-8 lg:pt-40 lg:pb-10">
        {cat.id === 'carro' && (
          <div role="group" aria-label="O que ver debaixo da capa" className="mb-3 flex flex-wrap gap-x-5">
            {carrocerias.map((id) => (
              <button key={id} type="button" aria-pressed={id === bem} onClick={() => onCarroceria(id)}
                className="min-h-11 cursor-pointer text-papel/75 underline-offset-8 hover:text-papel aria-pressed:text-papel aria-pressed:underline">{bens[id].nome}</button>
            ))}
          </div>
        )}
        <div className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <Simulador {...s} />
            {semOpcao ? <p className="mt-2 text-papel/80">Nenhuma carta cabe nesse limite. Toque no valor para ajustar.</p>
              : plano ? (
                <>
                  <p aria-live="polite" className="sr-only">{reais(sim.parcela)} por mês</p>
                  <p aria-hidden="true" className="mt-1 flex flex-wrap items-baseline gap-x-3">
                    <span className="num text-[clamp(3rem,13vw,4rem)] font-bold leading-none lg:text-7xl"><span className="text-[0.5em]">R$ </span>{inteiro}<span className="text-[0.5em]">,{centavos}</span></span>
                    <span className="text-papel/80">por mês{reduzida && ', até ser contemplado'}</span>
                  </p>
                  <p className="mt-2 max-w-xl text-sm text-papel/75">
                    Referência com taxas e seguro. {reduzida && plano && `Parcela reduzida em ${pct(1 - plano.fracao)}: sobe depois da contemplação. `}
                    <a href="#parcela" className="font-semibold text-papel underline">Ver o que entra na parcela</a>
                  </p>
                </>
              ) : <p className="mt-2 max-w-xl text-lg text-papel/80">Para {cat.nome.toLowerCase()}, a parcela sai na simulação oficial. A equipe responde no seu WhatsApp, {site.horarioEquipe}.</p>}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row lg:w-64 lg:flex-col">
            {!semOpcao && <button type="button" onClick={onContratar} className="btn btn-ambar whitespace-nowrap">Pedir simulação oficial <Seta /></button>}
            <div className="flex gap-2">
              <button type="button" onClick={onCapa} disabled={estado === 'puxando'} className="btn btn-linha flex-1 whitespace-nowrap !px-3">{coberto ? 'Puxar a capa' : 'Cobrir de novo'}</button>
              <a href={whatsapp} target="_blank" rel="noreferrer" aria-label="Tirar dúvidas no WhatsApp" className="btn btn-linha !px-4"><IconeWhats /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
