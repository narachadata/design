// 매끄러운 슬로모션 (12/10): 앞 장면과 다음 장면 사이의 그림을 새로 만들어 넣음.
// 파이널컷·프리미어의 '광학 흐름'처럼 화면 조각이 어디로 움직였는지 찾아(큰 움직임부터 차츰 잘게) 그만큼 옮겨 섞음. 못 찾은 곳은 두 그림을 섞음.
window.NC = window.NC || {};
NC.vflow = (function () {
  let cv = null, gl = null, bad = false, P = null, tA, tB, F = [], vao, key = null, LV = [];
  const VS = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const H = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B,D;uniform vec2 S;uniform float lod,f,first;';
  /* 한 단계: 이 칸(S = 격자 크기)에서 가장 닮은 움직임 d 찾기 — A(p - d/2) ≈ B(p + d/2) */
  const FIND = H + `
float cost(vec2 p,vec2 d){float s=0.;vec2 h=d*.5;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 q=vec2(i,j)/S;float w=1./(1.+.18*float(i*i+j*j));vec3 e=abs(textureLod(A,p-h+q,lod).rgb-textureLod(B,p+h+q,lod).rgb);s+=w*dot(e,vec3(1.));}vec2 k=d*S;return s;}
void main(){vec2 best=vec2(0.);float bc=cost(v,best)-.06;
 if(first>.5){for(int j=-5;j<=5;j++)for(int i=-5;i<=5;i++){vec2 d=vec2(i,j)/S;float c=cost(v,d)+.02*length(vec2(i,j));if(c<bc){bc=c;best=d;}}}
 else{vec2 u=1./S*1.5;vec2 cs[9];cs[0]=texture(D,v).xy;cs[1]=texture(D,v+vec2(u.x,0.)).xy;cs[2]=texture(D,v-vec2(u.x,0.)).xy;cs[3]=texture(D,v+vec2(0.,u.y)).xy;cs[4]=texture(D,v-vec2(0.,u.y)).xy;cs[5]=texture(D,v+u*2.).xy;cs[6]=texture(D,v-u*2.).xy;cs[7]=texture(D,v+vec2(u.x,-u.y)*2.).xy;cs[8]=texture(D,v+vec2(-u.x,u.y)*2.).xy;
  for(int k=0;k<9;k++){float c=cost(v,cs[k])+(k==0?0.:.015);if(c<bc){bc=c;best=cs[k];}}
  vec2 b0=best;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){if(i==0&&j==0)continue;vec2 d=b0+vec2(i,j)/S;float c=cost(v,d)+.012*length(vec2(i,j));if(c<bc){bc=c;best=d;}}}
 o=vec4(best,bc,1.);}`;
  /* 이웃과 견주어 튀는 움직임을 고름 (가운데값 — 벡터) */
  const SMOOTH = H + `void main(){vec2 c[9];int n=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)c[n++]=texture(D,v+vec2(i,j)/S).xy;float bs=1e9;vec2 b=c[4];for(int i=0;i<9;i++){float s=0.;for(int j=0;j<9;j++)s+=length(c[i]-c[j]);if(s<bs){bs=s;b=c[i];}}vec2 m=b*2.;float w=2.;for(int i=0;i<9;i++){float k=exp(-dot(c[i]-b,c[i]-b)*dot(S,S)*.08);m+=c[i]*k;w+=k;}o=vec4(m/w,0.,1.);}`;
  const WARP = H + `
void main(){vec2 d=texture(D,v).xy;d=texture(D,v-(f-.5)*d).xy;d=texture(D,v-(f-.5)*d).xy;
 vec2 pa=v-f*d,pb=v+(1.-f)*d;vec3 a=texture(A,pa).rgb,b=texture(B,pb).rgb;
 float e=length(textureLod(A,pa,2.).rgb-textureLod(B,pb,2.).rgb);vec3 w=mix(a,b,f);
 vec3 x=mix(texture(A,v).rgb,texture(B,v).rgb,f);
 /* 둘레까지 살펴 움직임이 제멋대로면(소용돌이 무늬) 그곳은 옮기지 않고 두 그림을 섞음 */
 vec2 r=vec2(.016,.016*S.x/S.y);float m=0.,g=0.;for(int i=0;i<12;i++){float t=float(i)*.5236,k=i%2==0?1.:.5;vec2 q=v+vec2(cos(t),sin(t))*r*k,dq=texture(D,q).xy;m+=min(.8,length(textureLod(A,q-f*dq,2.).rgb-textureLod(B,q+(1.-f)*dq,2.).rgb));g+=min(1.,length((dq-d)*vec2(S.x/S.y,1.))*14.);}
 m/=12.;g/=12.;float bad=max(smoothstep(.16,.42,e),max(smoothstep(.07,.2,m)*smoothstep(.12,.4,g),smoothstep(.38,.62,g)));
 vec2 ia=step(vec2(0.),pa)*step(pa,vec2(1.)),ib=step(vec2(0.),pb)*step(pb,vec2(1.));float oa=ia.x*ia.y,ob=ib.x*ib.y;if(oa<.5&&ob>.5)w=b;if(ob<.5&&oa>.5)w=a;
 o=vec4(mix(w,x,bad),1.);}`;
  function start() {
    if (gl || bad) return !!gl; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) { gl = null; bad = true; return false; }
    gl.getExtension('OES_texture_float_linear'); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; P = null; key = null; LV = []; });
    const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }, pr = fs => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; ['A', 'B', 'D', 'S', 'lod', 'f', 'first'].forEach(k => { u[k] = gl.getUniformLocation(p, k); }); return { p, u }; };
    try { P = { find: pr(FIND), smooth: pr(SMOOTH), warp: pr(WARP) }; } catch (e) { console.warn('슬로모션 준비 실패', e); gl = null; bad = true; return false; }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tx = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return t; }; tA = tx(); tB = tx(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); return true;
  }
  const mk = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, fb, w, h }; };
  function levels(W, H2) { const lg = Math.max(W, H2), L = []; [24, 48, 96, 192, 320].forEach(n => { const k = n / lg, w = Math.max(6, Math.round(W * k)), h = Math.max(6, Math.round(H2 * k)); L.push({ a: mk(w, h), b: mk(w, h), w, h, lod: Math.max(0, Math.log2(W / w)) }); }); return L; }
  const bind = (u, t, i, loc) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, i); };
  function draw(pg, to, w, h, set, D) { gl.useProgram(pg.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); bind(0, tA, 0, pg.u.A); bind(0, tB, 1, pg.u.B); if (D) bind(0, D, 2, pg.u.D); gl.uniform2f(pg.u.S, w, h); set(pg.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /* a·b = 캔버스(같은 크기), id = 두 그림을 가리키는 이름(같으면 움직임을 다시 찾지 않음), f = 0~1 */
  function mix(a, b, f, id) {
    if (!start()) return null; const W = a.width, H2 = a.height; if (cv.width !== W || cv.height !== H2 || !LV.length) { cv.width = W; cv.height = H2; LV = levels(W, H2); key = null; }
    if (key !== id) { [[tA, a], [tB, b]].forEach(([t, c]) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); });
      let prev = null; LV.forEach((l, i) => { draw(P.find, l.a.fb, l.w, l.h, u => { gl.uniform1f(u.lod, l.lod); gl.uniform1f(u.first, i ? 0 : 1); }, prev || LV[0].b.t); draw(P.smooth, l.b.fb, l.w, l.h, () => {}, l.a.t); prev = l.b.t; }); key = id; }
    draw(P.warp, null, W, H2, u => { gl.uniform1f(u.f, f); }, LV[LV.length - 1].b.t); return cv;
  }
  return { mix, ok: () => start() };
})();
