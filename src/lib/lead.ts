import { site, type Categoria } from '../config'
import { reais, reaisInteiro } from './format'
import type { Simulacao } from './sim'

export type Contato = { nome: string; cpf?: string; celular: string; email?: string; cidade?: string }
export type Intencao = 'contratar' | 'consultor'

export function protocolo(agora = new Date()): string {
  const data = agora.toISOString().slice(2, 10).replace(/-/g, '')
  const aleatorio = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${data}-${aleatorio}`
}

export function mensagemWhatsApp(cat: Categoria, sim: Simulacao, contato?: Contato, intencao: Intencao = 'consultor', prot?: string): string {
  const linhas = [
    intencao === 'contratar' ? 'Olá! Quero fechar esta cota de consórcio:' : 'Olá! Fiz uma simulação de consórcio e quero falar com um consultor:',
    '',
    `• Bem: ${cat.nome}`,
    `• Crédito: ${reaisInteiro(sim.credito)}`,
    `• Prazo: ${sim.prazo} meses`,
    `• Parcela estimada: ${reais(sim.parcela)}`,
  ]
  if (contato) {
    linhas.push('', `Nome: ${contato.nome}`)
    if (contato.cidade) linhas.push(`Cidade: ${contato.cidade}`)
  }
  if (prot) linhas.push(`Protocolo: ${prot}`)
  return linhas.join('\n')
}

export function linkWhatsApp(texto: string): string {
  const base = site.whatsapp ? `https://wa.me/${site.whatsapp}` : 'https://wa.me/'
  return `${base}?text=${encodeURIComponent(texto)}`
}

/** Envia a proposta ao webhook, se houver um configurado. Nunca lança erro: o WhatsApp é o caminho de reserva. */
export async function enviarLead(dados: Record<string, unknown>): Promise<boolean> {
  const url = import.meta.env.VITE_LEAD_WEBHOOK as string | undefined
  if (!url) return false
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) })
    return r.ok
  } catch {
    return false
  }
}
