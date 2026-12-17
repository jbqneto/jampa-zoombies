import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {canvas,models,surfaces,texture} from './assets'
import {soft,glow} from './effects'

export const pi=Math.PI
export const ink=0x20232b,steel=0x535763,wood=0x725244
export const amber=new T.Color(7,4.2,1.9),red=new T.Color(5,.12,.08)
export type Paint=number|T.Color
const cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,1,.1)
const pipe=new T.CylinderGeometry(.5,.5,1,10)
const patch=new T.PlaneGeometry().rotateX(-pi/2)
const metal=new T.MeshStandardMaterial({roughness:.45,metalness:.52})
const basic=new T.MeshBasicMaterial()
const shadow=new T.MeshBasicMaterial({map:soft,color:0x030405,transparent:true,opacity:.94,depthWrite:false})
const obj=new T.Object3D()
export type Cover={x:number,z:number,w:number,d:number,h:number}
export class District extends T.Group{
 batches=new Map<string,{geo:T.BufferGeometry,mat:T.Material,items:[T.Matrix4,T.Color][]}>()
 covers:Cover[]=[]
 concrete=new T.MeshStandardMaterial({map:surfaces.concrete_wall_004_Diffuse})
 rust=new T.MeshStandardMaterial({map:surfaces.rusty_metal_04_Diffuse,metalness:.42,roughness:.6})
 constructor(public center:number){super()}
 block(x:number,z:number,w:number,d:number,h=4){
 this.covers.push({x,z,w,d,h})
 this.place(patch,shadow,x,.024,z,w*2.7,1,d*2.15,0xffffff)
 }
 batch(geo:T.BufferGeometry,mat:T.Material,matrix:T.Matrix4,color:Paint){
 const key=geo.id+'-'+mat.id
 let b=this.batches.get(key)
 if(!b){b={geo,mat,items:[]};this.batches.set(key,b)}
 b.items.push([matrix.clone(),new T.Color(color)])
 }
 place(geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,color:Paint,ry=0,rx=0,rz=0){
 obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
 this.batch(geo,mat,obj.matrix,color)
 }
 box(x:number,y:number,z:number,w:number,h:number,d:number,color:Paint,ry=0,rx=0,rz=0,style=''){
 this.place(style==='round'||style==='debris'?round:cube,typeof color!=='number'?basic:style==='wall'||style==='debris'?this.concrete:style==='rust'?this.rust:metal,x,y,z,w,h,d,color,ry,rx,rz)
 }
 rod(x:number,y:number,z:number,w:number,h:number,c:Paint,rz=0,rx=0){
 this.place(pipe,typeof c==='number'?metal:basic,x,y,z,w,h,w,c,0,rx,rz)
 }
 wire(p:number[][],width=.013,c=ink){
 const curve=new T.CatmullRomCurve3(p.map(([x,y,z])=>new T.Vector3(x,y,z)))
 const tube=new T.TubeGeometry(curve,Math.min(32,p.length*5),width,5)
 const m=new T.Mesh(tube,new T.MeshStandardMaterial({color:c}));this.add(m)
 }
 prop(name:string,x:number,z:number,size:number,ry=0,y=0,rz=0){
 const model=models[name].scene
 model.updateMatrixWorld()
 const bounds=new T.Box3().setFromObject(model,true)
 const v=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3())
 const scale=size/Math.max(v.x,v.y,v.z)
 obj.rotation.set(0,ry,rz,'YXZ');obj.scale.set(scale,name.startsWith("concrete")?.43*scale:scale,scale);obj.position.set(x,y,z);obj.updateMatrix()
 obj.matrix.multiply(new T.Matrix4().makeTranslation(-mid.x,-bounds.min.y,-mid.z))
 model.traverse(o=>{if(o instanceof T.Mesh)this.batch(o.geometry,o.material,obj.matrix.clone().multiply(o.matrixWorld),0xffffff)})
 return v.multiplyScalar(scale)
 }
 sign(x:number,y:number,z:number,w:number,h:number,text:string,color:string,angle:number,vertical=false){
 const c=canvas(vertical?128:768,vertical?768:128)
 c.fillStyle='#11151c';c.fillRect(0,0,c.canvas.width,c.canvas.height)
 c.strokeStyle=c.fillStyle=color;c.shadowColor=color;c.shadowBlur=9;c.lineWidth=2.2
 c.strokeRect(6,6,c.canvas.width-12,c.canvas.height-12)
 c.textAlign='center';c.textBaseline='middle'
 c.font='700 92px "Barlow Condensed",sans-serif'
 if(vertical)Array.from(text).forEach((a,i)=>c.fillText(a,64,768*(i+.5)/text.length))
 else c.fillText(text,384,64,724)
 const map=texture(c);map.anisotropy=8
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color:new T.Color(2.6,2.6,2.6)}))
 m.position.set(x,y,z);m.rotation.y=angle;this.add(m)
 }
 finish(){
 for(const {geo,mat,items} of this.batches.values()){
 const mesh=new T.InstancedMesh(geo,mat,items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.castShadow=mesh.receiveShadow=mat!==basic&&!mat.transparent
 this.add(mesh)
 }
 this.batches.clear()
 }
}
export function frontage(b:District,x:number,z:number,length:number,floors:number,title:string){
 const side=x>0?-1:1
 const wall=side===1?0xada5a2:0xbdb9ad
 const box=b.box.bind(b)
 const f=(dist:number)=>x+side*dist
 const height=floors*3.23+4
 box(f(-6),height/2,z,12,height,length,wall,0,0,0,'wall')
 b.block(f(-6),z,12,length,height)
 const bays=Math.floor(length/3)
 const width=length/bays
 for(let j=0;j<bays;j++){
 const u=z-length/2+width*(j+.5)
 box(f(.08),1.85,u,.2,3.7,width-.14,0x151d27)
 for(let i=0;i<3;i++)box(f(.22),1.83,u-width/2+.24+i*width*.31,.08,3.6,.067,steel)
 for(let i=0;i<4;i++)box(f(.26),.8+i*.49,u,.095,.2,width-.18,wood,0,(i%2?.18:-.25)+Math.sin(j)*.19,0,'rust')
 box(f(.23),height/2,u-width/2,.46,height,.31,wall,0,0,0,'wall')
 for(let floor=0;floor<floors;floor++){
 const y=4.2+floor*3.23
 const light=(floor*13+j*3+Math.floor(z))%17===2
 box(f(.12),y+1.4,u,.24,2.57,width-.57,light?new T.Color(.48,.27,.12):0x18202b)
 for(const s of [-1,0,1])box(f(.26),y+1.4,u+s*(width-.53)/2,.12,2.62,.08,steel)
 box(f(.25),y+2.03,u,.12,.08,width-.52,steel)
 if((j+floor)%4===1){
 box(f(.49),y+2.34,u-.56,.6,.54,.91,0x777b79)
 for(let k=0;k<6;k++)box(f(.8),y+2.18+k*.068,u-.56,.01,.03,.75,ink)
 }
 }
 }
 for(let floor=0;floor<floors;floor++){
 const y=4.15+floor*3.23
 const balcony=floor%3===0||floors>6
 box(f(.47),y,z,balcony?2:.97,.22,length+.27,0xafafad,0,0,0,'wall')
 box(f(.4),y-.26,z,1.16,.11,length+.22,steel)
 if(balcony){
 for(const h of [.19,.61,1.1])box(f(1.38),y+h,z,.061,.063,length,steel)
 for(let i=-length/2;i<=length/2;i+=.61)box(f(1.38),y+.6,z+i,.034,1.09,.05,steel)
 }
 }
 for(const s of [-1,1]){
 const u=z+s*length/2
 for(let j=0;j<4;j++)for(let floor=0;floor<floors;floor++){
 const y=5.54+floor*3.23
 box(f(-1.6-2.95*j),y,u,1.95,2.16,.24,0x181e29)
 box(f(-1.6-2.95*j),y-1.11,u,2.14,.16,.51,0xb4aaaa)
 }
 b.rod(f(.6),height/2,u-.23*s,.14,height,steel)
 }
 box(f(.86),3.22,z,2,.75,length,ink)
 b.sign(f(1.88),3.22,z,Math.min(9,length-.2),.82,title,'#ffe3bd',side*pi/2)
 for(let i=-length/2;i<length/2;i+=3.8)box(f(1.45),2.79,z+i+1.6,.18,.065,1.62,amber)
 if(title.includes('HIT')){
 const u=z-1.7
 box(f(1.72),7.88,u,1.39,7.53,.39,ink)
 b.sign(f(1.72),7.88,u-.203,1.24,7.32,'HOTEL','#ff4238',pi,true)
 glow(b,f(1.72),7.82,u-.29,7,new T.Color(.53,.012,.008))
 }
}
export function kiosk(b:District,x:number,z:number,title:string){
 const box=b.box.bind(b)
 box(x,1.48,z,4.9,2.95,5.45,0xa7947f,0,0,0,'wall')
 b.block(x,z,5.5,6.1)
 for(let j=0;j<4;j++){
 const a=j*pi/2,s=Math.sin(a),c=Math.cos(a)
 const r=j%2?2.54:2.79
 box(x+s*r,1.96,z+c*r,4.42,1.67,.16,0x080c10,a)
 box(x+s*(r+.18),1.14,z+c*(r+.18),4.6,.16,.67,wood,a)
 for(let k=-2;k<=2;k++)box(x+s*(r+.1)+c*k,1.95,z+c*(r+.1)-s*k,.097,1.7,.14,wood,a)
 for(let k=0;k<4;k++)box(x+s*(r+.24),1.46+k*.34,z+c*(r+.24),4.47,.19,.09,wood,a,0,(k%2?-.15:.24), 'rust')
 }
 for(const s of [-1,1]){
 for(const t of [-1,1])b.rod(x+2.93*s,1.61,z+2.98*t,.16,3.22,wood)
 for(let j=-11;j<12;j++){
 if(s===-1&&j>3&&j<7)continue
 box(x+1.72*s,3.69,z+j*.31,3.76,.115,.33,0x654843,0,0,-.335*s+(j===7?.24:0),'rust')
 box(x+1.72*s,3.77,z+j*.31,3.83,.078,.062,steel,0,0,-.335*s)
 }
 }
 box(x,3.11,z-3.28,6.9,.61,.24,ink)
 b.sign(x,3.13,z-3.415,6.71,.66,title,'#ffe7c2',pi)
 b.sign(x-3.48,3.11,z,6.72,.63,title,'#62f2dc',-pi/2)
 for(let i=0;i<8;i++)box(x-3.14+i*.86,2.74,z-3.22,.21,.057,.12,amber)
}
export function lamp(b:District,x:number,z:number,broken=false){
 const s=Math.sign(x)
 b.rod(x,.56,z,.26,1.12,ink)
 const top=x-(broken?2.3:0)*s
 b.rod((x+top)/2,2.86,z,.118,broken?6.18:5.72,steel,broken?s*.414:0)
 b.wire([[top,5.12,z],[top,5.78,z],[top-.47*s,6.16,z],[top-1.45*s,6.05,z],[top-1.59*s,5.88,z]],.068,steel)
 b.rod(top-1.59*s,5.83,z,.77,.15,ink)
 b.rod(top-1.59*s,5.73,z,.65,.083,amber)
 glow(b,top-1.59*s,5.63,z,3.9,new T.Color(2.1,1.36,.53))
 b.block(x,z,.25,.25)
}

