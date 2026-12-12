import { SEGURO_MES, type Categoria, type Plano } from '../config'

export type Simulacao = {
  credito: number
  prazo: number
  plano: Plano | null
  /** Sem tabela de referência para a categoria: a parcela só sai na simulação oficial. */
  semReferencia: boolean
  /** Parcela até a contemplação (igual à cheia no plano de parcela cheia). */
  parcela: number
  /** Faixa de referência, quando a tabela dá uma faixa em vez de um valor. */
  faixa: [number, number] | null
  /** Parcela cheia do plano, sem considerar reajustes. */
  parcelaCheia: number
  /** Parcela com o seguro opcional, quando a referência é sem seguro. */
  parcelaComSeguro: number | null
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

export function simular(cat: Categoria, plano: Plano | null, credito: number, prazo: number): Simulacao {
  const vazio = { prazo: 0, parcela: 0, total: 0, juros: 0 }
  if (!plano) {
    return {
      credito, prazo, plano: null, semReferencia: true, parcela: 0, faixa: null, parcelaCheia: 0, parcelaComSeguro: null,
      totalConsorcio: 0, custoConsorcio: 0, financiamento: vazio, economia: 0,
    }
  }
  const [fMin, fMax] = plano.fator
  const fator = (fMin + fMax) / 2
  const parcelaCheia = (credito * fator) / prazo
  const parcela = parcelaCheia * plano.fracao
  const faixa: [number, number] | null =
    fMin === fMax ? null : [((credito * fMin) / prazo) * plano.fracao, ((credito * fMax) / prazo) * plano.fracao]
  const totalConsorcio = credito * fator

  const prazoFin = Math.min(prazo, cat.prazoMaxFinanciamento)
  const parcelaFin = parcelaPrice(credito, cat.jurosFinanciamento, prazoFin)
  const totalFin = parcelaFin * prazoFin

  return {
    credito, prazo, plano, semReferencia: false, parcela, faixa, parcelaCheia,
    parcelaComSeguro: plano.comSeguro ? null : parcela + credito * fator * SEGURO_MES,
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
