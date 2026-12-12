import { site } from '../config'

const falta = (v: string, rotulo: string) =>
  v || <mark className="rounded bg-ambar px-1 text-tinta">{rotulo}: A DEFINIR</mark>

export default function Footer() {
  const { administradora: adm, empresa } = site
  return (
    <footer className="bg-tinta pb-28 text-papel/75 md:pb-0">
      <div className="mx-auto max-w-6xl space-y-4 px-5 py-12 text-sm">
        <p className="font-display text-xl font-extrabold text-papel">{site.marca}</p>
        <p>
          {falta(empresa.nome, 'Razão social')} · CNPJ {falta(empresa.cnpj, 'CNPJ')}. Atua na oferta de cotas de consórcio
          administradas por {falta(adm.nome, 'Administradora')}, CNPJ {falta(adm.cnpj, 'CNPJ da administradora')}, autorizada e
          fiscalizada pelo Banco Central do Brasil.
        </p>
        <p>
          As simulações deste site são ilustrativas e não constituem proposta. Valores, prazos, taxas e reajustes definitivos constam
          no contrato de adesão. A contemplação ocorre exclusivamente por sorteio ou lance, conforme as regras do grupo, e não há
          garantia de data. Consórcio não é investimento financeiro com rentabilidade garantida.
        </p>
        <p>Seus dados são usados apenas para atender ao seu pedido de contato ou contratação, conforme a LGPD.</p>
      </div>
    </footer>
  )
}
