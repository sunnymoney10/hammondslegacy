// "A day in Lincoln House": nine chapters, one day, each a time of day in one room, lit by the real sun over Wilson.
// The house comes from walk-house.js unchanged; this file is the day: chapters, sun, dial, plan card, crane moves,
// the drawing-to-house passes, soft shading (GTAO) and Explore freely. FX holds the three r160 post-processing classes. Returns false when WebGL is unavailable.
export function startDay(THREE, OrbitControls, FX, buildHouse, onFail){
const stage=document.getElementById('stage');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true})}catch{onFail();return false}
renderer.domElement.addEventListener('webglcontextlost',onFail);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
stage.appendChild(renderer.domElement);
const {scene,walls,furn,glassG,exterior,ceil,streetContext,sun,hemi,lamps,path,glow,M,spec,P,W,D,H,finishes}=buildHouse(THREE,renderer);
const cam=new THREE.PerspectiveCamera(45,1,0.1,800);
const controls=new OrbitControls(cam,renderer.domElement);
controls.enableDamping=true;controls.maxPolarAngle=Math.PI*0.47;controls.minDistance=20;controls.maxDistance=160;

// ---- the real sun over Wilson ----
const LAT=35.7213,LON=-77.9155,TZ="America/New_York",RAD=Math.PI/180;
function sunAt(date){const d=date.getTime()/864e5+2440587.5-2451545;const g=(357.529+.98560028*d)*RAD,q=280.459+.98564736*d;const L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*RAD,e=(23.439-3.6e-7*d)*RAD;const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L));const gmst=(18.697374558+24.06570982441908*d)%24;const ha=(gmst*15+LON)*RAD-ra,la=LAT*RAD;const alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(ha));const az=Math.atan2(-Math.sin(ha),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(ha));return{alt:alt/RAD,az:((az/RAD)+360)%360}}

// ===== A day in Lincoln House: controller (new design; geometry above is the real plan) =====
scene.add(sun.target);
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'});
function wilsonMin(d){const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d);return +p.find(x=>x.type==='hour').value*60+ +p.find(x=>x.type==='minute').value}
const NOW=new Date(),nowMin=wilsonMin(NOW),yr=NOW.getFullYear();
let season=0,facing=0,clockMin=390; // facing: compass bearing the front (street side) faces. 730 Lincoln St S faces north (owner, Dec 11 2026).
function dateFor(m){const base=NOW.getTime()+(m-nowMin)*6e4;if(season===0)return new Date(base);
 const target=season===1?Date.UTC(yr,5,21):Date.UTC(yr,11,21);const today=Date.UTC(NOW.getUTCFullYear(),NOW.getUTCMonth(),NOW.getUTCDate());return new Date(base+(target-today)+(season===1?-36e5:0))}
const label=m=>fmt.format(dateFor(((m%1440)+1440)%1440));
const compass=b=>['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(b/45)%8];

// shadow-only clones so window light lands on floors even when the roof is hidden
const shadowOnly=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});
const shadowCaster=new THREE.Group();scene.add(shadowCaster);
walls.traverse(o=>{if(o.isMesh&&o.castShadow){const c=new THREE.Mesh(o.geometry,shadowOnly);c.position.copy(o.position);c.castShadow=true;shadowCaster.add(c)}});
{const c=new THREE.Mesh(new THREE.BoxGeometry(W+1.2,.3,D+.6),shadowOnly);c.position.copy(P(W/2,D/2,H+.15));c.castShadow=true;shadowCaster.add(c)}

// the drawing: ink edges of every wall, on their own layer
const inkMat=new THREE.LineBasicMaterial({color:'#1d2226',transparent:true,opacity:1});
walls.children.filter(o=>o.isMesh&&o.material!==M.glass).forEach(o=>{const l=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry),inkMat);l.position.copy(o.position);l.layers.set(1);walls.add(l)});
const paperMat=new THREE.MeshBasicMaterial({color:'#f4f2ed',transparent:true,opacity:1,depthWrite:false});

