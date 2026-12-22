// Tecido: partículas ligadas por distância (XPBD com subpassos), apoiadas na forma do próprio modelo 3D.
export type Grade = { a: Float32Array; alto: number }
const LONGE = 0.6
const G = { x0: -3.2, y0: -0.3, z0: -2.1, h: 0.08, nx: 81, ny: 47, nz: 53 }

/** Mede a forma a partir do próprio modelo: altura por coluna, depois distância exata (EDT) dentro e fora. */
export function gradeDaMalha(tri: Float32Array): Grade {
  const { nx, ny, nz, h, x0, y0, z0 } = G, alt = new Float32Array(nx * nz).fill(-1)
  let alto = 0
  for (let t = 0; t < tri.length; t += 9) {
    const m = Math.max(Math.abs(tri[t] - tri[t + 3]), Math.abs(tri[t] - tri[t + 6]), Math.abs(tri[t + 3] - tri[t + 6]), Math.abs(tri[t + 2] - tri[t + 5]), Math.abs(tri[t + 2] - tri[t + 8]), Math.abs(tri[t + 5] - tri[t + 8]))
    const n = Math.min(80, Math.ceil(m / (h * 0.6)) + 1)
    for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) {
      const u = a / n, v = b / n, w = 1 - u - v
      const x = tri[t] * w + tri[t + 3] * u + tri[t + 6] * v, y = tri[t + 1] * w + tri[t + 4] * u + tri[t + 7] * v, z = tri[t + 2] * w + tri[t + 5] * u + tri[t + 8] * v
      const i = Math.round((x - x0) / h), k = Math.round((z - z0) / h)
      if (i >= 0 && k >= 0 && i < nx && k < nz && y > alt[i + k * nx]) alt[i + k * nx] = y
      if (y > alto) alto = y
    }
  }
  const N = nx * ny * nz, dentro = new Uint8Array(N)
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const c = alt[i + k * nx]; for (let j = 0; j < ny; j++) if (y0 + j * h <= c) dentro[i + j * nx + k * nx * ny] = 1 }
  const edt = (alvo: number) => {
    const f = new Float32Array(N)
    for (let i = 0; i < N; i++) f[i] = dentro[i] === alvo ? 0 : 1e6
    const L = Math.max(nx, ny, nz), g = new Float32Array(L), v = new Int32Array(L), z = new Float32Array(L + 1)
    const linha = (o: number, p: number, n: number) => {
      for (let q = 0; q < n; q++) g[q] = f[o + q * p]
      let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9
      for (let q = 1; q < n; q++) { let s = 0; do { const r = v[k]; s = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r) } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e9 }
      k = 0
      for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; f[o + q * p] = d * d + g[v[k]] }
    }
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) linha((j + k * ny) * nx, 1, nx)
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) linha(i + k * nx * ny, nx, ny)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) linha(i + j * nx, nx * ny, nz)
    return f
  }
  const fora = edt(1), dent = edt(0), a = new Float32Array(N)
  for (let i = 0; i < N; i++) a[i] = Math.min(LONGE, (dentro[i] ? 0.5 - Math.sqrt(dent[i]) : Math.sqrt(fora[i]) - 0.5) * h)
  // Um alisamento leve tira os degraus da grade.
  const b = a.slice()
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + j * nx + k * nx * ny; b[o] = (a[o] * 2 + a[o - 1] + a[o + 1] + a[o - nx] + a[o + nx] + a[o - nx * ny] + a[o + nx * ny]) / 8 }
  return { a: b, alto }
}

