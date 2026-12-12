import { site } from '../config'

export default function Seguranca() {
  const adm = site.administradora.nome || 'administradora'
  return (
    <section aria-labelledby="t-seg" className="bg-mata text-papel">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:py-20">
        <h2 id="t-seg" className="text-4xl font-extrabold lg:text-5xl">Seu dinheiro vai para o lugar certo.</h2>
        <ul className="grid gap-5 text-papel/85 sm:grid-cols-3">
          <li className="border-t border-papel/25 pt-4">
            <strong className="block text-papel">Boleto só da administradora</strong>
            Contrato e boletos são emitidos em nome da {adm}. Nunca pague a terceiros.
          </li>
          <li className="border-t border-papel/25 pt-4">
            <strong className="block text-papel">Setor fiscalizado</strong>
            Administradoras de consórcio são autorizadas e fiscalizadas pelo Banco Central.
          </li>
          <li className="border-t border-papel/25 pt-4">
            <strong className="block text-papel">Sem promessa de prazo</strong>
            A contemplação acontece por sorteio ou lance. Ninguém pode garantir a data.
          </li>
        </ul>
      </div>
    </section>
  )
}
