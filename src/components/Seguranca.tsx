import { site } from '../config'

export default function Seguranca() {
  return (
    <section aria-labelledby="t-seg" className="bg-ambar text-tinta">
      <div className="mx-auto max-w-6xl px-5 py-14 lg:py-20">
        <h2 id="t-seg" className="max-w-4xl text-4xl font-extrabold lg:text-6xl">Quem cobra é o Itaú. Só o Itaú.</h2>
        <p className="mt-5 max-w-2xl text-xl">
          Toda cobrança do consórcio, de parcela ou de lance, tem como beneficiária a {site.administradora.nome} O Itaú não pede
          depósito em conta de ninguém, e a {site.marca} também não. Se alguém pedir Pix para "garantir a cota", não pague.
        </p>
      </div>
    </section>
  )
}
