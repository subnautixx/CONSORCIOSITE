import { site } from '../config'

export default function Seguranca() {
  const adm = site.administradora.nome || 'administradora do grupo'
  return (
    <section aria-labelledby="t-seg" className="bg-ambar text-tinta">
      <div className="mx-auto max-w-6xl px-5 py-14 lg:py-20">
        <h2 id="t-seg" className="max-w-4xl text-4xl font-extrabold lg:text-6xl">Aqui você não paga nada.</h2>
        <p className="mt-5 max-w-2xl text-xl">
          Seu contrato e todos os boletos saem em nome da {adm}, que é autorizada e fiscalizada pelo Banco Central. Se alguém pedir Pix
          ou depósito em outra conta para "garantir a cota", não pague e fale com a gente.
        </p>
      </div>
    </section>
  )
}
