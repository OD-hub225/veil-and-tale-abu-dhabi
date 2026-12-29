// Three hanging lamps over three gown photos. The light follows each lamp's swing and the
// beadwork glints where it falls: beads are found in the photo itself (fine bright detail).
const V=`#version 300 es
in vec2 p;out vec2 q;void main(){q=p*.5+.5;q.y=1.-q.y;gl_Position=vec4(p,0,1);}`;
const F=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D T;uniform vec2 S,I;uniform float A,O,H,D;
float h(vec2 c){c=fract(c*vec2(123.34,456.21));c+=dot(c,c+45.32);return fract(c.x*c.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){float k=max(S.x/I.x,S.y/I.y);vec2 px=q*S,uv=(px-S*vec2(.5,.08))/(I*k)+vec2(.5,.08);vec3 c=texture(T,uv).rgb;
vec2 r=vec2(px.x-S.x*.5-sin(A)*H,px.y+S.y*.16);float d=length(r),a=atan(r.x,max(r.y,1.))-A*.5;
float b=smoothstep(.74,.16,abs(a))*O;float fall=1./(1.+pow(d/(S.y*1.05),2.)*.7);
vec3 lit=c*(vec3(.27,.25,.26)+vec3(1.62,1.52,1.38)*b*fall);
float fine=lu(c)-lu(textureLod(T,uv,3.).rgb);float bead=smoothstep(.045,.16,fine)*smoothstep(.3,.62,lu(c));
vec2 cell=floor(px*D/(2.2*D));float s=h(cell);float g=pow(.5+.5*sin(s*62.8+A*H*.085+a*9.),16.);
lit+=vec3(1.,.96,.88)*bead*g*b*1.9;o=vec4(pow(lit,vec3(.94)),1);}`;
export async function start(stage,lamps,calm){
const cv=document.createElement('canvas'),g=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:false});if(!g)throw new Error('no webgl2');
const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x;};
const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,V));g.attachShader(pr,sh(g.FRAGMENT_SHADER,F));g.linkProgram(pr);g.useProgram(pr);
const U={};for(const n of['T','S','I','A','O','H','D'])U[n]=g.getUniformLocation(pr,n);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'p');g.vertexAttribPointer(g.getAttribLocation(pr,'p'),2,g.FLOAT,false,0,0);
const L=lamps.map((el,i)=>({el,img:el.querySelector('img'),arm:el.querySelector('.arm'),a:0,k:.9-i*.9,m:.1,v:0,o:0,on:true,hold:null}));
await Promise.all(L.map(async l=>{l.img.loading='eager';await l.img.decode();const t=l.t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,l.img);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);}));
stage.append(cv);let W=0,HH=0,dp=1,box=[];
const size=()=>{const r=stage.getBoundingClientRect();dp=Math.min(devicePixelRatio,2);W=r.width;HH=r.height;cv.width=W*dp;cv.height=HH*dp;box=L.map(l=>{const b=l.img.getBoundingClientRect(),m=l.arm.getBoundingClientRect();return{x:b.left-r.left,y:b.top-r.top,w:b.width,h:b.height,len:l.arm.offsetHeight};});L.forEach((l,i)=>{const b=box[i];if(b.w>2&&b.len){l.m=Math.atan(b.w*.36/b.len);if(l.k!==null){l.a=l.k*l.m;l.k=null;}}});};
const draw=()=>{g.disable(g.SCISSOR_TEST);g.viewport(0,0,cv.width,cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);L.forEach((l,i)=>{const b=box[i];if(!b||b.w<2)return;g.viewport(b.x*dp,cv.height-(b.y+b.h)*dp,b.w*dp,b.h*dp);g.bindTexture(g.TEXTURE_2D,l.t);g.uniform2f(U.S,b.w,b.h);g.uniform2f(U.I,l.img.naturalWidth,l.img.naturalHeight);g.uniform1f(U.A,l.a);g.uniform1f(U.O,l.o);g.uniform1f(U.H,Math.max(60,b.len));g.uniform1f(U.D,dp);g.drawArrays(g.TRIANGLES,0,3);l.arm.style.transform=`rotate(${-l.a}rad)`;});};
let on=false,last=0,t=0;const step=(dt)=>{t+=dt;L.forEach((l,i)=>{l.o+=((l.on?1:0)-l.o)*Math.min(1,dt*7);if(l.hold!==null){const w=(l.hold*l.m-l.a)*Math.min(1,dt*12);l.v=w/Math.max(dt,.004);l.a+=w;}else{l.v+=(-7.5*Math.sin(l.a-.4*l.m*Math.sin(t*.9+i*2.1))-.75*l.v)*dt;l.a+=l.v*dt;}l.a=Math.max(-l.m,Math.min(l.m,l.a));});};
const f=(n)=>{const dt=Math.min(.033,(n-last)/1000);last=n;step(dt);draw();if(on)requestAnimationFrame(f);};
size();step(.016);draw();stage.classList.add('is-ready');new ResizeObserver(()=>{size();draw();}).observe(stage);
new IntersectionObserver(e=>{const o=on;on=e[0].isIntersecting;if(on&&!o){last=performance.now();requestAnimationFrame(f);}}).observe(stage);
return{hold:(i,a)=>{L[i].hold=a;},push:(i,v)=>{L[i].v+=v*L[i].m;},toggle:(i)=>(L[i].on=!L[i].on),lamp:(i)=>({a:L[i].a/L[i].m,o:L[i].o,on:L[i].on}),size:()=>{size();draw();}};}
