// Prepara os modelos 3D: tira texturas, repinta, simplifica e comprime. Só roda quando um modelo muda.
// Precisa de: npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
// Uso: node scripts/modelos.mjs <pasta dos .glb originais> <pasta de saída> [nome]
import { NodeIO, Document } from '@gltf-transform/core'
import { ALL_EXTENSIONS, KHRMaterialsClearcoat } from '@gltf-transform/extensions'
import { prune, dedup, weld, simplify, textureCompress, meshopt, join, flatten, palette } from '@gltf-transform/functions'
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'
import fs from 'node:fs'
import zlib from 'node:zlib'

const [, , entrada, saida, so] = process.argv
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready, MeshoptDecoder.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const lin = (h) => [16, 8, 0].map((s) => { const c = ((h >> s) & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })

const lista = {
  hatch: { f: 'hot-hatchback', r: 0.42, tinta: 0x234a6e },
  seda: { f: 'executive-sedan', r: 0.42, tinta: 0x8f9a9c },
  suv: { f: 'compact-crossover', r: 0.4, tinta: 0xe6e2d6 },
  picape: { f: 'sport-pickup', r: 0.4, tinta: 0x6d1a14 },
  esportivo: { f: 'carro', pronto: true },
  moto: { f: 'street-motorcycle', r: 0.45 },
  caminhao: { f: 'box-truck', r: 0.45, tinta: 0x1d5c45, outras: { Stripe_Blue: 0x1d5c45, Stripe_Red: 0xe58c0c } },
  casa: { f: 'flat-roof-villa', r: 1, tex: true },
  sobrado: { f: 'cantilever-villa', r: 1, tex: true },
}

/** Todos os triângulos em coordenadas do modelo, com o material de cada um. */
function triangulos(doc) {
  const out = []
  for (const no of doc.getRoot().listNodes()) {
    const malha = no.getMesh()
    if (!malha) continue
    const M = no.getWorldMatrix()
    for (const p of malha.listPrimitives()) {
      const a = p.getAttribute('POSITION'), ix = p.getIndices(), n = ix ? ix.getCount() : a.getCount(), v = [], pos = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        a.getElement(ix ? ix.getScalar(i) : i, v)
        for (let e = 0; e < 3; e++) pos[i * 3 + e] = M[e] * v[0] + M[4 + e] * v[1] + M[8 + e] * v[2] + M[12 + e]
      }
      out.push({ mat: p.getMaterial(), pos })
    }
  }
  return out
}

/** Centro, tamanho e inclinação da placa da frente e da de trás. */
function placas(tris) {
  const pts = tris.filter((t) => /^plate$/i.test(t.mat?.getName() ?? '')).flatMap((t) => Array.from({ length: t.pos.length / 3 }, (_, i) => [...t.pos.subarray(i * 3, i * 3 + 3)]))
  if (!pts.length) return []
  const zs = pts.map((p) => p[2]), meio = (Math.min(...zs) + Math.max(...zs)) / 2
  return [1, -1].map((s) => pts.filter((p) => (p[2] - meio) * s > 0.4)).map((q, i) => {
    if (q.length < 3) return null
    const m = [0, 1, 2].map((e) => q.reduce((a, p) => a + p[e], 0) / q.length)
    const [x, y] = [0, 1].map((e) => Math.max(...q.map((p) => p[e])) - Math.min(...q.map((p) => p[e])))
    const syy = q.reduce((a, p) => a + (p[1] - m[1]) ** 2, 0), syz = q.reduce((a, p) => a + (p[1] - m[1]) * (p[2] - m[2]), 0)
    const r = (v) => Math.round(v * 1e4) / 1e4
    return { c: m.map(r), l: r(x), a: r(y), inc: r(Math.atan(syz / (syy || 1))), frente: i === 0 }
  }).filter(Boolean)
}

const corMedia = new Map()
async function cor(mat) {
  if (!mat) return [0.2, 0.2, 0.2]
  if (corMedia.has(mat)) return corMedia.get(mat)
  let c = mat.getBaseColorFactor().slice(0, 3)
  const t = mat.getBaseColorTexture()
  if (t) { const s = await sharp(Buffer.from(t.getImage())).stats(); c = c.map((v, i) => v * ((s.channels[i] ?? s.channels[0]).mean / 255) ** 2.2) }
  if (/^glass/i.test(mat.getName())) c = [0.012, 0.018, 0.016]
  corMedia.set(mat, c)
  return c
}

