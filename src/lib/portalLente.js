/**
 * Lente do portal (efeito "fisheye" ao entrar pelo O).
 *
 * Desenha a mesma cena do SVG da abertura (fundo escuro, letras, anel laranja e o buraco do O)
 * num <canvas> WebGL2, e passa tudo por uma lente:
 *  - olho de peixe: as letras envergam em volta do O enquanto a câmera entra;
 *  - zoom blur: rastro radial que aumenta com a velocidade da rolagem;
 *  - aberração cromática leve nas bordas (as cores se separam um pouquinho).
 * O anel e o buraco são calculados por conta (círculos perfeitos em qualquer zoom); as letras vêm
 * de uma textura desenhada uma vez com a mesma fonte do site.
 * Sem WebGL2, devolve null e o site continua com o SVG normal.
 */

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;      // tamanho do canvas em px
uniform float uK0;      // px por unidade do logo (zoom 1)
uniform vec2 uOff;      // deslocamento do viewBox na tela (px)
uniform vec2 uC;        // centro do O (unidades do logo)
uniform float uS;       // zoom atual
uniform float uRh;      // raio do buraco
uniform float uRo;      // raio de fora do anel
uniform vec4 uTexRect;  // área da textura (unidades do logo)
uniform sampler2D uTex;
uniform float uAmt;     // força do olho de peixe
uniform float uBlur;    // comprimento do rastro radial
uniform float uCA;      // separação das cores
uniform vec3 uBg;
uniform vec3 uRing;
uniform vec3 uInk;
uniform int uN;
out vec4 cor;

vec2 cs;

vec4 cena(vec2 scr) {
  float k = uK0 * uS;
  vec2 P = uC + (scr - cs) / k;
  float d = length(P - uC);
  float px = 1.2 / k;
  float fora = smoothstep(uRh - px, uRh + px, d);     // 0 dentro do buraco
  float anel = 1.0 - smoothstep(uRo - px, uRo + px, d);
  vec2 uv = (P - uTexRect.xy) / uTexRect.zw;
  // lê a textura sempre (fora de if): no celular, ler dentro de um if quebra o mipmap e
  // desenhava riscos tracejados nas bordas da textura
  vec2 dentro = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  float letra = texture(uTex, clamp(uv, 0.0, 1.0)).a * dentro.x * dentro.y;
  vec3 c = mix(mix(uBg, uInk, letra), uRing, anel);
  return vec4(c * fora, fora);
}

void main() {
  vec2 scr = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  cs = uOff + uK0 * uC;
  vec2 d = scr - cs;
  float L = length(uRes) * 0.5;
  float r2 = dot(d, d) / (L * L);
  // lente "negativa" (almofada): as bordas vêm para a frente e se curvam abraçando o O,
  // e o O fica um pouco mais fundo, como um túnel em que a gente entra
  // (curva que só estica, nunca dobra: cada ponto da tela continua vindo de um ponto só)
  vec2 dl = d * (1.0 + uAmt * 0.3) / sqrt(1.0 + uAmt * 3.0 * r2);
  float borda = clamp(r2, 0.0, 1.5);
  float ca = uCA * borda;
  vec4 soma = vec4(0.0);
  for (int j = 0; j < 12; j++) {
    if (j >= uN) break;
    float t = uN > 1 ? float(j) / float(uN - 1) : 0.0;
    float e = 1.0 - uBlur * t;
    vec4 g = cena(cs + dl * e);
    float r = cena(cs + dl * e * (1.0 + ca)).r;
    float b = cena(cs + dl * e * (1.0 - ca)).b;
    soma += vec4(r, g.g, b, g.a);
  }
  cor = soma / float(uN);
}`;

function hex(h) {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compilar(gl, tipo, src) {
  const s = gl.createShader(tipo);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} o  vb {x,y,w,h}, letras [{ch,x}], fonte, tamanho, cx, cy, rBuraco, rAnel, cores
 */
export function criarLente(canvas, o) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;

  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compilar(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compilar(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.warn('Lente do portal desligada:', e);
    return null;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  for (const n of ['uRes', 'uK0', 'uOff', 'uC', 'uS', 'uRh', 'uRo', 'uTexRect', 'uTex', 'uAmt', 'uBlur', 'uCA', 'uBg', 'uRing', 'uInk', 'uN'])
    U[n] = gl.getUniformLocation(prog, n);

  // textura das letras: desenhada uma vez, com folga de resolução para o zoom
  const { vb } = o;
  const celular = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  // celular: textura menor (menos memória de vídeo, a lente liga mais rápido)
  const maxT = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), celular ? 2048 : 4096);
  const texW = maxT;
  const texH = Math.max(2, Math.round((texW * vb.h) / vb.w));
  const c2 = document.createElement('canvas');
  c2.width = texW;
  c2.height = texH;
  const ctx = c2.getContext('2d');
  const esc = texW / vb.w;
  ctx.setTransform(esc, 0, 0, esc, -vb.x * esc, -vb.y * esc);
  ctx.font = `800 ${o.tamanho}px ${o.fonte}`;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  for (const l of o.letras) ctx.fillText(l.ch, l.x, 0);

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.uTex, 0);

  gl.uniform4f(U.uTexRect, vb.x, vb.y, vb.w, vb.h);
  gl.uniform2f(U.uC, o.cx, o.cy);
  gl.uniform1f(U.uRh, o.rBuraco);
  gl.uniform1f(U.uRo, o.rAnel);
  gl.uniform3fv(U.uBg, hex(o.cores.fundo));
  gl.uniform3fv(U.uRing, hex(o.cores.anel));
  gl.uniform3fv(U.uInk, hex(o.cores.letra));

  const amostras = celular ? 6 : 10;
  let dpr = 1;

  const medir = () => {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, celular ? 1.5 : 2);
    canvas.width = Math.max(1, Math.round(box.width * dpr));
    canvas.height = Math.max(1, Math.round(box.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    const k0 = Math.min(box.width / vb.w, box.height / vb.h);
    const ox = (box.width - vb.w * k0) / 2 - vb.x * k0;
    const oy = (box.height - vb.h * k0) / 2 - vb.y * k0;
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uK0, k0 * dpr);
    gl.uniform2f(U.uOff, ox * dpr, oy * dpr);
  };
  medir();

  return {
    medir,
    /** s: zoom atual; amt: força da lente (0..1); blur: rastro (0..1) */
    desenhar(s, amt, blur) {
      gl.uniform1f(U.uS, s);
      gl.uniform1f(U.uAmt, amt);
      gl.uniform1f(U.uBlur, blur);
      gl.uniform1f(U.uCA, 0.018 * amt + blur * 0.25);
      gl.uniform1i(U.uN, blur > 0.002 ? amostras : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destruir() {
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
