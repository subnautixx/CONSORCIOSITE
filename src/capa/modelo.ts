import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { bens, type BemId } from './bens'

const arquivos = import.meta.glob<string>('../assets/modelos/*.glb', { query: '?url', import: 'default', eager: true })
const url = (nome: string) => arquivos[`../assets/modelos/${nome}.glb`]
const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

export type Modelo = {
  id: BemId
  obj: THREE.Group
  /** Triângulos na cena, para a capa se moldar. */
  tri: Float32Array
  /** Materiais que acendem quando a capa sai: faróis ou janelas. */
  luzes: { m: THREE.MeshStandardMaterial; apagado: number; aceso: number }[]
  /** Largura vista pela câmera da abertura. */
  vista: number
}

/** Placa Mercosul, a mesma dos carros do Brasil. */
function texturaPlaca(moto: boolean) {
  const [w, h] = moto ? [400, 340] : [512, 166], c = document.createElement('canvas')
  c.width = w; c.height = h
  const x = c.getContext('2d')!
  x.fillStyle = '#f3f3ef'; x.fillRect(0, 0, w, h)
  const faixa = moto ? 74 : 40
  x.fillStyle = '#12358f'; x.fillRect(0, 0, w, faixa)
  x.textAlign = 'center'; x.textBaseline = 'middle'
  x.fillStyle = '#fff'; x.font = `700 ${faixa * 0.62}px Arial, sans-serif`; x.fillText('BRASIL', w / 2, faixa / 2 + 1)
  x.fillStyle = '#111'
  if (moto) { x.font = '700 128px "Arial Narrow", Arial, sans-serif'; x.fillText('QFM', w / 2, 142); x.fillText('4F26', w / 2, 266) }
  else { x.font = '700 112px "Arial Narrow", Arial, sans-serif'; x.fillText('QFM4F26', w / 2, 106, w - 40) }
  x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

type Chapa = { c: [number, number, number]; l: number; a: number; inc: number; frente: boolean }

function pintarEsportivo(m: THREE.MeshPhysicalMaterial) {
  const n = m.name
  m.side = THREE.DoubleSide
  if (n.startsWith('Paint 1')) { m.color.set(0x8d1f16); m.metalness = 0.35; m.roughness = 0.32; m.clearcoat = 1; m.clearcoatRoughness = 0.03 }
  if (n.startsWith('Paint 2')) { m.color.set(0x101614); m.metalness = 0.3; m.roughness = 0.35; m.clearcoat = 1; m.clearcoatRoughness = 0.05 }
  if (n.startsWith('Interior 3')) m.color.set(0xb4641a)
  if (/^(Hardware|Mechanical|Rim1|Rim2|Brake|Disc|Panel Sides|Mirror)$/.test(n)) {
    const claro = n === 'Rim1' || n === 'Disc' || n === 'Mirror'
    m.color.set(claro ? 0x8b8f8d : 0x121514); m.metalness = claro ? 0.9 : 0.4; m.roughness = claro ? 0.3 : 0.45
  }
  if (n === 'Tireside' || n === 'Tiretread') { m.color.set(0x0c0d0d); m.roughness = 0.85; m.metalness = 0 }
  if (n === 'Headlight') m.emissive.set(0xfff1d6)
}

/** Luz de interior: mais forte no teto, com cortina e cômodos diferentes. */
function janelas(m: THREE.MeshPhysicalMaterial, andar: number) {
  m.color.set(0x2a1c0c); m.emissive.set(0xffa94d); m.roughness = 0.12
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSala;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSala = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSala;').replace('#include <emissivemap_fragment>', `
      float larg = vSala.x + vSala.z;
      float comodo = fract(sin(floor(larg * 1.1) * 12.9898 + floor(vSala.y * ${andar.toFixed(3)}) * 78.233) * 43758.5453);
      float teto = smoothstep(0.0, 1.0, fract(vSala.y * ${andar.toFixed(3)}));
      float cortina = 0.82 + 0.18 * sin(larg * 46.0) * step(0.45, comodo);
      totalEmissiveRadiance *= mix(0.16, 0.95, teto) * mix(0.35, 1.0, comodo) * cortina;`)
  }
}

export async function carregarModelo(id: BemId): Promise<Modelo> {
  const { tam, predio } = bens[id]
  const cena = (await carregador.loadAsync(url(id))).scene
  const luzes: Modelo['luzes'] = []
  for (const p of (cena.userData.placas ?? []) as Chapa[]) {
    const l = Math.min(p.l * 0.92, 0.44)
    const chapa = new THREE.Mesh(new THREE.PlaneGeometry(l, l * 0.325), new THREE.MeshStandardMaterial({ map: texturaPlaca(false), roughness: 0.55 }))
    chapa.name = 'placa'
    chapa.position.set(p.c[0], p.c[1], p.c[2] + (p.frente ? 0.02 : -0.02))
    chapa.rotation.set(p.frente ? p.inc : -p.inc, p.frente ? 0 : Math.PI, 0)
    if (!p.frente) chapa.rotation.set(-p.inc, Math.PI, 0)
    cena.add(chapa)
  }
  cena.rotation.y = Math.PI / 2
  const obj = new THREE.Group().add(cena), cx = new THREE.Box3().setFromObject(obj, true), t = cx.getSize(new THREE.Vector3())
  const escala = tam / Math.max(t.x, t.z)
  cena.scale.setScalar(escala)
  cx.setFromObject(obj, true)
  const c = cx.getCenter(new THREE.Vector3())
  cena.position.set(-c.x, -cx.min.y, -c.z)
  obj.updateMatrixWorld(true)

  const pts: number[] = [], v = new THREE.Vector3()
  cena.traverse((o) => {
    const me = o as THREE.Mesh
    if (!me.isMesh || me.name === 'placa') return
    me.castShadow = me.receiveShadow = true
    const m = me.material as THREE.MeshPhysicalMaterial
    if (id === 'esportivo') pintarEsportivo(m)
    if (m.name === 'Glass') {
      m.transmission = 0; m.metalness = 0.1; m.envMapIntensity = 1.5
      if (predio) janelas(m, ((id === 'sobrado' ? 2 : 1) / (t.y * escala)) * 0.98)
      else { m.transparent = true; m.opacity = 0.62; m.color.set(0x07100d); m.roughness = 0.05; m.depthWrite = false; me.castShadow = false }
    }
    if (m.name === 'Headlight') luzes.push({ m, apagado: 0.15, aceso: 5 })
    if (m.name === 'Glass' && predio) luzes.push({ m, apagado: 0, aceso: 1.5 })
    const p = me.geometry.getAttribute('position'), ix = me.geometry.index!
    for (let i = 0; i < ix.count; i++) { v.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(me.matrixWorld); pts.push(v.x, v.y, v.z) }
  })
  return { id, obj, tri: new Float32Array(pts), luzes, vista: (t.x * 0.7 + t.z * 0.72) * escala }
}

/** Versão leve, usada às centenas no galpão. Já vem na posição e no tamanho da cena. */
export async function carregarLonge(id: BemId): Promise<THREE.BufferGeometry> {
  const cena = (await carregador.loadAsync(url(`${id}-longe`))).scene
  cena.rotation.y = Math.PI / 2
  cena.updateMatrixWorld(true)
  let geo!: THREE.BufferGeometry
  cena.traverse((o) => {
    const me = o as THREE.Mesh
    if (!me.isMesh) return
    // Volta para números comuns: a malha vem comprimida em inteiros.
    const p = me.geometry.getAttribute('position'), k = me.geometry.getAttribute('color'), pos = new Float32Array(p.count * 3), cor = new Float32Array(p.count * 3), v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(me.matrixWorld).toArray(pos, i * 3); cor.set([k.getX(i), k.getY(i), k.getZ(i)], i * 3) }
    geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(cor, 3))
    geo.setIndex(me.geometry.index)
  })
  geo.computeBoundingBox()
  const b = geo.boundingBox!, s = bens[id].tam / Math.max(b.max.x - b.min.x, b.max.z - b.min.z)
  geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2).scale(s, s, s)
  return toCreasedNormals(geo, 0.75)
}