// ---- sun, energy ----
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// the real roof: two slopes facing the sides of the house (about 21° and 13°); a 6 kW array split across them
function slopeKW(s,az,tilt){const z=(90-s.alt)*RAD;const am=1/(Math.cos(z)+.50572*Math.pow(96.07995-(90-s.alt),-1.6364));const dni=1353*Math.pow(.7,Math.pow(am,.678));const t=tilt*RAD;const cosi=Math.cos(z)*Math.cos(t)+Math.sin(z)*Math.sin(t)*Math.cos((s.az-az)*RAD);const poa=dni*Math.max(0,cosi)+.1*dni*(1+Math.cos(t))/2;return 3*poa/1000*.85}
function kWAt(d){const s=sunAt(d);if(s.alt<=0)return 0;return slopeKW(s,(facing+90)%360,21)+slopeKW(s,(facing+270)%360,13)}
let dayCache=null;
function dayInfo(){const key=season+'|'+NOW.toDateString();if(dayCache&&dayCache.key===key)return dayCache;let rise=null,set=null,kwh=0,prev=sunAt(dateFor(0)).alt;const hours=[];
 for(let m=5;m<1440;m+=5){const d=dateFor(m),a=sunAt(d).alt;if(prev<-.83&&a>=-.83&&rise===null)rise=m;if(prev>=-.83&&a<-.83)set=m;prev=a;kwh+=kWAt(d)*5/60}
 for(let h=0;h<24;h++)hours.push(sunAt(dateFor(h*60+30)).alt>0);
 return dayCache={key,rise:rise??420,set:set??1020,kwh,hours}}

const skyDay=new THREE.Color('#e9e6df'),skyLow=new THREE.Color('#f0d6b6'),skyNight=new THREE.Color('#141a22'),tmpC=new THREE.Color();
let night=false,lampOverride=null,lampLevel=0;
function applySun(){const s=sunAt(dateFor(clockMin));const up=s.alt>0;
 const rel=(s.az-facing)*RAD,el=Math.max(s.alt,2)*RAD;
 const dir=new THREE.Vector3(-Math.sin(rel)*Math.cos(el),Math.sin(el),Math.cos(rel)*Math.cos(el));
 sun.position.copy(dir).multiplyScalar(90);sun.target.position.set(0,0,0);
 const k=clamp(s.alt/12,0,1);
 sun.intensity=up?.7+3.6*k:0.1;sun.color.setHSL(.09,up?.9-.6*k:.25,up?.78+.12*k:.6);if(!up)sun.color.set('#8FA3C8');
 hemi.intensity=(up?.38+.4*k:.34)*(inside?.75:1);hemi.groundColor.set(up?'#d8ccb6':'#4d4a4c');hemi.color.set(up?'#FFF8EC':'#62739a');
 tmpC.copy(up?skyLow:skyNight);if(up)tmpC.lerp(skyDay,k);else if(s.alt>-8)tmpC.lerp(skyLow.clone().lerp(new THREE.Color('#5a6a86'),.6),clamp((s.alt+8)/8,0,1)*.6);
 scene.background=tmpC.clone();scene.fog=new THREE.Fog(tmpC.getHex(),140,420);
 night=s.alt<-1;document.documentElement.classList.toggle('night',night);document.body.classList.toggle('night',night);
 renderer.toneMappingExposure=night?1.05:(inside?1.08:1.18);
 return {s,dir}}
function setLampsTarget(){return lampOverride!==null?lampOverride:night}