function canopy(){
 const c=canvas(256,512)
 c.fillStyle='#fff'
 c.fillRect(126,0,4,512)
 for(const s of [-1,1])for(let i=0;i<55;i++){
 const y=i*7.9,w=(58+Math.random()*65)*Math.sin((y+42)/490*pi)**.65
 c.beginPath();c.moveTo(128,y);c.quadraticCurveTo(128+s*w*.85,y+19,128+s*w,y+58+Math.random()*54);c.lineTo(128,y+10);c.fill()
 }
 const g=new T.PlaneGeometry(1.42,1,2,9),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 const t=.5-p.getY(i)
 p.setXYZ(i,p.getX(i),Math.sin(t*pi)*.92-t*.93-Math.abs(p.getX(i))*.51,4.6*t)
 }
 g.computeVertexNormals()
 return {g,m:new T.MeshStandardMaterial({map:texture(c),side:T.DoubleSide,alphaTest:.47,roughness:.7})}
}
const leaf=canopy()
export function palm(b:District,x:number,z:number,h:number){
 const bend=Math.sin(z)*1.17
 const path=Array.from({length:6},(_,i)=>[x+bend*(i/5)**2,i*h/5,z+Math.sin(i*.65)*.34])
 b.wire(path,.185,0x443832)
 for(let i=0;i<7;i++)b.rod(x+bend*(1-i*.125/h)**2,h-i*.125,z,.51-i*.021,.1,0x33231e)
 for(let i=0;i<18;i++)b.place(leaf.g,leaf.m,x+bend,h,z,.91,1,.91+i%4*.071,0x364437,i*2.39+z,-.95+i*.102,.22*Math.sin(i))
 b.block(x,z,.44,.44)
}
export function debris(b:District,x:number,z:number){
 for(let i=0;i<18;i++){
 const a=i*1.93,u=x+Math.sin(a)*i*.078,v=z+Math.cos(a)*i*.11
 b.box(u,.17+.67*(1-i/18),v,.55+(i%5)*.11,.29,.49,0xeae3da,i,Math.cos(i)*.78,Math.sin(i)*.75,'debris')
 if(i%3===0)b.box(u,.51,v,.153,.104,2.38,0x786352,i,.35,.15,'rust')
 }
 b.block(x,z,2.2,2.6,.9)
}
