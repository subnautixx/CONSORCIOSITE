import { site } from '../config'

export default function Footer() {
  const { administradora: adm, empresa } = site
  return (
    <footer className="relative border-t border-papel/15 bg-noite pb-28 text-papel/75">
      <div className="mx-auto max-w-7xl space-y-4 px-5 py-14 lg:px-8 text-sm">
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
        <p className="text-xs text-papel/65">
          Modelos 3D ilustrativos, sem relação com marcas: <a className="underline" href="https://vinish.dev/free-3d-models/" target="_blank" rel="noreferrer">vinish.dev</a> e{' '}
          <a className="underline" href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noreferrer">Car Concept (Khronos Group)</a>, modificados, licença{' '}
          <a className="underline" href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noreferrer">CC BY 4.0</a>.
        </p>
      </div>
    </footer>
  )
}