// ---- chapters (real stops from the live walkthrough, ordered by a day) ----
// cam/look: plan feet [x,y,h]; ext: roof and street visible; room: plan rect [x0,y0,x1,y1] lit on the card
const R={bed1:[14.2,0,25,13.6],bed2:[0,0,10.7,11.3],flex:[0,15.9,10.7,27.2],kitchen:[0,27.2,12.4,38.5],living:[12.8,29.3,25,45.7],dining:[0,38.5,12.8,50.5],porch:[12.8,45.7,25,50.5],all:[0,0,25,50.5]};
const CHAPTERS=[
 {t:330,cam:[12.5,26,96],look:[12.5,25.2,0],fov:38,flat:1,ext:0,room:'all',name:'The plan',pair:['Floor plans','the rhythms of everyday life'],dims:'25′ × 50′6″, about 1,200 sq ft',
  h:"Before sunrise, it's a drawing.",p:'A day in Residence No. 01, from first light to lamplight. Every room is the real plan at its real size, lit by the real sun over Wilson.',chips:['2 bedrooms','Flex room','2 baths','Covered porch'],next:'Raise the walls'},
 {t:540,cam:[16,11.6,5.4],look:[19.4,3.6,5.0],fov:70,ext:0,room:'bed1',name:'Bedroom one',pair:['Bedrooms','rest and recovery'],dims:'About 10′10″ × 13′7″',
  h:'Slow mornings at the back of the house.',p:'The bedroom sits at the back, away from the street. Its big window faces south, so winter sun reaches in all day.',chips:['South window','Back of the house','Closet'],next:'Morning coffee'},
 {t:565,cam:[12.1,40.8,5.4],look:[4.5,30.2,4.4],fov:70,ext:0,room:'kitchen',name:'The kitchen',pair:['Kitchens','connection and gathering'],dims:'Open to the living room and the table',
  h:'Coffee at the island.',p:'Morning sun comes in through the east window. Whoever is cooking stays in the conversation, open to the living room and the table.',chips:['Island seating','Warm oak cabinets','Pantry off the hall'],next:'The workday'},
 {t:630,cam:[9,25,5.4],look:[3.6,19.6,4.6],fov:70,ext:0,room:'flex',name:'The flex room',pair:['Walls','privacy and peace'],dims:'About 10′8″ × 11′7″',
  h:'A door that closes on the workday.',p:'The flex room sits off the hall, away from the kitchen. An office now, a guest room later, or a third bedroom.',chips:['Office','Guest room','Third bedroom'],next:'Up on the roof'},
 {t:750,cam:[62,100,58],look:[12.5,25,2],fov:38,ext:1,room:'all',name:'The roof',pair:['Energy systems','independence and affordability'],dims:'An estimate for a 6 kW array on both slopes, not a spec',
  h:'At midday, the roof can do the work.',p:'The roof slopes east and west. Split a 6 kW array across both, and a clear day like this makes the number on the right.',chips:['Clear-sky estimate','Wilson Energy SREP credit'],next:'Afternoon light'},
 {t:900,cam:[17,42.7,5.4],look:[20.5,35.5,4.6],fov:70,ext:0,room:'living',name:'The living room',pair:['Windows','our relationship with daylight'],dims:'Windows to the north and west',
  h:'Daylight from two sides.',p:'The front windows face north, so their light stays soft all day. In the afternoon the sun comes in through the side windows.',chips:['North light','Afternoon sun','10′ ceilings'],next:'Coming home'},
 {t:1050,cam:[18.2,61,5.6],look:[17,44,5.4],fov:62,ext:1,room:'porch',name:'The porch',pair:['Porches','community and belonging'],dims:'Covered entry facing the street',
  h:'Home before the streetlights.',p:'The covered porch faces north to the street, where neighbors pass on the way home.',chips:['Covered entry','Wood-lined','Faces the street'],next:'Dinner'},
 {t:1125,cam:[10.8,37.9,5.4],look:[6.25,45,3.4],fov:70,ext:0,room:'dining',name:'The table',pair:['Kitchens','connection and gathering'],dims:'In the tall front window',
  h:'Dinner in the front window.',p:'The table sits in the tall front window, two steps from the kitchen. Turn the lamps on and off.',chips:['Two steps to the kitchen','Front window'],next:'Lights on the street'},
 {t:1290,cam:[52,92,24],look:[12.5,30,4],fov:40,ext:1,room:'all',name:'Lincoln Street',pair:['Neighborhoods','the conditions in which communities thrive'],dims:'Residence No. 01 of the neighborhood',
  h:'Where home reflects life.',p:'The houses around it are simple blocks for now. The street matters as much as the house.',chips:['Residence No. 01','In predevelopment'],next:'Start again',end:1}
];
const V=a=>P(a[0],a[1],a[2]);
let lastDay=0,cur=0,tw=null,yaw=0,pitch=0,inside=false,exploring=false,wallScale=0.02,paperA=1;
const look=new THREE.Vector3(),tmp=new THREE.Vector3();

