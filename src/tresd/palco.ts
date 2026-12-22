import * as THREE from 'three'
import type { CategoriaId } from '../config'
import { amortecer, COR, criarCena, iluminar, limpar } from './cena'
import { montar, nivelDe } from './modelos'

export type Palco = {
  mostrar: (id: CategoriaId, credito: number) => void
  progresso: (p: number) => void
  destruir: () => void
}

const RAIO = 3.35
const SEGMENTOS = 240
const LADOS = 10
const ANGULO = -0.62

/** Um prato giratório com o bem em cima. O aro âmbar em volta acompanha o valor da carta. */
export function criarPalco(canvas: HTMLCanvasElement, parado: boolean, aoPronto: () => void): Palco {
  let giro = ANGULO
  let inercia = 0
  let tempo = 0
  let arrastando = false
  let tocado = false
  let alvoAro = 0
  let aroAtual = 0
  let pronto = false

  type Peca = { chave: string; obj: THREE.Group; t: number; saindo: boolean }
  const pecas: Peca[] = []

  const mesa = new THREE.Group()
  const cena = criarCena(canvas, {
    aoRedimensionar(camera, aspecto) {
      // Enquadra o prato inteiro tanto em pé quanto deitado.
      const d = Math.max(12.6, 16.2 / aspecto)
      camera.position.set(0, d * 0.36, d * 0.93)
      camera.lookAt(0, 0.72, 0)
    },
    quadro(dt, lento) {
      let ativo = arrastando
      tempo += dt
      if (!arrastando) {
        giro += inercia * dt
        inercia = amortecer(inercia, 0, 2.6, dt)
        if (Math.abs(inercia) > 0.01) ativo = true
      }
      // Antes do primeiro toque, um balanço lento mostra que a peça é 3D.
      const balanco = parado || lento || tocado ? 0 : Math.sin(tempo * 0.45) * 0.38
      if (!parado && !lento && !tocado) ativo = true
      mesa.rotation.y = giro + balanco

      aroAtual = parado ? alvoAro : amortecer(aroAtual, alvoAro, 9, dt)
      if (Math.abs(aroAtual - alvoAro) > 0.0005) ativo = true
      aro.geometry.setDrawRange(0, Math.round(aroAtual * SEGMENTOS) * LADOS * 6)
      const a = Math.PI / 2 + aroAtual * Math.PI * 2
      pino.position.set(Math.cos(a) * RAIO, 0.04, Math.sin(a) * RAIO)

      for (let i = pecas.length - 1; i >= 0; i--) {
        const p = pecas[i]
        p.t = parado ? 1 : Math.min(1, p.t + dt / (p.saindo ? 0.22 : 0.7))
        if (p.t < 1) ativo = true
        if (p.saindo) {
          p.obj.position.y = -p.t * 0.4
          p.obj.scale.setScalar(p.obj.userData.escala * (1 - p.t))
          if (p.t === 1) { mesa.remove(p.obj); limpar(p.obj); pecas.splice(i, 1) }
        } else {
          // Cai, passa um pouco do ponto e assenta.
          const u = p.t
          const mola = 1 - Math.pow(2, -9 * u) * Math.cos(u * 9)
          p.obj.scale.setScalar(p.obj.userData.escala * (0.6 + 0.4 * mola))
          p.obj.position.y = (1 - Math.min(1, u * 2.4)) ** 2 * 2.2
          p.obj.rotation.y = (1 - mola) * 0.9
        }
      }
      if (!pronto) { pronto = true; aoPronto() }
      return ativo
    },
  })

  const { scene } = cena
  iluminar(scene, 6)
  scene.add(mesa)

  const prato = new THREE.Mesh(
    new THREE.LatheGeometry([[0, -0.34], [2.86, -0.34], [2.94, -0.26], [2.94, -0.08], [2.87, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 96),
    new THREE.MeshStandardMaterial({ color: 0x2d705a, roughness: 0.72 }),
  )
  prato.receiveShadow = prato.castShadow = true
  mesa.add(prato)

  const chao = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.ShadowMaterial({ opacity: 0.3 }))
  chao.rotation.x = -Math.PI / 2
  chao.position.y = -0.345
  chao.receiveShadow = true
  scene.add(chao)

  // Aro do valor: o trilho fica parado enquanto o prato gira.
  const volta = new (class extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, v = new THREE.Vector3()) {
      const a = Math.PI / 2 + t * Math.PI * 2
      return v.set(Math.cos(a) * RAIO, 0, Math.sin(a) * RAIO)
    }
  })()
  const trilho = new THREE.Mesh(new THREE.TubeGeometry(volta, SEGMENTOS, 0.025, 8), new THREE.MeshStandardMaterial({ color: 0x3f8068, roughness: 0.8 }))
  const aro = new THREE.Mesh(
    new THREE.TubeGeometry(volta, SEGMENTOS, 0.06, LADOS),
    new THREE.MeshStandardMaterial({ color: COR.ambar, emissive: COR.ambar, emissiveIntensity: 0.25, roughness: 0.5 }),
  )
  const pino = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 20), new THREE.MeshStandardMaterial({ color: COR.papel, roughness: 0.4 }))
  pino.castShadow = true
  scene.add(trilho, aro, pino)

  // Arrastar gira; o toque vertical continua rolando a página (touch-action: pan-y).
  let ultimo = 0
  let quando = 0
  const baixar = (e: PointerEvent) => {
    if (!tocado) { giro = mesa.rotation.y; tocado = true }
    arrastando = true
    ultimo = e.clientX
    quando = e.timeStamp
    inercia = 0
    canvas.setPointerCapture(e.pointerId)
    cena.acordar()
  }
  const mover = (e: PointerEvent) => {
    if (!arrastando) return
    const d = (e.clientX - ultimo) * 0.0085
    giro += d
    inercia = Math.max(-6, Math.min(6, d / Math.max(0.008, (e.timeStamp - quando) / 1000)))
    ultimo = e.clientX
    quando = e.timeStamp
  }
  const soltar = (e: PointerEvent) => {
    if (parado || e.timeStamp - quando > 80) inercia = 0
    arrastando = false
    cena.acordar()
  }
  canvas.addEventListener('pointerdown', baixar)
  canvas.addEventListener('pointermove', mover)
  canvas.addEventListener('pointerup', soltar)
  canvas.addEventListener('pointercancel', soltar)

  return {
    mostrar(id, credito) {
      const nivel = nivelDe(id, credito)
      const chave = `${id}-${nivel}`
      if (pecas.some((p) => !p.saindo && p.chave === chave)) return
      for (const p of pecas) if (!p.saindo) { p.saindo = true; p.t = 0 }
      const obj = montar(id, nivel)
      obj.userData.escala = obj.scale.x
      mesa.add(obj)
      pecas.push({ chave, obj, t: 0, saindo: false })
      cena.acordar()
    },
    progresso(p) { alvoAro = Math.max(0.004, Math.min(1, p)); cena.acordar() },
    destruir() {
      canvas.removeEventListener('pointerdown', baixar)
      canvas.removeEventListener('pointermove', mover)
      canvas.removeEventListener('pointerup', soltar)
      canvas.removeEventListener('pointercancel', soltar)
      cena.destruir()
    },
  }
}
