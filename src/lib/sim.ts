import type { Categoria, Plano } from '../config'

export type Simulacao = {
  credito: number
  prazo: number
  plano: Plano | null
  /** Sem referência para a categoria: a parcela só sai na simulação oficial. */
  semReferencia: boolean
  /** Parcela até a contemplação (igual à cheia no plano de parcela cheia). */
  parcela: number
  /** Parcela cheia do plano, sem considerar reajustes. */
  parcelaCheia: number
  /** Quanto da parcela atual é seguro. */
  seguro: number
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
      credito, prazo, plano: null, semReferencia: true, parcela: 0, parcelaCheia: 0, seguro: 0,
      totalConsorcio: 0, custoConsorcio: 0, financiamento: vazio, economia: 0,
    }
  }
  const totalSemSeguro = credito * (1 + cat.taxaAdm + cat.fundoReserva)
  const seguroCheio = credito * cat.seguroMes
  const parcelaCheia = totalSemSeguro / prazo + seguroCheio
  const parcela = parcelaCheia * plano.fracao
  const totalConsorcio = parcelaCheia * prazo

  const prazoFin = Math.min(prazo, cat.prazoMaxFinanciamento)
  const parcelaFin = parcelaPrice(credito, cat.jurosFinanciamento, prazoFin)
  const totalFin = parcelaFin * prazoFin

  return {
    credito, prazo, plano, semReferencia: false, parcela, parcelaCheia, seguro: seguroCheio * plano.fracao,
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

/** Parcela inicial em centavos, arredondada para cima. */
export function tetoInicial(sim: Simulacao) {
  return Math.ceil(sim.parcela * 100 - 1e-7)
}

export function porOrcamento(cat: Categoria, limite: number) {
  const max = cat.max
  return cat.planos.flatMap(plano => cat.prazos.map(prazo => {
    const calcular = (valor: number) => simular(cat, plano, valor, prazo)
    const minimo = tetoInicial(calcular(cat.min))
    const maximo = tetoInicial(calcular(max))
    let resultado: Simulacao | null = null
    // Avalia apenas as cartas da grade, sem arredondar o crédito para cima.
    if (Number.isFinite(limite) && limite >= minimo) {
      for (let valor = max; valor >= cat.min; valor -= cat.passo) {
        const sim = calcular(valor)
        if (tetoInicial(sim) <= limite) {
          resultado = sim
          break
        }
      }
    }
    return { plano, prazo, minimo, maximo, resultado }
  }))
}
