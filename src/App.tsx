import { useEffect, useMemo, useState } from 'react'
import { categoriaPorId, type CategoriaId, type PlanoId } from './config'
import { bemPara, type BemId } from './capa/bens'
import { useGalpao } from './capa/useGalpao'
import { embaralhar, mesesPorCota, POR_MES } from './lib/sorteio'
import { simular, porOrcamento } from './lib/sim'
import { linkWhatsApp, mensagemWhatsApp } from './lib/lead'
import Header from './components/Header'
import Abertura from './components/Abertura'
import Historia from './components/Historia'
import Sorteio from './components/Sorteio'
import Parcela from './components/Parcela'
import Caminho from './components/Caminho'
import Final from './components/Final'
import Comparativo from './components/Comparativo'
import Seguranca from './components/Seguranca'
import Faq from './components/Faq'
import Footer from './components/Footer'
import Contratar from './components/Contratar'
import BarraMovel from './components/BarraMovel'

export default function App() {
  const [catId, setCatId] = useState<CategoriaId>('carro')
  const cat = categoriaPorId(catId)
  const [credito, setCredito] = useState(cat.inicial)
  const [prazo, setPrazo] = useState(cat.prazoInicial)
  const [planoId, setPlanoId] = useState<PlanoId>('reduzida')
  const [contratando, setContratando] = useState(false)

  const [orcamento, setOrcamento] = useState<string | null>(null)
  const opcoes = useMemo(() => orcamento === null ? null : porOrcamento(cat,
    Math.round(Number(orcamento.replace(',', '.')) * 100)
  ), [cat, orcamento])
  const escolha = opcoes?.find(o => o.prazo === prazo && o.plano.id === planoId)?.resultado
    ?? opcoes?.find(o => o.resultado)?.resultado
  const semOpcao = !!opcoes && !escolha
  const plano = cat.planos.find((p) => p.id === planoId) ?? cat.planos[0] ?? null
  const sim = escolha ?? simular(cat, plano, credito, prazo)
  const whatsapp = linkWhatsApp(semOpcao
    ? `Olá! Quero conhecer outras opções de consórcio para ${cat.artigo}.`
    : mensagemWhatsApp(cat, sim))

  // O bem debaixo da capa acompanha o valor, até a pessoa escolher uma carroceria.
  const [carroceria, setCarroceria] = useState<BemId | null>(null)
  const bem = cat.id === 'carro' && carroceria ? carroceria : bemPara(cat.id, sim.credito)
  const { tela, galpao, estado, pronto, falhou, parado } = useGalpao()
  const [semCena, setSemCena] = useState(false)
  const capa = falhou ? (semCena ? 'livre' as const : 'coberto' as const) : estado
  const alternarCapa = () => { if (falhou) setSemCena((v) => !v); else if (estado === 'coberto') galpao?.puxar(); else galpao?.cobrir() }

  useEffect(() => { const t = setTimeout(() => galpao?.bem(bem), galpao && !pronto ? 0 : 180); return () => clearTimeout(t) }, [galpao, bem])
  useEffect(() => { if (!sim.semReferencia) galpao?.contas(sim.totalConsorcio, sim.credito, sim.financiamento.total) }, [galpao, sim])
  // Grupo da história: a cota da pessoa só sai no fim, para as outras irem na frente.
  useEffect(() => {
    if (!galpao) return
    const cotas = sim.prazo * POR_MES, voce = Math.floor(cotas * 0.37), m = mesesPorCota(embaralhar(cotas))
    m[voce] = sim.prazo
    galpao.sortear(m, voce)
  }, [galpao, sim.prazo])
  const [andando, setAndando] = useState(false)
  useEffect(() => {
    if (!galpao || !andando) return
    let mes = parado ? 24 : 0
    galpao.mes(mes)
    if (parado) return
    const t = setInterval(() => galpao.mes(mes = Math.min(mes + 1, 30)), 850)
    return () => clearInterval(t)
  }, [galpao, andando, parado])

  function trocarCategoria(id: CategoriaId) {
    const nova = categoriaPorId(id)
    if (!nova.planos.length) setOrcamento(null)
    setCatId(id)
    setCredito(nova.inicial)
    setPrazo(nova.prazoInicial)
  }

  return (
    <>
      <Header whatsapp={whatsapp} comparar={!semOpcao && !sim.semReferencia} />
      <canvas ref={tela} aria-hidden="true" className={`fixed inset-0 h-lvh w-full transition-opacity duration-700 ${pronto && !falhou ? '' : 'opacity-0'}`} />
      <main className="relative">
        <Abertura
          cat={cat} sim={sim} whatsapp={whatsapp} bem={bem} estado={capa} falhou={falhou}
          orcamento={orcamento} opcoes={opcoes} onOrcamento={v => {
            if (v === null && escolha?.plano) {
              setCredito(escolha.credito)
              setPlanoId(escolha.plano.id)
              setPrazo(escolha.prazo)
            }
            setOrcamento(v)
          }}
          onCategoria={trocarCategoria} onCredito={v => { setCarroceria(null); setCredito(v) }} onPrazo={setPrazo} onPlano={setPlanoId}
          onCarroceria={setCarroceria} onCapa={alternarCapa} onContratar={() => setContratando(true)}
        />
        <Historia cat={cat} sim={sim} bem={bem} falhou={falhou} onMeses={setAndando} />
        <Sorteio prazo={sim.prazo} galpao={galpao} falhou={falhou} parado={parado} />
        <Parcela cat={cat} sim={sim} />
        {!semOpcao && !sim.semReferencia && <Comparativo cat={cat} sim={sim} falhou={falhou} />}
        <Caminho />
        <Seguranca />
        <Faq />
        <Final cat={cat} sim={sim} bem={bem} estado={capa} falhou={falhou} whatsapp={whatsapp} onCapa={alternarCapa} onContratar={() => setContratando(true)} />
      </main>
      <Footer />
      {!semOpcao && <BarraMovel sim={sim} onContratar={() => setContratando(true)} />}
      {contratando && <Contratar cat={cat} sim={sim} onFechar={() => setContratando(false)} />}
    </>
  )
}
