import { describe, expect, it } from 'vitest'
import { categoriaPorId } from '../config'
import { ajustarCredito, parcelaPrice, porOrcamento, tetoInicial, simular } from './sim'
import { cpfValido, celularValido, nomeValido, nascimentoValido } from './valida'
import { mascaraCpf, mascaraCelular, partesReais } from './format'

const carro = categoriaPorId('carro')

const imovel = categoriaPorId('imovel')
const plano = (c: typeof carro, id: string) => c.planos.find((p) => p.id === id)!

describe('simular', () => {
  it('imóvel bate com o material do grupo 40218 (carta de R$ 150 mil, 219 meses)', () => {
    const cheia = simular(imovel, plano(imovel, 'cheia'), 150_000, 219)
    expect(cheia.parcela).toBeCloseTo(813.31, 0) // sem seguro
    expect(cheia.parcelaComSeguro!).toBeCloseTo(897.38, 0)
    const reduzida = simular(imovel, plano(imovel, 'reduzida'), 150_000, 219)
    expect(reduzida.parcela).toBeCloseTo(593.26, 0)
    expect(reduzida.parcelaComSeguro!).toBeCloseTo(680.87, 0)
    expect(reduzida.faixa).toBeNull()
  })

  it('carro fica dentro da faixa da tabela da campanha', () => {
    // Tabela: carta de R$ 100 mil, 95 a 100 meses, de R$ 675,99 a R$ 724,25.
    const s = simular(carro, plano(carro, 'reduzida'), 100_000, 100)
    expect(s.faixa![0]).toBeGreaterThan(650)
    expect(s.faixa![1]).toBeLessThan(725)
    expect(s.parcela).toBeGreaterThan(s.faixa![0])
    expect(s.parcela).toBeLessThan(s.faixa![1])
    expect(s.parcelaCheia).toBeCloseTo(s.parcela * 2)
    // Tabela: carta de R$ 210 mil, 97 a 100 meses, de R$ 1.395,52 a R$ 1.481,86.
    const g = simular(carro, plano(carro, 'reduzida'), 210_000, 100)
    expect(g.faixa![0]).toBeLessThanOrEqual(1395.52)
    expect(g.faixa![1]).toBeGreaterThan(1395.52)
  })

  it('financiamento respeita o prazo máximo da categoria', () => {
    const s = simular(carro, plano(carro, 'reduzida'), 100_000, 100)
    expect(s.financiamento.prazo).toBe(60)
    expect(s.economia).toBeCloseTo(s.financiamento.total - s.totalConsorcio)
  })

  it('categoria sem tabela não inventa parcela', () => {
    const s = simular(categoriaPorId('moto'), null, 25_000, 80)
    expect(s.semReferencia).toBe(true)
    expect(s.parcela).toBe(0)
  })

  it('Price bate com valor conhecido', () => {
    // R$ 10.000, 1% a.m., 12x = R$ 888,49
    expect(parcelaPrice(10_000, 0.01, 12)).toBeCloseTo(888.49, 2)
    expect(parcelaPrice(1200, 0, 12)).toBe(100)
  })
})

describe('ajustarCredito', () => {
  it('prende na faixa e alinha ao passo', () => {
    expect(ajustarCredito(carro, 1)).toBe(carro.min)
    expect(ajustarCredito(carro, 9_999_999)).toBe(carro.max)
    expect(ajustarCredito(carro, 92_400)).toBe(90_000)
    expect(ajustarCredito(carro, NaN)).toBe(carro.inicial)
  })
})

describe('validação e máscaras', () => {
  it('cpf', () => {
    expect(cpfValido('529.982.247-25')).toBe(true)
    expect(cpfValido('529.982.247-26')).toBe(false)
    expect(cpfValido('111.111.111-11')).toBe(false)
    expect(cpfValido('123')).toBe(false)
  })
  it('celular e nome', () => {
    expect(celularValido('(11) 98888-7777')).toBe(true)
    expect(celularValido('(11) 3888-7777')).toBe(false)
    expect(nomeValido('Maria')).toBe(false)
    expect(nomeValido('Maria Souza')).toBe(true)
    expect(nascimentoValido('31/12/1990')).toBe(true)
    expect(nascimentoValido('31/02/1990')).toBe(false)
    expect(nascimentoValido('01/01/2020')).toBe(false)
  })
  it('máscaras', () => {
    expect(mascaraCpf('52998224725')).toBe('529.982.247-25')
    expect(mascaraCelular('11988887777')).toBe('(11) 98888-7777')
    expect(partesReais(1274.5)).toEqual(['1.274', '50'])
  })
})

import { embaralhar, mesesPorCota } from './sorteio'

describe('sorteio ilustrativo', () => {
  it('toda cota é contemplada uma vez, duas por mês, dentro do prazo', () => {
    const prazo = 84
    const meses = mesesPorCota(embaralhar(prazo * 2))
    expect(meses).toHaveLength(168)
    expect(Math.min(...meses)).toBe(1)
    expect(Math.max(...meses)).toBe(prazo)
    for (let m = 1; m <= prazo; m++) expect(meses.filter((x) => x === m)).toHaveLength(2)
  })
  it('embaralhar é uma permutação', () => {
    expect([...embaralhar(50)].sort((a, b) => a - b)).toEqual(Array.from({ length: 50 }, (_, i) => i))
  })
})

describe('simulação pelo orçamento inicial em centavos', () => {
  it('usa o teto da faixa e não a média', () => {
    expect(porOrcamento(carro, 68_799)[1].resultado?.credito).toBe(95_000)
    expect(porOrcamento(carro, 68_800)[1].resultado?.credito).toBe(100_000)
  })

  it('não oferece crédito abaixo do mínimo e respeita o máximo da tabela', () => {
    expect(porOrcamento(carro, 48_159).every(o => !o.resultado)).toBe(true)
    expect(porOrcamento(carro, 48_160)[1].resultado?.credito).toBe(70_000)
    expect(porOrcamento(carro, 999_999).every(o => o.resultado?.credito === 210_000)).toBe(true)
  })

  it('compara parcela cheia e reduzida de imóvel', () => {
    expect(porOrcamento(imovel, 100_000).map(o => o.resultado?.credito)).toEqual([250_000, 180_000])
  })

  it('não estima sem referência', () => {
    expect(porOrcamento(categoriaPorId('moto'), 100_000)).toEqual([])
    expect(porOrcamento(categoriaPorId('pesados'), 100_000)).toEqual([])
  })

  it('encontra a maior carta da grade em cada limite', () => {
    for (const cat of [carro, imovel]) {
      for (let valor = cat.min; valor <= (cat.maxReferencia ?? cat.max); valor += cat.passo) {
        for (const o of porOrcamento(cat, 0)) {
          const teto = tetoInicial(simular(cat, o.plano, valor, o.prazo))
          const buscar = (limite: number) => porOrcamento(cat, limite)
            .find(item => item.plano === o.plano && item.prazo === o.prazo)?.resultado?.credito
          expect(buscar(teto)).toBe(valor)
          expect(buscar(teto - 1) ?? 0).toBeLessThan(valor)
        }
      }
    }
  })
})
