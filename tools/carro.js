// Carros originais desenhados em código (sem marca), usados só para gerar as imagens do site.
// Unidades em metros, +Y para cima, +Z para a frente do carro.
import * as THREE from 'three';

/** Interpolação cúbica monotônica (não cria barriga entre os pontos). */
function curva(pontos) {
  const xs = pontos.map((p) => p[0]);
  const ys = pontos.map((p) => p[1]);
  const n = xs.length;
  const d = [];
  const m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]
    );
  };
}

const sg = (v) => (v < 0 ? -1 : 1);

export const TIPOS = {
  cupe: {
    comprimento: 4.5,
    rodaR: 0.34,
    rodaL: 0.27,
    eixos: [0.2, 0.79],
    bitola: 0.82,
    // s (0 traseira → 1 frente), meia largura, base, ombro, topo
    corpo: [
      [0, 0.8, 0.32, 0.77, 0.86],
      [0.04, 0.92, 0.27, 0.81, 0.98],
      [0.14, 0.96, 0.25, 0.84, 1.05],
      [0.32, 0.97, 0.23, 0.82, 1.04],
      [0.55, 0.96, 0.23, 0.79, 1],
      [0.76, 0.95, 0.23, 0.76, 0.92],
      [0.92, 0.9, 0.23, 0.7, 0.81],
      [1, 0.72, 0.27, 0.6, 0.67],
    ],
    // cabine: s, altura do teto, meia largura do teto
    cabine: [0.16, 0.7],
    teto: [
      [0.16, 0.0, 0.62],
      [0.27, 0.27, 0.64],
      [0.4, 0.38, 0.66],
      [0.5, 0.37, 0.67],
      [0.6, 0.2, 0.7],
      [0.7, 0.0, 0.76],
    ],
  },
  suv: {
    comprimento: 4.6,
    rodaR: 0.38,
    rodaL: 0.28,
    eixos: [0.19, 0.78],
    bitola: 0.84,
    corpo: [
      [0, 0.84, 0.42, 0.9, 1.04],
      [0.03, 0.94, 0.36, 0.96, 1.14],
      [0.12, 0.98, 0.33, 0.99, 1.17],
      [0.35, 0.99, 0.32, 0.98, 1.16],
      [0.6, 0.98, 0.32, 0.96, 1.14],
      [0.8, 0.97, 0.32, 0.92, 1.08],
      [0.94, 0.92, 0.33, 0.84, 1],
      [1, 0.8, 0.38, 0.74, 0.88],
    ],
    cabine: [0.04, 0.73],
    teto: [
      [0.04, 0.42, 0.74],
      [0.12, 0.6, 0.76],
      [0.4, 0.62, 0.77],
      [0.6, 0.55, 0.78],
      [0.73, 0.0, 0.82],
    ],
  },
  seda: {
    comprimento: 4.75,
    rodaR: 0.33,
    rodaL: 0.24,
    eixos: [0.21, 0.78],
    bitola: 0.8,
    corpo: [
      [0, 0.8, 0.32, 0.78, 0.9],
      [0.04, 0.92, 0.28, 0.84, 1],
      [0.14, 0.95, 0.26, 0.85, 1.04],
      [0.35, 0.96, 0.25, 0.83, 1.02],
      [0.6, 0.95, 0.25, 0.81, 1],
      [0.8, 0.94, 0.25, 0.78, 0.94],
      [0.93, 0.89, 0.26, 0.72, 0.85],
      [1, 0.74, 0.3, 0.62, 0.72],
    ],
    cabine: [0.14, 0.71],
    teto: [
      [0.14, 0.0, 0.66],
      [0.24, 0.3, 0.68],
      [0.36, 0.5, 0.7],
      [0.52, 0.5, 0.71],
      [0.62, 0.3, 0.74],
      [0.71, 0.0, 0.78],
    ],
  },
};

