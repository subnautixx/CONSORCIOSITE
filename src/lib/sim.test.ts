import { describe, expect, it } from 'vitest'
import { categoriaPorId } from '../config'
import { ajustarCredito, parcelaPrice, porOrcamento, tetoInicial, simular } from './sim'
import { cpfValido, celularValido, nomeValido, nascimentoValido } from './valida'
import { mascaraCpf, mascaraCelular, partesReais } from './format'

const carro = categoriaPorId('carro')

const imovel = categoriaPorId('imovel')
const plano = (c: typeof carro, id: string) => c.planos.find((p) => p.id === id)!

describe('simular', () => {
  it('bate com o simulador da equipe', () => {
    // R$ 200 mil, 200 meses, 23% + 3%, seguro 0,054%: R$ 1.368,00 cheia.
    const cheia = simular(imovel, plano(imovel, 'cheia'), 200_000, 200)
    expect(cheia.parcela).toBeCloseTo(1368, 2)
    const reduzida = simular(imovel, plano(imovel, 'reduzida'), 200_000, 200)
    expect(reduzida.parcela).toBeCloseTo(957.6, 2)
    expect(reduzida.parcelaCheia).toBeCloseTo(1368, 2)
    // R$ 80 mil, 60 meses, 18% + 3%, seguro 0,056%.
    expect(simular(carro, plano(carro, 'cheia'), 80_000, 60).parcela).toBeCloseTo(1658.13, 2)
  })

  it('o total do consórcio soma taxas e seguro do plano todo', () => {
    const s = simular(carro, plano(carro, 'reduzida'), 100_000, 100)
    expect(s.parcela).toBeCloseTo(633, 2)
    expect(s.totalConsorcio).toBeCloseTo(126_600, 2)
    expect(s.custoConsorcio).toBeCloseTo(26_600, 2)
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
  const buscar = (cat: typeof carro, limite: number, id: string, prazo: number) =>
    porOrcamento(cat, limite).find(o => o.plano.id === id && o.prazo === prazo)?.resultado?.credito

  it('vira a carta exatamente no centavo da parcela', () => {
    expect(buscar(carro, 63_299, 'reduzida', 100)).toBe(95_000)
    expect(buscar(carro, 63_300, 'reduzida', 100)).toBe(100_000)
  })

  it('não oferece crédito abaixo do mínimo e respeita o máximo', () => {
    expect(porOrcamento(carro, 44_309).every(o => !o.resultado)).toBe(true)
    expect(buscar(carro, 44_310, 'reduzida', 100)).toBe(70_000)
    expect(porOrcamento(carro, 9_999_999).every(o => o.resultado?.credito === carro.max)).toBe(true)
  })

  it('não estima sem referência', () => {
    expect(porOrcamento(categoriaPorId('moto'), 100_000)).toEqual([])
    expect(porOrcamento(categoriaPorId('pesados'), 100_000)).toEqual([])
  })

  it('encontra a maior carta da grade em cada limite', () => {
    for (const cat of [carro, imovel]) {
      for (let valor = cat.min; valor <= cat.max; valor += cat.passo * 7) {
        for (const p of cat.planos) {
          for (const prazo of cat.prazos) {
            const teto = tetoInicial(simular(cat, p, valor, prazo))
            expect(buscar(cat, teto, p.id, prazo)).toBe(valor)
            expect(buscar(cat, teto - 1, p.id, prazo) ?? 0).toBeLessThan(valor)
          }
        }
      }
    }
  })
})