// plan drawing on the card
const svg=$('plan'),NS='http://www.w3.org/2000/svg';
const dPath=spec.map(([x1,y1,x2,y2])=>`M${x1} ${y1}L${x2} ${y2}`).join('');
svg.innerHTML=`<rect class="lit" id="lit" x="0" y="0" width="25" height="50.5" rx=".3"/><g id="rays"></g><path class="w" d="${dPath}"/><circle class="me" id="me" r=".9" cx="12" cy="25"/>`;
function drawPlan(c,dir){const r=R[c.room],lit=$('lit');lit.setAttribute('x',r[0]);lit.setAttribute('y',r[1]);lit.setAttribute('width',r[2]-r[0]);lit.setAttribute('height',r[3]-r[1]);lit.style.opacity=c.room==='all'?.35:.9;
 const me=$('me');me.style.opacity=c.cam[2]<8?1:0;me.setAttribute('cx',c.cam[0]);me.setAttribute('cy',c.cam[1]);
 const g=$('rays');g.innerHTML='';if(dir&&dir.y>0){const L=Math.hypot(dir.x,dir.z)||1,ux=-dir.x/L,uy=-dir.z/L;for(let i=-2;i<=2;i++){const cx=12.5+uy*i*9,cy=25.25-ux*i*9;const l=document.createElementNS(NS,'line');l.setAttribute('class','ray');l.setAttribute('x1',cx-ux*40);l.setAttribute('y1',cy-uy*40);l.setAttribute('x2',cx-ux*31);l.setAttribute('y2',cy-uy*31);g.append(l)}}}

// hour ticks and dial
const hoursEl=$('hours');for(let i=0;i<24;i++)hoursEl.append(document.createElement('i'));
const dial=$('dial');
function minToAng(m,info){const day=info.set-info.rise;let f;if(m>=info.rise&&m<=info.set){f=(m-info.rise)/day;return Math.PI-f*Math.PI}const nl=1440-day;let n=m>info.set?m-info.set:m+1440-info.set;return -n/nl*Math.PI}
function angToMin(a,info){const day=info.set-info.rise;if(a>=0)return Math.round(info.rise+(Math.PI-a)/Math.PI*day);const nl=1440-day;return Math.round((info.set+(-a)/Math.PI*nl)%1440)}
function drawDial(){const info=dayInfo(),c=64,r=46;const pt=a=>[c+Math.cos(a)*r,c-Math.sin(a)*r];
 let ticks='';for(let h=0;h<24;h++){const a=minToAng(h*60,info),[x,y]=pt(a),[x2,y2]=[c+Math.cos(a)*(r-9),c-Math.sin(a)*(r-9)];ticks+=`<line class="tick" x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${(c+Math.cos(a)*(r-12)).toFixed(1)}" y2="${(c-Math.sin(a)*(r-12)).toFixed(1)}"/>`}
 const a=minToAng(clockMin,info),[kx,ky]=pt(a);
 dial.innerHTML=`<circle class="track" cx="64" cy="64" r="${r}"/><path class="day" d="M${c-r} ${c} A${r} ${r} 0 0 1 ${c+r} ${c}"/><line class="hz" x1="6" y1="64" x2="122" y2="64"/>${ticks}<circle class="glow" cx="${kx}" cy="${ky}" r="13"/><circle class="knob" cx="${kx}" cy="${ky}" r="8"/><text x="4" y="78">${label(info.rise).replace(' AM','')}</text><text x="124" y="78" text-anchor="end">${label(info.set).replace(' PM','')}</text>`;
 dial.setAttribute('aria-valuenow',clockMin);dial.setAttribute('aria-valuetext',label(clockMin));}
