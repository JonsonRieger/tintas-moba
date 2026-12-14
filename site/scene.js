import * as T from './three.js';
import {makeCan} from './can.js';
import {makeHouse} from './house.js';

export function createScene(element) {
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
  if(!context)return null;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.enabled=true;
  element.prepend(canvas);
  const camera=new T.OrthographicCamera(-1,1,1,-1,1,5000);
  camera.position.z=2300;
  const scene=new T.Scene();
  const fill=new T.HemisphereLight(0xffffff,0xe5efff,1.86);
  const key=new T.DirectionalLight(0xfff9ef,1.87);
  key.position.set(-700,1150,1150);
  const edge=new T.DirectionalLight(0xa2dbff,1.34);
  edge.position.set(920,370,-440);
  scene.add(fill,key,edge);
  const can=makeCan();
  scene.add(can.body);
  let house;
  function prepareHouse(){
    if(house)return;
    house=makeHouse();
    scene.add(house.body);
    key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);
    Object.assign(key.shadow.camera,{left:-750,right:750,top:750,bottom:-750,near:100,far:3300});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.bias=-.0004;
    key.shadow.normalBias=.75;
  }
  function resize(w,h){
    const dpr=Math.min(devicePixelRatio,2,Math.sqrt(3100000/(w*h)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w,h,false);
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
    camera.updateProjectionMatrix();
  }
  function render(frame){
    const {w,h,size,x,y,roll,pitch,spin,opening,index,bounce,houseScale,houseY,orbit,coverage}=frame;
    can.body.visible=y>-size*2;
    if(can.body.visible){
      can.body.scale.setScalar(size);
      can.body.position.set(x-w/2,h/2-y,0);
      can.body.rotation.set(pitch,spin,-roll,'ZXY');
      can.pose(index,opening,bounce);
    }
    const showHouse=houseY<h+7*houseScale;
    if(showHouse)prepareHouse();
    if(house){
      house.body.visible=showHouse;
      if(showHouse){
        house.coverage.value=coverage;
        house.body.position.set(0,h/2-houseY,0);
        house.body.rotation.set(.315,orbit,0,'XYZ');
        house.body.scale.setScalar(houseScale);
      }
    }
    key.castShadow=showHouse;
    key.intensity=showHouse?1.6+coverage*1.02:1.88;
    fill.intensity=showHouse?1.38+coverage*.57:1.99;
    renderer.render(scene,camera);
  }
  return {render,resize,canvas};
}
