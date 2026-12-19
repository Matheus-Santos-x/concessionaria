import * as THREE from 'three';
import { criarCarro } from './carro.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
// Estúdio fotográfico: cúpula em degradê + softboxes (reflexo bonito na pintura)
const estudio = new THREE.Scene();
const domo = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: {},
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'varying vec3 p; void main(){ float h = normalize(p).y; vec3 c = mix(vec3(0.06,0.065,0.075), vec3(0.55,0.58,0.62), smoothstep(-0.05,0.6,h)); c = mix(c, vec3(0.09,0.095,0.1), smoothstep(0.0,-0.4,h)); gl_FragColor = vec4(c,1.0); }',
}));
estudio.add(domo);
const caixaLuz = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i * 1.04), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0.6, 0); estudio.add(m); };
caixaLuz(14, 4, 0, 16, 0, 3.2);
caixaLuz(3, 10, 14, 5, 4, 2.2);
caixaLuz(3, 10, -14, 5, -4, 1.6);
caixaLuz(18, 1.2, 0, 4, -16, 2.6);
caixaLuz(18, 1.2, 0, 4, 16, 2.0);
scene.environment = pmrem.fromScene(estudio, 0.02).texture;

const sol = new THREE.DirectionalLight('#ffffff', 2.2);
sol.position.set(3, 7, 4);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.camera.left = -4; sol.shadow.camera.right = 4; sol.shadow.camera.top = 4; sol.shadow.camera.bottom = -4;
sol.shadow.radius = 8;
sol.shadow.bias = -0.0005;
scene.add(sol);
scene.add(new THREE.HemisphereLight('#dfe8ff', '#202020', 0.5));
const contra = new THREE.DirectionalLight('#9fc4ff', 1.2);
contra.position.set(-5, 3, -5);
scene.add(contra);

const chao = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.32 }));
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;
scene.add(chao);
// sombra de contato (mancha macia por baixo do carro)
const cv = document.createElement('canvas'); cv.width = cv.height = 256;
const cx = cv.getContext('2d');
const gr = cx.createRadialGradient(128, 128, 10, 128, 128, 128);
gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
const ao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
ao.rotation.x = -Math.PI / 2; ao.position.y = 0.002;
scene.add(ao);

const camera = new THREE.PerspectiveCamera(24, 16 / 9, 0.1, 100);
let carro = null;
function montar(tipo, cor) {
  if (carro) scene.remove(carro);
  carro = criarCarro(tipo, cor);
  scene.add(carro);
  const L = carro.userData.L || 4.6;
  ao.scale.set(2.6, 1, 5.4);
}
function quadro(ang, w, h, dist = 13.5, alt = 2.6) {
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  carro.rotation.y = ang; ao.rotation.z = ang;
  camera.position.set(0, alt, dist);
  camera.lookAt(0, 0.62, 0);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
}
window.giro = (tipo, cor, n, w, h, dist, alt) => { montar(tipo, cor); const out = []; for (let i = 0; i < n; i++) out.push(quadro(-Math.PI / 2 + (i / n) * Math.PI * 2, w, h, dist, alt)); return out; };
window.foto = (tipo, cor, ang, w, h, dist, alt) => { montar(tipo, cor); return quadro(ang, w, h, dist, alt); };
window.pronto = true;
