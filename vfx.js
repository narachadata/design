// 영상 공방 효과 모음 (12/10 팀장님 「영상 효과들을 넣을 수 있으면 · 효과모음만 따로 볼 수 있는 메뉴」)
// 파이널컷·프리미어·캡컷에서 많이 쓰는 효과를 화면 그리기(WebGL 셰이더)로 만듦 → 미리보기와 저장본이 같은 코드로 그려짐.
// 효과 한 개 = 타임라인 「효과」 줄의 조각 { vfx: 효과 이름, at, dur, a: 세기 0~1 }. 그 시간 동안 화면 전체에 걸림 (프리미어 '조정 레이어'처럼 여러 장면에 걸쳐도 됨).
window.NC = window.NC || {};
NC.vfx = (function () {
  const CATS = [['hit', '타격·순간'], ['film', '영화·필름'], ['light', '빛·날림'], ['digi', '디지털·글리치'], ['warp', '모양·변형'], ['art', '그림체'], ['act', '액션·스포츠'], ['glow', '빛 효과'], ['look', '영화 색감']];  /* 12/18 액션·빛·색감: 보리스FX 사파이어·레드자이언트 유니버스·매직불릿에서 많이 쓰는 효과를 본떠 만듦 */
  /* 셰이더에서 쓰는 이름 — u: 자리(0~1, 위가 0) · q: 가운데가 0인 자리(세로 기준 비율) · t: 시작하고 흐른 초 · p: 0~1 진행 · A: 세기 0~1 · R: 화면 크기 · asp: 가로/세로 · F: 1 - p 를 부드럽게(순간 효과가 잦아듦) */
  const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o_; uniform sampler2D tx; uniform vec2 R; uniform float t,p,A,D;
#define asp (R.x/R.y)
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 n){return fract(sin(dot(n,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 x){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(x);x=x*2.03+7.1;a*=.5;}return s;}
vec2 mir(vec2 u){u=abs(mod(u,2.));return mix(u,2.-u,step(1.,u));}
vec3 S(vec2 u){return texture(tx,mir(u)).rgb;} float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);} vec3 scr(vec3 a,vec3 b){return 1.-(1.-a)*(1.-clamp(b,0.,1.));}
vec3 blur(vec2 u,float r){vec3 s=vec3(0);float w=0.;for(int i=0;i<28;i++){float f=float(i)+.5,a=f*2.39996,k=sqrt(f/28.);float g=exp(-k*k*1.6);s+=S(u+vec2(cos(a)/asp,sin(a))*k*r)*g;w+=g;}return s/w;}
vec3 sat(vec3 c,float k){return mix(vec3(lum(c)),c,k);} vec3 con(vec3 c,float k){return (c-.5)*k+.5;}
float vg(vec2 u,float a,float b){vec2 d=u-.5;return smoothstep(a,b,length(d)*1.414);}
float edge(vec2 u,float w){vec2 e=w/R;float a=lum(S(u+vec2(-e.x,-e.y))),b=lum(S(u+vec2(0,-e.y))),c=lum(S(u+vec2(e.x,-e.y))),d=lum(S(u+vec2(-e.x,0))),f=lum(S(u+vec2(e.x,0))),g=lum(S(u+vec2(-e.x,e.y))),h=lum(S(u+vec2(0,e.y))),i=lum(S(u+vec2(e.x,e.y)));return length(vec2(-a-2.*d-g+c+2.*f+i,-a-2.*b-c+g+2.*h+i));}
`;
  const MAIN = b => `${HEAD}void main(){vec2 u=v,q=(v-.5)*vec2(asp,1.);float F=pow(1.-p,2.);vec3 c=vec3(0);${b}o_=vec4(clamp(c,0.,1.),1.);}`;
  /* [이름표, 이름, 갈래, 순간이면 길이(초) 아니면 0, 처음 세기, 설명, 셰이더] — 계속 거는 효과는 처음·끝 0.25초를 서서히(Z) */
  const Z = 'float Z=A*clamp(min(t/.25,(D-t)/.25),0.,1.);';
  const L = [
    /* ---- 타격·순간 ---- */
    ['flash', '번쩍', 'hit', 0.4, 0.8, '하얗게 번쩍 — 컷이 바뀌는 순간, 타격 순간', 'c=S(u);c=c*(1.+F*A*1.6)+F*A*.75;', 'whip'],
    ['strobe', '번쩍번쩍', 'hit', 0.6, 0.8, '사진기 플래시가 여러 번 터지듯', 'c=S(u);float e=step(.5,fract(p*4.-.02))*(1.-p*.6);c=mix(c,vec3(1.),e*A*.9);', ''],
    ['bflash', '깜빡 어두워짐', 'hit', 0.35, 0.9, '눈을 감았다 뜨듯 검게', 'c=S(u)*(1.-sin(p*3.14159)*A);', ''],
    ['invert', '반전 번쩍', 'hit', 0.35, 1, '색이 뒤집히며 번쩍 — 액션·뮤직비디오', 'c=S(u);float e=step(fract(p*3.),.55)*step(p,.95);c=mix(c,vec3(1.)-c,e*A);', 'whip'],
    ['shake', '화면 흔들림', 'hit', 0.6, 0.7, '쿵 하고 카메라가 흔들림 — 격파·착지', 'vec2 d=vec2(ns(vec2(t*34.,1.)),ns(vec2(t*29.,9.)))-.5;float a=(ns(vec2(t*22.,5.))-.5)*.09*A*F;vec2 w=rot(a)*q/(1.+.1*A*F);c=S(w/vec2(asp,1.)+.5+d*.13*A*F);', 'impact'],
    ['punch', '쿵 확대', 'hit', 0.5, 0.6, '순간 확대됐다 돌아옴 — 박자·타격 강조', 'float e=p<.14?p/.14:pow(1.-(p-.14)/.86,2.);vec2 d=(u-.5);for(int i=0;i<8;i++){float z=1.+.42*A*e*(.86+.02*float(i));c+=S(d/z+.5);}c/=8.;', 'mitt'],
    ['zoomin', '빨려들기', 'hit', 0.5, 0.6, '가운데로 빨려드는 줌 블러', 'float e=sin(p*3.14159);vec2 d=u-.5;for(int i=0;i<22;i++){c+=S(.5+d*(1.-e*A*.5*float(i)/22.));}c/=22.;c*=1.+e*.15;', 'softwhoosh'],
    ['spin', '빙글 블러', 'hit', 0.5, 0.6, '화면이 빙그르 도는 블러 — 돌려차기', 'float e=sin(p*3.14159);for(int i=0;i<22;i++){c+=S(rot(e*A*.5*(float(i)/22.-.5))*q/vec2(asp,1.)+.5);}c/=22.;', 'whip'],
    ['whipx', '휙 (가로)', 'hit', 0.4, 0.7, '옆으로 휙 지나가는 모션 블러', 'float e=sin(p*3.14159);for(int i=0;i<24;i++){c+=S(u+vec2((float(i)/24.-.5)*e*A*.5,0.));}c/=24.;', 'whip'],
    ['rgbhit', '색 갈라짐', 'hit', 0.5, 0.6, '빨강·파랑이 어긋나며 튐 (RGB 스플릿)', 'float j=h1(floor(t*18.))-.5,e=A*F*.07;vec2 d=vec2(e*(1.+j),e*j*.5);c=vec3(S(u+d).r,S(u).g,S(u-d).b);', 'zip'],
    ['wave', '충격파', 'hit', 0.9, 0.7, '가운데서 물결이 퍼져 나감 — 격파·기합', 'float r=p*1.15,d=length(q)-r,w=exp(-d*d*120.)*(1.-p);vec2 n=normalize(q+1e-5);c=S(u-n/vec2(asp,1.)*w*.11*A);c+=w*.22*A;', 'impact'],
    ['lines', '만화 집중선', 'hit', 0.9, 0.8, '가운데를 향한 만화 집중선', 'c=S(u);float a=atan(q.y,q.x)*28.,s=floor(t*14.),n=ns(vec2(a,s*7.3))*.6+ns(vec2(a*3.1,s*3.7))*.4,m=smoothstep(.22,.62,length(q/vec2(mix(1.,asp,.6),1.)));float l=smoothstep(.56,.66,n)*m*min(1.,(1.-p)*5.);c=mix(c,vec3(1.),l*A);', 'whip'],
    ['burn', '하얗게 타오름', 'hit', 0.9, 0.7, '빛이 확 번졌다 가라앉음 — 장면 전환·등장', 'vec3 b=blur(u,.09*F+.004);c=scr(S(u),b*F*2.4*A);c+=F*A*.35;', 'softwhoosh'],
    ['heart', '두근두근', 'hit', 1.1, 0.5, '심장 뛰듯 두 번 커졌다 작아짐', 'float e=exp(-pow((p-.12)*14.,2.))+.65*exp(-pow((p-.36)*14.,2.));c=S((u-.5)/(1.+.22*A*e)+.5);c*=1.-vg(u,.5,1.1)*e*.4*A;', 'buk'],
    ['bolt', '번개', 'hit', 0.6, 0.8, '번개가 치며 번쩍', 'c=S(u);float s=floor(t*9.),x0=.25+.5*h1(s+3.),x=x0+(fbm(vec2(u.y*5.,s*4.7))-.5)*.5*(.3+u.y)+(fbm(vec2(u.y*22.,s))-.5)*.06,d=abs(u.x-x)*asp,f=step(.35,fract(t*9.))*step(h1(s*1.7),.85)*(1.-p);c=scr(c*(1.-.35*A*(1.-p)),vec3(.75,.85,1.)*(.004/(d+.002)+.03/(d+.12))*f*A*1.2);c+=vec3(.5,.6,.9)*f*.25*A;', 'impact'],
    /* ---- 영화·필름 ---- */
    ['lbox', '시네마 띠', 'film', 0, 1, '위아래 검은 띠 — 영화 화면 비율', '2d', ''],
    ['teal', '블록버스터 색', 'film', 0, 0.7, '어두운 곳은 청록, 밝은 곳은 주황 (할리우드 색)', 'c=S(u);float l=lum(c);vec3 g=con(c,1.12);g+=mix(vec3(-.06,.02,.09),vec3(.11,.03,-.09),smoothstep(.2,.8,l));c=mix(c,g,Z);', ''],
    ['noir', '느와르 흑백', 'film', 0, 1, '대비가 강한 흑백', 'c=S(u);vec3 g=vec3(con(vec3(lum(c)),1.45))*(1.-vg(u,.6,1.25)*.6);c=mix(c,g,Z);', ''],
    ['gold', '노을빛', 'film', 0, 0.7, '해 질 녘처럼 따뜻하게', 'c=S(u);vec3 g=con(c*vec3(1.14,1.0,.8)+vec3(.05,.015,0.),1.04);g=scr(g,vec3(1.,.55,.2)*.28*smoothstep(1.,0.,length(u-vec2(.85,.1))));c=mix(c,g,Z);', ''],
    ['cold', '새벽빛', 'film', 0, 0.7, '차갑고 푸르게 — 긴장·새벽 훈련', 'c=S(u);vec3 g=con(sat(c,.75)*vec3(.82,.97,1.16),1.1);c=mix(c,g,Z);', ''],
    ['fade', '빛바랜 사진', 'film', 0, 0.8, '검정이 들뜬 옅은 색 — 추억', 'c=S(u);vec3 g=sat(c,.6)*.82+vec3(.13,.11,.1);g*=vec3(1.04,1.,.92);c=mix(c,g,Z);', ''],
    ['old', '옛날 영화', 'film', 0, 0.9, '먼지·긁힘·깜빡임이 있는 낡은 필름', 'float s=floor(t*16.);vec2 w=u+vec2(h1(s)-.5,h1(s+7.)-.5)*.006*Z;vec3 g=vec3(lum(S(w)))*vec3(1.1,.95,.72);g=con(g,1.15)*(.9+.16*h1(s*1.3));g*=1.-vg(u,.45,1.2)*.75;float l=h1(s*.37);g+=.35*step(abs(u.x-l)*R.x,1.2)*step(.45,h1(s+2.));float k=ns(u*vec2(asp,1.)*26.+s*13.);g*=1.-.8*smoothstep(.93,.97,k);g+=(h2(u*R+s)-.5)*.14;c=mix(S(u),g,Z);', ''],
    ['grain', '필름 입자', 'film', 0, 0.6, '고운 필름 알갱이', 'c=S(u);float n=h2(floor(u*R/1.5)+floor(t*24.)*vec2(7.,13.))-.5;c+=n*.3*Z*(1.-.5*lum(c));', ''],
    ['vig', '가장자리 어둡게', 'film', 0, 0.7, '가운데로 시선을 모음 (비네트)', 'c=S(u)*(1.-vg(u,.42,1.2)*Z);', ''],
    ['glow', '뽀샤시', 'film', 0, 0.6, '밝은 곳이 은은하게 번짐 (글로우)', 'vec3 b=blur(u,.05);c=S(u);vec3 g=scr(c,max(b-.25,0.)*.9);c=mix(c,g,Z);', ''],
    ['dream', '꿈결', 'film', 0, 0.7, '가장자리가 흐려지고 빛이 번짐 — 회상', 'vec3 b=blur(u,.07);c=S(u);float m=vg(u,.2,.95);vec3 g=mix(c,b,m);g=scr(g,b*.45)*vec3(1.03,1.,.96);c=mix(c,g,Z);', ''],
    ['streak', '가로 빛줄기', 'film', 0, 0.7, '밝은 곳에서 푸른 빛줄기가 옆으로 (아나모픽)', 'c=S(u);vec3 b=vec3(0);for(int i=-16;i<=16;i++){float f=float(i)/16.;vec3 k=S(u+vec2(f*.3,0.));b+=max(k-.62,0.)*(1.-abs(f));}c=scr(c,b*.2*vec3(.5,.75,1.4)*Z*1.6);', ''],
    ['tilt', '미니어처', 'film', 0, 0.8, '위아래를 흐려 장난감 마을처럼', 'float m=smoothstep(.1,.42,abs(u.y-.52));vec3 b=blur(u,.045*m*Z+.0005);c=mix(b,con(sat(b,1.35),1.06),Z);', ''],
    /* ---- 빛·날림 ---- */
    ['leak', '빛샘', 'light', 0, 0.8, '주황·분홍 빛이 스며듦 — 감성·브이로그', 'c=S(u);float n=fbm(vec2(u.x*1.3-t*.22,u.y*.9+t*.12)),m=smoothstep(.36,.78,n+.28*sin(t*.8+u.x*2.4)*smoothstep(.2,.9,abs(u.x-.5)*2.));c=scr(c,(vec3(1.,.45,.12)*m+vec3(1.,.2,.45)*m*smoothstep(.3,.9,u.y)*.6)*Z);', ''],
    ['flare', '햇살 플레어', 'light', 0, 0.8, '햇빛이 비치며 렌즈 빛망울', 'c=S(u);vec2 s=vec2((-.36+.1*sin(t*.5))*asp,-.36);float d=length(q-s),a=atan(q.y-s.y,q.x-s.x);vec3 g=vec3(1.,.82,.55)*(.07/(d+.05)+.16*exp(-d*3.)*(.6+.4*ns(vec2(a*7.,t*.4))));for(int i=1;i<6;i++){float f=float(i);vec2 k=-s*(f*.42-.5);float r=.03+.035*h1(f),e=smoothstep(r,r*.82,length(q-k));g+=e*.09*vec3(h1(f+2.),.7,h1(f+5.));}c=scr(c,g*Z);', ''],
    ['bokeh', '빛망울', 'light', 0, 0.8, '동그란 빛이 둥실 — 파티·졸업·밤', 'c=S(u);vec3 g=vec3(0);for(int i=0;i<22;i++){float f=float(i);vec2 k=vec2((fract(h1(f)+t*.012*(h1(f+3.)-.5))-.5)*asp*1.2,fract(h1(f+9.)-t*(.018+.03*h1(f+4.)))*1.3-.65);float r=.025+.07*h1(f+1.),d=length(q-k),e=smoothstep(r,r*.75,d)*(.4+.6*smoothstep(r*.5,r,d));g+=e*(.35+.25*sin(t*1.3+f*2.))*mix(vec3(1.,.75,.4),vec3(.7,.8,1.),h1(f+6.));}c=scr(c,g*.75*Z);', ''],
    ['sparkle', '반짝이', 'light', 0, 0.8, '별빛이 반짝 — 칭찬·축하·승급', 'c=S(u);vec3 g=vec3(0);for(int i=0;i<26;i++){float f=float(i),b=floor(t*.9+h1(f)*7.),w=fract(t*.9+h1(f)*7.);vec2 k=vec2((h1(f*3.1+b)-.5)*asp,h1(f*5.7+b*1.3)-.5),d=abs(q-k);float e=sin(w*3.14159),s=.02+.035*h1(f+b);float z=.0007/(d.x*d.y*18.+.0006)*smoothstep(s*3.,0.,d.x+d.y);g+=z*e*vec3(1.,.93,.7);}c=scr(c,g*Z);', 'sparkle'],
    ['ember', '불티', 'light', 0, 0.8, '불꽃 조각이 날아오름 — 시범·강한 장면', 'c=S(u);vec3 g=vec3(0);for(int i=0;i<40;i++){float f=float(i),sp=.1+.22*h1(f+2.),y=fract(h1(f)+t*sp);vec2 k=vec2((h1(f+5.)-.5)*asp*1.1+.06*sin(t*2.*h1(f+1.)+f)+.05*y,.6-y*1.25);float d=length(q-k),r=.0016+.003*h1(f+8.);g+=vec3(1.,.5,.14)*(r/(d+.001))*smoothstep(.09,0.,d)*(1.-y)*(.6+.4*sin(t*9.+f));}c=scr(con(c,1.04),g*1.2*Z);c+=vec3(.09,.025,0.)*Z*u.y;', ''],
    ['dust', '먼지빛', 'light', 0, 0.8, '햇살 속 먼지가 떠다님 — 새벽 도장', 'c=S(u);vec3 g=vec3(0);for(int i=0;i<46;i++){float f=float(i);vec2 k=vec2((fract(h1(f)+.02*t*(h1(f+2.)-.3))-.5)*asp*1.1,fract(h1(f+7.)+.016*t*(h1(f+4.)-.5)+.01*sin(t+f))-.5);float r=.0015+.005*h1(f+3.);g+=smoothstep(r*1.6,0.,length(q-k))*(.25+.35*sin(t*.8+f*3.));}float ray=smoothstep(.9,.1,abs(u.x*.8+u.y*.5-.45+.05*sin(t*.3)))*.14;c=scr(c,(max(g,0.)*vec3(1.,.95,.82)+ray*vec3(1.,.9,.7))*Z);', ''],
    ['snow', '눈', 'light', 0, 0.8, '눈이 내림 — 겨울방학·성탄', 'c=S(u);float g=0.;for(int l=0;l<5;l++){float f=float(l),s=5.+f*4.;vec2 w=q*s+vec2(sin(t*.4+f)*.6+t*.25,-t*(1.5+f*.28)),i=floor(w),k=fract(w)-.5;vec2 r=vec2(h2(i+f*17.),h2(i+f*31.+5.))-.5;float d=length(k-r*.7);g+=smoothstep(.13-.012*f,.02,d)*(.95-f*.13)*step(.35,h2(i+3.));}c=scr(c,vec3(g)*Z);', ''],
    ['rain', '비', 'light', 0, 0.7, '빗줄기 — 슬픈 장면·긴장', 'c=S(u)*(1.-.22*Z);c=mix(c,c*vec3(.86,.95,1.1),Z);float g=0.;for(int l=0;l<4;l++){float f=float(l),s=26.+f*16.;vec2 w=vec2((q.x+q.y*.12)*s,q.y*(1.6+f*.4)-t*(4.2+f*.8)+h1(floor((q.x+q.y*.12)*s)+f*9.)*9.);float k=h2(floor(w)+f);g+=step(.72,k)*smoothstep(.5,.0,abs(fract(w.x)-.5)*4.)*smoothstep(0.,.5,fract(w.y))*smoothstep(1.,.85,fract(w.y))*(.34-.05*f);}c=scr(c,vec3(.75,.85,1.)*g*Z);', ''],
    ['petal', '벚꽃', 'light', 0, 0.8, '분홍 꽃잎이 흩날림 — 봄·입학', '2d', ''],
    ['confetti', '색종이', 'light', 0, 0.9, '색종이가 쏟아짐 — 축하·승급·우승', '2d', 'cheer'],
    ['firework', '폭죽', 'light', 0, 0.9, '폭죽이 팡팡 — 축제·마무리', '2d', ''],
    ['smoke', '안개', 'light', 0, 0.6, '안개가 깔림 — 신비로운 등장', 'c=S(u);float n=fbm(vec2(q.x*2.-t*.12,q.y*2.6+t*.05)+fbm(q*2.+t*.07)*1.4);c=mix(c,vec3(.86,.89,.94),smoothstep(.3,.85,n)*smoothstep(-.35,.6,q.y)*Z*.95);', ''],
    /* ---- 디지털·글리치 ---- */
    ['glitch', '글리치', 'digi', 0, 0.7, '화면이 지지직 찢어짐', 'float s=floor(t*11.),on=step(.35,h1(s*1.7+.3)),b=floor(u.y*(8.+10.*h1(s))),g=h2(vec2(b,s));vec2 w=u;w.x+=(step(.72,g)*(h2(vec2(s,b))-.5)*.24)*Z*on;float e=.016*Z*on*(h1(s+4.)-.2);c=vec3(S(w+vec2(e,0.)).r,S(w).g,S(w-vec2(e,0.)).b);float k=step(.95,h2(vec2(floor(u.x*7.)+s,floor(u.y*22.))))*on*Z;c=mix(c,c.gbr+.1,k);c*=1.-.13*Z*step(.5,fract(u.y*R.y/4.));', 'zip'],
    ['vhs', '비디오테이프', 'digi', 0, 0.8, '90년대 VHS 화면', 'float y=floor(u.y*240.)/240.;vec2 w=u;w.x+=((ns(vec2(y*90.,t*9.))-.5)*.006+smoothstep(.035,0.,abs(u.y-fract(t*.17)*1.2+.1))*.025*(h2(vec2(y,t))-.2)+step(.965,u.y)*(h2(vec2(y,floor(t*30.)))-.5)*.12)*Z;vec3 k=S(w);float l=lum(k);vec3 ch=(S(w+vec2(.006,0.))+S(w+vec2(.011,0.))+S(w+vec2(.002,0.)))/3.-lum(S(w+vec2(.006,0.)));vec3 g=vec3(l)+ch*1.25;g=con(g,.92)*vec3(1.03,.99,1.05)+.02;g*=.93+.07*sin(u.y*R.y*1.6);g+=(h2(u*R+t)-.5)*.11;g+=step(.985,h2(vec2(floor(u.x*40.+t*60.),y*200.)))*smoothstep(.04,0.,abs(u.y-fract(t*.17)*1.2+.1))*.6;c=mix(S(u),g,Z);', ''],
    ['crt', '옛날 텔레비전', 'digi', 0, 0.8, '볼록한 브라운관 화면', 'vec2 d=u*2.-1.;vec2 w=d*(1.+.1*Z*dot(d.yx,d.yx))*.5+.5;float in_=step(0.,w.x)*step(w.x,1.)*step(0.,w.y)*step(w.y,1.);vec3 k=S(w);k*=.82+.18*sin(w.y*R.y*1.1);k*=1.+.12*sin(gl_FragCoord.x*2.1+vec3(0.,2.1,4.2));k*=1.+.06*sin((w.y+t*.35)*6.28);k*=1.15-vg(u,.5,1.3)*.7;c=mix(S(u),k*in_,Z);', ''],
    ['pixel', '모자이크(도트)', 'digi', 0, 0.5, '큰 네모 점으로 — 게임 화면·가리기', 'float n=mix(220.,26.,Z);vec2 g=vec2(n,floor(n/asp));c=S((floor(u*g)+.5)/g);', ''],
    ['badtv', '방송 사고', 'digi', 0, 0.8, '화면이 구르고 지직거림', 'float s=floor(t*2.5),b=step(.55,h1(s+.7));float y=u.y+b*fract(t*1.7)*Z*.9;vec2 w=vec2(u.x+(ns(vec2(y*14.,t*24.))-.5)*.14*b*Z,fract(y));c=S(w);float n=h2(floor(u*R/2.)+floor(t*30.)*3.);c=mix(c,vec3(n),b*Z*.35+.08*Z);c*=1.-.18*Z*step(.5,fract(u.y*R.y/5.));', 'zip'],
    ['holo', '홀로그램', 'digi', 0, 0.8, '푸른 빛으로 떠 있는 듯', 'float j=(ns(vec2(floor(u.y*60.),t*16.))-.5)*.016*Z;vec3 k=S(u+vec2(j,0.));float l=lum(k);vec3 g=vec3(.12,.75,1.)*l*1.35+vec3(0.,.05,.1);g*=.72+.4*step(.5,fract(u.y*R.y/6.-t*4.));g+=edge(u,1.5)*vec3(.3,.8,1.)*.6;g*=.88+.12*sin(t*21.);c=mix(S(u),g,Z);', ''],
    ['night', '야간 투시경', 'digi', 0, 0.9, '초록빛 야간 카메라', 'float l=lum(S(u));vec3 g=vec3(.12,1.,.28)*pow(l,.75)*1.15;g+=(h2(u*R+floor(t*30.))-.5)*.2;g*=1.-smoothstep(.42,.56,length(q))*.96;g*=.9+.1*step(.5,fract(u.y*R.y/3.));c=mix(S(u),g,Z);', ''],
    ['thermo', '열화상', 'digi', 0, 1, '체온 카메라처럼 알록달록', 'float l=lum(blur(u,.006));vec3 g=mix(vec3(.05,0.,.3),vec3(.75,0.,.5),smoothstep(0.,.35,l));g=mix(g,vec3(1.,.55,0.),smoothstep(.35,.65,l));g=mix(g,vec3(1.,1.,.75),smoothstep(.65,.95,l));c=mix(S(u),g,Z);', ''],
    ['rec', '녹화 화면', 'digi', 0, 1, '● REC 표시와 초점 네모 — 캠코더', '2d', ''],
    /* ---- 모양·변형 ---- */
    ['echo', '잔상', 'warp', 0, 0.7, '움직임 뒤에 꼬리가 남음 — 발차기·돌기', 'js', ''],
    ['stopm', '뚝뚝 끊기', 'warp', 0, 0.7, '초당 몇 장만 — 뮤직비디오·스톱모션', 'js', ''],
    ['blur', '흐리게', 'warp', 0, 0.5, '화면 전체를 흐리게 — 글자 뒤 배경', 'c=blur(u,.09*Z+.0004);', ''],
    ['focus', '가운데만 또렷', 'warp', 0, 0.7, '둘레를 흐려 주인공에게 시선', 'float m=smoothstep(.22,.6,length(q*vec2(.8,1.)));c=blur(u,.06*m*Z+.0004);c*=1.-m*.2*Z;', ''],
    ['spot', '스포트라이트', 'warp', 0, 0.8, '조명 하나만 비춤 — 시상·소개', 'vec2 k=q-vec2(.02*sin(t*.9)*asp,-.02);float m=smoothstep(.24,.5,length(k*vec2(.95,.82)));c=S(u);c=mix(c*1.07,c*.1,m*Z);', ''],
    ['mirror', '거울', 'warp', 0, 1, '좌우를 마주 보게', 'vec2 w=u;w.x=u.x<.5?u.x:1.-u.x;c=mix(S(u),S(w+vec2(.18,0.)),step(.02,Z));', ''],
    ['kale', '만화경', 'warp', 0, 0.8, '무늬가 빙글빙글 — 뮤직비디오', 'float n=6.,a=atan(q.y,q.x)+t*.35,r=length(q),s=6.28318/n;a=abs(mod(a,s)-s*.5);vec2 w=vec2(cos(a),sin(a))*r;c=mix(S(u),S(w/vec2(asp,1.)*1.1+.5),smoothstep(0.,.1,Z));', ''],
    ['tile4', '4분할', 'warp', 0, 1, '같은 화면이 네 개', 'c=S(fract(u*2.));float g=step(abs(u.x-.5)*R.x,1.5)+step(abs(u.y-.5)*R.y,1.5);c*=1.-min(1.,g);', ''],
    ['tile9', '9분할', 'warp', 0, 1, '같은 화면이 아홉 개', 'c=S(fract(u*3.));', ''],
    ['trip', '세 칸 (가운데 강조)', 'warp', 0, 1, '가운데는 그대로, 양옆은 크게 흐려서', 'float m=step(.17,abs(u.x-.5));vec3 s=blur((u-.5)/1.5+.5,.02)*.62;c=mix(S(u),s,m);c+=step(abs(abs(u.x-.5)-.17)*R.x,1.6)*.8;', ''],
    ['fish', '볼록 렌즈', 'warp', 0, 0.6, '가운데가 튀어나옴 (어안)', 'float r=length(q);vec2 w=q*mix(1.,pow(r+.001,.45)*1.25,Z*.8);c=S(w/vec2(asp,1.)*.86+.5);', ''],
    ['ripple', '물결', 'warp', 0, 0.5, '물속처럼 일렁임', 'vec2 w=u+vec2(sin(u.y*22.+t*3.),cos(u.x*18.+t*2.6)/asp)*.012*Z*1.6;c=S(w);c=mix(c,c*vec3(.9,1.,1.08),Z*.6);', ''],
    ['heat', '아지랑이', 'warp', 0, 0.6, '더운 열기에 흔들림', 'vec2 w=u+vec2(ns(vec2(u.x*26.,u.y*34.+t*4.5))-.5,ns(vec2(u.x*24.+9.,u.y*30.+t*4.))-.5)*.022*Z;c=S(w);', ''],
    ['swirl', '소용돌이', 'warp', 1.2, 0.7, '빙글 말렸다 풀림', 'float e=sin(p*3.14159),r=length(q),a=e*A*5.*exp(-r*2.6);c=S(rot(a)*q/vec2(asp,1.)+.5);', 'rewind'],
    ['sway', '손에 든 카메라', 'warp', 0, 0.5, '다큐멘터리처럼 살짝 흔들림', 'vec2 d=vec2(fbm(vec2(t*.9,2.))-.47,fbm(vec2(t*.8,7.))-.47)*.09*Z;float a=(fbm(vec2(t*.6,4.))-.47)*.05*Z;c=S(rot(a)*q/vec2(asp,1.)/(1.+.07*Z)+.5+d);', ''],
    ['beat', '박자 확대', 'warp', 0, 0.5, '1분 120박에 맞춰 쿵쿵', 'float e=pow(1.-fract(t*2.),3.);c=S((u-.5)/(1.+.13*Z*e)+.5);c*=1.+.1*e*Z;', ''],
    /* ---- 그림체 ---- */
    ['comic', '만화', 'art', 0, 0.9, '굵은 선과 단순한 색', 'vec3 k=blur(u,.004);k=floor(sat(k,1.5)*5.+.5)/5.;float e=smoothstep(.35,.9,edge(u,1.6));vec3 g=mix(k*1.05,vec3(.05),e);vec2 d=rot(.6)*gl_FragCoord.xy/(R.y/130.);float o=smoothstep(.42,.36,length(fract(d)-.5))*smoothstep(.45,.15,lum(k));g*=1.-o*.45;c=mix(S(u),g,Z);', ''],
    ['sketch', '연필 스케치', 'art', 0, 1, '흰 종이에 연필로', 'float e=edge(u,1.3),l=lum(S(u)),h=ns(vec2((u.x+u.y)*R.y*.35,(u.x-u.y)*R.y*.03));float k=1.-smoothstep(.08,.55,e)*.9;k*=mix(1.,.55+.45*h,smoothstep(.55,.1,l));vec3 g=vec3(k)*vec3(.99,.98,.95)-(h2(u*R)-.5)*.05;c=mix(S(u),g,Z);', ''],
    ['half', '망점 (신문)', 'art', 0, 0.9, '신문·팝아트 점무늬', 'float s=R.y/90.;vec2 w=rot(.5)*gl_FragCoord.xy/s;vec3 k=S(u);float l=lum(k),d=length(fract(w)-.5),m=smoothstep(.06,-.06,d-sqrt(1.-l)*.62);vec3 g=mix(vec3(.98,.96,.9),vec3(.1,.12,.2),m);g=mix(g,g*(.5+sat(k,1.5)),.5);c=mix(k,g,Z);', ''],
    ['neon', '네온 윤곽', 'art', 0, 0.9, '윤곽선만 네온처럼 빛남', 'float e=edge(u,1.8),e2=edge(u,4.);vec3 k=.55+.45*cos(6.283*(u.x*.6+u.y*.4+t*.15+vec3(0.,.33,.67)));vec3 g=S(u)*.1+k*(smoothstep(.12,.8,e)*1.2+e2*.25);c=mix(S(u),g,Z);', ''],
    ['duo', '두 가지 색', 'art', 0, 1, '남색·빨강 두 색으로 (나라차 색)', 'float l=con(vec3(lum(S(u))),1.2).r;vec3 g=mix(vec3(.07,.1,.3),vec3(.85,.2,.22),smoothstep(.05,.55,l));g=mix(g,vec3(1.,.93,.85),smoothstep(.5,1.,l));c=mix(S(u),g,Z);', ''],
    ['pop', '팝아트 4색', 'art', 0, 1, '앤디 워홀처럼 네 가지 색', 'vec2 w=fract(u*2.),i=floor(u*2.);float l=lum(S(w)),n=i.x+i.y*2.;vec3 a=.5+.5*cos(6.283*(n*.23+vec3(.0,.35,.6))),b=.5+.5*cos(6.283*(n*.23+.5+vec3(.1,.3,.7)));c=mix(a*.25,mix(b,vec3(1.),smoothstep(.6,.95,l)),smoothstep(.2,.6,l));c=mix(S(u),c,step(.02,Z));', ''],
    ['paint', '수채화', 'art', 0, 1, '붓으로 그린 듯 뭉개짐', 'vec3 m=vec3(0);float bv=9.;for(int k=0;k<4;k++){vec3 s=vec3(0),s2=vec3(0);vec2 g=vec2(k<2?-1.:1.,(k==0||k==2)?-1.:1.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 z=S(u+g*vec2(i,j)*(R.y/720.*1.7)/R);s+=z;s2+=z*z;}s/=16.;s2=abs(s2/16.-s*s);float q2=s2.r+s2.g+s2.b;if(q2<bv){bv=q2;m=s;}}float pa=ns(u*R*.35)*.06-.03;c=mix(S(u),sat(m,1.25)+pa,Z);', ''],
    ['xpro', '강렬한 색', 'art', 0, 0.7, '색을 쨍하게 — 시범·쇼츠', 'c=S(u);vec3 g=con(sat(c,1.5),1.14);c=mix(c,g,Z);', ''],
    /* ---- 액션·스포츠 (사파이어 S_Shake·S_Swish·S_DigitalDamage, 유니버스 Glitch·Directional Blur 계열) ---- */
    ['whipy', '휙 (세로)', 'act', 0.4, 0.7, '위아래로 휙 — 점프·내려찍기', 'float e=sin(p*3.14159);for(int i=0;i<24;i++){c+=S(u+vec2(0.,(float(i)/24.-.5)*e*A*.5));}c/=24.;', 'whip'],
    ['quake', '강한 지진', 'act', 0.8, 0.8, '크게 흔들리며 번짐 — 격파·착지', 'vec3 s=vec3(0);for(int i=0;i<6;i++){float tt=t-float(i)*.006;vec2 d=vec2(ns(vec2(tt*40.,1.)),ns(vec2(tt*37.,9.)))-.5;s+=S((u-.5)/(1.+.12*A*F)+.5+d*.2*A*F);}c=s/6.;', 'impact'],
    ['pullout', '쿵 축소', 'act', 0.5, 0.6, '순간 멀어졌다 돌아옴 — 반동', 'float e=p<.14?p/.14:pow(1.-(p-.14)/.86,2.);c=S((u-.5)*(1.+.35*A*e)+.5);', 'mitt'],
    ['glhit', '글리치 순간', 'act', 0.45, 0.8, '화면이 조각나 어긋났다 돌아옴 (디지털 손상)', 'float s=floor(t*24.);vec2 b=floor(u*vec2(8.,18.));float r=h2(b+s),k=step(.6,r)*A*F;vec2 o=vec2((h2(b*1.7+s)-.5)*.25*k,0.);c=vec3(S(u+o+vec2(.012*k,0.)).r,S(u+o).g,S(u+o-vec2(.012*k,0.)).b);c=mix(c,c.gbr,step(.93,r)*k);', 'zip'],
    ['jelly', '젤리 출렁', 'act', 0.7, 0.6, '맞은 화면이 젤리처럼 출렁', 'float e=exp(-p*5.)*sin(p*40.)*A;vec2 d=u-.5;d.x*=1.+e*.12;d.y*=1.-e*.12;c=S(d+.5);', 'buk'],
    ['flashc', '색 번쩍', 'act', 0.4, 0.8, '색깔 빛으로 번쩍 — 시범 음악 박자', 'c=S(u);vec3 k=.5+.5*cos(6.283*(floor(t*10.)*.37+vec3(0.,.33,.67)));c=mix(c,scr(c,k),F*A*.9);', ''],
    ['tvoff', '화면 꺼짐', 'act', 0.6, 1, '옛날 텔레비전이 꺼지듯 한 줄로 — 장면 끝', 'float k=clamp(p*A*1.6,0.,1.),sy=max(.004,1.-smoothstep(0.,.55,k)),sx=max(.002,1.-smoothstep(.55,1.,k));vec2 d=(u-.5)/vec2(sx,sy);c=(abs(d.x)<.5&&abs(d.y)<.5)?min(S(d+.5)*(1.+k*2.),vec3(1.)):vec3(0.);', ''],
    ['speedl', '속도선', 'act', 0, 0.7, '만화처럼 옆으로 흐르는 속도선 — 달리기·돌진', 'c=S(u);float y=floor(u.y*90.),s=h1(y),x=fract(u.x*.6+t*(2.+s*3.)+s*7.),w=step(.82,s)*smoothstep(0.,.25,x)*(1.-smoothstep(.25,.5,x));c=mix(c,vec3(1.),w*.8*Z*smoothstep(.1,.45,abs(u.y-.5)));', ''],
    ['dirblur', '방향 블러', 'act', 0, 0.6, '옆으로 끌리는 모션 블러 — 빠른 움직임', 'for(int i=0;i<20;i++){c+=S(u+vec2((float(i)/20.-.5)*.06*Z,0.));}c/=20.;', ''],
    ['bounce', '박자 통통', 'act', 0, 0.5, '1분 120박에 맞춰 화면이 통통 튐', 'float e=pow(1.-abs(sin(t*6.2832)),2.);c=S((u-.5)/(1.+.06*Z)+.5+vec2(0.,.03*Z*e));', ''],
    ['strobec', '스트로브', 'act', 0, 0.6, '클럽 조명처럼 빠르게 깜빡', 'c=S(u);c=mix(c,c*.25,step(.5,fract(t*8.))*Z);', ''],
    /* ---- 빛 효과 (사파이어 S_Glow·S_Rays·S_Glint·S_Aurora, 유니버스 Prism·Chromatic Glow 계열) ---- */
    ['glowfx', '빛 번짐 (글로우)', 'glow', 0, 0.7, '밝은 곳이 은은하게 번짐', 'c=S(u);vec3 b=max(blur(u,.04)-.55,0.)*2.2;c=scr(c,b*Z*1.4);', ''],
    ['rays', '빛줄기', 'glow', 0, 0.7, '밝은 곳에서 빛이 뻗어 나옴 (갓 레이)', 'c=S(u);vec2 o=vec2(.5+sin(t*.3)*.1,.3);vec3 s=vec3(0);for(int i=0;i<28;i++){float k=float(i)/28.;s+=max(S(mix(u,o,k*.45))-.6,0.)*(1.-k);}c=scr(c,s/28.*Z*5.);', ''],
    ['glint', '별빛 반짝', 'glow', 0, 0.7, '밝은 점마다 십자 별빛', 'c=S(u);vec3 g=vec3(0);for(int i=-12;i<=12;i++){float f=float(i)/12.,w=pow(1.-abs(f),2.);g+=(max(S(u+vec2(f*.05/asp,0.))-.78,0.)+max(S(u+vec2(0.,f*.05))-.78,0.))*w;}c=scr(c,g*Z*.9*(.8+.2*sin(t*6.)));', ''],
    ['aberr', '렌즈 색번짐', 'glow', 0, 0.6, '가장자리로 갈수록 빨강·파랑이 갈라짐', 'vec2 d=(u-.5)*.05*Z*length(u-.5);c=vec3(S(u+d).r,S(u).g,S(u-d).b);', ''],
    ['halo', '윤곽 빛', 'glow', 0, 0.8, '사람 윤곽에 빛이 둘러짐 (엣지 글로우)', 'float e=0.;for(int i=0;i<6;i++){e+=edge(u,1.5+float(i)*2.);}e/=6.;vec3 k=mix(vec3(.3,.7,1.),vec3(1.,.5,.2),.5+.5*sin(t));c=scr(S(u),k*smoothstep(.05,.5,e)*Z*1.3);', ''],
    ['aurora', '오로라', 'glow', 0, 0.8, '하늘에 오로라가 일렁임', 'c=S(u);float n=fbm(vec2(u.x*3.+t*.2,t*.1)),y=.18+.12*n,m=exp(-pow((u.y-y)*6.,2.))*smoothstep(.2,.8,fbm(vec2(u.x*8.,t*.3)));c=scr(c,mix(vec3(.2,1.,.6),vec3(.5,.3,1.),u.x)*m*Z*.9);', ''],
    ['prism', '프리즘', 'glow', 0, 0.7, '무지개처럼 세 겹으로 겹쳐 보임', 'vec2 d=vec2(.012,.006)*Z*(1.+.3*sin(t*2.));c=vec3(S(u-d).r,S(u).g,S(u+d).b)*.7+S(u)*.3;c=scr(c,max(blur(u,.02)-.6,0.)*Z);', ''],
    /* ---- 영화 색감 (매직불릿 Looks·Colorista 계열) ---- */
    ['bleach', '블리치 바이패스', 'look', 0, 0.8, '색을 빼고 대비를 세게 — 액션 영화', 'c=S(u);vec3 g=con(mix(c,vec3(lum(c)),.55),1.35);c=mix(c,g,Z);', ''],
    ['redpop', '빨강만 남기기', 'look', 0, 1, '빨간 띠·장식만 색, 나머지는 흑백 (컬러 팝)', 'c=S(u);float r=smoothstep(.08,.25,c.r-max(c.g,c.b));c=mix(c,mix(vec3(lum(c)),c,r),Z);', ''],
    ['hdr', 'HDR 또렷', 'look', 0, 0.6, '어두운 곳·밝은 곳을 살려 또렷하게', 'c=S(u);vec3 g=c+(c-blur(u,.03))*1.6;g=mix(g,sqrt(max(g,0.)),.25);c=mix(c,sat(g,1.15),Z);', ''],
    ['sharp', '선명하게', 'look', 0, 0.6, '흐릿한 화면을 또렷하게 (샤픈)', 'vec2 e=1.2/R;vec3 m=S(u)*5.-S(u+vec2(e.x,0.))-S(u-vec2(e.x,0.))-S(u+vec2(0.,e.y))-S(u-vec2(0.,e.y));c=mix(S(u),m,Z*.7);', ''],
    ['matte', '매트 필름', 'look', 0, 0.8, '검정을 살짝 띄운 감성 영상색', 'c=S(u);vec3 g=c*.88+.07;g=mix(g,g*vec3(1.03,1.,.94),.6);c=mix(c,g,Z);', ''],
    ['cyber', '사이버펑크', 'look', 0, 0.8, '분홍·청록 네온 색 — 밤 장면', 'c=S(u);float l=lum(c);vec3 g=mix(mix(vec3(.1,0.,.2),vec3(1.,.2,.7),l),vec3(.2,1.,1.),smoothstep(.6,1.,l));c=mix(c,mix(c,g,.65),Z);', ''],
    ['flick', '필름 깜빡임', 'look', 0, 0.6, '옛 영사기처럼 밝기가 떨림', 'c=S(u)*(1.+(h1(floor(t*24.))-.5)*.25*Z);', '']
  ].map(a => ({ id: a[0], name: a[1], cat: a[2], hit: a[3], a: a[4], tip: a[5], fs: a[6], snd: a[7] || '' }));
  const MAP = new Map(L.map(e => [e.id, e])), get = id => MAP.get(id);
  /* 한 번에 여러 개: [이름, 설명, 순간이면 'hit' 아니면 'scene', [[효과, 늦게(초), 길이(0 = 원래 길이·장면 전체), 세기]…], 효과음] */
  const SETS = [
    ['kick', '발차기 타격', '번쩍 + 쿵 확대 + 흔들림 + 빵!', 'hit', [['flash', 0, 0.22, 0.5], ['punch', 0, 0.45, 0.7], ['shake', 0.03, 0.5, 0.55]], 'mitt'],
    ['break', '격파', '충격파 + 흔들림 + 하얗게 + 쿠웅', 'hit', [['wave', 0, 0.8, 0.8], ['shake', 0, 0.7, 0.9], ['burn', 0, 0.4, 0.4]], 'impact'],
    ['spin', '돌려차기', '빙글 블러 + 색 갈라짐 + 쌩', 'hit', [['spin', 0, 0.45, 0.7], ['rgbhit', 0.1, 0.45, 0.6]], 'whip'],
    ['shout', '기합', '만화 집중선 + 두근 + 둥!', 'hit', [['lines', 0, 0.9, 0.9], ['heart', 0, 0.9, 0.6]], 'buk'],
    ['trailer', '예고편 쿵', '깜빡 + 쿵 확대 + 색 갈라짐 + 쿠웅', 'hit', [['bflash', 0, 0.2, 1], ['punch', 0.12, 0.6, 0.8], ['rgbhit', 0.12, 0.5, 0.5]], 'impact'],
    ['reveal', '짠! 등장', '하얗게 + 반짝이 + 반짝반짝', 'hit', [['burn', 0, 0.7, 0.8], ['sparkle', 0.2, 2, 0.9]], 'sparkle'],
    ['party', '축하', '색종이 + 폭죽 + 함성', 'hit', [['confetti', 0, 4, 1], ['firework', 0, 4, 0.9]], 'cheer'],
    ['cinema', '영화처럼', '시네마 띠 + 블록버스터 색 + 필름 입자', 'scene', [['teal', 0, 0, 0.7], ['grain', 0, 0, 0.4], ['lbox', 0, 0, 1]]],
    ['memory', '추억 회상', '꿈결 + 빛바랜 색 + 빛샘', 'scene', [['fade', 0, 0, 0.8], ['dream', 0, 0, 0.7], ['leak', 0, 0, 0.5]]],
    ['camcorder', '옛날 캠코더', '비디오테이프 + 녹화 화면', 'scene', [['vhs', 0, 0, 0.8], ['rec', 0, 0, 1]]],
    ['mv', '뮤직비디오', '강렬한 색 + 가로 빛줄기 + 가장자리', 'scene', [['xpro', 0, 0, 0.6], ['streak', 0, 0, 0.8], ['vig', 0, 0, 0.5]]],
    ['epic', '시범단 (불꽃)', '차가운 색 + 불티 + 시네마 띠', 'scene', [['cold', 0, 0, 0.6], ['ember', 0, 0, 1], ['lbox', 0, 0, 1]]],
    ['horror', '긴장·스릴러', '새벽빛 + 손에 든 카메라 + 가장자리', 'scene', [['cold', 0, 0, 0.9], ['sway', 0, 0, 0.7], ['vig', 0, 0, 0.9]]],
    ['brk', '격파 순간', '색 번쩍 + 강한 지진 + 글리치 + 쿠웅', 'hit', [['flashc', 0, 0.3, 0.7], ['quake', 0, 0.7, 0.8], ['glhit', 0.05, 0.4, 0.6]], 'impact'],
    ['jump', '점프 강조', '휙 (세로) + 쿵 축소 + 쌩', 'hit', [['whipy', 0, 0.35, 0.7], ['pullout', 0.2, 0.5, 0.6]], 'whip'],
    ['action', '액션 영화', '블리치 + 빛 번짐 + 시네마 띠', 'scene', [['bleach', 0, 0, 0.8], ['glowfx', 0, 0, 0.5], ['lbox', 0, 0, 1]]],
    ['night', '밤 무대 (네온)', '사이버펑크 + 윤곽 빛 + 프리즘', 'scene', [['cyber', 0, 0, 0.8], ['halo', 0, 0, 0.6], ['prism', 0, 0, 0.4]]]
  ].map(a => ({ id: a[0], name: a[1], tip: a[2], kind: a[3], list: a[4], snd: a[5] || '' }));

  /* ---------- 그리기 ---------- */
  function GLX() {
    const cv = document.createElement('canvas'); let gl = null, buf, tex, bad = false; const pg = new Map();
    const start = () => { if (gl || bad) return !!gl; gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) { bad = true; return false; } cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; pg.clear(); }); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return true; };
    const prog = e => { if (pg.has(e.id)) return pg.get(e.id); const mk = (ty, s) => { const h = gl.createShader(ty); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(e.id + ': ' + gl.getShaderInfoLog(h)); return h; }; let r = null;
      try { const P = gl.createProgram(); gl.attachShader(P, mk(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, MAIN((e.hit ? '' : Z) + e.fs))); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); r = { P, u: {} }; ['R', 't', 'p', 'A', 'D'].forEach(k => { r.u[k] = gl.getUniformLocation(P, k); }); } catch (er) { console.warn('효과를 준비하지 못했습니다', er); } pg.set(e.id, r); return r; };
    return { cv, ready(id) { const e = get(id); if (e && start() && !/^(2d|js)$/.test(e.fs)) return !!prog(e); return !!e; }, run(e, srcC, W, H, t, D, a) { if (!start()) return null; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const r = prog(e); if (!r) return null; gl.viewport(0, 0, W, H); gl.useProgram(r.P); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcC); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform2f(r.u.R, W, H); gl.uniform1f(r.u.t, t); gl.uniform1f(r.u.p, Math.min(1, Math.max(0, t / Math.max(0.05, D)))); gl.uniform1f(r.u.A, a); gl.uniform1f(r.u.D, D); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv; } };
  }
  const main = GLX(), thumbG = GLX();
  const h1 = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, cl = v => Math.max(0, Math.min(1, v));
  /* 2D로 그리는 것 (띠·녹화 표시·꽃잎·색종이·폭죽): 시각으로 정해지는 난수라 저장본도 같음 */
  const D2 = {
    lbox(x, W, H, t, D, a) { const k = cl(Math.min(t / 0.5, (D - t) / 0.35)), e = 1 - Math.pow(1 - k, 3), h = (W >= H ? Math.max(H * 0.06, (H - W / 2.39) / 2) : H * 0.1) * a * e; x.fillStyle = '#000'; x.fillRect(0, 0, W, h); x.fillRect(0, H - h, W, h + 1); },
    rec(x, W, H, t, D, a) { const s = Math.min(W, H), m = s * 0.06, l = s * 0.09; x.globalAlpha *= 0.92 * a; x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = Math.max(1.5, s * 0.005); [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([X, Y, i, j]) => { x.beginPath(); x.moveTo(X + l * i, Y); x.lineTo(X, Y); x.lineTo(X, Y + l * j); x.stroke(); }); const c = s * 0.07; x.beginPath(); x.moveTo(W / 2 - c, H / 2); x.lineTo(W / 2 + c, H / 2); x.moveTo(W / 2, H / 2 - c); x.lineTo(W / 2, H / 2 + c); x.globalAlpha *= 0.55; x.stroke(); x.globalAlpha /= 0.55; const f = s * 0.042; x.font = `700 ${f}px ui-monospace, Menlo, Consolas, monospace`; x.textBaseline = 'middle'; x.textAlign = 'left'; if (t % 1 < 0.6) { x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(m + l * 0.45, m + l * 0.6, f * 0.36, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.fillText('REC', m + l * 0.45 + f * 0.8, m + l * 0.6); const p2 = n => String(Math.floor(n)).padStart(2, '0'); x.textAlign = 'right'; x.fillText(`${p2(t / 60)}:${p2(t % 60)}:${p2(t * 30 % 30)}`, W - m - l * 0.4, m + l * 0.6); const bw = f * 1.5, bx = W - m - l * 0.4 - bw, by = H - m - l * 0.6 - f * 0.35; x.strokeRect(bx, by, bw, f * 0.7); x.fillRect(bx + 2, by + 2, (bw - 4) * 0.7, f * 0.7 - 4); },
    petal(x, W, H, t, D, a) { const s = Math.min(W, H), k = cl(Math.min(t / 0.4, (D - t) / 0.4)); for (let i = 0; i < 46; i++) { const sp = 0.1 + 0.1 * h1(i + 2), y = ((h1(i) + t * sp) % 1.15) - 0.08, X = ((h1(i + 9) + t * 0.05 * (0.5 + h1(i + 3))) % 1.1 - 0.05) * W + Math.sin(t * (1 + h1(i)) + i) * s * 0.05, r = s * (0.011 + 0.016 * h1(i + 5)) * (0.7 + 0.5 * a); x.save(); x.globalAlpha *= k * (0.6 + 0.4 * h1(i + 4)); x.translate(X, y * H); x.rotate(t * (0.8 + h1(i + 6) * 2) + i); x.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(t * 1.7 + i))); x.fillStyle = ['#ffc6d8', '#ffd9e5', '#ffb0c8'][i % 3]; x.beginPath(); x.moveTo(0, -r); x.bezierCurveTo(r * 1.1, -r * 0.8, r * 0.9, r * 0.7, 0, r); x.bezierCurveTo(-r * 0.9, r * 0.7, -r * 1.1, -r * 0.8, 0, -r); x.fill(); x.restore(); } },
    confetti(x, W, H, t, D, a) { const s = Math.min(W, H), C = ['#ff4d5e', '#ffd34d', '#3fa9f5', '#4cd08a', '#b06cff', '#ff8a3d'], k = cl((D - t) / 0.6); for (let i = 0; i < 130 * (0.4 + 0.6 * a); i++) { const left = i % 2, b = t - h1(i + 1) * 0.5; if (b < 0) continue; const v = 1.1 + 0.9 * h1(i + 2), g = 0.62, cy = 1.02 - v * b + g * b * b * 0.9 + (b > 1.2 ? 0 : 0), vx = (0.15 + 0.5 * h1(i + 3)) * Math.min(b, 1.4) * 0.9, X = (left ? -0.02 + vx : 1.02 - vx) * W + Math.sin(b * 3 + i) * s * 0.02, Y = cy * H, w = s * (0.012 + 0.012 * h1(i + 4)); if (Y > H * 1.1) continue; x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(b * (2 + 5 * h1(i + 5)) + i); x.scale(1, Math.cos(b * (5 + 4 * h1(i + 6)) + i)); x.fillStyle = C[i % 6]; x.fillRect(-w / 2, -w * 0.8, w, w * 1.6); x.restore(); } for (let i = 0; i < 70 * a; i++) { const sp = 0.16 + 0.16 * h1(i + 31), Y = ((h1(i + 30) + t * sp) % 1.2 - 0.1) * H, X = h1(i + 33) * W + Math.sin(t * 2 + i) * s * 0.03, w = s * (0.008 + 0.01 * h1(i + 34)); if (t * sp < h1(i + 30) * 0) continue; x.save(); x.globalAlpha *= k * cl(t / 0.6); x.translate(X, Y); x.rotate(t * 3 + i); x.scale(1, Math.cos(t * 6 + i)); x.fillStyle = C[(i + 2) % 6]; x.fillRect(-w / 2, -w * 0.8, w, w * 1.6); x.restore(); } },
    firework(x, W, H, t, D, a) { const s = Math.min(W, H), C = ['#ffd86b', '#ff6b7e', '#6bc8ff', '#9dff9d', '#d39bff']; x.globalCompositeOperation = 'lighter'; for (let n = 0; n * 0.55 < t; n++) { const b = t - n * 0.55; if (b > 1.6) continue; const cx = (0.15 + 0.7 * h1(n + 1)) * W, cy = (0.12 + 0.36 * h1(n + 5)) * H, R0 = s * (0.2 + 0.16 * h1(n + 3)), e = 1 - Math.pow(1 - Math.min(1, b / 1.2), 3), al = cl(1.6 - b) * cl(b * 8); x.strokeStyle = x.fillStyle = C[n % 5]; for (let i = 0; i < 48; i++) { const an = i / 48 * 6.283 + h1(n), r = R0 * e * (0.55 + 0.45 * h1(i + n * 7)), X = cx + Math.cos(an) * r, Y = cy + Math.sin(an) * r + b * b * s * 0.05, r0 = r * 0.86; x.globalAlpha = al * a * (0.5 + 0.5 * h1(i + Math.floor(t * 12))); x.lineWidth = Math.max(1, s * 0.0035); x.beginPath(); x.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0 + b * b * s * 0.045); x.lineTo(X, Y); x.stroke(); x.beginPath(); x.arc(X, Y, s * 0.004, 0, 7); x.fill(); } } }
  };
  /* 앞 그림이 필요한 것 (잔상·끊기): 조각마다 따로 기억, 시각이 건너뛰면 새로 시작 */
  const HIST = new Map();
  function hist(key, W, H) { let h = HIST.get(key); if (!h || h.cv.width !== W || h.cv.height !== H) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; h = { cv, x: cv.getContext('2d'), T: -9 }; HIST.set(key, h); if (HIST.size > 8) HIST.delete(HIST.keys().next().value); } return h; }
  const JS = {
    echo(x, W, H, t, D, a, o) { const h = hist(o.id, W, H), fresh = t < h.T - 1e-4 || t > h.T + 0.25, same = Math.abs(t - h.T) < 1e-4; if (fresh) { h.x.globalAlpha = 1; h.x.drawImage(x.canvas, 0, 0); } else if (!same) { const k = Math.pow(0.5 + 0.42 * a, (t - h.T) * 30); h.x.globalAlpha = 1 - k; h.x.drawImage(x.canvas, 0, 0); h.x.globalAlpha = 1; } h.T = t; x.globalAlpha = 0.85 * cl(Math.min(t / 0.2, (D - t) / 0.2)) * (0.35 + 0.65 * a); x.globalCompositeOperation = 'lighten'; x.drawImage(h.cv, 0, 0); },
    stopm(x, W, H, t, D, a, o) { const h = hist(o.id, W, H), fps = Math.max(3, 14 - 11 * a), n = Math.floor(t * fps); if (h.n !== n || t < h.T - 1e-4 || t > h.T + 0.5) { h.n = n; h.x.globalAlpha = 1; h.x.drawImage(x.canvas, 0, 0); } else x.drawImage(h.cv, 0, 0); h.T = t; }
  };
  function one(G, e, x, W, H, t, D, a, o) {
    if (e.fs === '2d') { x.save(); D2[e.id](x, W, H, t, D, a); x.restore(); return; } if (e.fs === 'js') { x.save(); JS[e.id](x, W, H, t, D, a, o); x.restore(); return; }
    const r = G.run(e, x.canvas, W, H, t, D, a); if (r) { x.save(); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(r, 0, 0); x.restore(); }
  }
  /* 묶음(여러 효과를 한 조각으로) 펼치기: 조각 길이에 맞춰 늘이고 줄임 */
  const SETM = new Map(SETS.map(q => ['set:' + q.id, q])), setDur = q => Math.max(...q.list.map(([id, d, l]) => d + (l || 1)));
  const info = id => { const q = SETM.get(id); if (q) return { id, name: q.name, tip: q.tip, hit: q.kind === 'hit' ? setDur(q) : 0, a: 1, snd: q.snd, set: q }; const e = get(id); return e ? { id, name: e.name, tip: e.tip, hit: e.hit, a: e.a, snd: e.snd, cat: e.cat } : null; };
  function parts(o, D) { const q = SETM.get(o.vfx); if (!q) { const e = get(o.vfx); return e ? [{ e, d: 0, D, a: o.a == null ? e.a : Number(o.a), id: o.id }] : []; } const k = q.kind === 'hit' ? D / setDur(q) : 1; return q.list.map(([id, d, l, a], i) => ({ e: get(id), d: d * k, D: l ? l * k : D - d * k, a: a * (o.a == null ? 1 : Number(o.a)), id: o.id + ':' + i })).filter(p => p.e); }
  const okCv = (x, W, H) => x.canvas && x.canvas.width === W && x.canvas.height === H;
  /* 시각 T에 걸린 효과 줄의 조각들. top: 자막·로고 위에도 거는 것 */
  function apply(x, list, T, W, H, top) {
    if (!list || !list.length || !okCv(x, W, H)) return; let on = false;
    for (const o of list) { if (!!o.top !== !!top) continue; const D = Number(o.dur || 1), t = T - Number(o.at || 0); if (t < -1e-6 || t >= D) continue; for (const p of parts(o, D)) { const q = t - p.d; if (q < -1e-6 || q >= p.D) continue; if (!on) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); on = true; } try { one(main, p.e, x, W, H, Math.max(0, q), p.D, p.a, p); } catch (er) { console.warn('효과', p.e.id, er); } } }
    if (on) x.restore();
  }
  /* 장면·영상 전체에 걸린 효과: 처음부터 끝까지 (나눈 장면끼리도 움직임이 이어지게 영상 시각을 씀) */
  function scene(x, list, T, W, H, key) {
    if (!list || !list.length || !okCv(x, W, H)) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    list.forEach((o, i) => parts({ vfx: o.vfx, a: o.a, id: key + ':' + i }, 1e5).forEach(p => { if (p.e.hit) return; try { one(main, p.e, x, W, H, T + 1.5, 1e5, p.a, p); } catch (er) { console.warn('효과', p.e.id, er); } })); x.restore();
  }
  /* 효과 카드 그림 */
  function thumb(cv, id, img, t, a) { const q = info(id), x = cv.getContext('2d'), W = cv.width, H = cv.height; if (!q) return; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(img, 0, 0, W, H); const D = q.hit || 1e5; parts({ vfx: id, a, id: 'th-' + id }, D).forEach(p => { const u = (q.hit ? Math.min(D * 0.98, t) : t) - p.d; if (u < 0 || u >= p.D) return; one(thumbG, p.e, x, W, H, u, p.D, p.a, p); }); }
  return { CATS, LIST: L, SETS, get, info, apply, scene, thumb, ready: id => main.ready(id) };
})();