function lofting(N, M, anel, fecharPontas = true) {
  // anel(i, j) -> [x, y, z]; i ao longo do carro, j ao redor da seção (fechada)
  const pos = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) pos.push(...anel(i, j));
  const idx = [];
  for (let i = 0; i < N - 1; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * M + j;
      const b = i * M + ((j + 1) % M);
      const c = (i + 1) * M + j;
      const d = (i + 1) * M + ((j + 1) % M);
      idx.push(a, c, b, b, c, d);
    }
  }
  if (fecharPontas) {
    for (const [i, inv] of [
      [0, true],
      [N - 1, false],
    ]) {
      let cx = 0, cy = 0, cz = 0;
      for (let j = 0; j < M; j++) {
        cx += pos[(i * M + j) * 3];
        cy += pos[(i * M + j) * 3 + 1];
        cz += pos[(i * M + j) * 3 + 2];
      }
      const centro = pos.length / 3;
      pos.push(cx / M, cy / M, cz / M + (inv ? -0.015 : 0.015));
      for (let j = 0; j < M; j++) {
        const a = i * M + j;
        const b = i * M + ((j + 1) % M);
        if (inv) idx.push(centro, a, b);
        else idx.push(centro, b, a);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function criarCarro(tipo = 'cupe', cor = '#9aa3ad') {
  const T = TIPOS[tipo];
  const L = T.comprimento;
  const zDe = (s) => (s - 0.5) * L;
  const meia = curva(T.corpo.map((r) => [r[0], r[1]]));
  const base0 = curva(T.corpo.map((r) => [r[0], r[2]]));
  const ombro = curva(T.corpo.map((r) => [r[0], r[3]]));
  const topo = curva(T.corpo.map((r) => [r[0], r[4]]));
  const arcoR = T.rodaR * 1.16;
  const eixosZ = T.eixos.map(zDe);
  const base = (s) => {
    const z = zDe(s);
    let b = base0(s);
    for (const ez of eixosZ) {
      const dz = Math.abs(z - ez);
      if (dz < arcoR) b = Math.max(b, T.rodaR + Math.sqrt(arcoR * arcoR - dz * dz) * 0.98);
    }
    return Math.min(b, ombro(s) - 0.06);
  };

  const grupo = new THREE.Group();

  const tinta = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(cor),
    metalness: 0.55,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.2,
  });
  const preto = new THREE.MeshPhysicalMaterial({ color: '#0b0d10', metalness: 0.3, roughness: 0.4, clearcoat: 0.6 });
  const vidro = new THREE.MeshPhysicalMaterial({
    color: '#26313d',
    metalness: 0.85,
    roughness: 0.05,
    clearcoat: 1,
    envMapIntensity: 2.4,
  });
  const borracha = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.85, metalness: 0 });
  const aro = new THREE.MeshStandardMaterial({ color: '#c9ced4', metalness: 1, roughness: 0.22 });
  const aroEscuro = new THREE.MeshStandardMaterial({ color: '#2b2f35', metalness: 0.9, roughness: 0.35 });

  // Carroceria
  const N = 120;
  const M = 64;
  const nTopo = 2.4;
  const nBase = 6;
  const carroceria = lofting(N, M, (i, j) => {
    const s = i / (N - 1);
    const ang = (j / M) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(ang);
    const sn = Math.sin(ang);
    const w = meia(s);
    const yc = ombro(s);
    const hu = topo(s) - yc;
    const hl = yc - base(s);
    const x = w * sg(c) * Math.pow(Math.abs(c), 2 / (sn > 0 ? nTopo : nBase));
    const y = yc + (sn > 0 ? hu : hl) * sg(sn) * Math.pow(Math.abs(sn), 2 / (sn > 0 ? 2.2 : nBase));
    return [x, y, zDe(s)];
  });
  grupo.add(new THREE.Mesh(carroceria, tinta));

  // Cabine (vidro escuro com teto preto brilhante)
  const [c0, c1] = T.cabine;
  const alt = curva(T.teto.map((r) => [r[0], r[1]]));
  const largTeto = curva(T.teto.map((r) => [r[0], r[2]]));
  const NC = 70;
  const MC = 48;
  const cabine = lofting(NC, MC, (i, j) => {
    const s = c0 + (c1 - c0) * (i / (NC - 1));
    const baseY = topo(s) - 0.03;
    const h = Math.max(0.004, alt(s));
    const wb = meia(s) * 0.9;
    const wt = largTeto(s) * meia(s) * 0.96;
    const t = j / MC;
    // meia volta superior (0..π) + fundo reto
    if (t < 0.75) {
      const ang = (t / 0.75) * Math.PI;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      const yy = Math.pow(sn, 2 / 3.2);
      const wl = wb + (wt - wb) * yy;
      return [wl * sg(c) * Math.pow(Math.abs(c), 2 / 3.2), baseY + h * yy, zDe(s)];
    }
    const u = (t - 0.75) / 0.25;
    return [-wb + 2 * wb * u, baseY - 0.01, zDe(s)];
  });
  grupo.add(new THREE.Mesh(cabine, vidro));

  // Rodas
  for (const ez of eixosZ) {
    // caixa de roda escura (meio cilindro para cima)
    const sE = ez / L + 0.5;
    const caixa = new THREE.Mesh(
      new THREE.CylinderGeometry(arcoR * 0.99, arcoR * 0.99, meia(sE) * 1.86, 32, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#050506', roughness: 1, side: THREE.DoubleSide }),
    );
    caixa.rotation.z = Math.PI / 2;
    caixa.position.set(0, T.rodaR, ez);
    grupo.add(caixa);
    for (const lado of [-1, 1]) {
      const roda = new THREE.Group();
      const pneu = new THREE.Mesh(new THREE.CylinderGeometry(T.rodaR, T.rodaR, T.rodaL, 48, 1), borracha);
      pneu.rotation.z = Math.PI / 2;
      roda.add(pneu);
      const ombroPneu = new THREE.Mesh(new THREE.TorusGeometry(T.rodaR - 0.035, 0.035, 12, 48), borracha);
      ombroPneu.rotation.y = Math.PI / 2;
      ombroPneu.position.x = (lado * T.rodaL) / 2 - lado * 0.01;
      roda.add(ombroPneu);
      const rR = T.rodaR * 0.7;
      const face = new THREE.Mesh(new THREE.CylinderGeometry(rR, rR, 0.04, 48), aroEscuro);
      face.rotation.z = Math.PI / 2;
      face.position.x = (lado * T.rodaL) / 2 - lado * 0.005;
      roda.add(face);
      const borda = new THREE.Mesh(new THREE.TorusGeometry(rR, 0.018, 10, 48), aro);
      borda.rotation.y = Math.PI / 2;
      borda.position.x = (lado * T.rodaL) / 2 + lado * 0.012;
      roda.add(borda);
      for (let k = 0; k < 5; k++) {
        const raio = new THREE.Mesh(new THREE.BoxGeometry(0.03, rR * 1.88, 0.07), aro);
        raio.position.x = (lado * T.rodaL) / 2 + lado * 0.018;
        raio.rotation.x = (k / 5) * Math.PI;
        roda.add(raio);
      }
      const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 24), aro);
      cubo.rotation.z = Math.PI / 2;
      cubo.position.x = (lado * T.rodaL) / 2 + lado * 0.022;
      roda.add(cubo);
      const pinca = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.14, 0.12),
        new THREE.MeshStandardMaterial({ color: '#c4202a', roughness: 0.4, metalness: 0.2 }),
      );
      pinca.position.set((lado * T.rodaL) / 2 - lado * 0.03, 0.1, 0.12);
      roda.add(pinca);
      roda.position.set(lado * T.bitola, T.rodaR, ez);
      roda.rotation.x = 0.4 + ez;
      grupo.add(roda);
    }
  }

  // Faróis: dois traços finos de LED na frente
  const led = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e8f2ff', emissiveIntensity: 2.2 });
  const sF = 0.975;
  for (const lado of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(meia(sF) * 0.42, 0.035, 0.05), led);
    f.position.set(lado * meia(sF) * 0.56, ombro(sF) + 0.03, zDe(sF) + 0.02);
    f.rotation.y = lado * 0.32;
    f.rotation.z = -lado * 0.06;
    grupo.add(f);
  }
  // Grade inferior
  const grade = new THREE.Mesh(new THREE.BoxGeometry(meia(0.99) * 1.1, 0.12, 0.08), preto);
  grade.position.set(0, base0(0.99) + 0.1, zDe(0.985));
  grupo.add(grade);
  // Lanterna traseira de ponta a ponta
  const sT = 0.012;
  const lanterna = new THREE.Mesh(
    new THREE.BoxGeometry(meia(sT) * 1.9, 0.045, 0.05),
    new THREE.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff1a1a', emissiveIntensity: 2.4 }),
  );
  lanterna.position.set(0, ombro(sT) + 0.05, zDe(sT) - 0.02);
  grupo.add(lanterna);
  // Retrovisores
  const sR = c1 - 0.03;
  for (const lado of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.1), tinta);
    r.position.set(lado * (meia(sR) * 0.93), topo(sR) + 0.02, zDe(sR));
    grupo.add(r);
  }
  // Saia lateral escura
  for (const lado of [-1, 1]) {
    const z0 = eixosZ[0] + arcoR;
    const z1 = eixosZ[1] - arcoR;
    const saia = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, z1 - z0), preto);
    saia.position.set(lado * meia(0.5) * 0.985, base0(0.5) + 0.04, (z0 + z1) / 2);
    grupo.add(saia);
  }

  grupo.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return grupo;
}
