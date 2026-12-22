import type { BemId } from '../capa/bens'
import type { Estado } from '../capa/galpao'
import { site, type Categoria } from '../config'
import { reais, reaisInteiro } from '../lib/format'
import type { Simulacao } from '../lib/sim'
import { ImagemReserva } from './Abertura'
import { IconeWhats, Seta } from './Icones'

const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`4F Motors, ${site.empresa.endereco}`)}`

export default function Final({ cat, sim, bem, estado, falhou, whatsapp, onCapa, onContratar }: {
  cat: Categoria; sim: Simulacao; bem: BemId; estado: Estado; falhou: boolean; whatsapp: string; onCapa: () => void; onContratar: () => void
}) {
  const coberto = estado === 'coberto'
  return (
    <section id="sua-vez" data-cena="final" aria-labelledby="t-final" className="sobre-cena flex min-h-svh touch-pan-y items-end select-none max-lg:pt-[44svh] lg:items-center">
      {falhou && <ImagemReserva bem={bem} estado={estado} />}
      <div className="veu lg:bg-[linear-gradient(to_right,rgb(7_19_14/0.9)_0%,rgb(7_19_14/0.55)_36%,transparent_58%)]" />
      <div className="base relative mx-auto w-full max-w-7xl px-5 pb-14 lg:px-8 lg:pt-24 lg:pb-16">
        <div className="max-w-lg">
          <h2 id="t-final" className="text-[clamp(2.4rem,10vw,3.25rem)] font-bold leading-none lg:text-7xl">{coberto ? 'Esta é a sua.' : 'É para este dia.'}</h2>
          <p className="mt-4 text-lg text-papel/85 lg:text-xl">
            {sim.plano ? <>Carta de {reaisInteiro(sim.credito)} em {sim.prazo} meses, perto de <strong className="text-papel">{reais(sim.parcela)}</strong> por mês{sim.plano.fracao < 1 && ' até a contemplação'}.</> : <>Carta de {reaisInteiro(sim.credito)} para {cat.artigo}.</>}
            {' '}O valor exato sai na simulação oficial, sem custo e sem compromisso.
          </p>
          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onContratar} className="btn btn-ambar whitespace-nowrap">Pedir simulação oficial <Seta /></button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-linha whitespace-nowrap"><IconeWhats /> Chamar no WhatsApp</a>
          </div>
          <button type="button" onClick={onCapa} disabled={estado === 'puxando'} className="mt-3 min-h-11 cursor-pointer font-semibold underline">{coberto ? 'Puxar a capa' : 'Cobrir de novo'}</button>
          <p className="mt-6 border-t border-papel/20 pt-5 text-papel/80">
            Prefere conversar pessoalmente? <a href={mapa} target="_blank" rel="noreferrer" className="font-semibold text-papel underline">{site.empresa.endereco}</a>. Atendimento {site.horarioEquipe}.
          </p>
        </div>
      </div>
    </section>
  )
}