export class Pano {
  n: number; pos: Float32Array; ant: Float32Array; nor: Float32Array; preso: Uint8Array; solto = 0; folha = 1; alvoFolha = 1; vento = 0.5; atrito = 0.05; tempo = 0
  private atual: Grade | null = null;
  private lig: Int32Array; private comp: Float32Array; private mole: Float32Array; private tmp: Float32Array; private pesos = new Float32Array(0)
  constructor(public nx: number, public nz: number, public larg: number, public prof: number) {
    this.n = nx * nz
    this.pos = new Float32Array(this.n * 3); this.ant = new Float32Array(this.n * 3); this.nor = new Float32Array(this.n * 3); this.tmp = new Float32Array(this.n * 3); this.de = new Float32Array(this.n * 3); this.preso = new Uint8Array(this.n)
    const l: number[] = [], c: number[] = [], m: number[] = []
    const hx = larg / (nx - 1), hz = prof / (nz - 1), hd = Math.hypot(hx, hz)
    const add = (i: number, j: number, d: number, k: number) => { l.push(i, j); c.push(d); m.push(k) }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i
      if (i + 1 < nx) add(k, k + 1, hx, 0)
      if (j + 1 < nz) add(k, k + nx, hz, 0)
      if (i + 1 < nx && j + 1 < nz) { add(k, k + nx + 1, hd, 1.2e-5); add(k + 1, k + nx, hd, 1.2e-5) }
      if (i + 2 < nx) add(k, k + 2, hx * 2, 2.6e-5)
      if (j + 2 < nz) add(k, k + 2 * nx, hz * 2, 2.6e-5)
      if (i + 5 < nx && (i + j) % 2) add(k, k + 5, hx * 5, 7e-5)
      if (j + 5 < nz && (i + j) % 2) add(k, k + 5 * nx, hz * 5, 7e-5)
    }
    this.solto = hd * 1.01
    this.lig = new Int32Array(l); this.comp = new Float32Array(c); this.mole = new Float32Array(m); this.pesos = new Float32Array(m.length)
  }
  soltar(y: number) {
    this.folha = this.alvoFolha
    const { nx, nz, larg, prof, pos, ant } = this
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = (j * nx + i) * 3, x = (i / (nx - 1) - 0.5) * larg * this.alvoFolha, z = (j / (nz - 1) - 0.5) * prof * this.alvoFolha
      pos[k] = x; pos[k + 1] = y + Math.sin(x * 1.3 + z) * 0.1 + Math.cos(z * 1.1 - x * 0.5) * 0.1; pos[k + 2] = z
      ant[k] = x; ant[k + 1] = pos[k + 1] + 0.012; ant[k + 2] = z
    }
    this.preso.fill(0)
  }
  /** Troca o que está embaixo. Suave: o pano é erguido e cai sobre o novo. */
  forma(g: Grade, suave: boolean) {
    this.atual = g
    this.sobe = suave ? 0 : 1
    if (suave) this.de.set(this.pos)
  }
  get trocando() { return this.sobe < 1 }
  sobe = 1; private de = new Float32Array(0)
  private erguer(dt: number) {
    this.sobe = Math.min(1, this.sobe + dt / 0.75)
    const { nx, nz, larg, prof, pos, ant, de } = this, t = this.sobe, F = this.alvoFolha
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = (j * nx + i) * 3, a = i / (nx - 1) - 0.5, b = j / (nz - 1) - 0.5
      // O meio sobe primeiro e a barra vem atrás.
      const u = Math.max(0, Math.min(1, t * 1.55 - (a * a + b * b) * 1.1)), e = u * u * (3 - 2 * u)
      ant[k] = pos[k]; ant[k + 1] = pos[k + 1]; ant[k + 2] = pos[k + 2]
      pos[k] = de[k] + (a * larg * F - de[k]) * e
      pos[k + 1] = de[k + 1] + (3.7 + Math.sin(a * 9 + b * 5) * 0.12 - de[k + 1]) * e
      pos[k + 2] = de[k + 2] + (b * prof * F - de[k + 2]) * e
    }
    if (t === 1) { this.folha = F; for (let i = 0; i < this.n * 3; i++) ant[i] = pos[i] }
  }
  private d(x: number, y: number, z: number) {
    const u = (x - G.x0) / G.h, v = (y - G.y0) / G.h, w = (z - G.z0) / G.h
    if (u < 0 || v < 0 || w < 0 || u >= G.nx - 1 || v >= G.ny - 1 || w >= G.nz - 1) return LONGE
    const i = u | 0, j = v | 0, k = w | 0, a = u - i, b = v - j, c = w - k, g = this.atual!.a, X = G.nx, XY = G.nx * G.ny
    const o = i + j * X + k * XY
    const e0 = g[o] + (g[o + 1] - g[o]) * a, e1 = g[o + X] + (g[o + X + 1] - g[o + X]) * a
    const e2 = g[o + XY] + (g[o + XY + 1] - g[o + XY]) * a, e3 = g[o + XY + X] + (g[o + XY + X + 1] - g[o + XY + X]) * a
    const f0 = e0 + (e1 - e0) * b, f1 = e2 + (e3 - e2) * b
    return f0 + (f1 - f0) * c
  }
  normais() {
    const { nx, nz, pos: p, nor: o } = this
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = (j * nx + i) * 3, l = i ? k - 3 : k, r = i < nx - 1 ? k + 3 : k, u = j ? k - nx * 3 : k, v = j < nz - 1 ? k + nx * 3 : k
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[v] - p[u], by = p[v + 1] - p[u + 1], bz = p[v + 2] - p[u + 2]
      const x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, m = 1 / (Math.sqrt(x * x + y * y + z * z) + 1e-9)
      o[k] = x * m; o[k + 1] = y * m; o[k + 2] = z * m
    }
  }
  /** Alisa as normais para o brilho correr macio, como cetim. */
  alisar() {
    const { nx, nz, nor: o, n } = this
    const t = this.tmp
    for (let r = 0; r < 2; r++) {
      t.set(o)
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const k = (j * nx + i) * 3, l = i ? k - 3 : k, d = i < nx - 1 ? k + 3 : k, u = j ? k - nx * 3 : k, v = j < nz - 1 ? k + nx * 3 : k
        for (let e = 0; e < 3; e++) o[k + e] = t[k + e] * 1.5 + t[l + e] + t[d + e] + t[u + e] + t[v + e]
      }
      for (let i = 0; i < n; i++) { const k = i * 3, m = 1 / (Math.sqrt(o[k] * o[k] + o[k + 1] * o[k + 1] + o[k + 2] * o[k + 2]) + 1e-9); o[k] *= m; o[k + 1] *= m; o[k + 2] *= m }
    }
  }
  passo(dt: number, sub: number) {
    const { pos: p, ant: q, nor: o, n, lig, comp, mole, preso } = this
    if (this.sobe < 1) { this.erguer(dt); return }
    this.folha += (this.alvoFolha - this.folha) * 0.04
    const h = dt / sub, hh = h * h, NL = comp.length, F = this.folha
    this.tempo += dt
    const T = this.tempo
    const mm = this.pesos
    for (let c = 0; c < NL; c++) mm[c] = mole[c] / hh
    const solto = this.solto
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < n; i++) {
        const k = i * 3
        if (preso[i]) continue
        let vx = p[k] - q[k], vy = p[k + 1] - q[k + 1], vz = p[k + 2] - q[k + 2]
        q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]
        // O ar segura o pano de frente e deixa passar de lado: é isso que o faz inflar.
        const w = this.vento * (Math.sin(T * 1.1 + p[k] * 0.9) + Math.sin(T * 1.7 + p[k + 2] * 1.3 + 2)) * hh
        const f = (vx * o[k] + vy * o[k + 1] + vz * o[k + 2]) * Math.min(0.5, 4.2 * h) - w
        const am = 1 - 0.9 * h
        vx = (vx - f * o[k]) * am; vy = (vy - f * o[k + 1]) * am; vz = (vz - f * o[k + 2]) * am
        const v2 = Math.sqrt(vx * vx + vy * vy + vz * vz), lim = 16 * h
        const r = v2 > lim ? lim / v2 : 1
        p[k] += vx * r; p[k + 1] += vy * r - 13 * hh; p[k + 2] += vz * r
      }
      for (let c0 = 0; c0 < NL; c0++) {
        const c = s & 1 ? NL - 1 - c0 : c0
        const i = lig[c * 2], j = lig[c * 2 + 1], wi = preso[i] ? 0 : 1, wj = preso[j] ? 0 : 1, w = wi + wj
        if (!w) continue
        const a = i * 3, b = j * 3, x = p[a] - p[b], y = p[a + 1] - p[b + 1], z = p[a + 2] - p[b + 2]
        const d = Math.sqrt(x * x + y * y + z * z) + 1e-9, L = comp[c] * F, e = d - L
        if (e > 0 && comp[c] > solto) continue
        const g = e / (d * (w + mm[c]))
        p[a] -= x * g * wi; p[a + 1] -= y * g * wi; p[a + 2] -= z * g * wi
        p[b] += x * g * wj; p[b + 1] += y * g * wj; p[b + 2] += z * g * wj
      }
      const at = 1 - this.atrito
      for (let i = 0; i < n; i++) {
        if (preso[i]) continue
        const k = i * 3
        let toca = false
        const m = 0.065
        const d = this.d(p[k], p[k + 1], p[k + 2])
        if (d < m) {
          const x = p[k], y = p[k + 1], z = p[k + 2], e = 0.01
          let gx = this.d(x + e, y, z) - d, gy = this.d(x, y + e, z) - d, gz = this.d(x, y, z + e) - d
          const l = Math.sqrt(gx * gx + gy * gy + gz * gz)
          if (l > 1e-6) { const u = Math.min(m - d, 0.06) / l; p[k] += gx * u; p[k + 1] += gy * u; p[k + 2] += gz * u; toca = true }
        }
        if (p[k + 1] < 0.015) { p[k + 1] = 0.015; toca = true }
        if (toca) { q[k] = p[k] - (p[k] - q[k]) * at; q[k + 2] = p[k + 2] - (p[k + 2] - q[k + 2]) * at; q[k + 1] = p[k + 1] - (p[k + 1] - q[k + 1]) * at }
      }
    }
  }
}
