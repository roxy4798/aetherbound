// High-resolution procedural carved alabaster/basalt PBR maps + shared Fresnel celestial rim.
// Zero-allocation typed-array texture synthesis (eliminates 200ms+ startup GC/loop overhead).
function textile(kind){
 const n=128,N=n*n,base=new Uint8Array(N*4),orm=new Uint8Array(N*4),normal=new Uint8Array(N*4),height=new Float32Array(N)
 for(let i=0;i<N;i++){
  const x=i&(n-1),y=i>>7,u=x/n,v=y/n
  const grain=sin(421*x+y*52)*cos(x*27-376*y)
  const macro=sin(u*tau*3+sin(v*tau*2))*.5+.5
  const crack=Math.exp(-40*abs(sin(u*9+sin(v*7)*1.4)*sin(v*11+cos(u*6)*1.2)))
  const value=max(0,min(1,.78+.14*macro+.06*grain-.28*crack))
  const o=4*i
  base[o]=min(255,value*255);base[o+1]=min(255,value*250);base[o+2]=min(255,value*244);base[o+3]=255
  height[i]=.12*macro+.05*grain-.35*crack
  orm[o]=min(255,max(0,215-70*crack));orm[o+1]=min(255,max(0,188+32*grain+35*crack));orm[o+2]=255;orm[o+3]=255
 }
 for(let i=0;i<N;i++){
  const o=4*i
  normal[o]=min(255,max(0,128+112*(height[(i+N-1)%N]-height[(i+1)%N])))
  normal[o+1]=min(255,max(0,128+112*(height[(i+N-n)%N]-height[(i+n)%N])))
  normal[o+2]=248;normal[o+3]=255
 }
 function pack(a,srgb=false){
  const t=new T.DataTexture(a,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.needsUpdate=true;return t
 }
 const map=pack(orm)
 return {map:pack(base,true),normalMap:pack(normal),aoMap:map,roughnessMap:map,metalnessMap:map}
}
const carvedStone=textile('stone')

const rimUniform={color:{value:new T.Color(0x9eeeff)},power:{value:.38}}
function withRim(m,strength=.34){
 const key='rim-'+strength.toFixed(2)
 m.customProgramCacheKey=()=>key
 m.onBeforeCompile=sh=>{
  sh.uniforms.uRimColor=rimUniform.color
  sh.uniforms.uRimPower=rimUniform.power
  sh.fragmentShader='uniform vec3 uRimColor;uniform float uRimPower;\n'+
   sh.fragmentShader.replace('#include <dithering_fragment>',
    `float _fres=pow(clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),3.2);
     gl_FragColor.rgb+=uRimColor*_fres*uRimPower*${strength.toFixed(2)};
     #include <dithering_fragment>`)
 }
 return m
}

// Celestial studio sky reflection map (drives real metallic speculars across all armor & stone).
const probe=texture((c,n)=>{
 const grad=c.createLinearGradient(0,0,0,n)
 for(const [v,col] of [[0,'#2b1e3a'],[.38,'#1b2548'],[.47,'#e89c54'],[.51,'#fff0cc'],[.58,'#2c628a'],[.8,'#6ecbff'],[1,'#eef8ff']])grad.addColorStop(v,col)
 c.fillStyle=grad;c.fillRect(0,0,n,n)
 c.fillStyle='#fff6dc'
 for(const i of [46,112,174,218])c.fillRect(i,108,14,88)
},128)
probe.mapping=T.EquirectangularReflectionMapping;probe.colorSpace=T.SRGBColorSpace
