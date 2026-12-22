import { useEffect, useRef, useState } from 'react'
import { site, type Categoria } from '../config'
import type { Simulacao } from '../lib/sim'
import { mascaraCelular, mascaraCpf, mascaraData, reais, reaisInteiro, soDigitos } from '../lib/format'
import { celularValido, cpfValido, nascimentoValido, nomeValido } from '../lib/valida'
import { enviarLead, linkWhatsApp, mensagemWhatsApp, protocolo, type Intencao } from '../lib/lead'
import { IconeWhats, Seta } from './Icones'

type Campos = { nome: string; celular: string; cpf: string; nascimento: string; cidade: string; aceite: boolean }
const vazio: Campos = { nome: '', celular: '', cpf: '', nascimento: '', cidade: '', aceite: false }

export default function Contratar({ cat, sim, onFechar }: { cat: Categoria; sim: Simulacao; onFechar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [intencao, setIntencao] = useState<Intencao>('simulacao')
  const [c, setC] = useState<Campos>(vazio)
  const [tentou, setTentou] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [feito, setFeito] = useState<{ prot: string; link: string } | null>(null)

  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  const completo = intencao === 'simulacao'
  const erros: Partial<Record<keyof Campos, string>> = {}
  if (!nomeValido(c.nome)) erros.nome = 'Informe nome e sobrenome.'
  if (!celularValido(c.celular)) erros.celular = 'Informe um celular com DDD.'
  if (completo && !cpfValido(c.cpf)) erros.cpf = 'CPF inválido.'
  if (completo && !nascimentoValido(c.nascimento)) erros.nascimento = 'Informe a data como dia/mês/ano.'
  if (!c.aceite) erros.aceite = 'É preciso aceitar para continuar.'
  const erro = (k: keyof Campos) => (tentou ? erros[k] : undefined)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (Object.keys(erros).length) return
    setEnviando(true)
    const prot = protocolo()
    const contato = { nome: c.nome.trim(), celular: soDigitos(c.celular), cidade: c.cidade.trim() || undefined }
    await enviarLead({
      protocolo: prot, intencao, categoria: cat.id, credito: sim.credito, prazo: sim.plano ? sim.prazo : undefined, plano: sim.plano?.id,
      parcelaReferencia: sim.plano ? Number(sim.parcela.toFixed(2)) : undefined,
      ...contato, cpf: completo ? soDigitos(c.cpf) : undefined, nascimento: completo ? c.nascimento : undefined,
      origem: location.href, enviadoEm: new Date().toISOString(),
    })
    setFeito({ prot, link: linkWhatsApp(mensagemWhatsApp(cat, sim, contato, intencao, prot)) })
    setEnviando(false)
  }

  const campo = (k: 'nome' | 'celular' | 'cpf' | 'nascimento' | 'cidade', rotulo: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`f-${k}`} className="text-sm font-medium">{rotulo}</label>
      <input
        id={`f-${k}`} className="campo mt-1" value={c[k]} aria-invalid={!!erro(k)} aria-describedby={erro(k) ? `e-${k}` : undefined}
        onChange={(e) => {
          const v = e.target.value
          setC({ ...c, [k]: k === 'cpf' ? mascaraCpf(v) : k === 'celular' ? mascaraCelular(v) : k === 'nascimento' ? mascaraData(v) : v })
        }}
        {...extra}
      />
      {erro(k) && <p id={`e-${k}`} className="mt-1 text-sm text-[#b3261e]">{erro(k)}</p>}
    </div>
  )

  return (
    <dialog
      ref={dialogo} onClose={onFechar} aria-labelledby="t-contratar"
      onClick={(e) => e.target === dialogo.current && dialogo.current?.close()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-papel text-tinta backdrop:bg-tinta/60 md:m-auto md:h-fit md:max-h-[92dvh] md:max-w-4xl md:rounded-2xl"
    >
      <div className="grid min-h-full md:min-h-0 md:grid-cols-[1fr_1.25fr]">
        <aside className="bg-tinta px-6 py-5 text-papel md:p-8">
          <p className="text-sm text-papel/70">Sua cota</p>
          <p className="font-display text-2xl font-extrabold md:mt-1 md:text-3xl">{cat.nome}</p>
          <dl className="mt-4 space-y-2 text-sm md:mt-6 md:space-y-3">
            <div className="flex justify-between gap-4 border-t border-papel/20 pt-2 md:pt-3"><dt className="text-papel/70">Carta</dt><dd className="num text-base font-bold">{reaisInteiro(sim.credito)}</dd></div>
            {sim.plano && (
              <>
                <div className="flex justify-between gap-4 border-t border-papel/20 pt-2 md:pt-3"><dt className="text-papel/70">Prazo</dt><dd className="num text-base font-bold">{sim.prazo} meses</dd></div>
                <div className="flex justify-between gap-4 border-t border-papel/20 pt-2 md:pt-3"><dt className="text-papel/70">{sim.plano.nome}, referência</dt><dd className="num text-2xl font-extrabold text-ambar">{reais(sim.parcela)}</dd></div>
              </>
            )}
          </dl>
          <p className="mt-4 text-xs text-papel/65 md:mt-6">
            Você não paga nada aqui. Toda cobrança do consórcio é feita pelo {site.administradora.curto}.
          </p>
        </aside>

        <div className="relative p-6 md:p-8">
          <button type="button" onClick={() => dialogo.current?.close()} aria-label="Fechar" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-2xl hover:bg-papel-2">×</button>

          {feito ? (
            <div className="troca">
              <h2 id="t-contratar" className="pr-10 text-3xl font-extrabold">Falta só enviar.</h2>
              <p className="mt-3 text-tinta-2">
                Protocolo <strong className="num text-tinta">{feito.prot}</strong>. Envie o resumo pelo WhatsApp para a equipe receber o seu pedido.{' '}
                {completo ? 'A equipe roda sua simulação oficial no Itaú e responde por lá' : 'A equipe responde por lá'}, {site.horarioEquipe}.
              </p>
              <a href={feito.link} target="_blank" rel="noreferrer" className="btn btn-ambar mt-6 w-full">
                <IconeWhats /> Enviar pelo WhatsApp
              </a>
              <button type="button" onClick={() => dialogo.current?.close()} className="btn mt-1 w-full text-sm text-tinta-2">Voltar ao site</button>
            </div>
          ) : (
            <form onSubmit={enviar} noValidate>
              <h2 id="t-contratar" className="pr-10 text-3xl font-extrabold">Como você quer seguir?</h2>
              <div role="radiogroup" aria-label="Como você quer seguir" className="mt-4 grid grid-cols-2 gap-2">
                {([['simulacao', 'Simulação oficial', 'Com CPF, a equipe roda no Itaú'], ['consultor', 'Só tirar dúvidas', 'A equipe me chama no WhatsApp']] as const).map(([id, t, d]) => (
                  <button
                    key={id} type="button" role="radio" aria-checked={intencao === id} onClick={() => setIntencao(id)}
                    className={`rounded-[10px] border-[1.5px] p-3 text-left transition-colors ${intencao === id ? 'border-tinta bg-white' : 'border-linha hover:border-tinta'}`}
                  >
                    <span className="block font-semibold">{t}</span>
                    <span className="block text-sm text-tinta-2">{d}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">{campo('nome', 'Nome completo', { autoComplete: 'name' })}</div>
                {campo('celular', 'Celular (WhatsApp)', { inputMode: 'tel', autoComplete: 'tel-national', placeholder: '(00) 00000-0000' })}
                {campo('cidade', 'Cidade (opcional)', { autoComplete: 'address-level2' })}
                {completo && campo('cpf', 'CPF', { inputMode: 'numeric', placeholder: '000.000.000-00' })}
                {completo && campo('nascimento', 'Data de nascimento', { inputMode: 'numeric', autoComplete: 'bday', placeholder: 'dd/mm/aaaa' })}
              </div>

              <label className="mt-5 flex items-start gap-3 text-sm">
                <input type="checkbox" checked={c.aceite} onChange={(e) => setC({ ...c, aceite: e.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-[#0f3d2e]" />
                <span>Autorizo o uso dos meus dados para contato e para a simulação do consórcio no Itaú.</span>
              </label>
              {erro('aceite') && <p className="mt-1 text-sm text-[#b3261e]">{erro('aceite')}</p>}

              <button type="submit" disabled={enviando} className="btn btn-ambar mt-6 w-full disabled:opacity-60">
                {enviando ? 'Enviando…' : completo ? 'Pedir simulação' : 'Pedir contato'} {!enviando && <Seta />}
              </button>
            </form>
          )}
        </div>
      </div>
    </dialog>
  )
}
