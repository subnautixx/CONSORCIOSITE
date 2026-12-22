import { describe, expect, it } from 'vitest'
import { bemPara } from './bens'

describe('bem debaixo da capa', () => {
  it('acompanha o valor da carta de carro', () => {
    expect([70_000, 99_999, 100_000, 149_000, 150_000, 350_000, 355_000].map((v) => bemPara('carro', v)))
      .toEqual(['hatch', 'hatch', 'seda', 'seda', 'suv', 'suv', 'esportivo'])
  })
  it('troca a casa por sobrado acima de R$ 800 mil', () => {
    expect(bemPara('imovel', 800_000)).toBe('casa')
    expect(bemPara('imovel', 805_000)).toBe('sobrado')
  })
  it('moto e pesados têm um modelo só', () => {
    expect(bemPara('moto', 10_000)).toBe('moto')
    expect(bemPara('pesados', 2_000_000)).toBe('caminhao')
  })
})