let dialDrag=false;
function dialAt(e){const b=dial.getBoundingClientRect();const x=e.clientX-b.left-b.width/2,y=-(e.clientY-b.top-b.height/2);setClock(angToMin(Math.atan2(y,x),dayInfo()),true)}
dial.addEventListener('pointerdown',e=>{dialDrag=true;dial.setPointerCapture(e.pointerId);dialAt(e)});
dial.addEventListener('pointermove',e=>{if(dialDrag)dialAt(e)});
dial.addEventListener('pointerup',()=>dialDrag=false);
dial.addEventListener('keydown',e=>{const s={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15,PageUp:60,PageDown:-60}[e.key];if(s){e.preventDefault();setClock((clockMin+s+1440)%1440,true)}});
document.querySelectorAll('.seg .chip').forEach(b=>b.onclick=()=>{season=+b.dataset.s;document.querySelectorAll('.seg .chip').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));refresh()});

let userClock=false;
function setClock(m,byUser){clockMin=m;if(byUser){userClock=true;lampOverride=null}refresh()}
function refresh(){const {s,dir}=applySun();const info=dayInfo(),c=CHAPTERS[cur];
 $('clock').textContent=label(clockMin);
 $('sunline').textContent=s.alt>0?`in Wilson. Sun ${Math.round(s.alt)}° up in the ${compass(s.az)}.`:`in Wilson. The sun is down.`;
 const kw=kWAt(dateFor(clockMin));
 if(c.name==='The roof'){$('lightK').textContent='Today on both roof slopes';$('bigNum').textContent=Math.round(info.kwh);$('bigUnit').textContent='kWh';$('bigNote').textContent=`about ${Math.round(info.kwh/29*100)}% of an average home's day. ${kw.toFixed(1)} kW right now.`}
 else if(s.alt>0){$('lightK').textContent='Daylight';$('bigNum').textContent=kw.toFixed(1);$('bigUnit').textContent='kW';$('bigNote').textContent='from 6 kW on the east and west slopes, clear sky'}
 else{$('lightK').textContent='Next sunrise';const t=label(info.rise).split(' ');$('bigNum').textContent=t[0];$('bigUnit').textContent=t[1];$('bigNote').textContent=clockMin<info.rise?'Still dark outside':'The sun has set. Lamps on.'}
 $('lightR').textContent=label(info.rise)+' to '+label(info.set);
 [...hoursEl.children].forEach((el,h)=>{el.className=(info.hours[h]?'sun':'')+(Math.floor(clockMin/60)===h?' now':'')});
 drawDial();drawPlan(c,dir);
 const on=setLampsTarget();$('lamps').setAttribute('aria-checked',String(on));$('lampNote').textContent=on?(night?'On after sunset':'On by hand'):(night?'Off by hand':'Off while the sun is up');}
$('lamps').onclick=()=>{lampOverride=!setLampsTarget();refresh()};

// chapter UI
const dots=$('dots');CHAPTERS.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`${i+1}. ${c.name}`);b.onclick=()=>go(i);dots.append(b)});
function fillUI(c,i){$('count').textContent=c.visit?'Visit':`${i+1} / ${DAY}`;$('h1').textContent=c.h;$('lede').textContent=c.p;$('roomName').textContent=c.name;
 $('pair').innerHTML='';const sp=document.createElement('span');sp.textContent=c.pair[0];$('pair').append(sp,c.pair[1]);$('dims').textContent=c.dims;
 $('chips').innerHTML='';c.chips.forEach((t,j)=>{const e=document.createElement('span');e.className='tag'+(j===0?' hi':'');e.textContent=t;$('chips').append(e)});
 const n=c.visit?CHAPTERS[lastDay]:CHAPTERS[(i+1)%DAY];$('nextLabel').textContent=c.next;$('nextTime').textContent=c.end?'':label(n.t);
 [...dots.children].forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));
 $('back').disabled=i===0||!!c.visit;$('back').style.opacity=i===0?.4:1;$('endbtns').classList.toggle('hidden',!c.end);$('hint').textContent=c.cam[2]<8?'Drag to look around':'';
 $('finishes').hidden=c.room!=='kitchen'||!!c.visit;}

