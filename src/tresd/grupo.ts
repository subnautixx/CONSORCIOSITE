import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { amortecer, COR, criarCena, iluminar } from './cena'

export type Grupo = {
  /** Mês em que cada cota sai e qual delas é a da pessoa. */
  sortear: (meses: number[], voce: number) => void
  mes: (m: number) => void
  destruir: () => void
}

const LARG = 0.98
const ALT = 0.64
const PASSO_X = 1.2
const PASSO_Z = 1.12

/** Divisor de n que deixa o tabuleiro no formato da tela, sem fileira incompleta. */
function colunas(n: number, aspecto: number) {
  const ideal = Math.sqrt(n * 0.72 * Math.min(3, Math.max(0.8, aspecto)))
  let melhor = n
  for (let c = 1; c <= n; c++) if (n % c === 0 && Math.abs(c - ideal) < Math.abs(melhor - ideal)) melhor = c
  return melhor
}

/** O grupo como um tabuleiro de cartas deitadas. Contemplada, a carta fica de pé e acende. */
export function criarGrupo(canvas: HTMLCanvasElement, parado: boolean, aoPronto: () => void): Grupo {
  let meses: number[] = []
  let voce = 0
  let mesAtual = 0
  let cols = 20
  let linhas = 10
  let estado = new Float32Array(0)
  let cartas: THREE.InstancedMesh | null = null
  let sujo = true
  let pronto = false
  let mx = 0
  let mxAtual = 0

  const deitada = new THREE.Color(0x2b6b55)
  const acesa = new THREE.Color(COR.ambar)
  const minha = new THREE.Color(COR.papel)
  const cor = new THREE.Color()
  const o = new THREE.Object3D()

  const geometria = new RoundedBoxGeometry(LARG, ALT, 0.09, 3, 0.04)
  geometria.translate(0, ALT / 2, 0)
  const material = new THREE.MeshStandardMaterial({ roughness: 0.55 })

  const enquadrar = (camera: THREE.PerspectiveCamera, aspecto: number) => {
    const l = cols * PASSO_X
    const p = linhas * PASSO_Z
    const meio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const d = Math.max((l * 0.52) / (meio * aspecto), (p * 0.36) / meio) + p * 0.3
    camera.position.set(mxAtual * l * 0.16, d * 0.66, d * 0.75)
    camera.lookAt(0, 0, p * 0.02)
  }

  const cena = criarCena(canvas, {
    aoRedimensionar: enquadrar,
    quadro(dt) {
      let ativo = false
      mxAtual = amortecer(mxAtual, parado ? 0 : mx, 4, dt)
      if (Math.abs(mxAtual - mx) > 0.002 && !parado) ativo = true
      enquadrar(cena.camera, cena.camera.aspect)

      if (cartas) {
        let mudou = sujo
        for (let i = 0; i < estado.length; i++) {
          const alvo = mesAtual >= meses[i] ? 1 : 0
          const antes = estado[i]
          if (antes === alvo && !sujo) continue
          let v = parado ? alvo : amortecer(antes, alvo, 7, dt)
          if (Math.abs(v - alvo) < 0.002) v = alvo
          else ativo = true
          estado[i] = v
          mudou = true
          posicionar(i, v)
        }
        if (mudou) {
          cartas.instanceMatrix.needsUpdate = true
          if (cartas.instanceColor) cartas.instanceColor.needsUpdate = true
          sujo = false
        }
      }
      if (!pronto) { pronto = true; aoPronto() }
      return ativo
    },
  })
  const { scene } = cena
  cena.camera.fov = 26

  const chao = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.42 }))
  chao.rotation.x = -Math.PI / 2
  chao.receiveShadow = true
  scene.add(chao)
  let luzes = new THREE.Group()

  // Marcador que flutua sobre a cota da pessoa.
  const pino = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.52, 4), new THREE.MeshStandardMaterial({ color: COR.papel, roughness: 0.4, flatShading: true }))
  pino.rotation.x = Math.PI
  pino.castShadow = true
  scene.add(pino)

  function posicionar(i: number, v: number) {
    const x = ((i % cols) - (cols - 1) / 2) * PASSO_X
    const z = (Math.floor(i / cols) - (linhas - 1) / 2) * PASSO_Z
    const eu = i === voce
    // O salto no meio do caminho dá peso ao gesto de levantar.
    o.position.set(x, 0.06 + Math.sin(v * Math.PI) * 0.7, z + ALT * 0.4 * (1 - v))
    o.rotation.set(-(Math.PI / 2) * (1 - v), 0, 0)
    o.scale.setScalar(eu ? 1.25 + v * 0.35 : 1)
    o.updateMatrix()
    cartas!.setMatrixAt(i, o.matrix)
    cor.copy(eu ? minha : deitada)
    if (!eu) cor.lerp(acesa, v)
    cartas!.setColorAt(i, cor)
    if (eu) pino.position.set(x, 0.75 + v * 1.0, z + 0.1 * (1 - v))
  }

  const mover = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    mx = ((e.clientX - r.left) / r.width - 0.5) * 2
    cena.acordar()
  }
  const sair = () => { mx = 0; cena.acordar() }
  canvas.addEventListener('pointermove', mover)
  canvas.addEventListener('pointerleave', sair)

  return {
    sortear(novos, eu) {
      if (novos.length !== meses.length) {
        if (cartas) { scene.remove(cartas); cartas.dispose() }
        cartas = new THREE.InstancedMesh(geometria, material, novos.length)
        cartas.castShadow = cartas.receiveShadow = true
        cartas.frustumCulled = false
        scene.add(cartas)
        cols = colunas(novos.length, canvas.clientWidth / canvas.clientHeight || 2)
        linhas = novos.length / cols
        estado = new Float32Array(novos.length)
        scene.remove(luzes)
        luzes = new THREE.Group()
        iluminar(luzes as unknown as THREE.Scene, cols * 0.62, 2.8)
        scene.add(luzes)
      }
      meses = novos
      voce = eu
      sujo = true
      cena.acordar()
    },
    mes(m) { mesAtual = m; cena.acordar() },
    destruir() {
      canvas.removeEventListener('pointermove', mover)
      canvas.removeEventListener('pointerleave', sair)
      cena.destruir()
    },
  }
}
