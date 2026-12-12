import { site } from '../config'

export default function Footer() {
  const { administradora: adm, empresa } = site
  return (
    <footer className="bg-tinta pb-28 text-papel/75 md:pb-0">
      <div className="mx-auto max-w-6xl space-y-4 px-5 py-12 text-sm">
        <p className="font-display text-xl font-extrabold text-papel">{site.marca}</p>
        <p>
          {empresa.nome}, {empresa.endereco}
          {empresa.cnpj ? `, CNPJ ${empresa.cnpj}` : <> · <mark className="rounded bg-ambar px-1 text-tinta">CNPJ: A DEFINIR</mark></>}. Representante
          autorizada do Consórcio Itaú. As cotas são administradas por {adm.nome}, CNPJ {adm.cnpj}, autorizada e fiscalizada pelo
          Banco Central do Brasil.
        </p>
        <p>
          Os valores deste site são de referência e não constituem oferta. Parcela, prazo e taxa exatos dependem do grupo e do CPF
          e saem na simulação oficial, sujeita a análise e aprovação de crédito. A contemplação ocorre por sorteio ou lance e não
          há garantia de data. Carta e parcelas são reajustadas conforme o contrato.
        </p>
        <p>
          Atendimento da equipe: {site.horarioEquipe}. Já é consorciado? Central do Consórcio Itaú: {site.centralItau}.
        </p>
        <p>Seus dados são usados apenas para atender ao seu pedido de simulação ou contato, conforme a LGPD.</p>
      </div>
    </footer>
  )
}