const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function camOf(c){const p=V(c.cam),l=V(c.look);if(c.cam[2]>8&&cam.aspect<.8){p.sub(l).multiplyScalar(Math.min(2,.9/cam.aspect)).add(l)}return {p,l,fov:c.fov}}
function go(i,instant){if(cur===DAY&&i===DAY+1)i=lastDay;if(i!==DAY){i=(i+DAY)%DAY;lastDay=i}const a=camOf(CHAPTERS[cur]),b=camOf(CHAPTERS[i]),fromT=clockMin,toT=CHAPTERS[i].t,fromCh=CHAPTERS[cur];
 const both=fromCh.cam[2]<8&&CHAPTERS[i].cam[2]<8;const lift=both?36:(fromCh.cam[2]<8||CHAPTERS[i].cam[2]<8)?20:0;
 const mid=a.p.clone().lerp(b.p,.5);mid.y=Math.max(a.p.y,b.p.y,mid.y+lift);
 const curP=cam.position.clone(),curL=look.clone(),curFov=cam.fov;
 document.body.classList.add('out');lampOverride=null;userClock=false;yaw=0;pitch=0;
 const prev=cur;cur=i;exterior.visible=false;
 const dur=instant||reduce?0:Math.max(1800,Math.min(3200,curP.distanceTo(b.p)*45));const t0=performance.now();
 setTimeout(()=>{fillUI(CHAPTERS[i],i);refresh();document.body.classList.remove('out')},instant||reduce?0:Math.min(900,dur*.45));
 tw=now=>{const k=dur?clamp((now-t0)/dur,0,1):1,e=ease(k);
  // quadratic bezier crane move: rise out of one room, look down into the plan, settle into the next
  const p=curP.clone().multiplyScalar((1-e)*(1-e)).add(mid.clone().multiplyScalar(2*(1-e)*e)).add(b.p.clone().multiplyScalar(e*e));
  cam.position.copy(p);look.copy(curL).lerp(b.l,e);cam.fov=curFov+(b.fov-curFov)*e;cam.updateProjectionMatrix();
  clockMin=(Math.round(fromT+(toT-fromT)*e)+1440)%1440;
  if(k>=1){tw=null;clockMin=toT;}refresh();
  return k>=1};
}
$('next').onclick=()=>go(cur+1);$('back').onclick=()=>go(cur-1);
$('restart').onclick=()=>go(0);
addEventListener('keydown',e=>{if(e.target===dial||e.target.tagName==='SELECT')return;if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft'&&cur>0)go(cur-1)});

// look around inside a room
let drag=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(!exploring&&!tw)drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const s=CHAPTERS[cur].cam[2]<8?1:.35;yaw=drag.yaw-(e.clientX-drag.x)*.005*s;pitch=clamp(drag.pitch-(e.clientY-drag.y)*.004*s,-.5,.5)});
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
// swipe between chapters on touch when not looking around much
let sw=null;renderer.domElement.addEventListener('touchstart',e=>{sw={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}},{passive:true});
renderer.domElement.addEventListener('touchend',e=>{if(!sw||exploring)return;const dx=e.changedTouches[0].clientX-sw.x,dy=e.changedTouches[0].clientY-sw.y;if(Date.now()-sw.t<350&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2){yaw=0;go(cur+(dx<0?1:-1))}sw=null});

