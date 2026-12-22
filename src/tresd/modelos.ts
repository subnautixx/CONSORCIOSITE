import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import type { CategoriaId } from '../config'
import { COR } from './cena'

// Os quatro bens, montados com formas simples. Frente para +x, chão em y = 0, cerca de 4 a 6 unidades de comprimento.

type P2 = [number, number]
type P3 = [number, number, number]

function materiais() {
  return {
    pintura: new THREE.MeshPhysicalMaterial({ color: COR.ambar, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 }),
    claro: new THREE.MeshStandardMaterial({ color: COR.papel, roughness: 0.62 }),
    mata: new THREE.MeshStandardMaterial({ color: COR.mataClara, roughness: 0.6 }),
    escuro: new THREE.MeshStandardMaterial({ color: 0x1b2521, roughness: 0.7 }),
    pneu: new THREE.MeshStandardMaterial({ color: 0x161c19, roughness: 0.88 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xc9cfcb, roughness: 0.34, metalness: 0.75 }),
    vidro: new THREE.MeshPhysicalMaterial({ color: 0x1c3a36, roughness: 0.1, clearcoat: 1 }),
    farol: new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xffe9b8, emissiveIntensity: 0.9 }),
    lanterna: new THREE.MeshStandardMaterial({ color: 0xc93a2b, emissive: 0xa31f12, emissiveIntensity: 0.6 }),
    madeira: new THREE.MeshStandardMaterial({ color: 0xb9814a, roughness: 0.7 }),
    luz: new THREE.MeshStandardMaterial({ color: 0xffdf9e, emissive: 0xffc766, emissiveIntensity: 0.55, roughness: 0.4 }),
    folha: new THREE.MeshStandardMaterial({ color: 0x5f9c72, roughness: 0.85, flatShading: true }),
  }
}
type Mats = ReturnType<typeof materiais>

function malha(g: THREE.BufferGeometry, m: THREE.Material, pos: P3 = [0, 0, 0], rot: P3 = [0, 0, 0]) {
  const o = new THREE.Mesh(g, m)
  o.position.set(...pos)
  o.rotation.set(...rot)
  o.castShadow = o.receiveShadow = true
  return o
}
const caixa = (t: P3, m: THREE.Material, pos: P3, r = 0.04, rot?: P3) =>
  malha(new RoundedBoxGeometry(...t, 3, Math.min(r, Math.min(...t) / 2.01)), m, pos, rot)
const cilindro = (r: number, h: number, m: THREE.Material, pos: P3, rot?: P3, lados = 32) =>
  malha(new THREE.CylinderGeometry(r, r, h, lados), m, pos, rot)

/** Cilindro entre dois pontos. */
function haste(a: P3, b: P3, r: number, m: THREE.Material) {
  const va = new THREE.Vector3(...a)
  const d = new THREE.Vector3(...b).sub(va)
  const o = malha(new THREE.CylinderGeometry(r, r, d.length(), 16), m)
  o.position.copy(va).addScaledVector(d, 0.5)
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
  return o
}

/** Extrusão centrada em z. */
function perfil(forma: THREE.Shape, largura: number, chanfro: number) {
  const g = new THREE.ExtrudeGeometry(forma, {
    depth: largura - chanfro * 2, bevelEnabled: chanfro > 0, bevelSize: chanfro, bevelThickness: chanfro, bevelSegments: 5, curveSegments: 28,
  })
  g.translate(0, 0, -(largura - chanfro * 2) / 2)
  return g
}

/** Estreita a peça em direção ao alto, como a cabine de um carro. */
function afunilar(g: THREE.BufferGeometry, y0: number, k: number) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 - k * Math.max(0, p.getY(i) - y0)))
  return toCreasedNormals(g, 0.55)
}

/** Fecha as pontas vistas de cima, para o carro não parecer um bloco. */
function arredondarPontas(g: THREE.BufferGeometry, tras: number, frente: number) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const u = Math.max(0, (x - frente + 0.75) / 0.75, (tras + 0.6 - x) / 0.6)
    const barriga = 1 - 0.05 * Math.max(0, p.getY(i) - 0.7)
    p.setZ(i, p.getZ(i) * (1 - 0.13 * Math.min(1.2, u) ** 2) * barriga)
  }
  return toCreasedNormals(g, 0.55)
}

