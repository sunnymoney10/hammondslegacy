// Lincoln House, Residence No. 01: the 3D house built from working drawing 421010WNT (25′ × 50′6″).
// The geometry, openings, furniture, materials and exterior are the ones the walkthrough has always used.
// Plan feet: x across the front (0 to 25), y from the back wall (0) to the street (50.5), h up from the floor.
export function buildHouse(THREE, renderer){
const W=25,D=50.5,H=10,EYE=5.4;
const P=(x,y,h=0)=>new THREE.Vector3(x-W/2,h,y-D/2);
const scene=new THREE.Scene();

const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
const M={wall:mat('#e9e3d6'),oak:mat('#C9A77C',{roughness:.7}),grass:mat('#B9B49A'),conc:mat('#D9D3C8'),ext:mat('#E8E2D8'),soft:mat('#EFEAE1'),ink:mat('#2A3440'),ox:mat('#8B1E2D'),glass:new THREE.MeshStandardMaterial({color:'#BFD3DA',transparent:true,opacity:.28,roughness:.1}),ceil:mat('#FBF9F5')};

function box(x0,y0,x1,y1,h0,h1,m,parent=scene,cast=true){
  const g=new THREE.BoxGeometry(Math.abs(x1-x0),h1-h0,Math.abs(y1-y0));
  const o=new THREE.Mesh(g,m);o.position.copy(P((x0+x1)/2,(y0+y1)/2,(h0+h1)/2));
  o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;
}
// ground, lot, path, floors
const ground=new THREE.Mesh(new THREE.PlaneGeometry(300,300),M.grass);ground.rotation.x=-Math.PI/2;ground.position.y=-0.02;ground.receiveShadow=true;scene.add(ground);
box(-60,62,90,70,-0.02,0.01,M.conc,scene,false);       // street edge / sidewalk band
box(16.9,50.5,19.5,62,0,0.05,M.conc,scene,false);      // front path
const interiorFloor=box(0,0,W,45.7,0,0.12,M.oak,scene,false);              // interior floor
const diningFloor=box(0,45.7,12.8,D,0,0.12,M.oak,scene,false);           // dining floor
box(12.8,45.7,W,D,0,0.1,M.conc,scene,false);           // covered porch slab

// Schematic street context; only visible in eye-level views.
const streetContext=new THREE.Group();
scene.add(streetContext);
const asphalt=mat('#686865'),roofTone=mat('#716d64'),leaf=mat('#768365');
box(-100,71,105,94,-.01,.02,asphalt,streetContext,false);
function neighboringMass(x,z,width,depth,height){
  box(x,z,x+width,z+depth,0,height,M.ext,streetContext);
  const section=new THREE.Shape();
  section.moveTo(0,0);section.lineTo(width/2,3.6);section.lineTo(width,0);section.closePath();
  const roof=new THREE.Mesh(new THREE.ExtrudeGeometry(section,{depth:depth+.8,bevelEnabled:false}),roofTone);
  roof.position.copy(P(x,z-.4,height));streetContext.add(roof);
}
neighboringMass(-42,107,21,29,9);
neighboringMass(-8,112,23,33,10);
neighboringMass(32,109,20,30,9);
neighboringMass(46,14,17,30,9);
const crown=new THREE.IcosahedronGeometry(1,1);
for(const [x,z,height,radius] of [[-21,27,16,9],[-24,47,19,10],[-31,36,14,8],[-32,114,17,8],[24,120,18,9]]){
  box(x-.5,z-.5,x+.5,z+.5,0,height,M.oak,streetContext);
  const canopy=new THREE.Mesh(crown,leaf);
  canopy.position.copy(P(x,z,height));canopy.scale.set(radius,radius*.85,radius);
  streetContext.add(canopy);
}

// walls: [x1,y1,x2,y2,[[a,b,sill,head]...]], openings measured along the wall's axis
const walls=new THREE.Group();scene.add(walls);
const DOOR=6.8,WIN=[3,8];
// Walls and openings checked against working drawing 421010WNT, sheets A2.1 (floor plan) and A3.1 (elevations).
// [x1,y1,x2,y2,[[from,to,sill,head],...]] in plan feet; sill 0 = door.
const spec=[
 [0,0,W,0,[[3.4,8.4,...WIN],[17.4,22.4,...WIN]]],                                       // back: two 5050 sliders
 [W,0,W,45.7,[[1,3.5,...WIN],[10.5,13,...WIN],[14.1,18,7,8],[24.3,26.3,4,8],[30.5,33.5,2.5,8],[41.5,44.5,2.5,8]]], // east side
 [12.8,45.7,W,45.7,[[16.7,18.2,1,8],[18.2,21.2,0,8],[21.2,22.7,1,8]]],                   // front door 3080 with two 1670 sidelights
 [12.8,45.4,12.8,D,[]],
 [0,D,12.8,D,[[3.3,9.9,2,8.4]]],                                                        // dining: two 3640 over 3610 casements
 [0,0,0,D,[[18.9,23.9,...WIN],[32.5,36.5,4,8],[41.2,44.5,...WIN],[44.6,48,...WIN]]],     // west side
 [10.7,0,10.7,29.5,[[10.55,13,0,DOOR],[13.6,16,0,DOOR]]],                                // hall west wall: bedroom 2 and flex doors
 [0,11.3,7.8,11.3,[]],[7.8,11.3,7.8,15.9,[]],[0,15.9,7.8,15.9,[]],[7.8,13.55,10.7,13.55,[]], // the two closets and the wall between the doors
 [14.2,0,14.2,13.6,[[10.4,12.9,0,DOOR]]],                                               // bedroom 1 door
 [14.2,13.6,W,13.6,[[14.6,17.1,0,DOOR]]],                                               // bath 1 opens from bedroom 1
 [0,27.2,10.7,27.2,[]],
 [14.2,13.6,14.2,19.2,[]],
 [14.2,19.2,W,19.2,[]],
 [14.2,22,14.2,29.3,[[26.2,28.8,0,DOOR]]],                                              // pantry door off the hall
 [14.2,22,19.4,22,[[14.8,18.8,0,DOOR]]],                                                // laundry 4080 bi-fold
 [14.2,25.8,19.4,25.8,[]],
 [19.4,19.2,19.4,29.3,[[19.8,22,0,DOOR]]],                                              // bath 2 door
 [14.2,29.3,W,29.3,[]]
];
const glassG=new THREE.Group();walls.add(glassG);
for(const [x1,y1,x2,y2,ops] of spec){
  const hz=y1===y2,a0=hz?Math.min(x1,x2):Math.min(y1,y2),a1=hz?Math.max(x1,x2):Math.max(y1,y2),c=hz?y1:x1,t=(c===0||c===W||c===D||(hz&&c===45.7&&x1>=12.8))?0.55:0.4;
  const seg=(u0,u1,h0,h1)=>{ if(u1-u0<0.05)return; hz?box(u0-t/2,c-t/2,u1+t/2,c+t/2,h0,h1,M.wall,walls):box(c-t/2,u0-t/2,c+t/2,u1+t/2,h0,h1,M.wall,walls); };
  let cur=a0;
  for(const [a,b,sill,head] of [...ops].sort((p,q)=>p[0]-q[0])){
    seg(cur,a,0,H); if(sill>0)seg(a,b,0,sill); seg(a,b,head,H);
    if(sill>0){ const g=hz?box(a,c-0.05,b,c+0.05,sill,head,M.glass,glassG,false):box(c-0.05,a,c+0.05,b,sill,head,M.glass,glassG,false); }
    cur=b;
  }
  seg(cur,a1,0,H);
}
// porch post, closets, furniture
const furn=new THREE.Group();scene.add(furn);
box(24.4,49.9,24.9,50.4,0,9.4,M.wall,walls);
box(12.8,45.5,W,46,9.4,10,M.wall,walls);
box(12.8,D-0.4,W,D,9.4,10,M.wall,walls);
box(21,42.6,21.2,45.5,0,8,M.oak,walls); // front door 3080, open
box(0,11.3,7.8,15.9,0,8,M.soft,furn);   // bedroom 2 and flex closets
box(10.9,0.2,14,6.6,0,8,M.soft,furn);   // bedroom 1 closet
box(11,6.9,14,9.8,0,8,M.soft,furn);     // water heater closet
const cabinetMaterial=M.soft.clone();
function surfaceTexture(file){
  const texture=new THREE.TextureLoader().load('assets/materials/'+file+'.webp');
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return texture;
}
const woodGrain=surfaceTexture('oak-detail');
const stoneTexture=surfaceTexture('stone-detail');
const woodFloor=mat('#efe4ce',{map:surfaceTexture('natural-plank'),roughness:.76});
for(const floor of [interiorFloor,diningFloor]){
  const {position,uv}=floor.geometry.attributes;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(position.getX(i)+floor.position.x)/9,(position.getZ(i)+floor.position.z)/9);
  }
}
const mosaic=surfaceTexture('biscuit-mosaic');
const bathFinish=mat('#fffaf0',{map:mosaic,roughness:.84});
for(const [x,z,right,back] of [[14.2,13.6,W,19.2],[19.4,19.2,W,29.3]]){
  const surface=box(x,z,right,back,.12,.135,bathFinish,furn,false);
  const {position,uv}=surface.geometry.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)*1.5,position.getZ(i)*1.5);
}
const islandTop=M.oak.clone();
islandTop.map=woodGrain;
islandTop.bumpMap=woodGrain;
islandTop.bumpScale=.012;
islandTop.roughness=.5;
[[0,28.6,2.1,39.4,0,3,cabinetMaterial],[0,27.2,7.8,29.3,0,3,cabinetMaterial],[7.9,27.4,10.5,30,0,6.6,cabinetMaterial],[0,27.2,7.8,28.2,4.8,7.4,cabinetMaterial],
 [6.1,33,10.1,39,0,3,cabinetMaterial],[6,32.9,10.2,39.1,3,3.15,islandTop],
 [15,39,22.5,41.8,0,2.6,M.soft],[16.5,35.4,21,37.4,0,1.4,M.oak],[23.8,33,24.8,40,0,2.2,M.soft],
 [16.5,1,21.5,7.7,0,2.1,M.soft],[16.5,0.4,21.5,1,0,3.6,M.oak],[2,1,7,7.7,0,2.1,M.soft],[2,0.4,7,1,0,3.6,M.oak],
 [0.4,18,2.6,23,0,2.5,M.oak],[23.4,46.4,24.6,49.4,0,1.5,M.oak]
].forEach(([a,b,c,d,h0,h1,m])=>box(a,b,c,d,h0,h1,m,furn));
// Shallow reveals give the cabinet faces readable edges in raking light.
for(let x=.15;x<6.3;x+=1.6){
  box(x,29.3,x+1.52,29.36,.32,2.85,cabinetMaterial,furn);
  box(x,28.2,x+1.52,28.26,4.86,7.32,cabinetMaterial,furn);
}
const metal=mat('#544c42',{metalness:.45,roughness:.4});
const pendantShade=mat('#d8c3a0',{metalness:.24,roughness:.38});
const glow=mat('#fff0d5',{emissive:'#ffd395',emissiveIntensity:.15});
function roundDetail(x,z,height,top,bottom,depth,material){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,depth,16),material);
  mesh.position.copy(P(x,z,height));furn.add(mesh);
}
// Dining concept: a walnut disc above a reeded drum and four curved-back chairs.
const walnut=mat('#936640',{map:woodGrain,roughness:.63});
const cane=mat('#c7a77c',{roughness:.94});
const diningX=6.25,diningZ=45;
function diningCylinder(radius,height,x,y,z,material){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,64),material);
  mesh.position.copy(P(x,z,y));mesh.castShadow=true;mesh.receiveShadow=true;furn.add(mesh);
}
diningCylinder(2.25,.16,diningX,2.58,diningZ,walnut);
diningCylinder(.87,2.38,diningX,1.31,diningZ,walnut);
const reeds=new THREE.InstancedMesh(new THREE.CylinderGeometry(.058,.058,2.34,8),walnut,64);
const transform=new THREE.Matrix4();
for(let i=0;i<reeds.count;i++){
  const angle=i*2*Math.PI/reeds.count;
  reeds.setMatrixAt(i,transform.makeTranslation(diningX-W/2+.87*Math.cos(angle),1.31,diningZ-D/2+.87*Math.sin(angle)));
}
furn.add(reeds);
for(let i=0;i<4;i++){
  const angle=i*Math.PI/2+.37;
  const radial=2.58;
  const chair=new THREE.Group();
  chair.position.copy(P(diningX+radial*Math.sin(angle),diningZ+radial*Math.cos(angle)));
  chair.rotation.y=angle;
  const seat=new THREE.Mesh(new THREE.CylinderGeometry(.72,.7,.14,32),cane);
  seat.position.y=1.54;chair.add(seat);
  for(const side of [-1,1])for(const back of [-1,1]){
    const height=back===1?2.76:1.43;
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.069,.052,height,10),walnut);
    leg.position.set(side*.5,.12+height/2,back*.48);chair.add(leg);
  }
  const rail=new THREE.CatmullRomCurve3([[-.73,2.65,.1],[-.55,2.87,.5],[0,2.94,.72],[.55,2.87,.5],[.73,2.65,.1]].map(coords=>new THREE.Vector3(...coords)));
  chair.add(new THREE.Mesh(new THREE.TubeGeometry(rail,28,.10,10,false),walnut));
  chair.traverse(part=>part.castShadow=true);
  furn.add(chair);
}
for(const z of [34,36,38]){
  roundDetail(10.95,z,2.15,.65,.60,.18,M.oak);
  roundDetail(10.95,z,1.05,.095,.095,2.05,metal);
  roundDetail(10.95,z,.12,.46,.52,.12,metal);
}
for(const z of [34.4,37.6]){
  roundDetail(8.1,z,8.65,.022,.022,2.7,metal);
  roundDetail(8.1,z,7.18,.16,.60,.47,pendantShade);
  roundDetail(8.1,z,6.94,.54,.52,.035,glow);
}
// Kitchen concept fittings: continuous worktop, recessed basin, mixer and induction zone.
const perimeterTop=mat('#ded7c6',{roughness:.74});
const enamel=mat('#333933',{roughness:.24});
box(.1,29.25,2.18,39.5,3,3.12,perimeterTop,furn);
box(.1,27.18,7.85,29.32,3,3.12,perimeterTop,furn);
box(.12,27.99,7.82,28.04,3.13,4.78,mat('#77805c'),furn);
box(.42,33.7,1.83,36.05,3.12,3.15,metal,furn);
box(.53,33.84,1.7,35.91,3.15,3.17,enamel,furn);
const faucetPath=new THREE.CatmullRomCurve3([P(.29,34.8,3.1),P(.29,34.8,4.1),P(.55,34.8,4.32),P(.95,34.8,4.2),P(.98,34.8,3.94)]);
furn.add(new THREE.Mesh(new THREE.TubeGeometry(faucetPath,20,.044,8,false),metal));
box(4.1,27.51,6.6,29.02,3.12,3.18,enamel,furn);
for(const x of [4.72,5.98])for(const z of [27.95,28.58]){
  const ring=new THREE.Mesh(new THREE.RingGeometry(.235,.25,24),metal);
  ring.rotation.x=-Math.PI/2;ring.position.copy(P(x,z,3.185));furn.add(ring);
}
for(const z of [33.15,35.12,37.09]){
  box(10.10,z,10.16,z+1.86,.31,2.89,cabinetMaterial,furn);
}
const crockery=mat('#b6a891',{roughness:.82});
const bowl=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.15,0),new THREE.Vector2(.38,.05),new THREE.Vector2(.64,.29),new THREE.Vector2(.62,.32),new THREE.Vector2(.34,.105),new THREE.Vector2(.01,.09)],36),crockery);
bowl.position.copy(P(7.6,35.3,3.16));furn.add(bowl);
// Bath and laundry fixtures as drawn on A2.1. at(ax,az,ux,uz) maps wall-relative (u along the wall, v into the room) to plan feet.
const porcelain=mat('#faf8f0'),greenTile=mat('#aac0ac'),applianceGlass=mat('#39444a');
const at=(ax,az,ux,uz)=>{const vx=-uz,vz=ux;return{
 b:(u0,u1,v0,v1,h0,h1,m)=>box(ax+ux*u0+vx*v0,az+uz*u0+vz*v0,ax+ux*u1+vx*v1,az+uz*u1+vz*v1,h0,h1,m,furn),
 r:(u,v,h,top,bot,depth,m)=>roundDetail(ax+ux*u+vx*v,az+uz*u+vz*v,h,top,bot,depth,m)}};
