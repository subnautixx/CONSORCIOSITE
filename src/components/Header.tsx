import { site } from '../config'
import { IconeWhats } from './Icones'

export default function Header({ whatsapp, comparar }: { whatsapp: string; comparar: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-linha bg-papel/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 lg:gap-7">
        <a href="#" className="leading-tight">
          <span className="block font-display text-xl font-extrabold tracking-tight">{site.marca}</span>
          <span className="block text-xs text-tinta-2">{site.assinatura}</span>
        </a>
        <nav aria-label="Seções" className="ml-auto hidden items-center gap-7 text-[15px] font-medium text-tinta-2 lg:flex">
          <a className="hover:text-tinta" href="#contemplacao">Como funciona</a>
          {comparar && <a className="hover:text-tinta" href="#comparativo">Consórcio ou financiamento</a>}
          <a className="hover:text-tinta" href="#duvidas">Dúvidas</a>
        </nav>
        <a href={whatsapp} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp" className="ml-auto inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:text-mata lg:ml-0">
          <IconeWhats /> <span className="hidden sm:inline">Falar no WhatsApp</span>
        </a>
      </div>
    </header>
  )
}