/** Contorno fechado com cantos arredondados. */
function macio(pontos: P2[], raios: number[]) {
  const s = new THREE.Shape()
  const n = pontos.length
  pontos.forEach((p, i) => {
    const a = pontos[(i + n - 1) % n]
    const b = pontos[(i + 1) % n]
    const ir = (q: P2): P2 => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1])
      return [p[0] + ((q[0] - p[0]) / d) * raios[i], p[1] + ((q[1] - p[1]) / d) * raios[i]]
    }
    const e = ir(a)
    const f = ir(b)
    if (i) s.lineTo(...e)
    else s.moveTo(...e)
    s.quadraticCurveTo(...p, ...f)
  })
  s.closePath()
  return s
}

function quadro4(pontos: [P3, P3, P3, P3], m: THREE.Material) {
  const [a, b, c, d] = pontos
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.computeVertexNormals()
  const o = malha(g, m)
  o.castShadow = false
  return o
}

function poligono(pontos: P2[]) {
  const s = new THREE.Shape()
  pontos.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  return s
}

function roda(m: Mats, r: number, largura: number, pos: P3) {
  const g = new THREE.Group()
  const deitado: P3 = [Math.PI / 2, 0, 0]
  const lado = Math.sign(pos[2]) || 1
  // Pneu de perfil arredondado.
  const c = 0.05
  const contorno = [[r * 0.6, -largura / 2], [r - c, -largura / 2], [r, -largura / 2 + c], [r, largura / 2 - c], [r - c, largura / 2], [r * 0.6, largura / 2]]
    .map(([x, y]) => new THREE.Vector2(x, y))
  g.add(malha(new THREE.LatheGeometry(contorno, 40), m.pneu, [0, 0, 0], deitado))
  g.add(cilindro(r * 0.62, largura * 0.7, m.escuro, [0, 0, 0], deitado))
  const face = lado * largura * 0.4
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    g.add(caixa([r * 0.6, r * 0.17, 0.04], m.metal, [Math.cos(a) * r * 0.31, Math.sin(a) * r * 0.31, face], 0.02, [0, 0, a]))
  }
  g.add(malha(new THREE.TorusGeometry(r * 0.61, 0.025, 10, 40), m.metal, [0, 0, face]))
  g.add(cilindro(r * 0.14, 0.07, m.metal, [0, 0, face], deitado))
  g.position.set(...pos)
  return g
}

type Carro = { traseira: number; teto: [number, number]; altura: number; base: number; r: number; cintura: number; capo: number }
// Hatch, sedã e SUV: mudam a silhueta conforme a carta.
const CARROS: Carro[] = [
  { traseira: -1.72, teto: [-1.2, 0.3], altura: 1.5, base: 0.3, r: 0.37, cintura: 0.92, capo: 0.84 },
  { traseira: -2.2, teto: [-0.85, 0.32], altura: 1.45, base: 0.28, r: 0.37, cintura: 0.9, capo: 0.82 },
  { traseira: -2.05, teto: [-1.55, 0.42], altura: 1.78, base: 0.4, r: 0.45, cintura: 1.1, capo: 1.04 },
]

