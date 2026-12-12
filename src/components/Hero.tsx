import { imagens, type Categoria, type CategoriaId } from '../config'
import type { Simulacao } from '../lib/sim'
import Simulador from './Simulador'

const titulos: Record<CategoriaId, [string, string]> = {
  carro: ['Seu carro,', 'sem juros.'],
  moto: ['Sua moto,', 'sem juros.'],
  imovel: ['Seu imóvel,', 'sem juros.'],
  pesados: ['Sua frota,', 'sem juros.'],
}

type Props = {
  cat: Categoria
  sim: Simulacao
  whatsapp: string
  onCategoria: (id: CategoriaId) => void
  onCredito: (v: number) => void
  onPrazo: (v: number) => void
  onContratar: () => void
}

export default function Hero(props: Props) {
  const [l1, l2] = titulos[props.cat.id]
  const imagem = imagens[props.cat.id]
  return (
    <section className="bg-mata text-papel">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-10 lg:grid-cols-[1fr_minmax(0,460px)] lg:items-center lg:gap-14 lg:pb-20 lg:pt-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-folha">Consórcio · sem juros · sem entrada</p>
          <h1 key={props.cat.id} className="troca mt-4 text-[clamp(3rem,9vw,6.25rem)] font-extrabold leading-[0.92]">
            {l1}
            <br />
            <span className="text-ambar">{l2}</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-papel/85">
            Escolha o valor, veja a parcela na hora e contrate online. Se preferir, um consultor acompanha você pelo WhatsApp.
          </p>
          <ul className="mt-8 hidden max-w-md grid-cols-3 sm:grid gap-4 border-t border-papel/20 pt-6 text-sm text-papel/80">
            <li><strong className="num block text-2xl font-bold text-papel">0%</strong>de juros</li>
            <li><strong className="num block text-2xl font-bold text-papel">R$ 0</strong>de entrada</li>
            <li><strong className="num block text-2xl font-bold text-papel">100%</strong>online</li>
          </ul>
          {imagem && (
            <img key={imagem} src={imagem} alt="" className="troca mt-10 hidden w-full max-w-lg rounded-3xl lg:block" />
          )}
        </div>
        <Simulador {...props} />
      </div>
    </section>
  )
}
