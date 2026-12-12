import { site } from '../config'
import { IconeWhats } from './Icones'

export default function Header({ whatsapp }: { whatsapp: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-linha bg-papel/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 lg:gap-7">
        <a href="#" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-mata">
          {site.marca === '4F Consórcios' ? <><span className="pr-1 text-4xl font-black italic tracking-[-0.1em]">4F</span> Consórcios</> : site.marca}</a>
        <nav aria-label="Seções" className="ml-auto hidden items-center gap-7 text-[15px] font-medium text-tinta-2 lg:flex">
          <a className="hover:text-tinta" href="#contemplacao">Como funciona</a>
          <a className="hover:text-tinta" href="#comparativo">Comparar custos</a>
          <a className="hover:text-tinta" href="#duvidas">Dúvidas</a>
        </nav>
        <a href={whatsapp} target="_blank" rel="noreferrer" className="ml-auto inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:text-mata lg:ml-0">
          <IconeWhats /> <span className="hidden sm:inline">Atendimento pelo</span> WhatsApp
        </a>
      </div>
    </header>
  )
}
