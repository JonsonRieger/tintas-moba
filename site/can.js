import * as T from './three.js';

export const colors = [
  { name: 'Azul Oceano', base:'#043ee1', dark:'#001979', light:'#1191ff', accent:'#ffea00', detail:'#00d5ff', liquid:'#006aff' },
  { name: 'Rosa Pitaya', base:'#ed075d', dark:'#89003f', light:'#ff509b', accent:'#ffe530', detail:'#ff90da', liquid:'#ff207b' },
  { name: 'Laranja Solar', base:'#ff5800', dark:'#9e1d02', light:'#ff9514', accent:'#fff11b', detail:'#ffb122', liquid:'#ff670a' }
];

function texture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function label(color) {
  return texture(3072, 1200, ctx => {
    const gradient = ctx.createLinearGradient(0,0,0,1200);
    gradient.addColorStop(0,color.dark);
    gradient.addColorStop(.19,color.base);
    gradient.addColorStop(.62,color.light);
    gradient.addColorStop(1,color.base);
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,3072,1200);
    ctx.translate(1536,0);
    function write(str,y,font,ink='#fff',tracking=0,x=0) {
      ctx.fillStyle=ink;
      ctx.font=font;
      ctx.letterSpacing=tracking+'px';
      ctx.textAlign='center';
      ctx.fillText(str,x,y);
    }
    // Double front panels give the package a printed back during the rotation.
    for (const offset of [-1536,0,1536]) {
      ctx.save();
      ctx.translate(offset,0);
      ctx.fillStyle=color.dark;
      ctx.fillRect(-768,0,1536,68);
      write('T I N T A S    I M O B I L I Á R I A S',47,'800 29px Manrope');
      ctx.save();
      ctx.rotate(-.07);
      ctx.transform(1,0,-.16,1,0,0);
      ctx.scale(.94,1.08);
      write('Lume',448,'1000 348px "Arial Black", Manrope','#ffffff',-32,27);
      ctx.restore();
      ctx.fillStyle=color.accent;
      ctx.fill(new Path2D('M -392 541 Q 0 450 377 478 Q -10 494 -392 572 Z'));
      write('ACRÍLICO PREMIUM',626,'800 44px Manrope','#fff',5);
      write('FOSCO  •  INTERIOR E EXTERIOR',681,'700 26px Manrope','#fff',2);
      const layers = [
        [color.detail, 'M-768 700 C -400 600 -240 1020 150 829 S590 569 768 700'],
        [color.dark,'M-768 800 C -300 565 -155 1110 246 821 Q570 634 768 800'],
        [color.accent,'M-768 890 C -517 621 -136 1059 242 865 Q565 690 768 890'],
        ['#f9f8f2','M-768 900 C -420 736 -195 1080 238 900 Q590 766 768 900']
      ];
      for (const [ink,path] of layers) {
        ctx.fillStyle=ink;
        ctx.fill(new Path2D(path+' L768 1200 L-768 1200Z'));
      }
      write(color.name,1050,'800 61px Manrope','#0b2045',-2);
      write('3,6 L',1132,'800 42px Manrope','#0b2045',1);
      for (const side of [-1,1]) {
        ctx.save();
        ctx.translate(side*612,210);
        write('LUME / PREMIUM',10,'800 27px Manrope');
        ctx.fillStyle='#ffffff99';
        for(let i=0;i<20;i++) ctx.fillRect(-105,50+16*i,i%6===5?96:210,6);
        ctx.restore();
      }
      ctx.restore();
    }
  });
}

function chromeSurface() {
  const map=texture(512,512,ctx=>{
    const strip=ctx.createLinearGradient(0,0,512,40);
    const stops=['#344450','#eee','#717e96','#0f172c','#f6faff','#fff','#576074','#c0c9d9','#242b3a','#788595','#fff','#f3f6ff','#363f51','#a1a6b2','#131a28','#fff'];
    stops.forEach((value,i)=>strip.addColorStop(i/(stops.length-1),value));
    ctx.fillStyle=strip;
    ctx.fillRect(0,0,512,512);
    const light=ctx.createLinearGradient(0,0,0,512);
    for (const [t,c] of [[0,'#15192a'],[.06,'#ffffffc9'],[.28,'#ffffff39'],[.46,'#0315312b'],[.49,'#141d31b0'],[.52,'#ffffff15'],[.69,'#1e304760'],[.91,'#ffffffcf'],[1,'#171c29']]) light.addColorStop(t,c);
    ctx.fillStyle=light;
    ctx.fillRect(0,0,512,512);
  });
  return new T.MeshMatcapMaterial({matcap:map,side:T.DoubleSide});
}

export function makeCan() {
  const body = new T.Group();
  const chrome = chromeSurface();
  const maps = colors.map(label);
  const wrapper = new T.MeshPhongMaterial({map:maps[0],specular:0x383838,shininess:46});
  const paint = new T.MeshPhongMaterial({color:colors[0].liquid,shininess:60,specular:0x888888});
  function mesh(parent,shape,material,y=0) {
    const part = new T.Mesh(shape,material);
    part.position.y=y;
    parent.add(part);
    return part;
  }
  function ring(parent,r,y,tube,material=chrome) {
    const part=mesh(parent,new T.TorusGeometry(r,tube,12,128),material,y);
    part.rotation.x=Math.PI/2;
  }
  function disk(parent,r,y,h,material=chrome) {
    return mesh(parent,new T.CylinderGeometry(r,r,h,128),material,y);
  }
  mesh(body,new T.CylinderGeometry(1,1,2.32,144,1,true,Math.PI),wrapper);
  const dark=new T.MeshBasicMaterial({color:0x182135});
  for(const sign of [-1,1]){
    ring(body,1,sign*1.146,.011,dark);
    ring(body,1,sign*1.166,.014);
    ring(body,1,sign*1.195,.028);
    ring(body,.972,sign*1.201,.015);
    disk(body,1.019,sign*1.179,.045);
  }
  disk(body,.96,1.204,.015,paint);
  const lid = new T.Group();
  body.add(lid);
  disk(lid,.947,1.218,.019);
  ring(lid,.912,1.227,.019,dark);
  ring(lid,.89,1.229,.019);
  disk(lid,.871,1.229,.017);
  ring(lid,.82,1.239,.008);
  ring(lid,.76,1.239,.005);
  ring(body,.85,-1.207,.016);
  for(const side of [-1,1]){
    const rivet = disk(body,.097,.67,.088);
    rivet.rotation.z=Math.PI/2;
    rivet.position.x=side*1.022;
    const hole=disk(body,.044,.67,.02,dark);
    hole.rotation.z=Math.PI/2;
    hole.position.x=side*1.067;
  }
  const handle = new T.Group();
  handle.position.y=.67;
  body.add(handle);
  const curve = new T.CatmullRomCurve3([[-1.06,0,0],[-1.15,.06,0],[-1.18,.47,0],[-.96,1,0],[-.54,1.27,0],[0,1.36,0],[.54,1.27,0],[.96,1,0],[1.18,.47,0],[1.15,.06,0],[1.06,0,0]].map(v=>new T.Vector3(...v)));
  mesh(handle,new T.TubeGeometry(curve,64,.013,9,false),chrome);
  handle.rotation.x=-2.64;
  function pose(index,open,turn) {
    wrapper.map=maps[index];
    paint.color.set(colors[index].liquid);
    lid.visible=open<.98;
    lid.position.set(-open*1.8,open*2.75,0);
    lid.rotation.z=open*1.6;
    handle.rotation.x=-2.64+.55*turn+.68*open;
  }
  return {body,pose};
}
