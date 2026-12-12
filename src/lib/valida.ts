import { soDigitos } from './format'

export function cpfValido(cpf: string): boolean {
  const d = soDigitos(cpf)
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  const digito = (ate: number) => {
    let soma = 0
    for (let i = 0; i < ate; i++) soma += Number(d[i]) * (ate + 1 - i)
    const resto = (soma * 10) % 11
    return resto === 10 ? 0 : resto
  }
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10])
}

export const celularValido = (s: string) => /^[1-9]{2}9\d{8}$/.test(soDigitos(s))
export const emailValido = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())
export const nomeValido = (s: string) => s.trim().split(/\s+/).length >= 2

/** Data no formato dd/mm/aaaa, real, de alguém com 18 anos ou mais. */
export function nascimentoValido(s: string, hoje = new Date()): boolean {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim())
  if (!m) return false
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const d = new Date(ano, mes - 1, dia)
  if (d.getFullYear() !== ano || d.getMonth() !== mes - 1 || d.getDate() !== dia) return false
  const dezoito = new Date(ano + 18, mes - 1, dia)
  return ano >= 1900 && dezoito <= hoje
}
