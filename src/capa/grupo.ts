import * as THREE from 'three'
import type { BemId } from './bens'

const MAX = 560
const CORES = [0xe8e6df, 0xc3c7c8, 0x2b2f2f, 0x6a7072, 0x7a1d15, 0x1f3b5c, 0xe8e6df, 0x3a3d3c]

/**
 * O galpão: cada capa é uma cota do grupo. Quando a cota é contemplada, a capa voa e o bem aparece.
 * As capas usam a forma que o pano de verdade tomou, gravada uma vez e repetida.
 */
export function criarGrupo(scene: THREE.Scene) {
  const onda = { value: 0 }, pulso = { value: -1 }
  const comLuz = (m: THREE.MeshStandardMaterial, brilha: boolean) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uOnda = onda
      s.uniforms.uPulso = pulso
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLonge;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvLonge = length(instanceMatrix[3].xz);\n#endif')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLonge;\nuniform float uOnda;\nuniform float uPulso;')
        .replace('#include <opaque_fragment>', `
          outgoingLight *= smoothstep(vLonge - 1.0, vLonge + 9.0, uOnda);
          ${brilha ? 'outgoingLight += vec3(0.95, 0.5, 0.08) * smoothstep(7.0, 0.0, abs(vLonge - uPulso)) * step(0.0, uPulso) * 0.55;' : ''}
          #include <opaque_fragment>`)
    }
    return m
  }
  const capas = new THREE.InstancedMesh(new THREE.BufferGeometry(), comLuz(new THREE.MeshStandardMaterial({ color: 0x3f7a62, roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.7 }), true), MAX)
  const carros = new THREE.InstancedMesh(new THREE.BufferGeometry(), comLuz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15, envMapIntensity: 1.1 }), false), MAX)
  for (const m of [capas, carros]) { m.frustumCulled = false; m.visible = false; m.count = 0; scene.add(m) }
  const cor = new THREE.Color()
  for (let i = 0; i < MAX; i++) carros.setColorAt(i, cor.set(CORES[(i * 7 + (i >> 3)) % CORES.length]))

  let lugares: [number, number][] = [], meses: number[] = [], voce = 0, mes = 0, bem: BemId | null = null, temCapa = false
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3()

  function dispor(n: number) {
    // Quarteirão em volta da sua vaga, que fica no centro.
    const todos: [number, number, number][] = [], dx = 8.2, dz = 6.1, r = 22
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i || j) todos.push([i * dx, j * dz, Math.max(Math.abs(i * dx), Math.abs(j * dz))])
    todos.sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1])
    lugares = todos.slice(0, n - 1).map(([x, z]) => [x, z])
    // Embaralhado sempre igual, para as vagas contempladas ficarem espalhadas.
    for (let i = lugares.length - 1; i > 0; i--) { const j = (i * 7919 + 13) % (i + 1); [lugares[i], lugares[j]] = [lugares[j], lugares[i]] }
  }

  function posicionar() {
    let k = 0
    for (let i = 0; i < meses.length && k < lugares.length; i++) {
      if (i === voce) continue
      const [x, z] = lugares[k], t = THREE.MathUtils.clamp(mes - meses[i] + 1, 0, 1), giro = ((i * 37) % 11) / 11
      // A capa sobe, tomba para trás e some no alto.
      const sobe = t * t * (3 - 2 * t)
      P.set(x - sobe * 5, sobe * 13, z - sobe * 3); E.set(sobe * (giro - 0.5) * 2, sobe * giro * 2, sobe * 1.5); S.setScalar(t >= 1 ? 0 : 1 - sobe * 0.75)
      capas.setMatrixAt(k, M.compose(P, Q.setFromEuler(E), S))
      S.setScalar(t > 0 ? 1 : 0)
      carros.setMatrixAt(k, M.compose(P.set(x, 0, z), Q.identity(), S))
      k++
    }
    capas.count = carros.count = k
    capas.instanceMatrix.needsUpdate = carros.instanceMatrix.needsUpdate = true
  }

  return {
    onda, pulso,
    get visivel() { return capas.visible },
    set visivel(v: boolean) { capas.visible = v && temCapa; carros.visible = v && !!bem },
    /** Forma gravada do pano, com menos pontos. */
    gravar(pos: Float32Array, nor: Float32Array, nx: number, nz: number, salto: number) {
      const col = Array.from({ length: Math.floor((nx - 1) / salto) + 1 }, (_, i) => i * salto), lin = Array.from({ length: Math.floor((nz - 1) / salto) + 1 }, (_, j) => j * salto)
      const p: number[] = [], n: number[] = [], ix: number[] = []
      lin.forEach((j, b) => col.forEach((i, a) => {
        const k = (j * nx + i) * 3
        p.push(pos[k], pos[k + 1], pos[k + 2]); n.push(nor[k], nor[k + 1], nor[k + 2])
        if (a < col.length - 1 && b < lin.length - 1) { const q = b * col.length + a; ix.push(q, q + col.length, q + 1, q + 1, q + col.length, q + col.length + 1) }
      }))
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3))
      g.setIndex(ix)
      capas.geometry.dispose()
      capas.geometry = g
      temCapa = true
    },
    bem(id: BemId, geo: THREE.BufferGeometry) { bem = id; carros.geometry.dispose(); carros.geometry = geo },
    sortear(m: number[], eu: number) { meses = m; voce = eu; dispor(Math.min(m.length, MAX)); posicionar() },
    mes(m: number) { if (m !== mes) { mes = m; posicionar() } },
  }
}
