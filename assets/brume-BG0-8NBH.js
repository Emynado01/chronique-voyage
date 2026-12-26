const _=`
attribute vec2 position;
varying vec2 uv;
void main(){
  uv = vec2(position.x, -position.y) * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`,S=`
precision highp float;
varying vec2 uv;
uniform float temps, avance, ratio;
uniform vec2 cadrage, centre;
uniform sampler2D coton, bruit, flou;
uniform vec3 empreinte[10];
float n(vec2 p){return texture2D(bruit, p/256.).r;}
float nappe(vec2 p){
  mat2 r = mat2(1.76,1.13,-1.13,1.76);
  float h = n(p)*.51;
  p = r*p; h+= n(p)*.27;
  p = r*p; h+= n(p)*.14;
  return h + n(r*p)*.08;
}
void main(){
  vec2 metric=vec2(ratio,1.);
  vec2 pos=(uv-.5)*metric;
  vec2 p=pos*4.;
  vec2 vent=vec2(-temps*.115,temps*.026);
  p.x -= sign(pos.x)*smoothstep(0.,.4,abs(pos.x))*avance*1.6;
  float proche=nappe(p+vent);
  float loin=nappe(p*2.15-vent*.6+proche*1.55);
  vec2 vapeur=vec2(proche,loin)-.5;
  vec2 q=pos+vapeur*.103;
  float passage=0.;
  for(int i=0;i<10;i++){
    vec3 tr=empreinte[i];
    vec2 d=q-(tr.xy-.5)*metric;
    float t=tr.z;
    d+=vec2(-.058,.028)*(1.-t);
    float rayon=clamp(ratio,.63,1.)*(.067+.172*t);
    passage=max(passage,(1.-smoothstep(0.,rayon*rayon,dot(d,d)))*t);
  }
  // Le vent ouvre deux rives irrégulières. Le dernier liseré se dissipe aux coins.
  vec2 bord=(uv-centre+vapeur*.14)*vec2(1.08,.89);
  float front=length(bord)*.76 + dot(vapeur,vec2(.45,.26));
  float densite=clamp(.27+front,.20,.81)-avance;
  float a = smoothstep(-.17,.19,densite-passage*1.12);
  vec2 ciel = ((uv-.5)*.944 + vapeur*.043 + vec2(sin(temps*.082)*.015,cos(temps*.13)*.011)) * cadrage + .5;
  ciel -= (uv-centre)*.31*avance + vapeur*.12*avance;
  float filaments=nappe(pos*vec2(4.,13.)+vent*2.4+vapeur*1.5);
  vec3 blanc = texture2D(coton, ciel).rgb + (loin-.49)*.068;
  blanc=mix(blanc,vec3(.64,.76,.93),smoothstep(.51,.80,filaments)*.19);
  blanc=mix(blanc,vec3(.985,.996,1.),smoothstep(.58,.81,filaments)*.55);
  vec3 vapeurbleue=texture2D(flou,(uv-.5)*cadrage+.5).rgb;
  blanc = mix(blanc, vapeurbleue,.58*(1.-a)+.05*avance);
  gl_FragColor=vec4(blanc, a);
}`;function L(n,h,p){const e=n.getContext("webgl",{alpha:!0,antialias:!1,depth:!1,premultipliedAlpha:!1,failIfMajorPerformanceCaveat:!0});if(!e)throw new Error("WebGL indisponible");const s=e.createProgram();for(const[f,d]of[[e.VERTEX_SHADER,_],[e.FRAGMENT_SHADER,S]]){const r=e.createShader(f);if(e.shaderSource(r,d),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(r));e.attachShader(s,r),e.deleteShader(r)}if(e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))throw new Error("Programme indisponible");e.useProgram(s),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const u=e.getAttribLocation(s,"position");e.enableVertexAttribArray(u),e.vertexAttribPointer(u,2,e.FLOAT,!1,0,0);const o=f=>e.getUniformLocation(s,f),l=o("temps"),g=o("avance"),E=o("ratio"),T=o("cadrage"),v=o("empreinte[0]");e.uniform2f(o("centre"),.46,.55);const i=(f,d,r)=>{e.activeTexture(e.TEXTURE0+d),e.bindTexture(e.TEXTURE_2D,e.createTexture());const x=r?e.CLAMP_TO_EDGE:e.REPEAT;if(e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,x),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,x),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),r)e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r);else{const a=new Uint8Array(65536);for(let c=0;c<a.length;c++)a[c]=Math.random()*256;e.texImage2D(e.TEXTURE_2D,0,e.LUMINANCE,256,256,0,e.LUMINANCE,e.UNSIGNED_BYTE,a)}e.uniform1i(o(f),d)},t=document.createElement("canvas");t.width=40,t.height=23;const m=t.getContext("2d");return m.imageSmoothingQuality="high",m.drawImage(p,0,0,40,23),i("coton",0,h),i("bruit",1,null),i("flou",2,t),(f,d,r)=>{const x=n.width/n.height,a=x/(h.naturalWidth/h.naturalHeight);e.viewport(0,0,n.width,n.height),e.uniform1f(l,d),e.uniform1f(g,f),e.uniform1f(E,x),e.uniform2f(T,Math.min(1,a),Math.min(1,1/a)),e.uniform3fv(v,r),e.drawArrays(e.TRIANGLES,0,3)}}function U(n,h){const p=n.getContext("2d");return(e,s,u)=>{const{width:o,height:l}=n,g=Math.max(o/h.naturalWidth,l/h.naturalHeight)*1.055,E=h.naturalWidth*g,T=h.naturalHeight*g;p.clearRect(0,0,o,l),p.globalCompositeOperation="source-over",p.globalAlpha=1-e**3,p.drawImage(h,(o-E)/2+o*.022*Math.sin(s*.15),(l-T)/2+l*.016*Math.cos(s*.12),E,T),p.globalCompositeOperation="destination-out";function v(i,t,m,f){const d=p.createRadialGradient(i,t,m*.24,i,t,m);d.addColorStop(0,"#000"),d.addColorStop(1,"transparent"),p.fillStyle=d,p.globalAlpha=f,p.fillRect(i-m,t-m,2*m,2*m)}if(e>0){const i=Math.hypot(o,l)*e*.69;for(const t of[-1,1])v(o*(.46+t*e*.26),l*(.54+t*.06*Math.sin(s*.52)),i,Math.min(1,e*2.15))}for(let i=0;i<u.length;i+=3){const t=u[i+2];t&&v(u[i]*o,u[i+1]*l,Math.min(l,o*1.45)*(.05+.21*t),t)}}}function y(n,h,p,e){let s,u,o=!1,l=0,g=0,E=0,T=0,v=!0;const i=new Float32Array(30),t=[];function m(){const{clientWidth:a,clientHeight:c}=n.parentElement,b=Math.min(devicePixelRatio,Math.sqrt((o?125e4:9e5)/(a*c)),1.6);s.width=Math.max(1,Math.round(a*b)),s.height=Math.max(1,Math.round(c*b))}function f(a){const c=document.createElement("canvas");if(a)try{u=L(c,h,p),c.addEventListener("webglcontextlost",()=>{f(!1),r()},{once:!0})}catch{f(!1);return}else u=U(c,h);o=a,s?.remove(),s=c,n.append(c),m(),n.dataset.mode=a?"webgl":"2d"}function d(a){if(g=0,document.hidden||l>=1||n.hidden||document.querySelector("dialog[open]"))return;const c=a-E;if(!v&&c<1e3/(t.length?48:26)){r();return}for(v=!1,e()||(T+=Math.max(0,Math.min(c,90))/1e3),E=a;t.length&&a-t[0].when>1750;)t.shift();i.fill(0),t.forEach(({x:b,y:R,when:w},M)=>{const A=Math.max(0,1-(a-w)/1750);i.set([b,R,A*A*(3-2*A)],M*3)});try{u(l,T,i),n.classList.add("actif")}catch{n.classList.remove("actif");return}(!e()||t.length)&&r()}function r(){g||(g=requestAnimationFrame(d))}return f(!e()),new ResizeObserver(()=>{m(),r()}).observe(n.parentElement),document.addEventListener("visibilitychange",r),document.querySelectorAll("dialog").forEach(a=>a.addEventListener("close",r)),{set(a){l=a,n.hidden=a>=1,(e()||n.hidden)&&(t.length=0),n.hidden||(v=!0,r())},touch(a,c){if(l>=1||e())return;const b=performance.now(),R=t.at(-1);R&&(b-R.when<24||Math.hypot(R.x-a,R.y-c)<.016)&&t.pop(),t.push({x:a,y:c,when:b}),t.length>10&&t.shift(),r()}}}export{y as createMist};