function vanity(f,u0,u1){f.b(u0,u1,0,1.65,.14,2.85,cabinetMaterial);f.b(u0-.05,u1+.05,0,1.7,2.85,3.04,porcelain);
 const n=u1-u0>4?2:1,w=(u1-u0)/n;for(let i=0;i<n;i++)f.b(u0+i*w+.5,u0+(i+1)*w-.5,.3,1.3,3.04,3.07,M.conc);
 f.b(u0+.35,u1-.35,0,.08,3.8,6.4,M.glass)}
function toilet(f,u){f.b(u-.65,u+.65,0,.62,.14,2.4,porcelain);f.r(u,1.12,1,.7,.49,.95,porcelain)}
// Bath 1: double vanity and toilet on the south wall (y 19.2), 30x60 tiled shower at the east end
const b1=at(14.4,19,1,0);b1.b=((b)=>(u0,u1,v0,v1,h0,h1,m)=>b(u0,u1,-v0,-v1,h0,h1,m))(b1.b);b1.r=((r)=>(u,v,...x)=>r(u,-v,...x))(b1.r);
vanity(b1,.3,5.1);toilet(b1,6.4);
box(22,13.85,24.68,18.95,.14,.34,porcelain,furn);
box(21.97,13.85,24.68,13.95,.34,7.3,greenTile,furn);
box(21.98,13.95,22.05,16.85,.34,6.7,M.glass,furn);
// Bath 2: vanity and toilet on the east wall, 60x30 tub across the south end
const b2=at(24.75,19.4,0,1);
vanity(b2,1.2,3.6);toilet(b2,5.4);
box(19.6,29.0,24.65,29.1,.16,7.5,greenTile,furn);
box(19.6,26.6,24.65,29,.14,.45,porcelain,furn);
for(const z of [26.6,28.8])box(19.6,z,24.65,z+.2,.45,1.65,porcelain,furn);
for(const x of [19.6,24.45])box(x,26.8,x+.2,28.8,.45,1.65,porcelain,furn);
// Stacked laundry behind the bi-fold, facing the hall to the north
for(const base of [.16,3.18]){
  box(15.8,22.6,18.1,25.4,base,base+2.95,porcelain,furn);
  const door=new THREE.Mesh(new THREE.CylinderGeometry(.78,.78,.11,32),applianceGlass);
  door.rotation.x=Math.PI/2;door.position.copy(P(16.95,22.56,base+1.36));furn.add(door);
  box(16.07,22.52,17.83,22.6,base+2.4,base+2.71,M.conc,furn);
}
// Exterior concept from the owner's street-view reference. Distances are illustrative.
const exterior=new THREE.Group();
scene.add(exterior);
function roofWing(left,right,leftHeight,rightHeight,material){
  const profile=new THREE.Shape();
  profile.moveTo(left,H);
  profile.lineTo(right,H);
  profile.lineTo(right,rightHeight);
  profile.lineTo(left,leftHeight);
  profile.closePath();
  const mass=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{depth:D,bevelEnabled:false}),material);
  mass.position.copy(P(0,0,0));
  mass.castShadow=true;
  mass.receiveShadow=true;
  exterior.add(mass);
  const width=right-left;
  const pitch=Math.atan2(rightHeight-leftHeight,width);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(width,rightHeight-leftHeight)+.8,.42,D+1),M.ink);
  cap.rotation.z=pitch;
  cap.position.copy(P((left+right)/2,D/2,(leftHeight+rightHeight)/2+.2));
  cap.castShadow=true;
  exterior.add(cap);
}
roofWing(0,12.8,10.4,15.3,M.ext);
roofWing(12.8,W,13.2,10.4,M.oak);
// Vertical siding stops at the window head and sill.
for(let x=.25;x<12.8;x+=.62){
  const top=10.4+4.9*x/12.8;
  const inWindow=x>3.2&&x<10;
  box(x,D+.29,x+.04,D+.34,inWindow?8.45:0,top,M.ext,exterior);
  if(inWindow)box(x,D+.29,x+.04,D+.34,0,1.95,M.ext,exterior);
}
for(const x of [3.3,6.6,9.9])box(x-.07,D+.28,x+.07,D+.4,2,8.4,M.ink,exterior);
for(const h of [2,4.1,8.4])box(3.2,D+.28,10,D+.4,h-.07,h+.07,M.ink,exterior);
// Clad the recessed entry while preserving its door and sidelight openings.
for(const [a,b] of [[12.8,16.7],[22.7,W]])
  box(a,46,b,46.08,0,H,M.oak,exterior);
