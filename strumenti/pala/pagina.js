window.PALA=(async()=>{
const QQ=window.SCALA||1,W=Math.round(1680*QQ),H=Math.round(2400*QQ),cv=document.createElement('canvas');cv.width=W;cv.height=H;const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,depth:true});
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const COM=`#version 300 es
precision highp float;precision highp int;out vec4 O;const vec2 RIS=vec2(${W}.,${H}.);
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
const FF=COM+`uniform vec3 T,N,PV,K0,K1,F0,F1,S0,S1,E0,E1,W0,W1,cv,cm,ch,cp;uniform mat3 M;uniform float R,barba,lunghi,nudo,velo,ali,luce,seme;uniform vec4 pl;
float mn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float el(vec3 p,vec3 r){float k=length(p/r),j=length(p/(r*r));return k*(k-1.)/max(j,1e-4);}
float mat;
void u(inout float d,float e,float m){if(e<d){d=e;mat=m;}}
float piega(vec3 p,float dir){vec3 q=p/R+seme*3.7;q.x+=q.y*dir;q+=.55*vec3(ns(q*.7),ns(q*.7+9.),ns(q*.7+17.));float a=abs(2.*ns(q*vec3(1.15,.26,1.15))-1.),b=abs(2.*ns(q*vec3(2.5,.5,2.5)+5.)-1.);a=pow(1.-a,2.4);b=pow(1.-b,2.);return a*.72+b*.3;}
float mano(vec3 p,vec3 e,vec3 w,float s){vec3 d=normalize(w-e),lat=normalize(cross(d,vec3(.25*s,.15,1.))),pa=cross(lat,d);float r=R*.95;vec3 c=w+d*r*.34;vec3 q=p-c;q=vec3(dot(q,lat),dot(q,d),dot(q,pa));float m=el(q,vec3(.27,.36,.13)*r);
 for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 a=vec3(k*.13,.27-.03*abs(k),0.)*r,b=a+vec3(k*.07,.27,.03)*r,f=b+vec3(k*.03,.2-.03*abs(k),.12)*r;m=mn(m,min(cap(q,a,b,.075*r,.062*r),cap(q,b,f,.062*r,.045*r)),.05*r);}
 vec3 a=vec3(-s*.2,-.1,.02)*r,b=vec3(-s*.42,.14,.08)*r;return mn(m,min(cap(q,a,b,.095*r,.075*r),cap(q,b,b+vec3(-s*.06,.2,.03)*r,.07*r,.05*r)),.08*r);}
