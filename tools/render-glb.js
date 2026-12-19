// Renderiza o giro de 360° a partir de um GLB (fundo transparente + sombra no chão), com luz de fim de tarde
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
// ambiente: céu claro em cima, chão escuro e um "sol" quente baixo atrás à direita (como na foto do cânion)
const amb = new THREE.Scene();
amb.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide,
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 p; void main(){ vec3 n = normalize(p); float h = n.y;
    vec3 ceu = mix(vec3(0.95,0.72,0.48), vec3(0.62,0.68,0.78), smoothstep(0.0,0.5,h));
    vec3 c = mix(vec3(0.08,0.07,0.065), ceu, smoothstep(-0.08,0.06,h));
    float sol = pow(max(dot(n, normalize(vec3(0.7,0.18,-0.7))),0.0), 60.0);
    c += vec3(3.0,1.9,1.0)*sol;
    gl_FragColor = vec4(c,1.0); }`,
})));
const faixa = (w, h, x, y, z, cor) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0.6, 0); amb.add(m); };
faixa(16, 3, 0, 15, 0, new THREE.Color(1.6, 1.55, 1.5));
faixa(3, 8, -14, 4, 6, new THREE.Color(0.7, 0.72, 0.78));
faixa(20, 1, 0, 3, 16, new THREE.Color(1.1, 1.0, 0.92));
scene.environment = pmrem.fromScene(amb, 0.03).texture;
scene.environmentIntensity = 1.0;

const sol = new THREE.DirectionalLight('#ffd2a1', 2.6);
sol.position.set(5, 4.5, -5);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
sol.shadow.radius = 10; sol.shadow.bias = -0.0004;
scene.add(sol);
const frente = new THREE.DirectionalLight('#dfe6f2', 1.1);
frente.position.set(-3, 5, 6);
scene.add(frente);
scene.add(new THREE.HemisphereLight('#cfd8e6', '#2a2420', 0.35));

const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.45 }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
const cv = document.createElement('canvas'); cv.width = cv.height = 256;
const cx = cv.getContext('2d'); const gr = cx.createRadialGradient(128, 128, 8, 128, 128, 128);
gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
const ao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
ao.rotation.x = -Math.PI / 2; ao.position.y = 0.003; scene.add(ao);

const camera = new THREE.PerspectiveCamera(22, 16 / 9, 0.1, 100);
let carro = null;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
window.carregar = async (url, comprimento, giroBase = 0) => {
  const g = await loader.loadAsync(url);
  const raiz = g.scene;
  const box = new THREE.Box3().setFromObject(raiz); const tam = box.getSize(new THREE.Vector3());
  const s = comprimento / Math.max(tam.x, tam.z);
  raiz.scale.setScalar(s);
  const box2 = new THREE.Box3().setFromObject(raiz); const c = box2.getCenter(new THREE.Vector3());
  raiz.position.set(-c.x, -box2.min.y, -c.z);
  raiz.traverse((o) => { if (o.isMesh) { o.geometry.deleteAttribute('tangent'); o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material.envMapIntensity = 1.0; } } });
  carro = new THREE.Group(); const meio = new THREE.Group(); meio.rotation.y = giroBase; meio.add(raiz); carro.add(meio);
  scene.add(carro);
  const b = new THREE.Box3().setFromObject(carro).getSize(new THREE.Vector3());
  ao.scale.set(b.x * 1.25, 1, b.z * 1.12);
  return [b.x, b.y, b.z];
};
function quadro(ang, w, h, dist, alt, alvo) {
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  carro.rotation.y = ang; ao.rotation.z = ang;
  camera.position.set(0, alt, dist); camera.lookAt(0, alvo, 0);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
}
// reflexo no chão molhado: o mesmo carro espelhado, sem chão nem sombra (o site mistura com degradê)
function espelho(on) { carro.scale.y = on ? -1 : 1; chao.visible = !on; ao.visible = !on; }
window.giroQuadro = (i, n, w, h, dist, alt, alvo = 0.6) => {
  const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
  const a = quadro(ang, w, h, dist, alt, alvo);
  espelho(true); const r = quadro(ang, w, h, dist, alt, alvo); espelho(false);
  return [a, r];
};
window.foto = (ang, w, h, dist, alt, alvo = 0.6) => quadro(ang, w, h, dist, alt, alvo);
// Corrige manchas claras "assadas" na textura (reflexo de estúdio que o gerador gravou na cor):
// na lataria, pixels claros e sem cor viram a cor da pintura, mantendo um pouco do sombreado.
// Rodas, vidros e faróis ficam de fora pelas regiões definidas em PROTEGE (espaço do modelo).
window.PINTURA = { placaF: [0.175, -0.24, -0.068, 0.92], placaT: [0.16, -0.17, -0.005, 0.92], cor: [0.055, 0.07, 0.16], debug: 0, lumA: 0.06, lumB: 0.15, satA: 0.12, satB: 0.32 };
window.corrigir = () => carro.traverse((o) => {
  if (!o.isMesh) return;
  const m = o.material; const P = window.PINTURA;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uPint = { value: new THREE.Vector3(...P.cor) };
    sh.uniforms.uDbg = { value: P.debug };
    sh.uniforms.uPlF = { value: new THREE.Vector4(...P.placaF) };
    sh.uniforms.uPlT = { value: new THREE.Vector4(...P.placaT) };
    sh.uniforms.uLim = { value: new THREE.Vector4(P.lumA, P.lumB, P.satA, P.satB) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vObj; uniform vec3 uPint; uniform float uDbg; uniform vec4 uLim;
float roda(vec3 p, float z){ return (1.0 - smoothstep(0.175, 0.2, length(vec2(p.y + 0.14, p.z - z)))) * step(0.26, abs(p.x)); }
float caixa(vec3 p, vec3 mn, vec3 mx){ vec3 q = step(mn, p) * step(p, mx); return q.x * q.y * q.z; }
// placas (frente +z, traseira -z): somem e viram lataria
uniform vec4 uPlF; uniform vec4 uPlT; // (meia largura, y min, y max, |z| min)
float placa(vec3 p){
  float f = caixa(p, vec3(-uPlF.x, uPlF.y, uPlF.w), vec3(uPlF.x, uPlF.z, 1.2));
  float t = caixa(p, vec3(-uPlT.x, uPlT.y, -1.2), vec3(uPlT.x, uPlT.z, -uPlT.w));
  return max(f, t);
}
// 1 = não mexer (rodas, vidros, faróis, lanterna, placas); a frente do carro é +z
float protege(vec3 p){
  float r = max(roda(p, 0.53), roda(p, -0.53));
  float farol = 1.0 - smoothstep(0.12, 0.15, length((vec3(abs(p.x), p.y, p.z) - vec3(0.33, -0.01, 0.84)) * vec3(1.0, 1.3, 0.8)));
  float lanterna = caixa(p, vec3(-1.0, -0.03, -1.1), vec3(1.0, 0.09, -0.88));
  // vidros: acima da linha da cintura, exceto o teto bem no alto e a tampa do motor atrás do vidro traseiro
  float vidro = smoothstep(0.05, 0.08, p.y) * (1.0 - step(0.272, p.y)) * (1.0 - step(p.z, -0.6)) * (1.0 - smoothstep(0.34, 0.37, abs(p.x)));
  return clamp(max(max(r, farol), max(lanterna, vidro)), 0.0, 1.0);
}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)); float mn = min(c.r, min(c.g, c.b));
  float sat = (mx - mn) / (mx + 1e-4); float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float claro = smoothstep(uLim.x, uLim.y, lum) * (1.0 - smoothstep(uLim.z, uLim.w, sat));
  float quente = smoothstep(0.0, 0.035, c.r - c.b) * smoothstep(0.025, 0.07, lum); // manchas marrons/cinza-quente
  float k = max(claro, quente) * (1.0 - protege(vObj));
  vec3 tinta = uPint * (0.75 + 1.2 * lum);
  diffuseColor.rgb = mix(c, uDbg > 0.5 ? vec3(1.0, 0.0, 1.0) : tinta, k);
  float pl = placa(vObj);
  diffuseColor.rgb = mix(diffuseColor.rgb, uDbg > 0.5 ? vec3(0.0, 1.0, 0.0) : uPint * 0.85, pl); }`);
  };
  m.needsUpdate = true;
});
window.EIXOS = [0.3, -0.3];
window.limites = () => { const b = new THREE.Box3(); carro.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox); } }); return [b.min.toArray(), b.max.toArray()]; };
window.solo = () => { const h = {}; carro.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); if (v.y < -0.285) { const k = Math.round(v.z * 50) / 50; h[k] = (h[k] || 0) + 1; } } }); return h; };
window.frente = () => { const h = {}; carro.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes.position; const v = new THREE.Vector3(); let zmin = 9, zmax = -9, ymin=[], ymax=[];
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); if (v.z < -0.97) ymin.push(v.y); if (v.z > 0.97) ymax.push(v.y); } h.minZ_ymax = Math.max(...ymin); h.maxZ_ymax = Math.max(...ymax); }); return h; };
window.pronto = true;
