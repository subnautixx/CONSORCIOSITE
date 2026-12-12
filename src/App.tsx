import { useMemo, useState } from 'react'
import { categoriaPorId, type CategoriaId, type PlanoId } from './config'
import { simular, porOrcamento } from './lib/sim'
import { linkWhatsApp, mensagemWhatsApp } from './lib/lead'
import Header from './components/Header'
import Hero from './components/Hero'
import Assembleia from './components/Assembleia'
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
      <main>
        <Hero
          cat={cat} sim={sim} whatsapp={whatsapp}
          orcamento={orcamento} opcoes={opcoes} onOrcamento={v => {
            if (v === null && escolha?.plano) {
              setCredito(escolha.credito)
              setPlanoId(escolha.plano.id)
              setPrazo(escolha.prazo)
            }
            setOrcamento(v)
          }}
          onCategoria={trocarCategoria} onCredito={setCredito} onPrazo={setPrazo} onPlano={setPlanoId}
          onContratar={() => setContratando(true)}
        />
        <Assembleia prazo={sim.prazo} />
        {!semOpcao && !sim.semReferencia && <Comparativo cat={cat} sim={sim} />}
        <Seguranca />
        <Faq />
      </main>
      <Footer />
      {!semOpcao && <BarraMovel sim={sim} onContratar={() => setContratando(true)} />}
      {contratando && <Contratar cat={cat} sim={sim} onFechar={() => setContratando(false)} />}
    </>
  )
}
