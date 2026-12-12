/** Cotas contempladas por mês na ilustração: uma por sorteio e uma por lance. */
export const POR_MES = 2

/** Embaralha 0..n-1 (Fisher–Yates). `rng` devolve um número em [0, 1). */
export function embaralhar(n: number, rng: () => number = Math.random): number[] {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Dada a ordem de contemplação, devolve o mês (1..prazo) em que cada cota é contemplada. */
export function mesesPorCota(ordem: number[], porMes = POR_MES): number[] {
  const meses = new Array<number>(ordem.length)
  ordem.forEach((cota, posicao) => { meses[cota] = Math.floor(posicao / porMes) + 1 })
  return meses
}