box(12.8,46,W,46.08,8,H,M.oak,exterior);
for(const [a,b] of [[16.7,18.2],[21.2,22.7]])box(a,46,b,46.08,0,1,M.oak,exterior);
for(const x of [16.7,18.2,21.2,22.7])box(x-.09,46,x+.09,46.2,0,8,M.ink,exterior);
box(16.6,46,22.8,46.2,7.85,8.1,M.ink,exterior);
box(12.86,45.75,W,50.6,.1,.42,M.oak,exterior);
box(12.86,50.6,W,51.4,.02,.22,M.oak,exterior);
// ceiling for the walk
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(W,D),M.ceil);ceil.rotation.x=Math.PI/2;ceil.position.y=H-.06;ceil.visible=false;scene.add(ceil);

// light
const hemi=new THREE.HemisphereLight('#FFF8EC','#8E8573',.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#FFF1DC',2.2);sun.position.set(-65,33,9);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:200});sun.shadow.bias=-0.0004;sun.shadow.normalBias=.04;sun.shadow.radius=3;scene.add(sun);
const lamps=[[18.9,48,8],[18.9,38,9],[6.4,45.5,8],[8,33,9],[12.4,18,9],[5,6,9],[19.6,6,9],[5,21,9]].map(([x,y,h])=>{const l=new THREE.PointLight('#FFC98A',0,32,1.4);l.position.copy(P(x,y,h));scene.add(l);return l;});
const path=[17.2,18.2,19.2].map(x=>{const l=new THREE.PointLight('#FFB870',0,10,1.6);l.position.copy(P(x+(x>18?1.6:-1.6),56+(x-17.2)*2,0.6));scene.add(l);return l;});

return {scene,walls,furn,glassG,exterior,ceil,streetContext,sun,hemi,lamps,path,glow,M,spec,P,W,D,H,EYE,
 finishes:{cabinetMaterial,islandTop,woodGrain,stoneTexture}};
}
