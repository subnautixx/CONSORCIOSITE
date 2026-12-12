import { site } from '../config'

export default function Seguranca() {
  const adm = site.administradora.nome || 'administradora do grupo'
  return (
    <section aria-labelledby="t-seg" className="bg-papel-2 text-tinta">
      <div className="mx-auto max-w-6xl px-5 py-8 lg:grid lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <h2 id="t-seg" className="text-2xl font-semibold">Antes de pagar um boleto</h2>
        <p className="mt-3 max-w-2xl lg:mt-0">
          Confira se o beneficiário é a {adm} que consta no contrato. Este site não recebe pagamentos.
          Se alguém pedir um Pix para garantir a cota, fale com a administradora antes de pagar.
        </p>
      </div>
    </section>
  )
}
