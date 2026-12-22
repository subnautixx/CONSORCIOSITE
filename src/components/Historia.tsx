import { useEffect, useRef, type ReactNode } from 'react'
import { useInView } from 'motion/react'
import type { BemId } from '../capa/bens'
import type { Vista } from '../capa/galpao'
import type { Categoria } from '../config'
import { reaisInteiro } from '../lib/format'
import type { Simulacao } from '../lib/sim'
import { ImagemReserva } from './Abertura'

type Passo = { vista: Vista; lado: 'esq' | 'dir'; titulo: string; texto: ReactNode }

function Trecho({ p, reserva, aoVer }: { p: Passo; reserva: BemId | null; aoVer?: (v: boolean) => void }) {
  const ref = useRef<HTMLElement>(null)
  const visivel = useInView(ref, { amount: 0.5 })
  useEffect(() => aoVer?.(visivel), [visivel])
  const esq = !!reserva || p.lado === 'esq'
  return (
    <section ref={ref} data-cena={p.vista} className="sobre-cena flex min-h-[118svh] items-end lg:items-center">
      {reserva && <ImagemReserva bem={['vez', 'carta', 'depois'].includes(p.vista) ? reserva : 'grupo'} estado="livre" />}
      <div className={`veu ${esq ? 'lg:bg-[linear-gradient(to_right,rgb(7_19_14/0.9)_0%,rgb(7_19_14/0.6)_36%,transparent_58%)]' : 'lg:bg-[linear-gradient(to_left,rgb(7_19_14/0.9)_0%,rgb(7_19_14/0.6)_36%,transparent_58%)]'}`} />
      <div className="base relative mx-auto w-full max-w-7xl px-5 pb-28 lg:px-8 lg:pb-0">
        <div className={`max-w-lg ${esq ? '' : 'lg:ml-auto'}`}>
          <h3 className="text-[clamp(2rem,8vw,2.75rem)] font-bold leading-[1.04] lg:text-6xl">{p.titulo}</h3>
          <div className="mt-4 space-y-4 text-lg leading-relaxed text-papel/85 lg:mt-6 lg:text-xl">{p.texto}</div>
        </div>
      </div>
    </section>
  )
}

/** O que é consórcio, contado em sete cenas. Cada cena existe também em texto. */
export default function Historia({ cat, sim, bem, falhou, onMeses }: { cat: Categoria; sim: Simulacao; bem: BemId; falhou: boolean; onMeses: (andando: boolean) => void }) {
  const passos: Passo[] = [
    { vista: 'grupo', lado: 'esq', titulo: 'Consórcio é um grupo de pessoas comprando junto.',
      texto: <><p>Gente que quer um carro, uma casa ou uma moto e prefere não pagar juros de banco.</p><p>Cada capa neste galpão é uma pessoa do grupo. A âmbar é a sua.</p></> },
    { vista: 'caixa', lado: 'dir', titulo: 'Todo mês, cada um paga a sua parcela.',
      texto: <><p>O dinheiro vai para um caixa do grupo, administrado pelo Itaú e fiscalizado pelo Banco Central.</p><p>Como ninguém pegou dinheiro emprestado, não existem juros. O que você paga além do bem é uma taxa de administração, dividida pelo plano inteiro.</p></> },
    { vista: 'mes', lado: 'esq', titulo: 'Com esse caixa, o grupo compra o bem de alguém.',
      texto: <><p>Isso se chama contemplação. Acontece em uma assembleia por mês, até todos terem recebido.</p><p>Quantas pessoas saem por mês depende do dinheiro em caixa.</p></> },
    { vista: 'lance', lado: 'dir', titulo: 'Há dois jeitos de ser contemplado.',
      texto: <><p><strong className="text-papel">Sorteio.</strong> Quem está com a parcela em dia concorre todo mês. O número vem da Loteria Federal.</p><p><strong className="text-papel">Lance.</strong> É uma oferta para adiantar a sua vez: ganha quem oferece o maior percentual. Você só paga se ganhar, e o valor abate o que falta do seu plano.</p></> },
    { vista: 'vez', lado: 'esq', titulo: 'Um mês, é a sua vez.',
      texto: <><p>Pode ser logo no começo ou só no fim. Ninguém sabe antes, e ninguém pode prometer uma data.</p><p>O certo é que, até o fim do grupo, quem paga em dia recebe a sua carta.</p></> },
    { vista: 'carta', lado: 'dir', titulo: 'Você recebe a carta de crédito e compra à vista.',
      texto: <><p>A carta é o valor do seu bem{sim.plano ? `, ${reaisInteiro(sim.credito)} na sua simulação` : ''}. {cat.id === 'imovel' ? 'Você escolhe o imóvel' : cat.id === 'moto' ? 'Você escolhe a moto' : cat.id === 'pesados' ? 'Você escolhe o caminhão' : 'Você escolhe o carro'}, novo ou usado, de loja ou de particular, e negocia como quem paga à vista.</p><p>O Itaú analisa o seu crédito, avalia o bem e paga direto ao vendedor.</p></> },
    { vista: 'depois', lado: 'esq', titulo: 'Você já usa o bem e termina de pagar.',
      texto: <><p>As parcelas continuam até o fim do plano. Até lá, o bem fica em garantia para o Itaú.</p><p>Pagou tudo, a garantia sai e ele é só seu.</p></> },
  ]
  return (
    <div id="como-funciona">
      <h2 className="sr-only">O que é consórcio e como funciona</h2>
      {passos.map((p) => <Trecho key={p.vista} p={p} reserva={falhou ? bem : null} aoVer={p.vista === 'mes' ? onMeses : undefined} />)}
    </div>
  )
}
