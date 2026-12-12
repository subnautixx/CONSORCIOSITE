import { describe, expect, it } from 'vitest'
import { categoriaPorId } from '../config'
import { ajustarCredito, parcelaPrice, simular } from './sim'
import { cpfValido, celularValido, nomeValido } from './valida'
import { mascaraCpf, mascaraCelular, partesReais } from './format'

const carro = categoriaPorId('carro')

describe('simular', () => {
  it('parcela = crédito + taxa adm + fundo de reserva, dividido pelo prazo', () => {
    const s = simular(carro, 100_000, 100)
    expect(s.totalConsorcio).toBeCloseTo(119_000)
    expect(s.parcela).toBeCloseTo(1_190)
    expect(s.custoConsorcio).toBeCloseTo(19_000)
  })

  it('financiamento respeita o prazo máximo da categoria', () => {
    const s = simular(carro, 100_000, 100)
    expect(s.financiamento.prazo).toBe(60)
    expect(s.financiamento.total).toBeGreaterThan(s.totalConsorcio)
    expect(s.economia).toBeCloseTo(s.financiamento.total - s.totalConsorcio)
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
