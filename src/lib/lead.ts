import { site, type Categoria } from '../config'
import { reais, reaisInteiro } from './format'
import type { Simulacao } from './sim'

export type Contato = { nome: string; celular: string; cidade?: string }
export type Intencao = 'simulacao' | 'consultor'

export function protocolo(agora = new Date()): string {
  const data = agora.toISOString().slice(2, 10).replace(/-/g, '')
  const aleatorio = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${data}-${aleatorio}`
}

export function mensagemWhatsApp(cat: Categoria, sim: Simulacao, contato?: Contato, intencao: Intencao = 'consultor', prot?: string): string {
  const linhas = [
    intencao === 'simulacao'
      ? 'Olá! Vim do site e quero a simulação oficial do consórcio:'
      : 'Olá! Vim do site e quero tirar dúvidas sobre o consórcio:',
    '',
    `• Bem: ${cat.nome}`,
    `• Carta: ${reaisInteiro(sim.credito)}`,
  ]
  if (sim.plano) {
    linhas.push(`• Prazo: ${sim.prazo} meses`, `• Plano: ${sim.plano.nome.toLowerCase()}`, `• Referência do site: ${reais(sim.parcela)} por mês`)
  }
  if (contato) {
    linhas.push('', `Nome: ${contato.nome}`)
    if (contato.cidade) linhas.push(`Cidade: ${contato.cidade}`)
  }
  if (prot) linhas.push(`Protocolo: ${prot}`)
  return linhas.join('\n')
}

export function linkWhatsApp(texto: string, numero = site.whatsapp): string {
  const base = numero ? `https://wa.me/${numero}` : 'https://wa.me/'
  return `${base}?text=${encodeURIComponent(texto)}`
}

/** Envia o pedido ao webhook, se houver um configurado. Nunca lança erro: o WhatsApp é o caminho de reserva. */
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
