import { site } from '../config'
import { IconeWhats } from './Icones'

export default function Header({ whatsapp }: { whatsapp: string }) {
  return (
    <header className="sticky top-0 z-30 bg-mata text-papel">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <a href="#" className="font-display text-xl font-extrabold tracking-tight">
          {site.marca}
        </a>
        <nav aria-label="Seções" className="ml-auto hidden items-center gap-7 text-sm font-medium text-papel/85 md:flex">
          <a className="hover:text-papel" href="#como-funciona">Como funciona</a>
          <a className="hover:text-papel" href="#comparativo">Consórcio x financiamento</a>
          <a className="hover:text-papel" href="#duvidas">Dúvidas</a>
        </nav>
        <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-linha ml-auto !min-h-10 !px-4 text-sm md:ml-0">
          <IconeWhats /> <span className="hidden sm:inline">WhatsApp</span>
        </a>
        <a href="#simular" className="btn btn-ambar !min-h-10 !px-4 text-sm">Simular</a>
      </div>
    </header>
  )
}
