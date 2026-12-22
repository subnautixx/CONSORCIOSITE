import { useEffect, useState } from 'react'
import { site } from '../config'
import { IconeWhats } from './Icones'

export default function Header({ whatsapp, comparar }: { whatsapp: string; comparar: boolean }) {
  const [desceu, setDesceu] = useState(false)
  useEffect(() => {
    const ver = () => setDesceu(scrollY > 40)
    ver()
    addEventListener('scroll', ver, { passive: true })
    return () => removeEventListener('scroll', ver)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-30 text-papel transition-colors duration-300 ${desceu ? 'bg-noite' : ''}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-5 lg:gap-8 lg:px-8">
        <a href="#" className="leading-tight">
          <span className="block font-display text-xl font-bold tracking-tight">{site.marca}</span>
          <span className="block text-xs text-papel/75">{site.assinatura}</span>
        </a>
        <nav aria-label="Seções" className="ml-auto hidden items-center gap-8 text-[15px] text-papel/85 lg:flex">
          <a className="hover:text-papel" href="#como-funciona">O que é consórcio</a>
          <a className="hover:text-papel" href="#parcela">A parcela</a>
          {comparar && <a className="hover:text-papel" href="#comparativo">Ou financiar?</a>}
          <a className="hover:text-papel" href="#duvidas">Dúvidas</a>
        </nav>
        <a href={whatsapp} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp" className="ml-auto inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:text-ambar lg:ml-0">
          <IconeWhats /> <span className="hidden sm:inline">Falar no WhatsApp</span>
        </a>
      </div>
    </header>
  )
}