function carro(m: Mats, nivel: number) {
  const g = new THREE.Group()
  const { traseira: t, teto, altura, base, r, cintura: c, capo } = CARROS[nivel]
  const seda = nivel === 1
  const L = 1.72
  const frente = 2.02
  const eixos: P2 = [t + 0.78, 1.28]
  const arco = r + 0.08

  // Corpo com o recorte das rodas.
  const s = new THREE.Shape()
  s.moveTo(t + 0.06, base + 0.08)
  s.lineTo(eixos[0] - arco, base)
  s.absarc(eixos[0], r, arco, Math.PI - Math.asin((base - r) / arco), Math.asin((base - r) / arco), true)
  s.lineTo(eixos[1] - arco, base)
  s.absarc(eixos[1], r, arco, Math.PI - Math.asin((base - r) / arco), Math.asin((base - r) / arco), true)
  s.lineTo(frente - 0.1, base)
  s.quadraticCurveTo(frente + 0.02, base + 0.05, frente, base + 0.3)
  s.quadraticCurveTo(frente - 0.02, capo - 0.06, frente - 0.28, capo - 0.03)
  s.quadraticCurveTo(1.3, capo + 0.05, 0.92, c)
  s.lineTo(t + 0.16, c + 0.01)
  s.quadraticCurveTo(t - 0.02, c, t, c - 0.18)
  s.closePath()
  g.add(malha(arredondarPontas(perfil(s, L, 0.07), t, frente), m.pintura))
  // Fundo escuro, para não ver através dos arcos.
  g.add(caixa([frente - t - 0.3, c - base - 0.12, L - 0.5], m.escuro, [(frente + t) / 2, (c + base) / 2 - 0.04, 0]))

  // Cabine: casca pintada com as janelas vazadas, vidro por dentro.
  const y0 = c - 0.04
  const y1 = altura
  const x0 = seda ? -1.5 : t + 0.1
  const x1 = 1.0
  const [t0, t1] = teto
  const casca = macio([[x0, y0], [x1, y0], [t1, y1], [t0, y1]], [0.01, 0.01, 0.34, 0.22])
  const e = 0.09
  const yj = y0 + 0.12
  const xEsq = (y: number) => x0 + ((y - y0) / (y1 - y0)) * (t0 - x0)
  const xDir = (y: number) => x1 + ((y - y0) / (y1 - y0)) * (t1 - x1)
  const yt = y1 - e
  const coluna = -0.32
  casca.holes.push(
    poligono([[xEsq(yj) + 0.2, yj], [coluna - 0.04, yj], [coluna - 0.04, yt], [xEsq(yt) + 0.16, yt]]),
    poligono([[coluna + 0.04, yj], [xDir(yj) - 0.16, yj], [xDir(yt) - 0.1, yt], [coluna + 0.04, yt]]),
  )
  const k = 0.3
  const Lc = L - 0.1
  g.add(malha(afunilar(perfil(casca, Lc, 0.055), y0, k), m.pintura))
  g.add(malha(afunilar(perfil(poligono([[x0 + 0.1, y0], [x1 - 0.1, y0], [t1 - 0.05, y1 - 0.03], [t0 + 0.05, y1 - 0.03]]), Lc - 0.07, 0), y0, k), m.vidro))

  // Para-brisa e vidro traseiro.
  const vidroInclinado = (xb: number, xa: number, sentido: number) => {
    const z = (y: number) => (Lc / 2 - 0.1) * (1 - k * (y - y0))
    const yb = y0 + 0.07
    const ya = y1 - 0.11
    // Afasta na perpendicular, além do chanfro da casca.
    const folga = 0.066 * Math.hypot(1, (xa - xb) / (y1 - y0))
    const x = (y: number) => xb + ((y - y0) / (y1 - y0)) * (xa - xb) + sentido * folga
    const cantos: [P3, P3, P3, P3] = [[x(yb), yb, z(yb)], [x(yb), yb, -z(yb)], [x(ya), ya, -z(ya)], [x(ya), ya, z(ya)]]
    if (sentido < 0) cantos.reverse()
    g.add(quadro4(cantos, m.vidro))
  }
  vidroInclinado(x1, t1, 1)
  vidroInclinado(x0, t0, -1)

  for (const x of eixos) for (const z of [-1, 1]) g.add(roda(m, r, 0.26, [x, r, z * (L / 2 - 0.11)]))

  // Frente e traseira.
  const yf = capo - 0.2
  for (const z of [-1, 1]) {
    g.add(caixa([0.12, 0.1, 0.4], m.farol, [frente + 0.03, yf, z * 0.53], 0.045, [0, z * -0.2, 0]))
    g.add(caixa([0.1, 0.12, 0.42], m.lanterna, [t - 0.045, c - 0.2, z * 0.5], 0.04))
    g.add(caixa([0.13, 0.11, 0.16], m.pintura, [0.82, c + 0.1, z * (L / 2 + 0.05)], 0.05))
    for (const x of [-0.55, 0.42]) g.add(caixa([0.18, 0.035, 0.03], m.metal, [x, c - 0.13, z * (L / 2 + 0.005)], 0.012))
    g.add(caixa([0.012, c - base - 0.2, 0.012], m.escuro, [coluna, (c + base) / 2, z * (L / 2)], 0.004))
    g.add(caixa([eixos[1] - eixos[0] - arco * 2, 0.09, 0.05], m.escuro, [(eixos[0] + eixos[1]) / 2, base + 0.05, z * (L / 2 - 0.01)], 0.02))
    if (nivel === 2) g.add(haste([t0 + 0.1, y1 + 0.07, z * 0.5], [t1 - 0.1, y1 + 0.07, z * 0.5], 0.025, m.metal))
  }
  g.add(caixa([0.08, 0.17, 0.95], m.escuro, [frente + 0.05, base + 0.2, 0], 0.03))
  g.add(caixa([0.06, 0.03, 0.72], m.metal, [frente + 0.07, yf, 0], 0.012))
  g.add(caixa([0.03, 0.12, 0.42], m.claro, [t - 0.08, base + 0.3, 0], 0.012))
  return g
}