float map(vec3 p){float d=1e5;mat=0.;
 // testa
 vec3 q=M*(p-T)/R;float bs=length(q)-1.75;if(bs>.6)d=bs*R+.2*R;else{
  float f=el(q-vec3(0,.16,-.1),vec3(.74,.83,.88));f=mn(f,el(q-vec3(0,-.32,.16),vec3(.52,.62,.56)),.32);f=mn(f,el(q-vec3(0,-.72,.42),vec3(.2,.16,.18)),.2);
  float ax=abs(q.x);f=mn(f,cap(vec3(ax,q.yz),vec3(.1,.17,.72),vec3(.46,.17,.55),.075,.05),.14);f=mn(f,el(vec3(ax,q.yz)-vec3(.36,-.16,.5),vec3(.2,.17,.17)),.16);
  f=-mn(-f,length(vec3(ax,q.yz)-vec3(.27,.02,.86))-.13,.16);
  f=mn(f,cap(q,vec3(0,.12,.72),vec3(0,-.19,.97),.05,.085),.09);f=mn(f,length(vec3(ax,q.yz)-vec3(.085,-.21,.86))-.062,.05);
  f=mn(f,el(q-vec3(0,-.43,.72),vec3(.19,.045,.09)),.03);f=mn(f,el(q-vec3(0,-.52,.7),vec3(.15,.05,.09)),.03);
  u(d,f*R*.9,1.);u(d,(length(vec3(ax,q.yz)-vec3(.27,.03,.655))-.128)*R,4.);
  float pal=max(length(vec3(ax,q.yz)-vec3(.27,.03,.65))-.148,-(q.y-.062-.03*(1.-ax*2.)));u(d,pal*R,1.);
  u(d,el(vec3(ax,q.yz)-vec3(.76,-.05,-.08),vec3(.09,.2,.13))*R,1.);
  float ric=.1*ns(q*vec3(7.,3.2,7.)+seme)+.09*sin(q.y*9.+7.*ns(q*2.6+seme));
  float hh=el(q-vec3(0,.24,-.2),vec3(.87,.88,.93))-ric*.8+.02;hh=max(hh,-(length((q-vec3(0,-.22,1.02))/vec3(1.,1.2,1.))-.94)*.8);hh=max(hh,-.55-q.y);
  if(lunghi>0.){float l=cap(vec3(ax,q.yz),vec3(.66,.1,-.2),vec3(.72,-1.25*lunghi,-.12),.3,.2)-ric;hh=mn(hh,l,.2);}u(d,hh*R*.75,2.);
  if(barba>0.){float b=el(q-vec3(0,-.72-.25*barba,.4),vec3(.5,.42+.36*barba,.36))-ric*1.1;b=max(b,-(el(q-vec3(0,-.36,.86),vec3(.2,.14,.3))));b=mn(b,cap(vec3(ax,q.yz),vec3(.05,-.34,.84),vec3(.3,-.55,.64),.06,.07)-ric*.3,.06);u(d,b*R*.7,2.);}
  if(velo>0.){float v=el(q-vec3(0,.2,-.26),vec3(1.1,1.08,1.12))-.05*piega(p*1.7,.3);v=max(v,-(length((q-vec3(0,-.3,1.15))/vec3(.9,1.25,1.))-1.));u(d,v*R*.8,5.);}
 }
 u(d,cap(p,N+vec3(0,-.05,0)*R,T+transpose(M)*vec3(0,-.35,-.12)*R,.42*R,.38*R),1.);
 float r=R;
 float gr=nudo>.5?1.25:1.;float arti=min(cap(p,E0,W0,.27*r*gr,.17*r*gr),cap(p,E1,W1,.27*r*gr,.17*r*gr));u(d,arti,1.);u(d,min(mano(p,E0,W0,-1.),mano(p,E1,W1,1.))*.85,1.);
 if(nudo>.5){float c=mn(cap(p,N-vec3(0,.5,0)*r,PV+vec3(0,0,.15)*r,.72*r,.95*r),min(cap(p,S0,E0,.4*r,.33*r),cap(p,S1,E1,.4*r,.33*r)),.25*r);c=mn(c,min(cap(p,PV,K0,.72*r,.5*r),cap(p,PV,K1,.72*r,.5*r)),.25*r);c=mn(c,min(cap(p,K0,F0,.5*r,.24*r),cap(p,K1,F1,.5*r,.24*r)),.12*r);c=mn(c,min(el(p-F0-vec3(.1,-.05,.12)*r,vec3(.2,.15,.36)*r),el(p-F1-vec3(-.1,-.05,.12)*r,vec3(.2,.15,.36)*r)),.1*r);u(d,c,1.);
  float s=mn(cap(p,PV+vec3(-.8,.25,.1)*r,PV+vec3(.75,-.1,.15)*r,.78*r,.88*r),cap(p,PV+vec3(.8,0,-.1)*r,PV+vec3(2.7,1.1,-.5)*r,.45*r,.2*r),.3*r)-.3*r*piega(p*1.5,.8);u(d,s*.6,3.);
 }else{
  float t=mn(cap(p,mix(S0,N,.25)-vec3(0,.3,0)*r,mix(S1,N,.25)-vec3(0,.3,0)*r,.52*r,.52*r),cap(p,N-vec3(0,.75,0)*r,PV,.78*r,.92*r),.5*r);
  t=mn(t,min(cap(p,PV,K0,.85*r,.66*r),cap(p,PV,K1,.85*r,.66*r)),.45*r);t=mn(t,min(cap(p,K0,F0,.62*r,.62*r),cap(p,K1,F1,.62*r,.62*r)),.6*r);
  {vec3 mk=(K0+K1)*.5,mf=(F0+F1)*.5;vec3 pk=p;float gz=1.5;pk.z=mf.z+(p.z-mf.z)*gz;t=mn(t,min(cap(pk,PV,mk,.9*r,1.35*r),cap(pk,mk,mf,1.35*r,1.75*r))/gz,.9*r);}
  float m=min(cap(p,S0,E0,.42*r,.46*r),cap(p,S1,E1,.42*r,.46*r));vec3 e0=mix(E0,W0,.3),e1=mix(E1,W1,.3);m=mn(m,min(cap(p,E0,e0,.44*r,.4*r),cap(p,E1,e1,.44*r,.4*r)),.12*r);t=mn(t,m,.28*r);
  float a=piega(p,.12),v=t-.5*r*(a-.3);u(d,v*.5,0.);
  float b=piega(p*.82+4.,pl.w),z=mn(t-.24*r-.5*r*(b-.25),t-.12*r,.3*r);z=min(z,v-.05*r);vec3 g=p-PV;float ta=dot(g/r,normalize(pl.xyz))-.25*sin(g.y/r*1.3)-.25*(ns(p/r*1.1)-.5);z=max(z,-ta*r*.6);u(d,z*.45,3.);
 }
 if(ali>0.)for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 w=(p-N-vec3(s*.3,-.6,-.55)*r)/r;w/=1.55;float an=s*(.62+.25*ali);w.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*w.xy;w.x*=s;float lu=w.y-1.5,la=w.x-.35*w.y*(1.-w.y*.2);float pe=.05*abs(sin((w.x*1.5+w.y*.5)*7.));float g=el(vec3(la-.25,lu,w.z+.12*w.y),vec3(.72,1.75,.13))-pe;u(d,g*r*.8,6.);}
 return d;}
