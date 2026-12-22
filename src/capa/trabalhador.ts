// O pano roda aqui, fora da página: a rolagem e os botões nunca esperam por ele.
import { gradeDaMalha, Pano, type Grade } from './pano'

export type Pedido =
  | { t: 'criar'; nx: number; nz: number; larg: number; prof: number; sub: number }
  | { t: 'medir'; id: string; tri: Float32Array }
  | { t: 'cobrir'; id: string; folha: number; suave: boolean; assentar?: number }
  | { t: 'segurar'; x: number; y: number; z: number; raio: number }
  | { t: 'soltar' }
  | { t: 'rajada'; x: number; y: number; z: number; dx: number; dz: number; forca: number }
  | { t: 'passo'; n: number; mao: [number, number, number] | null; aperto: number; atrito: number; vento: number }
export type Resposta =
  | { t: 'medida'; id: string; alto: number }
  | { t: 'quadro'; pos: Float32Array; nor: Float32Array; trocando: boolean; agito: number }

let pano: Pano, sub = 7
const grades = new Map<string, Grade>()
let pega: { i: number; dx: number; dy: number; dz: number }[] = []
const mao = [0, 0, 0]

const responder = (m: Resposta, transferir: Transferable[] = []) => (self as unknown as Worker).postMessage(m, transferir)

function quadro() {
  pano.normais()
  pano.alisar()
  let agito = 0
  for (let i = 0; i < pano.n * 3; i++) { const d = Math.abs(pano.pos[i] - pano.ant[i]); if (d > agito) agito = d }
  const pos = pano.pos.slice(), nor = pano.nor.slice()
  responder({ t: 'quadro', pos, nor, trocando: pano.trocando, agito: agito * sub * 60 }, [pos.buffer, nor.buffer])
}

self.onmessage = ({ data: m }: MessageEvent<Pedido>) => {
  switch (m.t) {
    case 'criar':
      pano = new Pano(m.nx, m.nz, m.larg, m.prof)
      sub = m.sub
      break
    case 'medir': {
      const g = gradeDaMalha(m.tri)
      grades.set(m.id, g)
      responder({ t: 'medida', id: m.id, alto: g.alto })
      break
    }
    case 'cobrir':
      pega = []
      pano.preso.fill(0)
      pano.alvoFolha = m.folha
      pano.atrito = 0.1
      pano.vento = 0
      pano.forma(grades.get(m.id)!, m.suave && !m.assentar)
      if (!m.suave || m.assentar) pano.soltar(m.assentar ? pano['atual']!.alto + 0.25 : 4.3)
      for (let i = 0; i < (m.assentar ?? 0); i++) { pano.passo(1 / 60, sub); if (i % 3 === 0) pano.normais() }
      quadro()
      break
    case 'segurar':
      pega = []
      for (let i = 0; i < pano.n; i++) {
        const k = i * 3, dx = pano.pos[k] - m.x, dy = pano.pos[k + 1] - m.y, dz = pano.pos[k + 2] - m.z
        if (dx * dx + dy * dy + dz * dz < m.raio * m.raio) { pega.push({ i, dx, dy, dz }); pano.preso[i] = 1 }
      }
      mao[0] = m.x; mao[1] = m.y; mao[2] = m.z
      break
    case 'soltar':
      for (const g of pega) pano.preso[g.i] = 0
      pega = []
      break
    case 'rajada':
      for (let i = 0; i < pano.n; i++) {
        const k = i * 3, x = pano.pos[k] - m.x, y = pano.pos[k + 1] - m.y, z = pano.pos[k + 2] - m.z, q = x * x + y * y + z * z
        if (q < 1.1) { const f = Math.exp(-q * 4) * m.forca * 0.006; pano.ant[k] += m.dx * f; pano.ant[k + 1] -= f * 1.7; pano.ant[k + 2] += m.dz * f }
      }
      break
    case 'passo': {
      pano.atrito = m.atrito
      pano.vento = m.vento
      const de = mao.slice()
      for (let s = 1; s <= m.n; s++) {
        if (m.mao) {
          for (let e = 0; e < 3; e++) mao[e] = de[e] + (m.mao[e] - de[e]) * (s / m.n)
          for (const g of pega) {
            const k = g.i * 3
            for (let e = 0; e < 3; e++) pano.ant[k + e] = pano.pos[k + e]
            pano.pos[k] = mao[0] + g.dx * m.aperto
            pano.pos[k + 1] = Math.max(0.02, mao[1] + g.dy * m.aperto)
            pano.pos[k + 2] = mao[2] + g.dz * m.aperto
          }
        }
        pano.passo(1 / 60, sub)
        if (s < m.n) pano.normais()
      }
      quadro()
    }
  }
}
