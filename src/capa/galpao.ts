import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { bens, type BemId } from './bens'
import { carregarLonge, carregarModelo, type Modelo } from './modelo'
import { criarGrupo } from './grupo'
import type { Pedido, Resposta } from './trabalhador'
import Trabalhador from './trabalhador?worker&inline'

/** Cada trecho da página com `data-cena` aponta para uma destas vistas. */
export type Vista = 'abertura' | 'grupo' | 'caixa' | 'mes' | 'lance' | 'vez' | 'carta' | 'depois' | 'sorteio' | 'comparar' | 'final'
export type Estado = 'coberto' | 'puxando' | 'livre'

type Pose = {
  ang: number; lon: number; h: number; alvo: [number, number, number]
  /** Deslocamento da imagem na tela (fração da largura e da altura): abre espaço para o texto. */
  tela: [number, number]
  /** Acréscimo de distância e deslocamento na tela em pé. */
  pe: { lon: number; tela: [number, number]; h?: number }
  grupo?: number; comparar?: number; capa: 'sobre' | 'fora' | 'solta'; pulso?: boolean
}
const POSES: Record<Vista, Pose> = {
  abertura: { ang: 0.72, lon: 12.4, h: 2.5, alvo: [0, 1.1, 0], tela: [0.17, -0.05], pe: { lon: 1.42, tela: [0, -0.1] }, capa: 'solta' },
  grupo: { ang: 0.86, lon: 46, h: 21, alvo: [0, 0, 0], tela: [0.14, 0.02], pe: { lon: 1.2, tela: [0, -0.16] }, grupo: 1, capa: 'sobre' },
  caixa: { ang: 1.0, lon: 40, h: 24, alvo: [0, 0, 0], tela: [-0.14, 0.02], pe: { lon: 1.2, tela: [0, -0.16] }, grupo: 1, capa: 'sobre', pulso: true },
  mes: { ang: 0.7, lon: 42, h: 17, alvo: [0, 0.5, 0], tela: [0.14, 0], pe: { lon: 1.25, tela: [0, -0.16] }, grupo: 1, capa: 'sobre' },
  lance: { ang: 0.5, lon: 24, h: 9, alvo: [0, 0.8, 0], tela: [-0.16, 0], pe: { lon: 1.3, tela: [0, -0.18] }, grupo: 1, capa: 'sobre' },
  vez: { ang: 0.8, lon: 10.2, h: 2.0, alvo: [0, 1, 0], tela: [0.19, 0.0], pe: { lon: 1.25, tela: [0, -0.2] }, capa: 'fora' },
  carta: { ang: 1.3, lon: 9, h: 1.5, alvo: [0, 0.9, 0], tela: [-0.2, 0.02], pe: { lon: 1.1, tela: [0, -0.2] }, capa: 'fora' },
  depois: { ang: 0.2, lon: 10.6, h: 2.4, alvo: [0, 0.9, 0], tela: [0.2, 0.02], pe: { lon: 1.4, tela: [0, -0.2] }, capa: 'fora' },
  sorteio: { ang: 0.82, lon: 52, h: 32, alvo: [0, 0, 0], tela: [0.16, 0.0], pe: { lon: 1.15, tela: [0, -0.2] }, grupo: 1, capa: 'sobre' },
  comparar: { ang: Math.PI / 2, lon: 21, h: 11.5, alvo: [4.6, 0, -3], tela: [0.22, 0.01], pe: { lon: 1.95, tela: [0, -0.24] }, comparar: 1, capa: 'sobre' },
  final: { ang: 0.62, lon: 12.2, h: 2.0, alvo: [0, 1.1, 0], tela: [0.2, 0], pe: { lon: 1.42, tela: [0, -0.22] }, capa: 'solta' },
}

const FUNDO = 0x07130e
const LARG = 9.3, PROF = 6.7
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export type Galpao = {
  bem(id: BemId): void
  contas(consorcio: number, valor: number, financiamento: number): void
  sortear(meses: number[], voce: number): void
  mes(n: number): void
  puxar(): void
  cobrir(): void
  destruir(): void
}

