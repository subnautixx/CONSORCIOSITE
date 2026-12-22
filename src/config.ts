// Tudo que é do negócio fica aqui.
// Regras: base de conhecimento do consórcio no CRM (consignacaocrm/docs/ia-consorcio).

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
  /** Fração da parcela paga até a contemplação (1 = parcela cheia desde o início). */
  fracao: number
}

export type Categoria = {
  id: CategoriaId
  nome: string
  artigo: string
  /** O que a carta compra, pelas regras do Itaú. */
  oQueCompra: string
  /** Faixa do simulador. Sem `planos`, não há referência: a parcela só sai na simulação oficial. */
  min: number
  max: number
  passo: number
  inicial: number
  prazos: number[]
  prazoInicial: number
  planos: Plano[]
  /** Percentuais sobre a carta, cobrados ao longo do plano todo. */
  taxaAdm: number
  fundoReserva: number
  /** Seguro prestamista ao mês, sobre a carta (pessoa física). */
  seguroMes: number
  reajuste: string
  /** Juros ao mês usados só no comparativo com financiamento (hipótese, não é dado do Itaú). */
  jurosFinanciamento: number
  prazoMaxFinanciamento: number
}

// Taxas do simulador que a equipe usa (simulador-itau-pro.vercel.app), conferidas em 22/12/2026.
// Grupo novo, taxa nova: troque só aqui.
export const categorias: Categoria[] = [
  {
    id: 'carro', nome: 'Carro', artigo: 'um carro',
    oQueCompra: 'Carro de passeio, utilitário ou elétrico, 0 km ou usado com até 8 anos, de qualquer loja ou particular.',
    min: 70_000, max: 600_000, passo: 5_000, inicial: 100_000,
    prazos: [60, 80, 100], prazoInicial: 100,
    planos: [
      { id: 'reduzida', nome: 'Parcela reduzida', fracao: 0.5 },
      { id: 'cheia', nome: 'Parcela cheia', fracao: 1 },
    ],
    taxaAdm: 0.18, fundoReserva: 0.03, seguroMes: 0.00056,
    reajuste: 'pelo preço médio do veículo ou pelo IPCA, conforme o grupo',
    jurosFinanciamento: 0.019, prazoMaxFinanciamento: 60,
  },
  {
    id: 'imovel', nome: 'Imóvel', artigo: 'um imóvel',
    oQueCompra: 'Casa, apartamento, sala comercial, terreno urbano, construção, reforma ou quitação de financiamento.',
    min: 125_000, max: 2_000_000, passo: 5_000, inicial: 200_000,
    prazos: [120, 200, 280], prazoInicial: 200,
    planos: [
      { id: 'reduzida', nome: 'Parcela reduzida', fracao: 0.7 },
      { id: 'cheia', nome: 'Parcela cheia', fracao: 1 },
    ],
    taxaAdm: 0.23, fundoReserva: 0.03, seguroMes: 0.00054,
    reajuste: 'pelo INCC ou pré-fixado, conforme o grupo',
    jurosFinanciamento: 0.0095, prazoMaxFinanciamento: 360,
  },
  {
    id: 'moto', nome: 'Moto', artigo: 'uma moto',
    oQueCompra: 'Moto nova ou usada: elétrica ou de 150cc ou mais com até 1 ano de uso; de 250cc ou mais, até 3 anos.',
    min: 10_000, max: 150_000, passo: 1_000, inicial: 25_000,
    prazos: [], prazoInicial: 80, planos: [],
    taxaAdm: 0, fundoReserva: 0, seguroMes: 0, reajuste: '',
    jurosFinanciamento: 0, prazoMaxFinanciamento: 0,
  },
  {
    id: 'pesados', nome: 'Pesados', artigo: 'um caminhão',
    oQueCompra: 'Caminhão com até 8 anos, ônibus e micro-ônibus com até 5, implementos rodoviários com até 6.',
    min: 100_000, max: 2_000_000, passo: 10_000, inicial: 350_000,
    prazos: [], prazoInicial: 100, planos: [],
    taxaAdm: 0, fundoReserva: 0, seguroMes: 0, reajuste: '',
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