function arvore(m: Mats, x: number, z: number, h: number) {
  const g = new THREE.Group()
  g.add(cilindro(0.05, h * 0.5, m.madeira, [0, h * 0.25, 0], undefined, 8))
  g.add(malha(new THREE.IcosahedronGeometry(h * 0.3, 1), m.folha, [0, h * 0.62, 0]))
  g.add(malha(new THREE.IcosahedronGeometry(h * 0.2, 1), m.folha, [h * 0.16, h * 0.45, h * 0.1]))
  g.position.set(x, 0, z)
  return g
}

function imovel(m: Mats, nivel: number) {
  const g = new THREE.Group()
  const H = 1.12
  const P = 1.9
  g.add(caixa([4.3, 0.08, 3.1], m.claro, [0, 0.04, 0.1], 0.03))

  // Térreo: sala, porta e garagem aberta.
  g.add(caixa([2.3, H, P], m.claro, [-0.75, 0.08 + H / 2, -0.25], 0.03))
  g.add(caixa([0.1, H, P], m.claro, [1.85, 0.08 + H / 2, -0.25], 0.03))
  g.add(caixa([1.5, H, 0.1], m.claro, [1.15, 0.08 + H / 2, -1.15], 0.03))
  g.add(caixa([4.15, 0.13, 2.45], m.mata, [0, H + 0.14, -0.05], 0.03))
  const f = P / 2 - 0.25
  g.add(caixa([1.05, 0.72, 0.05], m.luz, [-1.2, 0.68, f], 0.01))
  for (const x of [-1.72, -1.2, -0.68]) g.add(caixa([0.045, 0.78, 0.07], m.escuro, [x, 0.68, f + 0.01], 0.01))
  g.add(caixa([1.1, 0.045, 0.07], m.escuro, [-1.2, 0.3, f + 0.01], 0.01))
  g.add(caixa([0.44, 0.92, 0.07], m.pintura, [-0.16, 0.54, f + 0.01], 0.015))
  g.add(cilindro(0.025, 0.06, m.metal, [-0.02, 0.54, f + 0.06], [Math.PI / 2, 0, 0], 12))
  for (let i = 0; i < 6; i++) g.add(caixa([0.045, H - 0.02, 0.06], m.madeira, [0.14 + i * 0.075, 0.08 + H / 2, f + 0.02], 0.01))
  const naGaragem = carro(m, 0)
  naGaragem.scale.setScalar(0.42)
  naGaragem.rotation.y = -Math.PI / 2
  naGaragem.position.set(1.2, 0.08, 0.05)
  g.add(naGaragem)

  // Um pavimento a mais por faixa de carta, em balanço alternado.
  for (let i = 1; i <= nivel; i++) {
    const y = i * (H + 0.13) + 0.08
    const x = i % 2 ? 0.45 : -0.35
    const l = i % 2 ? 2.9 : 2.7
    g.add(caixa([l, H, P - 0.1], m.claro, [x, y + H / 2 + 0.06, -0.15], 0.03))
    g.add(caixa([l + 0.35, 0.13, P + 0.35], m.mata, [x, y + H + 0.12, -0.1], 0.03))
    const ff = (P - 0.1) / 2 - 0.15
    for (const dx of [-0.72, 0.62]) {
      g.add(caixa([1.0, 0.66, 0.05], dx < 0 ? m.luz : m.vidro, [x + dx, y + 0.66, ff], 0.01))
      g.add(caixa([0.04, 0.7, 0.07], m.escuro, [x + dx, y + 0.66, ff + 0.01], 0.01))
    }
    g.add(caixa([1.25, 0.06, 0.4], m.claro, [x + 0.62, y + 0.1, ff + 0.2], 0.02))
    g.add(caixa([1.25, 0.26, 0.03], m.vidro, [x + 0.62, y + 0.27, ff + 0.38], 0.01))
  }
  g.add(arvore(m, -2.0, 0.95, 1.5), arvore(m, -2.05, -1.1, 1.9))
  for (const x of [-1.6, -1.25, -0.9]) g.add(malha(new THREE.IcosahedronGeometry(0.15, 1), m.folha, [x, 0.17, 1.05]))
  for (let i = 0; i < 3; i++) g.add(caixa([0.42, 0.03, 0.2], m.mata, [-0.16, 0.09, 0.95 + i * 0.26], 0.01))
  return g
}

