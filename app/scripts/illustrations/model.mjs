// All dimensions in the coordinate space of Bống's 200×240 illustration.
import {
  Scene, Group, Mesh, MeshStandardMaterial, SphereGeometry,
  TubeGeometry, CatmullRomCurve3, Vector3,
} from 'three';

const sphere = new SphereGeometry(1, 34, 24);
const materials = new Map();
const skin = '#ffdfc4', ink = '#402524', mouth = '#ae4b4c';
const suits = {orange:'#f28b5c', sage:'#a2c690', lavender:'#b7a6d6', cream:'#efd1a5'};
const pi = Math.PI;
function joint(parent, x=0, y=0, z=0) {
  const pivot = new Group();
  pivot.position.set(x,y,z);
  parent.add(pivot);
  return pivot;
}
function form(parent, geometry, color) {
  if (!materials.has(color)) materials.set(color,new MeshStandardMaterial({color}));
  const mesh = new Mesh(geometry,materials.get(color));
  parent.add(mesh);
  return mesh;
}
function oval(parent, color, x,y,z, rx,ry,rz) {
  const mesh = form(parent,sphere,color);
  mesh.position.set(x,y,z);
  mesh.scale.set(rx,ry,rz);
  return mesh;
}
function curve(parent, color, r, points) {
  const spine = new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
  const arc = form(parent,new TubeGeometry(spine,24,r,10,false),color);
  for(const p of [points[0],points.at(-1)]) oval(parent,color,...p,r,r,r);
  return arc;
}
function head(parent, mood, turn, lift, blink, t) {
  const node=joint(parent);
  node.rotation.set(-lift,turn,0.065*Math.sin(t*2*pi),'YXZ');
  oval(node,skin,0,0,0,58,55,53).userData.skin=true;
  curve(node,ink,3.15,[[1,52,14],[0,60,9],[-7,68,5],[-7,74,3],[-1,77,2],[3,73,2]]);
  // Place the expression on the actual surface of the head.
  const zAt=(x,y)=>53*Math.sqrt(1-(x/58)**2-(y/55)**2);
  const trace=(color,r,xy)=>curve(node,color,r,xy.map(([x,y])=>[x,y,zAt(x,y)+0.75]));
  const asleep=['snug','sleeping'].includes(mood);
  const smile=['eating','blissful'].includes(mood);
  const worried=['uncertain','crying'].includes(mood);
  for (const side of [-1,1]) {
    oval(node,skin,side*56,-4,1,10,13,9);
    oval(node,'#f6ad90',side*59,-4,7,4,6,2.4);
    const x=21*side, y=-3;
    if(asleep || smile || mood==='crying') {
      const dy=asleep?-2.4:mood==='crying'?-3.5:4.3;
      trace(ink,1.8,[[x-6,y],[x,y+dy],[x+6,y]]);
    } else {
      const size=mood==='excited'?6.7:(['curious','uncertain'].includes(mood)&&side===-1?4.9:5.9);
      const eye=joint(node,x,y,zAt(x,y)+0.6);
      eye.rotation.y=side*0.36;
      eye.scale.y=1-blink*0.89;
      oval(eye,ink,0,0,0,size,size*1.06,3.35).userData.gloss=0.16;
      oval(eye,'#ffffff',-1.5,2,3,1.65,1.65,0.8);
      oval(eye,'#ffc99f',1.7,-2.5,2.9,0.8,0.8,0.6);
    }
    if(worried||mood==='curious'&&side===1) {
      trace(ink,1.35,[[x-6,13+side*2],[x,16],[x+6,13-side*2]]);
    }
  }
  if(mood==='crying'){
    oval(node,'#75c9ec',-29,-15,44,3.4,5.4,3);
    oval(node,'#ffffff',-30,-13,46.6,1,1.5,0.6);
  }
  if(asleep) oval(node,mouth,0,-25,47.6,3.8,2.6,1.6);
  else if(mood==='happy') trace(mouth,1.95,[[-11,-21],[-6,-25],[0,-26.5],[6,-25],[11,-21]]);
  else if(mood==='excited'||mood==='blissful') {
    trace(mouth,2.4,[[-11,-20],[-5,-23],[0,-23.6],[5,-23],[11,-20]]);
    trace('#92373d',3,[[-7,-23],[0,-27],[7,-23]]);
    trace('#ef8080',1.65,[[-3,-28],[0,-28.6],[3,-28]]);
  }
  else if(mood==='uncertain') trace(mouth,1.8,[[-8,-24],[-3,-22],[3,-24],[8,-23]]);
  else {
    const wide=mood==='crying';
    const lip=joint(node,0,-23,48.4);
    lip.rotation.x=0.43;
    oval(lip,'#953b40',0,0,0,wide?10:5,wide?6:5.6,2.3);
    oval(lip,'#f8887d',0,-2.9,1.75,wide?6:3,2.3,1.2);
  }
}
function outfit(parent, color, wave, breath) {
  const chest = joint(parent,0,67,0);
  chest.scale.set(1+breath*0.018,1+breath*0.04,1+breath*0.03);
  oval(chest,color,0,0,0,44,48,36);
  oval(chest,'#ffedd7',0,34,3,31,13,26);
  curve(chest,'#fff1dc',0.72,[-26,-18,-9,0,9,18,26].map(y=>[0,y,36*Math.sqrt(1-(y/48)**2)+0.25]));
  for(const y of [-10,8]) oval(chest,'#fff5de',0,y,35.7,3,3,1.65);
  for(const s of [-1,1]) {
    const shoulder=joint(chest,s*31,21,1);
    shoulder.rotation.z=s*(0.56+(s===1?wave:wave*0.23));
    shoulder.rotation.x=-0.24;
    oval(shoulder,color,0,-13,0,13,21,14);
    const wrist=joint(shoulder,0,-28,1);
    wrist.rotation.x=-0.38;
    oval(wrist,'#fff1dc',0,-1,0,12,5,13);
    oval(wrist,skin,0,-11,1,10,11,10);
    oval(wrist,skin,-s*7,-8,6,4.7,6,4.6);
    oval(parent,color,s*19,32,-1,15.4,20,15);
    oval(parent,'#fff1dc',s*19,23,0,15.9,5,15.7);
    oval(parent,color,s*20,16,6,17,10,22).rotation.y=s*0.18;
  }
}
export function pose(kind, mood, suit, t) {
  const stage=new Scene();
  const envelope=Math.sin(pi*t)**2;
  const phase=2*pi*t;
  const breath=0.5-0.5*Math.cos(phase);
  const still=['snug','sleeping'].includes(mood);
  const tilt=Math.sin(phase)*Math.sin(pi*t);
  if(kind==='flower'){
    const pos=joint(stage);
    pos.rotation.set(0.25+tilt*0.38,-0.17+envelope*0.6,tilt*0.34);
    for(let i=0;i<5;i++){
      const rim=joint(pos);
      rim.rotation.z=i*2*pi/5;
      rim.rotation.x=0.12+envelope*0.3;
      oval(rim,{gold:'#efbf42',mint:'#37c69b',rose:'#ff9da3',lilac:'#beabdc'}[mood],0,10,0,6.5,8.6,4.8);
    }
    oval(pos,'#fff2d0',0,0,4,5,5,4);
    return stage;
  }
  const full=kind==='body';
  const root=joint(stage);
  if(full){
    root.rotation.y=tilt*0.095;
    const wave = (mood==='excited'?1.57:mood==='happy'?1.13:0.17)*envelope*(1-0.18*Math.sin(phase*3));
    outfit(root,suits[suit],wave,breath);
  }
  const neck=joint(root,full?tilt*2:0,full?151+breath*3:0,0);
  const blink=Math.exp(-(((t-0.42)/0.05)**2));
  head(neck,mood,tilt*(still?0.13:0.32),-0.055+envelope*(still?-0.08:0.13),blink,t);
  return stage;
}