// explore freely: orbit the cut-away model, tap a room to go there
const ROOMS=[['Bedroom',19.6,6.4,1],['Bedroom',5.3,5.6,-1],['Flex room',5.3,21.4,3],['Kitchen',4.6,33.4,2],['Living room',18.6,37.2,4],['Dining',6.2,46.6,7],['Porch',19.2,48.6,6],['Bath',19.6,16.6,-2,1],['Laundry',16.9,23.9,-3,1],['Pantry',16.8,27.6,-4,1],['Bath',22,24.4,-5,1]];
const extraViews={'-1':[9,9.5,4.5,4,'Bedroom two',['Bedrooms','rest and recovery'],'About 10′8″ × 11′4″'],'-2':[15.2,14.3,23.5,17.5,'Bath one',['Bath','off bedroom one, double vanity and shower'],''],'-3':[12.3,20.2,17,24.2,'Laundry',['Laundry','stacked, off the hall'],''],'-4':[12.2,27.5,17.4,27.5,'Pantry',['Pantry','off the central hall'],''],'-5':[20.2,20.4,23.6,28.2,'Bath two',['Bath','the tub at the far end'],'']};
const labels=$('labels');const labEls=ROOMS.map(([n,x,y,ch,q])=>{const b=document.createElement('button');b.type='button';b.className='lab'+(q?' q':'');b.textContent=n;b.onclick=()=>visit(ch);labels.append(b);return{b,v:P(x,y,1)}});
const DAY=CHAPTERS.length;R.none=[0,0,0,0];R.bed2=R.bed2;
function visit(ch){setExplore(false,true);if(ch>=0){go(ch);return}const [x,y,lx,ly,name,pair,dims]=extraViews[ch];
 CHAPTERS[DAY]={t:clockMin,cam:[x,y,5.4],look:[lx,ly,4.6],fov:70,ext:0,room:ch==-1?'bed2':'none',name,pair,dims,h:name+'.',p:'',chips:[],next:'Back to the day',visit:1};go(DAY)}
function setExplore(on,quiet){exploring=on;document.body.classList.toggle('explore',on);controls.enabled=on;labels.style.display=on?'block':'none';$('explore').textContent=on?'Back to the day':'Explore freely';
 if(on){document.body.classList.remove('out');tw=null;inside=false;exterior.visible=false;cam.fov=40;cam.updateProjectionMatrix();controls.target.copy(P(12.5,25,0));cam.position.copy(P(48,78,52)).sub(controls.target).multiplyScalar(cam.aspect<.8?1.7:1).add(controls.target);look.copy(controls.target);
  $('h1').textContent='Turn it around. Tap a room to step in.';$('count').textContent='Explore';if(!userClock)clockMin=Math.max(300,nowMin);refresh()}
 else if(!quiet)go(cur>=DAY?0:cur,true)}
$('explore').onclick=()=>setExplore(!exploring);$('endExplore').onclick=()=>setExplore(true);
labels.style.display='none';controls.enabled=false;

function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;if(w<=820&&w<h)cam.setViewOffset(w,h,0,Math.round(h*.1),w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
new ResizeObserver(resize).observe(stage);resize();

let last=0;
renderer.autoClear=false;
let composer=null,gtao=null;
try{composer=new FX.EffectComposer(renderer);composer.addPass(new FX.RenderPass(scene,cam));
 gtao=new FX.GTAOPass(scene,cam,stage.clientWidth,stage.clientHeight);gtao.output=FX.GTAOPass.OUTPUT.Default;gtao.blendIntensity=.85;
 gtao.updateGtaoMaterial({radius:1.6,distanceExponent:1.6,thickness:1.2,scale:1.1,samples:12});gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});
 composer.addPass(gtao);composer.addPass(new FX.OutputPass())}catch(e){console.warn('Shading pass off',e);composer=null}
