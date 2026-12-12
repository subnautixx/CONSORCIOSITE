// Tudo que é do negócio fica aqui.
// Fonte: base de conhecimento do consórcio no CRM (consignacaocrm/docs/ia-consorcio).

export const site = {
  marca: '4F Motors',
  assinatura: 'Representante autorizada do Consórcio Itaú',
  // WhatsApp do consórcio ("4F CONSORCIO" no CRM). Só dígitos, com DDI.
  whatsapp: '5511975908030',
  // Canal de vendas da loja (carros do estoque). É outro número, não atende consórcio.
  whatsappLoja: '551125940518',
  administradora: { nome: 'Itaú Administradora de Consórcios Ltda.', curto: 'Itaú', cnpj: '00.000.776/0001-01' },
  empresa: { nome: '4F Motors Comércio de Veículos e Serviços Ltda.', cnpj: '39.514.762/0001-41', endereco: 'Rua Maria Otília, 225, Tatuapé, São Paulo/SP' },
  horarioEquipe: 'todos os dias, das 9h às 18h, exceto feriados',
  centralItau: '4004 4828 (capitais e regiões metropolitanas) ou 0800 970 4828 (demais localidades)',
}

export type CategoriaId = 'carro' | 'moto' | 'imovel' | 'pesados'
export type PlanoId = 'reduzida' | 'cheia'

export type Plano = {
  id: PlanoId
  nome: string
  /** Total do plano dividido pela carta. Dois valores quando a referência é uma faixa. */
  fator: [number, number]
  /** Fração da parcela paga até a contemplação (1 = parcela cheia desde o início). */
  fracao: number
  taxaAdm?: number
  fundoReserva?: number
  comSeguro: boolean
  reajuste: string
}

export type Categoria = {
  id: CategoriaId
  nome: string
  artigo: string
  /** O que a carta compra, pelas regras do Itaú. */
  oQueCompra: string
  /** Faixa do simulador. Sem `planos`, não há tabela de referência: a parcela só sai na simulação oficial. */
  min: number
  max: number
  maxReferencia?: number
  passo: number
  inicial: number
  prazos: number[]
  prazoInicial: number
  planos: Plano[]
  /** De onde vêm os números. */
  fonte?: string
  /** Juros ao mês usados só no comparativo com financiamento (hipótese, não é dado do Itaú). */
  jurosFinanciamento: number
  prazoMaxFinanciamento: number
}

// Seguro prestamista do grupo 40218, ao mês, sobre carta + taxas (opcional).
export const SEGURO_MES = 0.000472

export const categorias: Categoria[] = [
  {
    id: 'carro', nome: 'Carro', artigo: 'um carro',
    oQueCompra: 'Carro de passeio, utilitário ou elétrico, 0 km ou usado com até 8 anos, de qualquer loja ou particular.',
    min: 70_000, max: 300_000, maxReferencia: 210_000, passo: 5_000, inicial: 100_000,
    prazos: [80, 100], prazoInicial: 100,
    // Tabela da campanha de parcela reduzida em 50% (atualizada em 26/11), cartas de R$ 70 mil a R$ 210 mil,
    // 77 a 100 meses. A parcela reduzida ficou entre 0,657 e 0,688 da carta dividida pelo prazo, com seguro.
    planos: [{
      id: 'reduzida', nome: 'Parcela reduzida', fator: [1.314, 1.376], fracao: 0.5, comSeguro: true,
      reajuste: 'pelo preço médio do veículo ou pelo IPCA, conforme o grupo',
    }],
    fonte: 'Referência da campanha de parcela reduzida do Consórcio Itaú, com seguro.',
    jurosFinanciamento: 0.019, prazoMaxFinanciamento: 60,
  },
  {
    id: 'imovel', nome: 'Imóvel', artigo: 'um imóvel',
    oQueCompra: 'Casa, apartamento, sala comercial, terreno urbano, construção, reforma ou quitação de financiamento.',
    min: 125_000, max: 500_000, passo: 5_000, inicial: 150_000,
    prazos: [219], prazoInicial: 219,
    // Grupo de imóvel em formação 40218: 219 meses, fundo de reserva de 3%.
    planos: [
      {
        id: 'reduzida', nome: 'Parcela reduzida', fator: [1.2375, 1.2375], fracao: 0.7, taxaAdm: 0.2075, fundoReserva: 0.03,
        comSeguro: false, reajuste: 'pré-fixado de 3% ao ano',
      },
      {
        id: 'cheia', nome: 'Parcela cheia', fator: [1.1875, 1.1875], fracao: 1, taxaAdm: 0.1575, fundoReserva: 0.03,
        comSeguro: false, reajuste: 'pelo INCC, uma vez por ano',
      },
    ],
    fonte: 'Referência do grupo de imóvel em formação 40218 do Consórcio Itaú, sem seguro.',
    jurosFinanciamento: 0.0095, prazoMaxFinanciamento: 360,
  },
  {
    id: 'moto', nome: 'Moto', artigo: 'uma moto',
    oQueCompra: 'Moto nova ou usada: elétrica ou de 150cc ou mais com até 1 ano de uso; de 250cc ou mais, até 3 anos.',
    min: 10_000, max: 150_000, passo: 1_000, inicial: 25_000,
    prazos: [], prazoInicial: 80, planos: [],
    jurosFinanciamento: 0, prazoMaxFinanciamento: 0,
  },
  {
    id: 'pesados', nome: 'Pesados', artigo: 'um caminhão',
    oQueCompra: 'Caminhão com até 8 anos, ônibus e micro-ônibus com até 5, implementos rodoviários com até 6.',
    min: 100_000, max: 2_000_000, passo: 10_000, inicial: 350_000,
    prazos: [], prazoInicial: 100, planos: [],
    jurosFinanciamento: 0, prazoMaxFinanciamento: 0,
  },
]

export const categoriaPorId = (id: CategoriaId) => categorias.find((c) => c.id === id)!

export const imagens: Record<CategoriaId, string> = {
  carro: '/img/hero-carro.webp',
  moto: '/img/hero-moto.webp',
  imovel: '/img/hero-imovel.webp',
  pesados: '/img/hero-pesados.webp',
}