function moto(m: Mats) {
  const g = new THREE.Group()
  const R = 0.62
  const T: P3 = [-1.28, R, 0]
  const D: P3 = [1.32, R, 0]
  for (const [x, y] of [T, D]) {
    g.add(malha(new THREE.TorusGeometry(R - 0.12, 0.13, 18, 56), m.pneu, [x, y, 0]))
    g.add(malha(new THREE.TorusGeometry(R - 0.25, 0.035, 10, 48), m.metal, [x, y, 0]))
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      g.add(haste([x, y, 0], [x + Math.cos(a) * 0.37, y + Math.sin(a) * 0.37, 0], 0.025, m.metal))
    }
    g.add(cilindro(0.09, 0.24, m.metal, [x, y, 0], [Math.PI / 2, 0, 0]))
    g.add(malha(new THREE.TorusGeometry(0.2, 0.012, 6, 32), m.metal, [x, y, 0.12]))
  }
  const topo: P3 = [0.78, 1.62, 0]
  for (const z of [-0.17, 0.17]) {
    g.add(haste([D[0], D[1], z], [topo[0], topo[1], z], 0.05, m.metal))
    g.add(haste([T[0], T[1], z], [-0.35, 0.72, z], 0.05, m.escuro))
    g.add(haste([-0.35, 0.72, z], [0.62, 1.42, z], 0.045, m.escuro))
    g.add(haste([0.62, 1.4, z], [0.35, 0.52, z], 0.045, m.escuro))
    g.add(haste([-0.35, 0.72, z], [-1.0, 1.26, z], 0.04, m.escuro))
    g.add(haste([-1.18, 0.78, z], [-0.72, 1.24, z], 0.045, m.metal))
  }
  // Para-lama dianteiro.
  g.add(malha(new THREE.TorusGeometry(R + 0.05, 0.055, 10, 30, Math.PI * 0.55), m.pintura, [D[0], D[1], 0], [0, 0, Math.PI * 0.3]))
  // Motor aletado e escapamento.
  g.add(caixa([0.72, 0.42, 0.42], m.escuro, [0.02, 0.6, 0], 0.1))
  for (let i = 0; i < 6; i++) g.add(caixa([0.4, 0.035, 0.4], m.metal, [0.16, 0.84 + i * 0.065, 0], 0.012, [0, 0, -0.18]))
  g.add(cilindro(0.17, 0.05, m.metal, [-0.08, 0.58, 0.22], [Math.PI / 2, 0, 0]))
  const cano = new THREE.CatmullRomCurve3([[0.36, 0.95, 0.12], [0.6, 0.62, 0.22], [0.25, 0.36, 0.27], [-0.5, 0.42, 0.28]].map((p) => new THREE.Vector3(...(p as P3))))
  g.add(malha(new THREE.TubeGeometry(cano, 40, 0.05, 12), m.metal))
  g.add(haste([-0.5, 0.42, 0.28], [-1.35, 0.72, 0.32], 0.1, m.metal))
  // Tanque, banco e rabeta.
  const tanque = new THREE.Shape()
  tanque.moveTo(-0.22, 1.24)
  tanque.lineTo(0.62, 1.32)
  tanque.quadraticCurveTo(0.78, 1.5, 0.56, 1.64)
  tanque.quadraticCurveTo(0.2, 1.76, -0.08, 1.5)
  tanque.quadraticCurveTo(-0.2, 1.38, -0.22, 1.24)
  g.add(malha(afunilar(perfil(tanque, 0.5, 0.12), 1.4, 0.6), m.pintura))
  const banco = new THREE.Shape()
  banco.moveTo(-0.16, 1.24)
  banco.quadraticCurveTo(-0.5, 1.2, -1.0, 1.36)
  banco.quadraticCurveTo(-1.16, 1.44, -1.1, 1.5)
  banco.quadraticCurveTo(-0.55, 1.34, -0.14, 1.42)
  banco.closePath()
  g.add(malha(perfil(banco, 0.34, 0.06), m.escuro))
  const rabeta = poligono([[-0.4, 1.12], [-1.0, 1.26], [-1.42, 1.5], [-1.0, 1.4], [-0.45, 1.26]])
  g.add(malha(perfil(rabeta, 0.28, 0.04), m.pintura))
  g.add(caixa([0.06, 0.07, 0.2], m.lanterna, [-1.44, 1.48, 0], 0.025))
  // Farol, painel, guidão e retrovisores.
  g.add(malha(new THREE.SphereGeometry(0.2, 32, 20), m.escuro, [0.94, 1.44, 0]))
  g.add(cilindro(0.165, 0.05, m.farol, [1.13, 1.44, 0], [0, 0, Math.PI / 2]))
  g.add(caixa([0.06, 0.13, 0.24], m.escuro, [0.84, 1.7, 0], 0.03, [0, 0, 0.5]))
  g.add(haste([0.72, 1.68, -0.44], [0.72, 1.68, 0.44], 0.03, m.metal))
  for (const z of [-1, 1]) {
    g.add(haste([0.72, 1.68, z * 0.3], [0.6, 1.7, z * 0.5], 0.045, m.escuro))
    g.add(haste([0.72, 1.7, z * 0.3], [0.74, 1.95, z * 0.42], 0.013, m.metal))
    g.add(caixa([0.03, 0.12, 0.17], m.escuro, [0.73, 1.98, z * 0.45], 0.014))
  }
  g.add(haste([-0.2, 0.42, -0.2], [-0.42, 0.03, -0.42], 0.028, m.metal))
  return g
}