const sizeFX=()=>{if(composer){composer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<=820?1.5:2));composer.setSize(stage.clientWidth,stage.clientHeight)}};new ResizeObserver(sizeFX).observe(stage);sizeFX();
renderer.setAnimationLoop(t=>{
 const c=CHAPTERS[cur];const dt=Math.min(.1,(t-(last||t))/1000);last=t;const f=r=>reduce?1:1-Math.exp(-dt*r);
 if(tw)tw(t);
 // walls rise out of the drawing as you leave the plan
 const goal=exploring?1:(c.flat&&!tw?0.02:(c.flat?0.02:1));wallScale+=(goal-wallScale)*f(2.6);
 walls.scale.y=wallScale;shadowCaster.scale.y=wallScale;furn.visible=wallScale>.6;glassG.visible=wallScale>.9;
 const pGoal=(!exploring&&c.flat&&!tw)?1:0;paperA+=(pGoal-paperA)*f(3);document.body.classList.toggle('paper',paperA>.5);
 // where is the camera
 const cp=cam.position;const inFoot=cp.x>-W/2&&cp.x<W/2&&cp.z>-D/2&&cp.z<D/2;inside=inFoot&&cp.y<H;
 ceil.visible=inside;exterior.visible=!exploring&&!tw&&!!c.ext;streetContext.visible=true;
 // lamps fade like a dimmer
 const lg=setLampsTarget()?1:0;lampLevel+=(lg-lampLevel)*f(2.2);
 glow.emissiveIntensity=.15+1.85*lampLevel;lamps.forEach(l=>l.intensity=28*lampLevel);path.forEach(l=>l.intensity=6*lampLevel);
 M.glass.color.set(night?'#FFD9A0':'#BFD3DA');M.glass.opacity=night?.28+.3*lampLevel:.28;M.glass.emissive=new THREE.Color(night?'#5A3A14':'#000').multiplyScalar(lampLevel);
 if(exploring)controls.update();
 else{const dir=look.clone().sub(cp);const base=Math.atan2(dir.x,dir.z),bp=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
  if(!tw&&(yaw||pitch)){tmp.set(Math.sin(base+yaw)*Math.cos(bp+pitch),Math.sin(bp+pitch),Math.cos(base+yaw)*Math.cos(bp+pitch)).add(cp);cam.lookAt(tmp)}else cam.lookAt(look);
  if(!tw&&!drag&&c.cam[2]>8&&!reduce){/* slow drift on the wide shots */yaw=Math.sin(t/9000)*.04}}
 // labels
 if(exploring){const w=stage.clientWidth,h=stage.clientHeight;labEls.forEach(({b,v})=>{tmp.copy(v).project(cam);b.style.left=((tmp.x+1)/2*w)+'px';b.style.top=((1-tmp.y)/2*h)+'px'})}
 // passes: house, paper wash, ink lines
 cam.layers.set(0);if(composer&&paperA<.02){composer.render(dt)}else{renderer.clear();renderer.render(scene,cam)}
 if(paperA>.01){const bg=scene.background,fog=scene.fog;scene.background=null;scene.fog=null;paperMat.opacity=paperA*.9;scene.overrideMaterial=paperMat;renderer.render(scene,cam);scene.overrideMaterial=null;
  inkMat.opacity=paperA;cam.layers.set(1);renderer.render(scene,cam);cam.layers.set(0);scene.background=bg;scene.fog=fog}
});
// kitchen finish studies from the earlier walkthrough (live defaults: Natural oak veneer, Pale limestone tone)
const {cabinetMaterial,islandTop,woodGrain,stoneTexture}=finishes;
$('cabinet').onchange=e=>{cabinetMaterial.color.set(e.target.value);cabinetMaterial.map=e.target.selectedIndex===1?woodGrain:null;cabinetMaterial.needsUpdate=true};
$('counter').onchange=e=>{const s=e.target.value;islandTop.color.set({oak:'#C9A77C',chalk:'#ded7c6',slate:'#74736d'}[s]);
 islandTop.map=s==='oak'?woodGrain:s==='chalk'?stoneTexture:null;islandTop.bumpMap=islandTop.map;islandTop.roughness={oak:.5,chalk:.83,slate:.74}[s];islandTop.needsUpdate=true};
$('cabinet').onchange({target:$('cabinet')});$('counter').onchange({target:$('counter')});

// deep links kept from the earlier walkthrough: #plan, #build, #walk, #kitchen, #kitchen-design, #dining
const LINKS={'#plan':0,'#build':0,'#walk':1,'#kitchen':2,'#kitchen-design':2,'#dining':7};
const startAt=LINKS[location.hash]??0;
addEventListener('hashchange',()=>{if(location.hash in LINKS){setExplore(false,true);go(LINKS[location.hash])}});
// start: the plan at first light (or the linked chapter)
const c0=CHAPTERS[0],s0=camOf(c0);cam.position.copy(s0.p);look.copy(s0.l);cam.fov=c0.fov;cam.updateProjectionMatrix();cam.lookAt(look);
clockMin=c0.t;fillUI(c0,0);refresh();
setTimeout(()=>{if(startAt)go(startAt,true);else document.body.classList.remove('out')},300);
return true;
}
