/* ═══ Porträt auf der Info-Seite: Rasterbild, das unter Maus/Finger farbig wird (Three.js, lädt erst bei Info) ═══ */
var PORTRAIT_VERT=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
var PORTRAIT_FRAG=`precision highp float;
uniform sampler2D uTexture;uniform float uTime;uniform vec2 uMouse;
uniform float uRevealRadius;uniform float uRevealSoftness;uniform float uPixelSize;uniform float uMouseActive;
uniform float uWaveSpeed;uniform float uWaveFrequency;uniform float uWaveAmplitude;uniform float uMouseRadius;
varying vec2 vUv;
float bayer4x4(vec2 pos){
  int x=int(mod(pos.x,4.0));int y=int(mod(pos.y,4.0));int index=x+y*4;
  float p[16];p[0]=0.0;p[1]=8.0;p[2]=2.0;p[3]=10.0;p[4]=12.0;p[5]=4.0;p[6]=14.0;p[7]=6.0;
  p[8]=3.0;p[9]=11.0;p[10]=1.0;p[11]=9.0;p[12]=15.0;p[13]=7.0;p[14]=13.0;p[15]=5.0;
  for(int i=0;i<16;i++){if(i==index)return p[i]/16.0;}return 0.0;
}
void main(){
  vec2 uv=vUv;
  float ws=uWaveAmplitude*0.1;
  vec2 d=uv;
  d.x+=sin(uv.y*uWaveFrequency+uTime*uWaveSpeed)*ws;
  d.y+=sin(uv.x*uWaveFrequency*0.7+uTime*uWaveSpeed*0.8)*ws*0.5;
  if(uMouseActive>0.01){
    float dist=distance(uv,uMouse);
    float mi=smoothstep(uMouseRadius,0.0,dist);
    float ripple=sin(dist*uWaveFrequency*5.0-uTime*uWaveSpeed)*uWaveAmplitude*0.05*mi*uMouseActive;
    d.x+=ripple;d.y+=ripple;
  }
  vec4 color=texture2D(uTexture,d);
  float gray=dot(color.rgb,vec3(0.299,0.587,0.114));
  vec2 pc=floor(gl_FragCoord.xy/uPixelSize);
  float dither=bayer4x4(pc);
  float adj=gray+(dither-0.5)*0.5;
  float q=adj<0.33?0.0:adj<0.66?0.5:1.0;
  float rd=distance(uv,uMouse);
  float ra=(1.0-smoothstep(uRevealRadius*(1.0-uRevealSoftness),uRevealRadius,rd))*uMouseActive;
  gl_FragColor=vec4(mix(vec3(q),color.rgb,ra),color.a);
}`;

function initPortraitEffect(canvas){
  var sc=new THREE.Scene();
  var cam=new THREE.OrthographicCamera(-1,1,1,-1,0.1,10);
  cam.position.z=1;
  var w=canvas.offsetWidth,h=canvas.offsetHeight;
  var rdr=new THREE.WebGLRenderer({canvas:canvas,antialias:false});
  rdr.setPixelRatio(Math.min(window.devicePixelRatio,2));
  rdr.setSize(w,h,false);
  var uni={
    uTexture:{value:null},uTime:{value:0},uMouse:{value:new THREE.Vector2(-10,-10)},
    uRevealRadius:{value:0.25},uRevealSoftness:{value:0.5},uPixelSize:{value:3.0},
    uMouseActive:{value:0},uWaveSpeed:{value:0.5},uWaveFrequency:{value:3.0},
    uWaveAmplitude:{value:0.2},uMouseRadius:{value:0.2}
  };
  var geo=new THREE.PlaneGeometry(2,2);
  var mat=new THREE.ShaderMaterial({vertexShader:PORTRAIT_VERT,fragmentShader:PORTRAIT_FRAG,uniforms:uni});
  var mesh=new THREE.Mesh(geo,mat);
  sc.add(mesh);
  new THREE.TextureLoader().load('assets/images/info/portrait.jpg',function(tex){
    uni.uTexture.value=tex;
    fit();
  });
  function fit(){
    var tex=uni.uTexture.value,cw=canvas.clientWidth,ch=canvas.clientHeight;if(!tex||!cw||!ch)return;
    rdr.setSize(cw,ch,false);
    var ia=tex.image.naturalWidth/tex.image.naturalHeight,ca=cw/ch;
    if(ia>ca)mesh.scale.set(ia/ca,1,1);else mesh.scale.set(1,ca/ia,1);
  }
  window.addEventListener('resize',fit);
  var mActive=0,mIn=false,t0=performance.now();
  // Zeiger statt nur Maus: am Handy legt der Finger die Farbe frei
  canvas.addEventListener('pointerenter',function(){mIn=true;});
  ['pointerleave','pointerup','pointercancel'].forEach(function(n){canvas.addEventListener(n,function(e){if(n==='pointerleave'||e.pointerType!=='mouse')mIn=false;});});
  canvas.addEventListener('pointermove',function(e){
    var r=canvas.getBoundingClientRect();
    uni.uMouse.value.set((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height);
  });
  var aid;
  function loop(){
    aid=requestAnimationFrame(loop);
    uni.uTime.value=(performance.now()-t0)/1000;
    mActive+=((mIn?1:0)-mActive)*0.08;
    uni.uMouseActive.value=mActive;
    rdr.render(sc,cam);
  }
  loop();
  return function(){cancelAnimationFrame(aid);window.removeEventListener('resize',fit);if(uni.uTexture.value)uni.uTexture.value.dispose();rdr.dispose();geo.dispose();mat.dispose();};
}