/** Lateral do baú com a marca. */
function letreiro(texto: string) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const x = c.getContext('2d')!
  x.fillStyle = '#0f3d2e'
  x.font = '800 170px "Bricolage Grotesque Variable", sans-serif'
  x.letterSpacing = '-6px'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(texto, 512, 136)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7 })
}

function caminhao(m: Mats) {
  const g = new THREE.Group()
  const r = 0.4
  g.add(caixa([5.3, 0.16, 0.8], m.escuro, [-0.1, 0.62, 0], 0.03))
  // Cabine.
  const s = new THREE.Shape()
  s.moveTo(1.35, 0.5)
  s.lineTo(1.62, 0.5)
  s.absarc(2.0, r, r + 0.07, Math.PI - 0.22, 0.22, true)
  s.lineTo(2.68, 0.45)
  s.lineTo(2.72, 1.2)
  s.quadraticCurveTo(2.68, 1.36, 2.55, 2.0)
  s.quadraticCurveTo(2.5, 2.2, 2.3, 2.22)
  s.lineTo(1.35, 2.22)
  s.closePath()
  g.add(malha(perfil(s, 1.8, 0.08), m.pintura))
  const zv = 0.76
  g.add(quadro4([[2.79, 1.27, zv], [2.79, 1.27, -zv], [2.645, 2.0, -zv + 0.05], [2.645, 2.0, zv - 0.05]], m.vidro))
  for (const z of [-1, 1]) {
    const janela = poligono([[1.6, 1.3], [2.52, 1.3], [2.4, 1.92], [1.6, 1.92]])
    g.add(malha(perfil(janela, 0.04, 0.01), m.vidro, [0, 0, z * 0.9]))
    g.add(caixa([0.12, 0.14, 0.36], m.farol, [2.76, 0.78, z * 0.6], 0.04))
    g.add(caixa([0.07, 0.42, 0.18], m.escuro, [2.62, 1.65, z * 1.08], 0.03))
    g.add(caixa([0.18, 0.035, 0.03], m.metal, [1.72, 1.12, z * 0.905], 0.012))
    g.add(caixa([0.14, 0.12, 0.14], m.lanterna, [-2.78, 0.66, z * 0.66], 0.03))
    for (const [x, rr] of [[2.0, r], [-1.35, r], [-2.25, r]] as const) g.add(roda(m, rr, 0.3, [x, rr, z * 0.74]))
    g.add(cilindro(0.2, 0.75, m.metal, [0.75, 0.52, z * 0.62], [0, 0, Math.PI / 2]))
  }
  g.add(caixa([0.09, 0.3, 1.0], m.escuro, [2.77, 1.02, 0], 0.03))
  g.add(caixa([0.14, 0.2, 1.74], m.escuro, [2.76, 0.5, 0], 0.05))
  // Defletor e baú.
  g.add(malha(perfil(poligono([[1.4, 2.28], [2.2, 2.28], [1.55, 2.66], [1.4, 2.66]]), 1.4, 0.05), m.pintura))
  g.add(caixa([4.0, 2.0, 1.86], m.claro, [-0.82, 1.74, 0], 0.05))
  for (const y of [0.78, 2.7]) for (const z of [-0.94, 0.94]) g.add(caixa([4.02, 0.07, 0.04], m.mata, [-0.82, y, z], 0.015))
  for (const x of [-2.8, 1.16]) for (const z of [-0.94, 0.94]) g.add(caixa([0.06, 1.95, 0.04], m.mata, [x, 1.74, z], 0.015))
  const placa = letreiro('4F Motors')
  for (const z of [1, -1]) {
    const o = malha(new THREE.PlaneGeometry(3.3, 0.825), placa, [-0.82, 1.74, z * 0.936], [0, z > 0 ? 0 : Math.PI, 0])
    o.castShadow = false
    g.add(o)
  }
  return g
}

/** Quantas versões cada bem tem, conforme a carta cresce. */
const NIVEIS: Record<CategoriaId, number[]> = { carro: [120_000, 220_000], imovel: [350_000, 900_000], moto: [], pesados: [] }

export const nivelDe = (id: CategoriaId, credito: number) => NIVEIS[id].filter((v) => credito >= v).length

/** Monta o bem já centralizado e na escala do palco. */
export function montar(id: CategoriaId, nivel: number) {
  const m = materiais()
  const g = id === 'carro' ? carro(m, nivel) : id === 'imovel' ? imovel(m, nivel) : id === 'moto' ? moto(m) : caminhao(m)
  const escala = { carro: 1.12, imovel: nivel === 2 ? 0.8 : 1, moto: 1.18, pesados: 0.84 }[id]
  g.scale.setScalar(escala)
  return g
}
