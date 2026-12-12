// Tudo que é do negócio fica aqui. Troque os valores marcados com A DEFINIR
// antes de publicar: o site mostra um aviso enquanto estiverem vazios.

export const site = {
  marca: '4F Consórcios',
  // Só dígitos, com DDI. Ex.: 5511999999999
  whatsapp: '',
  // Razão social e CNPJ da administradora de consórcios que emite contrato e boleto.
  administradora: { nome: '', cnpj: '' },
  // Razão social e CNPJ de quem opera este site (representante/parceiro).
  empresa: { nome: '', cnpj: '' },
}

export type CategoriaId = 'carro' | 'moto' | 'imovel' | 'pesados'

export type Categoria = {
  id: CategoriaId
  nome: string
  chamada: string
  min: number
  max: number
  passo: number
  inicial: number
  prazos: number[]
  prazoInicial: number
  /** Taxa de administração total do plano (não é ao mês). */
  taxaAdm: number
  /** Juros ao mês usados só no comparativo com financiamento. */
  jurosFinanciamento: number
  /** Prazo máximo típico de um financiamento desse bem, em meses. */
  prazoMaxFinanciamento: number
}

// Fundo de reserva total do plano.
export const FUNDO_RESERVA = 0.02

// Valores ILUSTRATIVOS. Ajuste para as condições reais dos grupos da administradora.
export const categorias: Categoria[] = [
  {
    id: 'carro', nome: 'Carro', chamada: 'O carro na garagem, sem pagar juros.',
    min: 40_000, max: 300_000, passo: 5_000, inicial: 90_000,
    prazos: [60, 72, 84, 100], prazoInicial: 84,
    taxaAdm: 0.17, jurosFinanciamento: 0.019, prazoMaxFinanciamento: 60,
  },
  {
    id: 'moto', nome: 'Moto', chamada: 'A moto nova numa parcela leve.',
    min: 10_000, max: 60_000, passo: 1_000, inicial: 22_000,
    prazos: [36, 48, 60, 72], prazoInicial: 60,
    taxaAdm: 0.18, jurosFinanciamento: 0.022, prazoMaxFinanciamento: 48,
  },
  {
    id: 'imovel', nome: 'Imóvel', chamada: 'Casa, apartamento, terreno ou reforma.',
    min: 100_000, max: 1_000_000, passo: 10_000, inicial: 300_000,
    prazos: [120, 150, 180, 200], prazoInicial: 180,
    taxaAdm: 0.2, jurosFinanciamento: 0.0095, prazoMaxFinanciamento: 360,
  },
  {
    id: 'pesados', nome: 'Pesados', chamada: 'Caminhão, ônibus e máquinas para o negócio.',
    min: 150_000, max: 800_000, passo: 10_000, inicial: 350_000,
    prazos: [80, 100, 120], prazoInicial: 100,
    taxaAdm: 0.16, jurosFinanciamento: 0.016, prazoMaxFinanciamento: 60,
  },
]

export const categoriaPorId = (id: CategoriaId) => categorias.find((c) => c.id === id)!

// Imagens do topo, uma por categoria (coloque os arquivos em public/img).
// Enquanto estiver vazio, o topo funciona só com texto e simulador.
export const imagens: Partial<Record<CategoriaId, string>> = {}