export function criarGalpao(tela: HTMLCanvasElement, parado: boolean, ouvir: { estado: (e: Estado) => void; pronto: () => void; falhou: () => void }): Galpao {
  const pequeno = Math.min(innerWidth, innerHeight) < 600
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' })
  let nitidez = Math.min(devicePixelRatio, pequeno ? 1.75 : 2)
  renderer.setPixelRatio(nitidez)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(FUNDO)
  const nevoa = (scene.fog = new THREE.Fog(FUNDO, 13, 30))
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 400)

  // Estúdio: calhas de luz no teto, que também aparecem refletidas na lataria.
  const estudio = new THREE.Scene()
  estudio.background = new THREE.Color(0x060c09)
  const calha = (cor: number, forca: number, t: [number, number, number], p: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...t), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca) }))
    m.position.set(...p)
    estudio.add(m)
  }
  for (const z of [-3.2, 0, 3.2]) calha(0xfff3dc, 9, [12, 0.1, 0.55], [0, 5, z])
  calha(0xa9d8c2, 3, [0.1, 2.4, 9], [-9, 2.4, 0])
  calha(0xffcf8a, 2.2, [9, 1.5, 0.1], [2, 1.6, 9])
  const pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(estudio, 0.015).texture
  scene.environmentIntensity = 0.5
  pm.dispose()

  const foco = new THREE.SpotLight(0xffe7c4, 260, 0, 0.62, 0.75, 2)
  foco.position.set(-3.4, 8.2, 2.2)
  foco.castShadow = true
  foco.shadow.mapSize.set(pequeno ? 1024 : 2048, pequeno ? 1024 : 2048)
  foco.shadow.bias = -0.0012
  foco.shadow.normalBias = 0.07
  foco.shadow.radius = 5
  foco.shadow.camera.near = 3
  foco.shadow.camera.far = 16
  const contra = new THREE.SpotLight(0x9fe0c4, 150, 0, 0.8, 1, 2)
  contra.position.set(-5, 4.2, -6.5)
  // Segundo lugar, usado só na comparação com o financiamento.
  const foco2 = new THREE.SpotLight(0xffe7c4, 0, 0, 0.6, 0.8, 2)
  foco2.position.set(1, 9, -4.2)
  foco2.target.position.set(0.6, 0, -6.2)
  const geral = new THREE.DirectionalLight(0xffe9cc, 0)
  geral.position.set(-20, 40, 12)
  // Luz de vitrine: sobe quando o bem aparece, para a pintura não sumir no escuro.
  const vitrine = new THREE.DirectionalLight(0xfff4e2, 0)
  vitrine.position.set(7, 5, 8)
  scene.add(vitrine, foco, foco.target, contra, contra.target, foco2, foco2.target, geral)

  // Piso polido: espelho escurecido por uma camada fosca.
  const lado = pequeno ? 512 : 1024
  const espelho = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: lado, textureHeight: lado, color: 0x8a8a8a, multisample: 4 })
  espelho.rotation.x = -Math.PI / 2
  espelho.position.y = -0.012
  const matPiso = new THREE.MeshStandardMaterial({ color: 0x1d3a2e, roughness: 0.75, transparent: true, opacity: 0.8, envMapIntensity: 0.25 })
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), matPiso)
  piso.rotation.x = -Math.PI / 2
  piso.receiveShadow = true
  scene.add(espelho, piso)

  // O pano.
  const [NX, NZ] = pequeno ? [70, 51] : [92, 67]
  const geo = new THREE.BufferGeometry()
  const aP = new THREE.BufferAttribute(new Float32Array(NX * NZ * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const aN = new THREE.BufferAttribute(new Float32Array(NX * NZ * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const uv = new Float32Array(NX * NZ * 2), idx: number[] = []
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    uv.set([(i / (NX - 1)) * LARG, (j / (NZ - 1)) * PROF], (j * NX + i) * 2)
    if (i < NX - 1 && j < NZ - 1) { const k = j * NX + i; idx.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1) }
  }
  geo.setAttribute('position', aP)
  geo.setAttribute('normal', aN)
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60)
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  const c2 = cv.getContext('2d')!
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = 128 + ((x + y * 3) % 8 < 4 ? 26 : -26) + Math.random() * 24 - 12; c2.fillStyle = `rgb(${v},${v},${v})`; c2.fillRect(x, y, 1, 1) }
  const trama = new THREE.CanvasTexture(cv)
  trama.wrapS = trama.wrapT = THREE.RepeatWrapping
  trama.repeat.set(5, 5)
  trama.anisotropy = 8
  const tecido = new THREE.MeshPhysicalMaterial({ color: 0xe58c0c, roughness: 0.5, side: THREE.DoubleSide, sheen: 0.45, sheenRoughness: 0.5, sheenColor: 0xffc976, specularIntensity: 0.55, bumpMap: trama, bumpScale: 0.2, envMapIntensity: 0.8 })
  const malha = new THREE.Mesh(geo, tecido)
  malha.castShadow = malha.receiveShadow = true
  malha.frustumCulled = false
  malha.visible = false
  scene.add(malha)

  // Faixas de tecido da comparação: o comprimento é o total pago.
  const comparacao = new THREE.Group()
  comparacao.visible = false
  scene.add(comparacao)
  const faixa = (cor: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 2), new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color(cor), sheenRoughness: 0.5, bumpMap: trama, bumpScale: 0.2 }))
    m.position.set(0, 0.015, z)
    m.receiveShadow = true
    comparacao.add(m)
    return m
  }
  const Z2 = -6.2
  const f1 = faixa(0xe58c0c, 0), f1b = faixa(0xf7d9a0, 0), f2 = faixa(0xe58c0c, Z2), f2b = faixa(0x8c1c13, Z2)
  const rolo = (cor: number, z: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2, 24), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6 })); m.rotation.x = Math.PI / 2; m.position.set(0, 0.17, z); m.castShadow = true; comparacao.add(m); return m }
  const r1 = rolo(0xf7d9a0, 0), r2 = rolo(0x8c1c13, Z2)
  let conta = { c: 1, v: 1, f: 1 }
  const estender = (t: number) => {
    const maior = Math.max(conta.c, conta.f), L = 7.2, x0 = 3.1
    const por = (a: THREE.Mesh, b: THREE.Mesh, r: THREE.Mesh, total: number) => {
      const lt = (total / maior) * L * t, lv = Math.min(lt, (conta.v / maior) * L)
      a.scale.x = Math.max(0.001, lv); a.position.x = x0 + lv / 2
      b.scale.x = Math.max(0.001, lt - lv); b.position.x = x0 + lv + (lt - lv) / 2; b.visible = lt - lv > 0.01
      const s = 1.25 - 0.75 * t
      r.position.x = x0 + lt; r.scale.set(s, 1, s); r.position.y = 0.17 * s; r.rotation.y = lt * 3
    }
    por(f1, f1b, r1, conta.c); por(f2, f2b, r2, conta.f)
  }
  let gemeo: THREE.Object3D | null = null

  const grupo = criarGrupo(scene)

  // ---- capa ----
  const pano = new Trabalhador() as Worker
  const pedir = (m: Pedido, t: Transferable[] = []) => pano.postMessage(m, t)
  pedir({ t: 'criar', nx: NX, nz: NZ, larg: LARG, prof: PROF, sub: pequeno ? 6 : 7 })
  const modelos = new Map<BemId, Modelo & { alto: number }>()
  const medidas = new Map<BemId, (alto: number) => void>()
  const longes = new Map<BemId, THREE.BufferGeometry>()
  let atual: (Modelo & { alto: number }) | null = null
  let estado: Estado = 'coberto', ocupado = false, trocando = false, agito = 1, quieto = 0, desde = 0, sobra = 0, gravada = false
  let vivo = true, primeira = true
  const posMao = new THREE.Vector3(), alvoMao = new THREE.Vector3(), inicioMao = new THREE.Vector3()
  let pendente = false
  let segurando = false, arrasta = false, curva: THREE.CatmullRomCurve3 | null = null, tPuxa = 0, luz = 0, girando = 0, giro = 0

  const mudar = (e: Estado) => { if (estado !== e) { estado = e; ouvir.estado(e) } }
  const gravar = () => { grupo.gravar(aP.array as Float32Array, aN.array as Float32Array, NX, NZ, pequeno ? 5 : 4); gravada = true }

  pano.onmessage = ({ data: m }: MessageEvent<Resposta>) => {
    if (m.t === 'medida') { medidas.get(m.id as BemId)?.(m.alto); medidas.delete(m.id as BemId); return }
    ocupado = false
    aP.array.set(m.pos); aN.array.set(m.nor)
    aP.needsUpdate = aN.needsUpdate = true
    trocando = m.trocando
    if (!trocando && pendente) puxar()
    agito = m.agito
    acordar()
  }

  async function obter(id: BemId) {
    const pronto = modelos.get(id)
    if (pronto) return pronto
    const [m, longe] = await Promise.all([carregarModelo(id), carregarLonge(id)])
    longes.set(id, longe)
    const medida = new Promise<number>((ok) => medidas.set(id, ok))
    pedir({ t: 'medir', id, tri: m.tri }, [m.tri.buffer])
    const completo = { ...m, alto: await medida }
    modelos.set(id, completo)
    return completo
  }

  let pedidoBem = 0, querido: BemId | null = null
  async function trocar(id: BemId) {
    if (querido === id) return
    querido = id
    const meu = ++pedidoBem
    try {
      const m = await obter(id)
      if (!vivo || meu !== pedidoBem) return
      if (atual) scene.remove(atual.obj)
      atual = m
      m.obj.rotation.y = giro = 0
      scene.add(m.obj)
      if (gemeo) comparacao.remove(gemeo)
      gemeo = m.obj.clone()
      gemeo.position.set(0, 0, Z2)
      gemeo.visible = true
      comparacao.add(gemeo)
      grupo.bem(id, longes.get(id)!)
      vestir(estado === 'coberto' && !primeira)
      if (primeira) { primeira = false; ouvir.pronto() }
    } catch (e) {
      if (vivo && primeira) ouvir.falhou()
      else console.error(e)
    }
  }

  /** Põe a capa sobre o bem atual. `emCima`: a capa já está lá, então só levanta e cai de novo. */
  function vestir(emCima: boolean) {
    if (!atual) return
    segurando = arrasta = pendente = false
    curva = null
    atual.obj.visible = !emCima && !parado
    pedir({ t: 'cobrir', id: atual.id, folha: bens[atual.id].folha, suave: emCima, assentar: parado ? 200 : undefined })
    ocupado = true
    malha.visible = true
    gravada = false
    quieto = desde = 0
    agito = 1
    mudar('coberto')
    acordar()
  }

  function puxar() {
    if (estado !== 'coberto' || !atual) return
    if (trocando) { pendente = true; return }
    pendente = false
    atual.obj.visible = true
    desde = 0
    if (parado) { malha.visible = false; mudar('livre'); acordar(); return }
    if (!gravada) gravar()
    if (!segurando) {
      // Barra da frente, no meio.
      const k = (NX - 1 + Math.floor(NZ * 0.5) * NX) * 3
      segurar(new THREE.Vector3(aP.array[k], aP.array[k + 1], aP.array[k + 2]), 1.15)
    }
    const p = posMao.clone(), alto = atual.alto, pts = [p]
    if (p.x > 1) pts.push(new THREE.Vector3(Math.max(2.3, p.x * 0.85), alto + 0.7, p.z * 0.6))
    pts.push(new THREE.Vector3(-0.6, alto + 1.7, p.z * 0.3), new THREE.Vector3(-5.5, alto + 1.5, -1.2), new THREE.Vector3(-13, alto + 0.4, -4), new THREE.Vector3(-21, 0.6, -7))
    curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    tPuxa = 0
    arrasta = false
    mudar('puxando')
    acordar()
  }
  function segurar(p: THREE.Vector3, raio: number) {
    pedir({ t: 'segurar', x: p.x, y: p.y, z: p.z, raio })
    posMao.copy(p); alvoMao.copy(p); inicioMao.copy(p)
    segurando = true
  }
  const largar = () => { if (segurando) pedir({ t: 'soltar' }); segurando = arrasta = false }

  // ---- gestos ----
  const raio = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9), plano = new THREE.Plane(), v = new THREE.Vector3()
  const mirar = (e: PointerEvent) => { const r = tela.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); raio.setFromCamera(mouse, camera) }
  // O cenário fica atrás do texto: só conta o toque que não caiu em um controle.
  const livre = (e: Event) => !(e.target as Element).closest?.('a,button,input,select,summary,label,dialog,header,[data-solido]')
  let ax = 0, ay = 0, espera: { x: number; y: number; ponto: THREE.Vector3 | null } | null = null
  const aoDescer = (e: PointerEvent) => {
    if (!livre(e) || !(vistaAtual === 'abertura' || vistaAtual === 'final') || !atual || parado) return
    mirar(e)
    ax = e.clientX; ay = e.clientY
    const h = raio.intersectObject(estado === 'coberto' ? malha : atual.obj, true)[0]
    if (!h) return
    if (estado === 'coberto' && trocando) return
    espera = { x: e.clientX, y: e.clientY, ponto: estado === 'coberto' ? h.point.clone() : null }
    if (e.pointerType === 'mouse') { e.preventDefault(); if (espera.ponto) agarrar(espera.ponto) }
  }
  const agarrar = (p: THREE.Vector3) => {
    segurar(p, 0.42)
    plano.setFromNormalAndCoplanarPoint(camera.getWorldDirection(v).negate(), p)
    arrasta = true
    atual!.obj.visible = true
  }
  const aoMover = (e: PointerEvent) => {
    const dx = e.clientX - ax, dy = e.clientY - ay, forca = Math.min(1, Math.hypot(dx, dy) / 40)
    ax = e.clientX; ay = e.clientY
    mirar(e)
    if (espera && !arrasta && espera.ponto && Math.abs(e.clientX - espera.x) > 10) agarrar(espera.ponto)
    if (arrasta) { if (raio.ray.intersectPlane(plano, v)) alvoMao.copy(v); acordar(); return }
    if (espera && !espera.ponto && estado === 'livre') { girando = dx * 0.008; giro += girando; acordar(); return }
    if (e.pointerType === 'touch') return
    if (vistaAtual && !parado) acordar()
    if (estado !== 'coberto' || !vistaAtual || POSES[vistaAtual].grupo || forca < 0.02 || !livre(e)) return
    const h = raio.intersectObject(malha)[0]
    if (!h) return
    pedir({ t: 'rajada', x: h.point.x, y: h.point.y, z: h.point.z, dx: raio.ray.direction.x, dz: raio.ray.direction.z, forca })
    quieto = 0
    agito = 1
  }
  const aoSubir = () => { espera = null; if (arrasta) { largar(); quieto = 0; agito = 1 } }
  addEventListener('pointerdown', aoDescer)
  addEventListener('pointermove', aoMover, { passive: true })
  addEventListener('pointerup', aoSubir)
  addEventListener('pointercancel', aoSubir)

  // ---- rolagem ----
  let trechos: { vista: Vista; topo: number; base: number }[] = []
  const medir = () => {
    trechos = [...document.querySelectorAll<HTMLElement>('[data-cena]')].map((el) => { const r = el.getBoundingClientRect(); return { vista: el.dataset.cena as Vista, topo: r.top + scrollY, base: r.bottom + scrollY } })
    acordar()
  }
  const enquadrar = () => {
    // A barra do navegador do celular some e volta: só refaz a tela quando a largura muda ou o salto é grande.
    const w = innerWidth, h = tela.clientHeight || innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    medir()
  }
  const olho = new ResizeObserver(medir)
  olho.observe(document.body)
  const aoRolar = () => acordar()
  addEventListener('resize', enquadrar)
  addEventListener('scroll', aoRolar, { passive: true })

  type Quadro = { ang: number; lon: number; h: number; x: number; y: number; z: number; sx: number; sy: number; grupo: number; comparar: number }
  const cam: Quadro = { ang: 0, lon: 0, h: 0, x: 0, y: 0, z: 0, sx: 0, sy: 0, grupo: 0, comparar: 0 }
  const chaves = Object.keys(cam) as (keyof Quadro)[]
  let vistaAtual: Vista | null = null, comecou = false
  const quadroDe = (p: Pose): Quadro => {
    const pe = camera.aspect < 0.85
    // Bens largos pedem um passo atrás na tela em pé.
    const folga = pe && !p.grupo && !p.comparar && atual ? Math.max(0, atual.vista - 4.3) * 1.9 / camera.aspect : 0
    const [sx, sy] = pe ? p.pe.tela : p.tela
    const estreita = pe ? p.pe.lon * Math.max(1, 0.5 / camera.aspect) * (p.grupo || p.comparar ? 1 : 1.35) : Math.max(1, 1.45 / camera.aspect)
    return { ang: p.ang, lon: p.lon * estreita + folga, h: p.h * (pe && (p.grupo || p.comparar) ? 1.35 : 1), x: p.alvo[0], y: p.alvo[1], z: p.alvo[2], sx, sy, grupo: p.grupo ?? 0, comparar: p.comparar ?? 0 }
  }
  /** Onde a câmera deve estar para a posição atual da rolagem. Nulo quando nenhum trecho está à vista. */
  function destino(): Quadro | null {
    const y = scrollY, H = innerHeight, meio = y + H / 2
    if (!trechos.some((t) => t.base > y && t.topo < y + H)) { vistaAtual = null; return null }
    const centro = (t: (typeof trechos)[number]) => Math.min(t.base - H / 2, Math.max(t.topo + H / 2, meio))
    let a = trechos[0], b = a, k = 0
    for (let i = 0; i < trechos.length; i++) {
      const t = trechos[i]
      if (meio >= t.topo) { a = b = t; k = 0; const p = trechos[i + 1]; if (p && meio > centro(t)) { b = p; k = suave(0.2, 0.8, (meio - centro(t)) / Math.max(1, centro(p) - centro(t))) } }
    }
    const nova = k > 0.5 ? b.vista : a.vista
    if (nova !== vistaAtual) {
      const antes = vistaAtual
      vistaAtual = nova
      const quer = POSES[nova].capa
      if (quer === 'fora' && estado === 'coberto') puxar()
      else if (quer === 'sobre' && estado !== 'coberto') vestir(false)
      else if (quer === 'solta' && antes && estado !== 'coberto') vestir(false)
    }
    const A = quadroDe(POSES[a.vista]), B = quadroDe(POSES[b.vista])
    for (const c of chaves) A[c] += (B[c] - A[c]) * k
    return A
  }

  // ---- laço ----
  let pedidoQuadro = 0, antes = 0, tempo = 0, mesAlvo = 0, mesVisto = 0, onda = 0, abre = 0
  let lentos = 0, contados = 0, nivel = 0
  // Endereço com #teste: o tempo só anda quando o teste manda, para conferir a cena quadro a quadro.
  const manual = location.hash === '#teste'
  let desenhar = true
  function acordar() { if (!manual && !pedidoQuadro && vivo) pedidoQuadro = requestAnimationFrame(laco) }

  function qualidade(dt: number) {
    if (dt > 0.2) return
    contados++
    if (dt > 0.03) lentos++
    if (contados < 45) return
    if (lentos > 24 && nivel < 4) {
      nivel++
      if (nivel === 1 || nivel === 3) { nitidez = Math.max(0.8, nitidez * 0.72); renderer.setPixelRatio(nitidez); enquadrar() }
      if (nivel === 2) espelho.visible = false
      if (nivel === 4) { foco.castShadow = false }
    }
    contados = lentos = 0
  }

  function laco(agora: number) {
    pedidoQuadro = 0
    const dt = antes ? Math.min(0.05, (agora - antes) / 1000) : 0.016
    if (antes) qualidade((agora - antes) / 1000)
    antes = agora
    const mexe = quadro(dt)
    if (mexe) acordar()
    else antes = 0
  }

  function quadro(dt: number): boolean {
    const alvo = destino()
    if (!alvo) return false
    tempo += dt
    desde += dt
    let mexe = false

    // Câmera.
    const rapidez = parado || !comecou ? 1 : 1 - Math.exp(-5.5 * dt)
    comecou = true
    for (const c of chaves) { const d = alvo[c] - cam[c]; cam[c] += d * rapidez; if (Math.abs(d) > 0.002 * (1 + Math.abs(alvo[c]))) mexe = true }
    const px = Math.abs(mouse.x) > 1 || parado ? 0 : mouse.x
    const ang = cam.ang - px * 0.05
    camera.position.set(cam.x + Math.sin(ang) * cam.lon, cam.h, cam.z + Math.cos(ang) * cam.lon)
    camera.lookAt(cam.x, cam.y, cam.z)
    const w = innerWidth, h = tela.clientHeight || innerHeight
    camera.setViewOffset(w, h, -cam.sx * w, -cam.sy * h, w, h)
    const longe = Math.hypot(cam.lon, cam.h)
    nevoa.near = longe + 2 + cam.grupo * 25
    nevoa.far = longe + 19 + cam.grupo * 85

    // Luzes do galpão, acendendo a partir do centro.
    const ondaAlvo = vistaAtual && POSES[vistaAtual].grupo ? 130 : 0
    if (parado) onda = ondaAlvo
    else if (onda !== ondaAlvo) { onda = ondaAlvo > onda ? Math.min(ondaAlvo, onda + dt * 62) : Math.max(ondaAlvo, onda - dt * 190); mexe = true }
    grupo.onda.value = onda
    grupo.visivel = onda > 1 && gravada
    const claro = Math.min(1, onda / 50)
    geral.intensity = claro * 1.7
    // De longe o reflexo não aparece, e desenhar o galpão duas vezes custa caro.
    espelho.visible = nivel < 2 && cam.grupo < 0.15
    matPiso.opacity = espelho.visible ? 0.8 + cam.grupo * 1.3 : 1
    if (vistaAtual && POSES[vistaAtual].pulso && !parado) { grupo.pulso.value = 70 - ((tempo * 26) % 78); mexe = true } else grupo.pulso.value = -30
    if (mesVisto !== mesAlvo) {
      const d = mesAlvo - mesVisto
      mesVisto = parado || Math.abs(d) < 0.01 ? mesAlvo : mesVisto + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(1.6, Math.abs(d) * 5))
      grupo.mes(mesVisto)
      mexe = true
    }

    // Comparação.
    comparacao.visible = cam.comparar > 0.03
    foco2.intensity = cam.comparar * 420
    if (comparacao.visible) {
      const a = cam.comparar > 0.6 ? 1 : 0
      if (abre !== a) { abre = parado ? a : a > abre ? Math.min(1, abre + dt / 1.5) : Math.max(0, abre - dt / 0.5); mexe = true }
      estender(suave(0, 1, abre))
    }

    // Mão.
    if (arrasta) {
      v.copy(alvoMao).sub(posMao)
      const l = v.length(), max = 9.6 * dt
      if (l > max) v.multiplyScalar(max / l)
      posMao.add(v)
      if (posMao.distanceTo(inicioMao) > 2.1) puxar()
    } else if (curva) {
      tPuxa = Math.min(1, tPuxa + dt / 2.1)
      curva.getPointAt(tPuxa * tPuxa * (1.6 - 0.6 * tPuxa), posMao)
      if (tPuxa === 1) { largar(); curva = null; malha.visible = false; mudar('livre') }
    }

    // Pano.
    const ativo = malha.visible && !parado && (segurando || trocando || agito > 0.05 || quieto < 1.2)
    if (ativo) {
      quieto = agito > 0.12 || trocando || segurando ? 0 : quieto + dt
      sobra = Math.min(sobra + dt, 3 / 60)
      const n = Math.floor(sobra * 60)
      if (!ocupado && n > 0) {
        sobra -= n / 60
        ocupado = true
        const mao: [number, number, number] | null = segurando ? [posMao.x, posMao.y, posMao.z] : null
        pedir({ t: 'passo', n, mao, aperto: curva ? 1 - 0.45 * Math.min(1, tPuxa * 2.5) : 1, atrito: curva ? 0.004 : arrasta ? 0.06 : 0.1, vento: 0 })
      }
      mexe = true
    }
    if (malha.visible && !gravada && (!ativo || (desde > 1.8 && estado === 'coberto' && !trocando && !segurando))) gravar()
    else if (malha.visible && !ativo && quieto < 9 && estado === 'coberto') { quieto = 9; gravar() }
    if (atual && estado === 'coberto' && !arrasta && (desde > 1 || trocando)) atual.obj.visible = false

    // Com o bem à mostra, os faróis (ou as janelas) acendem em duas piscadas.
    if (atual) {
      const t = estado === 'coberto' ? -1 : desde - 1, a = t < 0 ? 0 : t < 0.08 ? 1 : t < 0.18 ? 0.1 : 1
      const novo = parado ? (estado === 'coberto' ? 0 : 1) : luz + (a - luz) * (1 - Math.exp(-28 * dt))
      if (Math.abs(novo - luz) > 0.001 || (t > 0 && t < 0.4)) mexe = true
      luz = novo
      vitrine.intensity = luz * 1.5
      scene.environmentIntensity = 0.5 + luz * 0.55
      const forte = Math.max(luz, comparacao.visible ? 0.7 : 0)
      for (const f of atual.luzes) f.m.emissiveIntensity = f.apagado + forte * (f.aceso - f.apagado)
      if (!espera) { girando *= Math.exp(-4 * dt); if (Math.abs(girando) > 0.0005) { giro += girando; mexe = true } }
      if (estado === 'coberto') giro = 0
      atual.obj.rotation.y = giro
    }
    if (estado === 'puxando') mexe = true
    camera.updateProjectionMatrix()
    if (desenhar) renderer.render(scene, camera)
    return mexe
  }

  if (manual) Object.assign(window, {
    trocarBem: trocar, puxarCapa: puxar,
    async avancar(segundos: number) {
      desenhar = false
      for (let i = 0; i < segundos * 60; i++) { quadro(1 / 60); while (ocupado) await new Promise((r) => setTimeout(r)) }
      desenhar = true
      quadro(1 / 60)
      return { vista: vistaAtual, estado, triangulos: renderer.info.render.triangles, desenhos: renderer.info.render.calls }
    },
  })

  enquadrar()
  document.fonts?.ready.then(medir)
  const perdeu = (e: Event) => { e.preventDefault(); ouvir.falhou() }
  tela.addEventListener('webglcontextlost', perdeu)

  return {
    bem: trocar,
    contas(c, valor, f) { conta = { c, v: valor, f }; acordar() },
    sortear(m, eu) { grupo.sortear(m, eu); acordar() },
    mes(n) { mesAlvo = n; acordar() },
    puxar,
    cobrir() { if (estado !== 'coberto') vestir(false) },
    destruir() {
      vivo = false
      cancelAnimationFrame(pedidoQuadro)
      olho.disconnect()
      removeEventListener('resize', enquadrar)
      removeEventListener('scroll', aoRolar)
      removeEventListener('pointerdown', aoDescer)
      removeEventListener('pointermove', aoMover)
      removeEventListener('pointerup', aoSubir)
      removeEventListener('pointercancel', aoSubir)
      tela.removeEventListener('webglcontextlost', perdeu)
      pano.terminate()
      renderer.dispose()
    },
  }
}
