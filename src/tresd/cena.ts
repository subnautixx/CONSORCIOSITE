import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const COR = { papel: 0xf4f1ea, tinta: 0x14201b, mata: 0x0f3d2e, mataClara: 0x2a6a52, ambar: 0xf5a524, folha: 0x9fd6b4 }

export type Cena = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  /** Pede quadros até `quadro` devolver false. */
  acordar: () => void
  destruir: () => void
}

type Opcoes = {
  /** Avança a cena. Devolve true enquanto ainda houver movimento. */
  quadro: (dt: number, lento: boolean) => boolean
  aoRedimensionar: (camera: THREE.PerspectiveCamera, aspecto: number) => void
}

/**
 * Base comum das cenas: luz, sombra, tamanho e um laço que só desenha quando a cena está na tela e algo se mexe.
 * Lança erro se o navegador não tiver WebGL; quem chama mostra a alternativa.
 */
export function criarCena(canvas: HTMLCanvasElement, { quadro, aoRedimensionar }: Opcoes): Cena {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  let proporcao = Math.min(devicePixelRatio, 2)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const sala = new RoomEnvironment()
  const ambiente = pmrem.fromScene(sala, 0.04)
  scene.environment = ambiente.texture
  scene.environmentIntensity = 0.34
  sala.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200)

  let id = 0
  let antes = 0
  let naTela = false
  let lento = false
  let medidos = 0
  let soma = 0

  function passo(agora: number) {
    id = 0
    const bruto = antes ? agora - antes : 16
    antes = agora
    // Aparelho fraco: baixa a resolução e desliga o movimento contínuo.
    if (!lento && medidos < 40) {
      medidos++
      if (medidos > 10) soma += bruto
      if (medidos === 40 && soma / 30 > 45) {
        lento = true
        proporcao = 1
        medir()
      }
    }
    const continua = quadro(Math.min(bruto, 50) / 1000, lento)
    renderer.render(scene, camera)
    if (continua) acordar()
    else antes = 0
  }
  function acordar() {
    if (!id && naTela && !document.hidden) id = requestAnimationFrame(passo)
  }
  function medir() {
    const { clientWidth: l, clientHeight: a } = canvas
    if (!l || !a) return
    renderer.setPixelRatio(proporcao)
    renderer.setSize(l, a, false)
    camera.aspect = l / a
    aoRedimensionar(camera, l / a)
    camera.updateProjectionMatrix()
    acordar()
  }

  const tamanho = new ResizeObserver(medir)
  tamanho.observe(canvas)
  const visao = new IntersectionObserver(([e]) => { naTela = e.isIntersecting; antes = 0; acordar() }, { rootMargin: '80px' })
  visao.observe(canvas)
  const aba = () => { antes = 0; acordar() }
  document.addEventListener('visibilitychange', aba)

  return {
    scene, camera, renderer, acordar,
    destruir() {
      cancelAnimationFrame(id)
      naTela = false
      tamanho.disconnect()
      visao.disconnect()
      document.removeEventListener('visibilitychange', aba)
      limpar(scene)
      ambiente.dispose()
      renderer.dispose()
    },
  }
}

/** Libera geometrias, materiais e texturas de um objeto que saiu de cena. */
export function limpar(raiz: THREE.Object3D) {
  raiz.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    o.geometry.dispose()
    for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.dispose() }
  })
}

/** Luz principal quente com sombra e contraluz fria. */
export function iluminar(scene: THREE.Scene, alcance: number, forca = 2.6) {
  const sol = new THREE.DirectionalLight(0xffe6c8, forca)
  sol.position.set(alcance * 0.7, alcance * 1.5, alcance * 0.9)
  sol.castShadow = true
  sol.shadow.mapSize.set(2048, 2048)
  sol.shadow.radius = 5
  sol.shadow.bias = -0.0004
  sol.shadow.normalBias = 0.03
  const c = sol.shadow.camera
  c.left = c.bottom = -alcance
  c.right = c.top = alcance
  c.far = alcance * 5
  const contra = new THREE.DirectionalLight(0xbfe3d2, 1.3)
  contra.position.set(-alcance, alcance * 0.8, -alcance)
  scene.add(sol, sol.target, contra)
}

/** Aproxima um valor do alvo de forma independente da taxa de quadros. */
export const amortecer = (v: number, alvo: number, ritmo: number, dt: number) => alvo + (v - alvo) * Math.exp(-ritmo * dt)
