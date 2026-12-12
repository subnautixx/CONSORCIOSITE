import { FUNDO_RESERVA, type Categoria } from '../config'

export type Simulacao = {
  credito: number
  prazo: number
  parcela: number
  totalConsorcio: number
  custoConsorcio: number
  financiamento: { prazo: number; parcela: number; total: number; juros: number }
  economia: number
}

/** Parcela de financiamento pela tabela Price. */
export function parcelaPrice(valor: number, jurosMes: number, meses: number): number {
  if (jurosMes === 0) return valor / meses
  return (valor * jurosMes) / (1 - Math.pow(1 + jurosMes, -meses))
}

export function simular(cat: Categoria, credito: number, prazo: number): Simulacao {
  const totalConsorcio = credito * (1 + cat.taxaAdm + FUNDO_RESERVA)
  const parcela = totalConsorcio / prazo

  const prazoFin = Math.min(prazo, cat.prazoMaxFinanciamento)
  const parcelaFin = parcelaPrice(credito, cat.jurosFinanciamento, prazoFin)
  const totalFin = parcelaFin * prazoFin

  return {
    credito,
    prazo,
    parcela,
    totalConsorcio,
    custoConsorcio: totalConsorcio - credito,
    financiamento: { prazo: prazoFin, parcela: parcelaFin, total: totalFin, juros: totalFin - credito },
    economia: totalFin - totalConsorcio,
  }
}

/** Mantém o valor dentro da faixa e alinhado ao passo da categoria. */
export function ajustarCredito(cat: Categoria, valor: number): number {
  if (!Number.isFinite(valor)) return cat.inicial
  const preso = Math.min(cat.max, Math.max(cat.min, valor))
  return Math.round(preso / cat.passo) * cat.passo
}
