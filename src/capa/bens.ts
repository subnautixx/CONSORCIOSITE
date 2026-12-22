import type { CategoriaId } from '../config'

export type BemId = 'hatch' | 'seda' | 'suv' | 'picape' | 'esportivo' | 'moto' | 'casa' | 'sobrado' | 'caminhao'

export type Bem = {
  id: BemId
  nome: string
  /** Comprimento na cena. */
  tam: number
  /** Tamanho da capa em relação à inteira. */
  folha: number
  predio?: boolean
}

export const bens: Record<BemId, Bem> = {
  hatch: { id: 'hatch', nome: 'Hatch', tam: 4.35, folha: 0.78 },
  seda: { id: 'seda', nome: 'Sedã', tam: 4.75, folha: 0.8 },
  suv: { id: 'suv', nome: 'SUV', tam: 4.6, folha: 0.85 },
  picape: { id: 'picape', nome: 'Picape', tam: 5.1, folha: 0.88 },
  esportivo: { id: 'esportivo', nome: 'Esportivo', tam: 4.75, folha: 0.73 },
  moto: { id: 'moto', nome: 'Moto', tam: 3.5, folha: 0.6 },
  casa: { id: 'casa', nome: 'Casa', tam: 5.3, folha: 0.86, predio: true },
  sobrado: { id: 'sobrado', nome: 'Sobrado', tam: 4.7, folha: 0.95, predio: true },
  caminhao: { id: 'caminhao', nome: 'Caminhão', tam: 5, folha: 0.93 },
}

/** Carrocerias que a pessoa pode escolher ver debaixo da capa. */
export const carrocerias: BemId[] = ['hatch', 'seda', 'suv', 'picape', 'esportivo']

/** O bem que aparece para cada simulação. Mostra algo compatível com o valor da carta. */
export function bemPara(categoria: CategoriaId, credito: number): BemId {
  if (categoria === 'moto') return 'moto'
  if (categoria === 'pesados') return 'caminhao'
  if (categoria === 'imovel') return credito > 800_000 ? 'sobrado' : 'casa'
  if (credito < 100_000) return 'hatch'
  if (credito < 150_000) return 'seda'
  return credito <= 350_000 ? 'suv' : 'esportivo'
}
