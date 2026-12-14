import * as T from './three.js';

// The surface shader uses model-space height, so the wet edge follows the house as it turns.
function finish(pigment, coverage, glass=false) {
  const mat = new T.MeshPhongMaterial({
    color:pigment,
    shininess:glass?70:8,
    specular:glass?0xa7dcff:0x0b0b0b,
    side:T.DoubleSide
  });
  mat.onBeforeCompile=shader=>{
    shader.uniforms.coverage=coverage;
    shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlocalPoint = position;');
    shader.fragmentShader='uniform float coverage; varying vec3 localPoint;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=localPoint;
      float n=fract(sin(dot(floor(p*98.),vec3(13.312,84.23,42.32)))*43758.54);
      float drip=.15*sin(p.x*6.+p.z*3.)+.062*sin(12.*p.z+13.*p.x)+.05*n;
      float edge = 5.5 - coverage*7.4 + (abs(p.x)+abs(p.z))*.21 + drip;
      float wet = smoothstep(edge-.07,edge+.07,p.y);
      vec3 cement=vec3(.34+.13*n+.02*sin(p.y*150.));
      float value=dot(diffuseColor.rgb,vec3(.3,.6,.1));
      cement*=.47+value*.6;
      diffuseColor.rgb=mix(cement,diffuseColor.rgb*(.96+.06*n),wet);
      diffuseColor.rgb += vec3(.62,.15,.01)*(1.-smoothstep(0.,.13,abs(edge-p.y)));
      `);
  };
  return mat;
}

export function makeHouse() {
  const body = new T.Group();
  const coverage={value:0};
  const parts=new Map();
  // Batch all the repeated architectural details by material.
  function add(geo,ink,x,y,z,ry=0,rz=0,rx=0) {
    geo.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);
    const flat=geo.index?geo.toNonIndexed():geo;
    if(!parts.has(ink))parts.set(ink,[]);
    parts.get(ink).push(flat);
  }
  function box(x,y,z,w,h,d,ink,ry=0) {
    add(new T.BoxGeometry(w,h,d),ink,x,y,z,ry);
  }
  const ivory=0xfff5db, charcoal=0x192533, sun=0xff741a, cedar=0xb45823, pool=0x30bce3;
  const ash=0xc9c7bb, glass=0x265273, lawn=0x89b957, slate=0x3d4350;
  add(new T.CylinderGeometry(5.48,5.24,.36,96),ivory,0,-.22,0);
  add(new T.CylinderGeometry(5.47,5.47,.09,96),lawn,0,-.03,0);
  box(0,.065,0,7.9,.14,5.8,ivory);
  box(0,1.23,-.43,6.5,2.28,3.98,ivory);
  box(0,2.39,-.03,7.64,.28,5.53,ivory);
  box(0,2.19,-.03,7.46,.13,5.31,cedar);
  box(-.41,3.58,-.43,5.67,2.14,3.75,sun);
  box(-.37,4.72,-.24,6.53,.25,4.78,ivory);
  box(-.37,4.55,-.24,6.43,.1,4.71,charcoal);
  box(-.35,4.86,-.2,6.06,.05,4.29,ash);
  box(2.44,2.55,-1.53,1.46,4.98,2.3,ivory);
  box(2.44,5.08,-1.53,1.54,.1,2.38,slate);
  // Floating upper volume and a deep orange portal around the living room.
  box(-1.52,3.55,1.72,3.49,2.05,.62,ivory);
  box(-1.52,3.54,2.04,3.34,1.85,.09,charcoal);
  box(1.1,3.57,1.47,2.3,2.03,.22,sun);
  box(-3.23,1.17,1.78,.35,2.2,1.48,sun);
  box(-1.52,2.04,1.83,3.76,.24,1.41,sun);
  box(.31,1.17,1.78,.27,2.18,1.48,sun);
  box(2.86,1.12,1.84,.46,2.3,1.7,slate);

  function windowWall(x,y,z,w,h,panels,side=0) {
    const angle=side*Math.PI/2;
    function rect(u,v,depth,tw,th,td,color){
      box(x+u*Math.cos(angle)+depth*Math.sin(angle),y+v,z+depth*Math.cos(angle)-u*Math.sin(angle),tw,th,td,color,angle);
    }
    rect(0,0,0,w,h,.11,charcoal);
    for(let i=0;i<panels;i++) {
      const u=(i+.5)*w/panels-w/2;
      rect(u,0,.06,w/panels-.054,h-.09,.04,i%3===1?0x386489:glass);
      rect(u,h*.28,.085,w/panels-.054,h*.31,.008,i%3===1?0x6194b6:0x4985a4);
      rect(u,h*.27,.09,.02,h*.35,.01,0x98c0ce);
    }
  }
  windowWall(-1.52,3.52,2.08,3.23,1.79,5);
  windowWall(-1.4,1.05,1.61,2.96,1.8,4);
  windowWall(-3.27,1.13,-.53,2.85,1.85,4,-1);
  windowWall(-3.27,3.56,-.74,2.69,1.58,3,-1);
  windowWall(3.28,1.13,.53,1.65,1.9,2,1);
  windowWall(2.46,3.58,.55,1.31,1.64,2,1);
  windowWall(.08,1.16,-2.46,4.21,1.8,5,2);
  windowWall(-.75,3.5,-2.35,3.73,1.76,5,2);
  box(1.52,1.13,1.6,1.92,2.05,.2,charcoal);
  box(1.56,1.13,1.72,1.1,1.98,.1,cedar);
  for(let i=0;i<13;i++)box(1.05+i*.085,1.14,1.79,.035,1.98,.035,0x8b411d);
  box(1.84,1.17,1.84,.035,.65,.05,ivory);
  for(let i=0;i<11;i++)box(.12+i*.118,3.54,1.71,.055,2,.29,cedar);
  for(let i=0;i<9;i++)box(2.8,1.13+i*.117,2.7,.51,.085,.06,cedar);
  for(let i=0;i<4;i++)box(1.5,.08,3.15+i*.54,1.63,.13,.42,ash);
  for(let i=0;i<3;i++)box(1.5,.14+i*.06,2.83-i*.25,1.85,.1,.34,ivory);
  // Shallow reflecting pool, timber deck and perimeter planting.
  box(-1.29,.09,3.54,3.74,.17,1.46,ivory);
  box(-1.29,.18,3.54,3.54,.04,1.26,pool);
  for(let i=0;i<8;i++)box(-1.01+Math.sin(i*3)*.8,.21,3.1+i*.125,.31+i%3*.22,.008,.02,0x98edff);
  for(let i=0;i<12;i++)box(3.51,.1,1.78-i*.31,.87,.13,.29,cedar);
  let seed=2379;
  function random(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  function palm(x,z,height){
    add(new T.CylinderGeometry(.075,.13,height,9),0x77421f,x,height/2,z,0,.075);
    for(let i=0;i<16;i++){
      const a=i*2.4;
      const r=.55+random()*.53;
      const g=new T.SphereGeometry(1,9,6);
      g.scale(r,.055,.19);
      const pos=g.attributes.position;
      for(let j=0;j<pos.count;j++){
        const u=pos.getX(j)/r;
        pos.setY(j,pos.getY(j)+.3*(1-u*u));
      }
      g.computeVertexNormals();
      const tilt=random()-.46;
      add(g,[0x28824b,0x449532,0x71ab2d,0x106544][i%4],x-.075*height+r*Math.cos(a)*Math.cos(tilt),height+Math.sin(tilt)*r,z-r*Math.sin(a)*Math.cos(tilt),a,tilt);
    }
  }
  palm(-4.14,.1,3.7);
  palm(3.97,-1.41,3.24);
  for (let i=0;i<85;i++){
    const a=.57+random()*5.02;
    const size=.14+random()*.29;
    const r=4.72+random()*.45;
    const g=new T.IcosahedronGeometry(size,1);
    g.scale(1,random()+.64,1);
    add(g,[0x4b9420,0x17743b,0xa2c831,0x0d593d][i%4],Math.sin(a)*r,.16,Math.cos(a)*r);
  }
  for(const [color,shapes] of parts){
    const geo=new T.BufferGeometry();
    for(const key of ['position','normal']){
      const array=new Float32Array(shapes.reduce((n,g)=>n+g.attributes[key].array.length,0));
      let offset=0;
      for(const shape of shapes){
        array.set(shape.attributes[key].array,offset);
        offset+=shape.attributes[key].array.length;
      }
      geo.setAttribute(key,new T.BufferAttribute(array,3));
    }
    const mesh=new T.Mesh(geo,finish(color,coverage,color===glass));
    mesh.castShadow=mesh.receiveShadow=true;
    body.add(mesh);
  }
  return {body,coverage};
}