vec3 nor(vec3 p){vec3 n=vec3(0);for(int i=min(int(seme),0);i<4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*map(p+.0022*e);}return normalize(n);}
void main(){vec2 v=gl_FragCoord.xy/RIS*vec2(5.6,8.);vec3 o=vec3(v,3.),p;float t=0.;bool ok=false;for(int i=0;i<190;i++){p=o-vec3(0,0,t);float d=map(p);if(d<.0012){ok=true;break;}t+=d*.8;if(t>6.)break;}if(!ok)discard;
 map(p);float m=mat;vec3 n=nor(p);vec3 L=normalize(vec3(-.55,.62,.58));float so=1.,q=.03;for(int i=0;i<34;i++){float d=map(p+n*.01+L*q);so=min(so,9.*d/q);q+=clamp(d,.012,.12);if(so<.01||q>2.)break;}so=clamp(so,0.,1.);
 float ao=0.,k=1.;for(int i=1;i<6;i++){float h=.035*float(i)*R*4.;ao+=(h-map(p+n*h))*k/(R*4.);k*=.72;}ao=clamp(1.-3.4*ao,0.,1.);
 vec3 c=cv;vec3 l=M*(p-T)/R;float sp=.06;
 if(m==1.){c=cp;sp=.16;float ax=abs(l.x);if(length(l)<1.4&&l.z>.3){c=mix(c,vec3(.72,.27,.2),.5*exp(-pow(length(vec2(ax-.4,l.y+.2))/.2,2.)));c=mix(c,vec3(.55,.14,.12),.85*smoothstep(.2,.12,length(vec2(l.x*.85,(l.y+.475)*2.2))));c=mix(c,ch*.5,.8*smoothstep(.055,.02,abs(l.y-.2+.25*(ax-.27)*(ax-.27)*4.))*smoothstep(.52,.42,ax)*smoothstep(.06,.14,ax));}}
 else if(m==2.){c=ch*(.65+.7*ns(l*vec3(15.,5.,15.)));sp=.2;}else if(m==3.)c=cm;else if(m==4.){vec2 g=vec2(abs(l.x)-.27,l.y-.045);float r0=length(g);c=mix(vec3(.72,.66,.58),vec3(.17,.09,.05),smoothstep(.078,.06,r0));c=mix(c,vec3(.01),smoothstep(.036,.026,r0));sp=.8;}else if(m==5.)c=vec3(.8,.74,.62);else if(m==6.)c=vec3(.78,.7,.6);
 float df=max(dot(n,L),0.)*so,w=max(dot(n,L)*.5+.5,0.);vec3 cal=vec3(1.5,1.24,.92),amb=mix(vec3(.12,.085,.075),vec3(.3,.29,.32),n.y*.5+.5);
 vec3 col=c*(cal*df*1.55+amb*ao*1.05+vec3(.24,.1,.05)*(m==1.?1.:.35)*w*ao);float rim=pow(1.-max(n.z,0.),3.)*max(n.y*.6+.4,0.);col+=c*rim*vec3(1.1,.85,.5)*.8*ao;vec3 hv=normalize(L+vec3(0,0,1));col+=cal*sp*pow(max(dot(n,hv),0.),m==4.?90.:22.)*so;
 col*=luce*.62;float gr=dot(col,vec3(.3,.6,.1));col=mix(vec3(gr)*vec3(1.08,1.,.86),col,.8);O=vec4(col,1.);gl_FragDepth=clamp((4.-p.z)/8.,0.,1.);}`;
const BG=COM+`void main(){vec2 v=gl_FragCoord.xy/RIS*vec2(5.6,8.);vec2 c=v-vec2(2.8,6.3);float r=length(c*vec2(1.,.85));vec3 q=vec3(v*.75,1.);float n=fb(q*1.6+fb(q*2.)*1.4),n2=fb(vec3(v+vec2(-.09,.12),1.)*vec3(.75,.75,1.)*1.6+fb(vec3(v*1.5,2.))*1.4);
 vec3 g=mix(vec3(1.05,.74,.3),vec3(.42,.25,.1),smoothstep(.1,2.1,r));g=mix(g,vec3(.075,.085,.11),smoothstep(1.4,4.,r));g=mix(g,vec3(.055,.045,.04),smoothstep(3.2,.6,v.y));
 float cl=smoothstep(.42,.72,n+.12*smoothstep(1.,2.6,r)-.16*smoothstep(1.4,.3,r)),lu=clamp((n-n2)*4.5+.5,0.,1.);vec3 nu=mix(vec3(.2,.16,.17),vec3(1.,.82,.58),lu)*mix(.8,.16,smoothstep(.8,4.,r));g=mix(g,nu,cl*.8);
 float a=atan(c.y,c.x);g+=vec3(.4,.27,.1)*pow(ns(vec3(a*5.,1.,3.)),2.5)*smoothstep(3.6,.4,r)*.7;
 O=vec4(g,1.);gl_FragDepth=.999;}`;
const NU=COM+`void main(){vec2 v=gl_FragCoord.xy/RIS*vec2(5.6,8.);vec2 b=v-vec2(2.85,3.62);float bz=1.-length(b*vec2(.56,1.5));vec3 w=vec3(v*1.15,4.);float f=fb(w*1.5),m=fb(w+f*1.1),q=fb(w+vec3(-.07,.1,0)+fb(w*1.5+vec3(-.1,.15,0))*1.1);float ba=smoothstep(.02,.4,bz+(m-.5)*1.7);if(ba<.004)discard;float lu=clamp((m-q)*4.+.42+.4*b.y,0.,1.);vec3 c=mix(vec3(.1,.08,.1),vec3(.74,.55,.35),lu);O=vec4(c,ba*.97);gl_FragDepth=0.;}`;
const TB=COM+`float map(vec3 p){vec3 q=p-vec3(2.86,.55,-.35);q.xz=mat2(.96,.28,-.28,.96)*q.xz;vec3 d=abs(q)-vec3(1.22,.62,.42);float b=length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-.02;vec3 c=abs(q-vec3(0,.7,0))-vec3(1.32,.09,.52);b=min(b,length(max(c,0.))+min(max(c.x,max(c.y,c.z)),0.)-.02);vec3 e=abs(q-vec3(0,.8,0))-vec3(1.05,.4,.3);b=max(b,-max(e.x,max(e.y,e.z)));float f=ns(vec3(p.x*7.,p.y*1.2,2.));vec3 s=q-vec3(.35,.72,.4);vec3 g=abs(s)-vec3(.36+.1*s.y,.34,.13+.06*f);float l=length(max(g,0.))+min(max(g.x,max(g.y,g.z)),0.)-.05-.07*f;return min(b,l*.6);}
void main(){vec2 v=gl_FragCoord.xy/RIS*vec2(5.6,8.);vec3 p;float t=0.;bool ok=false;for(int i=0;i<150;i++){p=vec3(v,3.)-vec3(0,.28,.96)*t;p.y+=.28*3.;float d=map(p);if(d<.002){ok=true;break;}t+=d*.8;if(t>7.)break;}if(!ok)discard;vec2 e=vec2(.003,0);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));vec3 q=p-vec3(2.86,.55,-.35);q.xz=mat2(.96,.28,-.28,.96)*q.xz;bool te=q.x>-.1&&q.x<.85&&q.z>.5;vec3 c=te?vec3(.85,.78,.66):vec3(.36,.31,.25)*(.7+.6*fb(p*4.));O=vec4(c*(vec3(1.4,1.15,.85)*max(dot(n,normalize(vec3(-.55,.62,.58))),0.)+.12)*(q.y>.72&&!te&&abs(q.x)<1.05&&abs(q.z)<.3?.1:.42),1.);gl_FragDepth=clamp((4.-p.z)/8.,0.,1.);}`;
const pr=fs=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
const B=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
// i colori restano lineari in un bersaglio a virgola mobile
gl.getExtension('EXT_color_buffer_float');const FB=gl.createFramebuffer(),TX=gl.createTexture(),RB=gl.createRenderbuffer();gl.bindTexture(gl.TEXTURE_2D,TX);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindRenderbuffer(gl.RENDERBUFFER,RB);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,FB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,TX,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,RB);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const px=new Float32Array(4),fine=()=>{gl.finish();gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,px)};
const disegna=(p,x0,y0,x1,y1)=>{gl.useProgram(p);gl.enable(gl.SCISSOR_TEST);const k=W/5.6,X0=Math.max(0,Math.floor(x0*k)),X1=Math.min(W,Math.ceil(x1*k)),Y0=Math.max(0,Math.floor(y0*k)),Y1=Math.min(H,Math.ceil(y1*k));for(let y=Y0;y<Y1;y+=200)for(let x=X0;x<X1;x+=400){gl.scissor(x,y,Math.min(400,X1-x),Math.min(200,Y1-y));gl.drawArrays(gl.TRIANGLES,0,3);fine()}gl.disable(gl.SCISSOR_TEST)};
disegna(pr(BG),0,0,5.6,8);const P=pr(FF),lin=c=>[16,8,0].map(s=>Math.pow((c>>s&255)/255,2.2));disegna(pr(TB),1.2,-.2,4.6,2.2);
const fig=o=>{gl.useProgram(P);const R=o.R,A=(v,q=[0,0,0])=>v.map((x,i)=>x*R+q[i]),T=o.t,g=(a)=>A(a,T),U=n=>gl.getUniformLocation(P,n),v3=(n,v)=>gl.uniform3f(U(n),...v),f=(n,v)=>gl.uniform1f(U(n),v||0);
 const [yw,pt,rl]=o.g||[0,0,0],cy=Math.cos(yw),sy=Math.sin(yw),cx=Math.cos(pt),sx=Math.sin(pt),cz=Math.cos(rl),sz=Math.sin(rl);const mul=(a,b)=>a.map((r,i)=>b[0].map((_,j)=>r.reduce((s,q,k)=>s+q*b[k][j],0)));const RM=mul(mul([[cz,-sz,0],[sz,cz,0],[0,0,1]],[[cy,0,sy],[0,1,0],[-sy,0,cy]]),[[1,0,0],[0,cx,-sx],[0,sx,cx]]);// locale->mondo ; serve la trasposta, in colonne = RM per righe
 gl.uniformMatrix3fv(U('M'),false,new Float32Array([RM[0][0],RM[0][1],RM[0][2],RM[1][0],RM[1][1],RM[1][2],RM[2][0],RM[2][1],RM[2][2]]));
 const J={N:[0,-1.2,-.2],S0:[-1.35,-1.75,-.15],S1:[1.35,-1.75,-.15],PV:[0,-5,-.1],K0:[-.7,-7.6,.6],K1:[.7,-7.6,.6],F0:[-.7,-10.5,0],F1:[.7,-10.5,0],E0:[-2,-3.6,.2],E1:[2,-3.6,.2],W0:[-1.2,-4.8,1],W1:[1.2,-4.8,1],...o.j};v3('T',T);for(const k in J)v3(k,g(J[k]));
 v3('cv',lin(o.v||0x804030));v3('cm',lin(o.m||0x304080));v3('ch',lin(o.c||0x3a2414));v3('cp',lin(o.p||0xd9a27c));f('R',R);f('barba',o.barba);f('lunghi',o.l);f('nudo',o.nudo);f('velo',o.velo);f('ali',o.ali);f('luce',o.luce||1);f('seme',o.s||1);gl.uniform4f(U('pl'),...(o.pl||[.8,-.5,.1,.5]));
 const Q=Object.values(J).map(g).concat([T]),e=o.nudo?4*R:3.4*R;disegna(P,Math.min(...Q.map(q=>q[0]))-e,Math.min(...Q.map(q=>q[1]))-e,Math.max(...Q.map(q=>q[0]))+e,Math.max(...Q.map(q=>q[1]))+e)};
/*FIGURE*/
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);disegna(pr(NU),0,2.2,5.6,5.2);gl.disable(gl.BLEND);
// il pennello: filtro di Kuwahara, trama della tela, vernice calda
const PO=COM+`uniform sampler2D t;uniform vec2 f;vec3 tono(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 S(vec2 p){return tono(texture(t,p/RIS).rgb);}
void main(){vec2 p=gl_FragCoord.xy;vec3 best=vec3(0);float mv=1e9;float an=6.28*fb(vec3(p/RIS*5.,2.));vec3 som=vec3(0);float ps=0.;for(int k=0;k<8;k++){float a=an+float(k)*.7854;vec2 d=vec2(cos(a),sin(a)),e=vec2(-d.y,d.x);vec3 s=vec3(0),s2=vec3(0);float n=0.;for(int i=0;i<5;i++)for(int j=-2;j<3;j++){if(abs(j)>i+0)continue;vec3 c=S(p+(d*float(i)*1.5+e*float(j)*1.3)*RIS.x/1680.);s+=c;s2+=c*c;n+=1.;}s/=n;vec3 q=abs(s2/n-s*s);float w=1./(1e-5+pow(q.r+q.g+q.b,1.6)*4e3+.02);som+=s*w;ps+=w;}
 vec3 c=som/ps;float br=ns(vec3(rotate(p*1680./RIS.x,an)*vec2(.05,.5),1.));c*=.975+.05*br;vec2 v=p/RIS;c*=.985+.03*0.;c=mix(c,c*vec3(1.05,.96,.8),.6);c*=1.-.5*pow(length((v-vec2(.5,.58))*vec2(1.05,.95)),2.6)*1.6;O=vec4(c,1);}`.replace('uniform sampler2D t;','vec2 rotate(vec2 p,float a){return vec2(cos(a)*p.x+sin(a)*p.y,-sin(a)*p.x+cos(a)*p.y);}uniform sampler2D t;');
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(pr(PO));gl.drawArrays(gl.TRIANGLES,0,3);gl.finish();
const o=document.createElement('canvas');o.width=1120;o.height=1600;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,1120,1600);return o.toDataURL('image/jpeg',.86)})();