/** Versão de longe: uma malha só, cor por vértice, cerca de 2.500 triângulos, sem o interior. */
async function longe(todos, nome, pintura) {
  const tris = pintura ? todos.filter((t) => !/leather|^seat|interior|carpet|dash|steering|caliper|disc/i.test(t.mat?.getName() ?? '')) : todos
  const total = tris.reduce((a, t) => a + t.pos.length / 3, 0), pos = new Float32Array(total * 3), cores = new Float32Array(total * 3)
  let o = 0
  for (const t of tris) {
    // A pintura fica branca: cada carro do galpão recebe a sua cor.
    const c = pintura && /^paint/i.test(t.mat?.getName() ?? '') ? [1, 1, 1] : await cor(t.mat)
    pos.set(t.pos, o * 3)
    for (let i = 0; i < t.pos.length / 3; i++) cores.set(c, (o + i) * 3)
    o += t.pos.length / 3
  }
  const ix = Uint32Array.from({ length: total }, (_, i) => i)
  const remap = new Map(), idx = new Uint32Array(total), up = [], uc = []
  for (let i = 0; i < total; i++) {
    const k = [0, 1, 2].map((e) => Math.round(pos[i * 3 + e] * 200)).join() + '/' + cores[i * 3] + cores[i * 3 + 1]
    let j = remap.get(k)
    if (j === undefined) { j = up.length / 3; remap.set(k, j); up.push(...pos.subarray(i * 3, i * 3 + 3)); uc.push(...cores.subarray(i * 3, i * 3 + 3)) }
    idx[ix[i]] = j
  }
  const P = new Float32Array(up), C = new Float32Array(uc), alvo = Math.min(idx.length, 2600 * 3)
  const [s] = idx.length > alvo ? MeshoptSimplifier.simplify(idx, P, 3, alvo, 0.12, ['Permissive', 'Prune']) : [idx]
  const d = new Document(), b = d.createBuffer(), usados = [...new Set(s)], de = new Map(usados.map((v, i) => [v, i]))
  const acc = (tipo, arr, norm = false) => d.createAccessor().setType(tipo).setArray(arr).setNormalized(norm).setBuffer(b)
  const prim = d.createPrimitive()
    .setIndices(acc('SCALAR', Uint16Array.from(s, (v) => de.get(v))))
    .setAttribute('POSITION', acc('VEC3', Float32Array.from(usados.flatMap((v) => [...P.subarray(v * 3, v * 3 + 3)]))))
    .setAttribute('COLOR_0', acc('VEC3', Float32Array.from(usados.flatMap((v) => [...C.subarray(v * 3, v * 3 + 3)]))))
  d.createScene().addChild(d.createNode().setMesh(d.createMesh().addPrimitive(prim)))
  await d.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
  await io.write(`${saida}/${nome}-longe.glb`, d)
  return s.length / 3
}

for (const [nome, c] of Object.entries(lista)) {
  if (so && so !== nome) continue
  const doc = await io.read(`${entrada}/${c.f}.glb`), r = doc.getRoot()
  if (!c.pronto) {
    const cc = doc.createExtension(KHRMaterialsClearcoat)
    for (const m of r.listMaterials()) {
      const k = m.getName()
      if (!c.tex) {
        m.setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null)
        if (m.getBaseColorTexture()) { m.setBaseColorTexture(null); if (/mesh|grille/i.test(k)) m.setBaseColorFactor([0.012, 0.012, 0.012, 1]); if (m.getAlphaMode() === 'MASK') m.setAlphaMode('OPAQUE') }
        if (m.getEmissiveTexture()) m.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0])
        if (/leather|^seat/i.test(k)) m.setBaseColorFactor([0.05, 0.035, 0.025, 1])
        if (/tyre|tread|sidewall|rubber/i.test(k)) m.setBaseColorFactor([0.008, 0.008, 0.008, 1]).setRoughnessFactor(0.85)
        if (/^plate/i.test(k)) m.setBaseColorFactor([0.02, 0.02, 0.02, 1])
      }
      if (c.outras?.[k] !== undefined) m.setBaseColorFactor([...lin(c.outras[k]), 1])
      if (/^paint/i.test(k)) {
        // Teto e detalhes pretos continuam pretos.
        const f = m.getBaseColorFactor()
        if (c.tinta !== undefined && Math.max(f[0], f[1], f[2]) > 0.03) m.setBaseColorFactor([...lin(c.tinta), 1])
        m.setMetallicFactor(0.2).setRoughnessFactor(0.34)
        m.setExtension('KHR_materials_clearcoat', cc.createClearcoat().setClearcoatFactor(1).setClearcoatRoughnessFactor(0.03))
      }
      if (/^glass/i.test(k)) { m.setExtension('KHR_materials_transmission', null); m.setName('Glass') }
    }
  }
  const tris = triangulos(doc), chapas = c.tex ? [] : placas(tris), nLonge = await longe(tris, nome, !!c.tinta)
  r.listScenes()[0].setExtras({ placas: chapas })
  if (!c.pronto) await doc.transform(
    prune(), dedup(),
    ...(c.tex ? [textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 72 })] : [palette({ min: 4 })]),
    flatten(), join({ keepNamed: false }), weld(),
    ...(c.r < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio: c.r, error: 0.0008 })] : []),
    prune({ keepAttributes: false }),
  )
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
  await io.write(`${saida}/${nome}.glb`, doc)
  const kb = (f) => Math.round(zlib.gzipSync(fs.readFileSync(f)).length / 1024)
  console.log('OK', nome, kb(`${saida}/${nome}.glb`) + ' KB, longe', Math.round(nLonge), 'tri', kb(`${saida}/${nome}-longe.glb`) + ' KB', JSON.stringify(chapas))
}
