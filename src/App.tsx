import { useMemo, useState } from 'react'
import { categoriaPorId, type CategoriaId, type PlanoId } from './config'
import { simular } from './lib/sim'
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

  const plano = cat.planos.find((p) => p.id === planoId) ?? cat.planos[0] ?? null
  const sim = useMemo(() => simular(cat, plano, credito, prazo), [cat, plano, credito, prazo])
  const whatsapp = linkWhatsApp(mensagemWhatsApp(cat, sim))

  function trocarCategoria(id: CategoriaId) {
    const nova = categoriaPorId(id)
    setCatId(id)
    setCredito(nova.inicial)
    setPrazo(nova.prazoInicial)
  }

  return (
    <>
      <Header whatsapp={whatsapp} />
      <main>
        <Hero
          cat={cat} sim={sim} whatsapp={whatsapp}
          onCategoria={trocarCategoria} onCredito={setCredito} onPrazo={setPrazo} onPlano={setPlanoId}
          onContratar={() => setContratando(true)}
        />
        <Assembleia prazo={sim.prazo} />
        {!sim.semReferencia && <Comparativo cat={cat} sim={sim} />}
        <Seguranca />
        <Faq />
      </main>
      <Footer />
      <BarraMovel sim={sim} onContratar={() => setContratando(true)} />
      {contratando && <Contratar cat={cat} sim={sim} onFechar={() => setContratando(false)} />}
    </>
  )
}
