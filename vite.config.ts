import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Endereço público, para a imagem do link: o WhatsApp só aceita endereço completo.
// No Vercel vem sozinho e acompanha o domínio definitivo quando ele for ligado.
const endereco = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? '4f-consorcio.vercel.app'}`

export default defineConfig({
  plugins: [react(), tailwindcss(), { name: 'endereco', transformIndexHtml: (html: string) => html.replaceAll('__ENDERECO__', endereco) }],
})
