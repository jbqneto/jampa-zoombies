import {windowPane} from './frontage'
import * as T from 'three'
import {District,ink,wood,steel,} from './architecture'
import {buildings,east,center,isKiosk,levels,type Point,type Shape} from './map'

const glass=new T.MeshStandardMaterial({color:0x68828d,metalness:.81,roughness:.18})
const panel=new T.BoxGeometry()
const leafBall=new T.IcosahedronGeometry(1,1)
const shrub=new T.MeshStandardMaterial({roughness:1})
const trim=[0xf1eddd,0xd3c5a6,0xcacccd,0xe6d7c8,0xf2e5cb]
const accent=[0x287a7a,0x775945,0x598396,0xb78050,0x515459]
type Design={label:string,color:number,sign?:string,slats?:boolean,hotel?:boolean,canopy?:boolean,ramp?:boolean}
export const landmarks:Record<number,Design>={
 1158836180:{label:'PADARIA CABO BRANCO',color:0xba5f2d,canopy:true,sign:'#ffce7f',slats:true},
 1158836208:{label:'LUA CHEIA',color:0x188a98,hotel:true,ramp:true},
 1158836206:{label:'POUSADA COSTERA',color:0xb27146,slats:true,hotel:true},
 696059898:{label:'EMPADINHA BARNABÉ',color:0x904039,canopy:true},
 935941043:{label:'MANAÇAI',color:0x734269,canopy:true},
 935941042:{label:'FARINA   •   KOPENHAGEN',color:0x72452b,slats:true,ramp:true},
 935941047:{label:'60 SABORES ARTESANAL',color:0x128174,canopy:true},
 246031870:{label:'SAL E BRASA',color:0x764338,slats:true,canopy:true,ramp:true},
 930742114:{label:'JARDIM CABO BRANCO',color:0x44693f,slats:true,ramp:true},
 930717160:{label:'HIT CABO BRANCO',color:0x31464b,hotel:true,slats:true},
 930742106:{label:'AMBASSADOR FLAT',color:0x367a84,hotel:true,ramp:true},
 930742102:{label:'NORD LUXXOR',color:0x3e555a,hotel:true,slats:true},
 262547186:{label:'N. SRA. DE GUADALUPE',color:0xae9562}
}
// Sem localização confirmada. Um futuro levantamento pode substituir esta função
// e associar o resultado a uma planta precisa sem alterar o gerador de vizinhos.
export function gilvanPlaceholder(site:Shape|null){
 if(!site)return null
 const b=new District(center(site)[1])
 generic(b,site)
 b.finish()
 return b
}
export function edges(a:Shape){
 const area=a.points.slice(1).reduce((s,[x,z],i)=>s+a.points[i][0]*z-a.points[i][1]*x,0)
 const direction=area>0?1:-1
 return a.points.slice(1).map(([x,z],i)=>{
 const [u,v]=a.points[i]
 const length=Math.hypot(u-x,v-z)
 const angle=Math.atan2(direction*(z-v),direction*(u-x))
 const dx=Math.cos(angle),dz=-Math.sin(angle)
 const point=(along:number,out:number):Point=>[(x+u)/2+dx*along-dz*out,(z+v)/2+dz*along+dx*out]
 return {point,length,angle,east:-dz,south:dx}
 })
}
function generic(b:District,a:Shape,custom?:Design){
 const [x,z]=center(a)
 const floors=levels(a),height=floors*3.15+.46
 const close=x>east(z)-95&&Math.abs(z)<330
 const detail=close||!!custom
 const color=custom?.color??accent[a.id%accent.length],wall=trim[(a.id>>3)%trim.length]
 const sides=edges(a).filter(s=>s.length>2.5)
 const main=sides.slice().sort((i,j)=>(j.east-i.east)*12+j.length*.11-i.length*.11)[0]
 if(!main)return
 if(detail){
 b.box(x,height+.8,z,4.1,1.56,3.8,wall,0,0,0,'wall')
 if(a.id%2===0)b.rod(x,height+2.18,z,2.65,1.27,0x4c6066)
 for(let i=0;i<4;i++)b.rod(x-1.6+i,height+1.92,z+1,.064,3.81,steel)
 b.box(x,height+3.83,z+1,4.6,.083,.086,steel)
 }
 for(const face of sides){
 const {length:w,point,angle}=face
 const front=face===main
 const full=detail&&(face.east>-.1||!!custom)
 const modules=Math.max(1,Math.floor(w/(3.08+(a.id%4)*.43)))
 const span=w/modules
 function box(u:number,y:number,d:number,l:number,h:number,t:number,c:number,style=''){
 const [px,pz]=point(u,d)
 if(style==='glass')b.place(panel,h>1?windowPane:glass,px,y,pz,l,h,t,c,angle)
 else b.box(px,y,pz,l,h,t,c,angle,0,0,style)
 }
 if(!full&&x< -220){
 for(let f=0;f<floors;f++)box(0,1.74+3.15*f,.02,w*.94,1.5,.066,0x566b74)
 continue
 }
 box(0,height+.09,0,w,.23,.33,wall)
 for(let f=0;f<floors;f++){
 const y=f*3.15
 const balcony=full&&f>0&&(front||custom?.hotel||a.id%3===0)&&w>4
 const depth=balcony?1.38:.32
 box(0,y+.13,depth*.44,w+.09,.22,depth,wall)
 if(balcony){
 box(0,y+1.27,depth-.14,w,.064,.067,steel)
 box(0,y+.39,depth-.14,w,.037,.04,steel)
 if((a.id+f)%3!==2)box(0,y+.75,depth-.17,w,.81,.031,0x719398,'glass')
 for(let j=0;j<=modules*3;j++)box(-w/2+j*w/(modules*3),y+.74,depth-.13,.043,1.02,.054,steel)
 }
 for(let j=0;j<modules;j++){
 const u=(j+.5)*span-w/2
 const opening=f===0&&front?span*.91:balcony?span*.74:span*(.5+.09*(a.id%3))
 const horizon=balcony||f===0?1.48:1.75,h=balcony||f===0?2.46:1.58
 const tint=[0x637581,0xc4d3cc,0x909eae,0x4d6268][(j*f+f+j+a.id)%4]
 box(u,y+horizon,.058,opening,h,.096,tint,'glass')
 if(!full)continue
 if(b.night&&f===0&&(a.id+j)%3!==0){
 for(let k=0;k<4;k++){
 const [px,pz]=point(u,.298+.029*k)
 b.box(px,.64+.43*k,pz,opening+.09,.22,.077,0x76513b,angle,0,Math.sin(j*8+k)*.16,'rust')
 }
 }
 if(b.night&&full&&f>0&&(a.id*7+j*3+f)%11===0){
 const [px,pz]=point(u,.115)
 b.box(px,y+horizon,pz,opening*.94,h*.94,.01,new T.Color(.49,.253,.086),angle)
 }
 box(u,y+horizon,.17,.06,h,.083,steel)
 box(u,y+horizon+h/2,.27,opening+.23,.155,.62,wall)
 box(u,y+horizon-h/2,.16,opening+.18,.125,.37,wall)
 for(const s of [-1,1])box(u+s*(opening/2+.065),y+horizon,.17,.132,h,.38,wall)
 const slat=custom?.slats||a.id%5===1
 if(slat&&j%2===0&&front){
 for(let k=0;k<8;k++)box(u-opening*.45+.111*k,y+1.45,.423,.066,2.62,.12,0x98633e)
 }else if(!balcony&&(a.id+j+f)%4===0){
 box(u-.59,y+.68,.32,.82,.39,.45,0xafa99c)
 for(let k=0;k<4;k++)box(u-.59,y+.55+.069*k,.556,.72,.036,.023,steel)
 }
 if(balcony&&(j+f+a.id)%4===0){
 box(u,y+.45,.94,1.42,.56,.52,color)
 for(let k=0;k<5;k++){
 const [px,pz]=point(u-.56+.26*k,.98)
 b.place(leafBall,shrub,px,y+.82+.09*Math.sin(j+k),pz,.28,.31,.32,k%2?0x456127:0x667f2a)
 }
 }
 }
 if(full)box(-w*.48,y+1.54,.21,.23,3.1,.5,color)
 }
 if(full&&front&&w>5){
 const [a,c]=point(-w*.5+.35,.53)
 b.rod(a,height*.5,c,.105,height,steel)
 for(let j=0;j<floors;j++)b.rod(a,j*3.15+.41,c,.143,.111,ink)
 if(w>7){
 for(const i of [-1,1]){
 const [px,pz]=point(i*(w/2-1.42),1.08)
 b.prop('planter_box_01',px,pz,1.63,angle)
 b.prop('fern_02',px,pz,1.95,angle,.655)
 b.block(px,pz,1.34,1.34,.88)
 }
 }
 }
 if(front&&b.night&&custom?.hotel&&w>9){
 const [px,pz]=point(w*.39,.95)
 b.sign(px,height*.58,pz,1.3,Math.min(7,height*.7),'HOTEL','#ff5a47',angle+1.12,true)
 }
 if(front&&custom){
 const width=Math.min(w,Math.max(4.5,custom.label.length*.51))
 box(0,3.01,.71,w,.83,1.47,color)
 const [sx,sz]=point(0,1.46)
 b.sign(sx,3.01,sz,width,.79,custom.label,custom.sign||'#f1eee1',angle)
 for(let j=0;j<modules;j++){
 const u=(j+.5)*span-w/2
 box(u,2.25,.148,span*.91,.06,.105,steel)
 for(const i of [-1,1]){
 box(u+i*.133,1.11,.24,.036,.55,.084,0xd3cdbf)
 box(u+i*.44*span,1.36,.121,.043,2.39,.141,steel)
 }
 if(!custom.hotel){
 for(let k=0;k<3;k++){
 box(u,.76+k*.34,.138,span*.77,.037,.19,wood)
 for(let n=0;n<6;n++){
 const [px,pz]=point(u+(n-2.5)*.24,.148)
 b.rod(px,.875+k*.34,pz,.114,.18,[0x777e37,0x96673b,0x9b4437,0xb6b8ab][(k+n)%4])
 }
 }
 }
 }
 if(custom.canopy){
 for(let i=0;i<modules*5;i++){
 const u=(i+.5)*span/5-w/2
 const [px,pz]=point(u,1.37)
 b.box(px,2.51,pz,span/5,.085,2.32,i%2?wall:color,angle,.16)
 box(u,2.23,2.49,span/5,.21,.057,i%2?wall:color)
 }
 }
 if(custom.hotel){
 const [tx,tz]=point(-w*.32,1.68)
 b.sign(tx,height+.75,tz,Math.min(w,10),1.27,custom.label,'#ffc6b3',angle)
 }
 if(custom.ramp){
 const len=Math.min(6,w*.79)
 for(const d of [1.01,2.3]){
 for(let i=0;i<6;i++)box((i/5-.5)*len,.56+i*.05,d,.047,.97,.047,steel)
 const [u,v]=point(0,d);b.box(u,1.18,v,len,.048,.048,steel,angle,0,.043)
 }
 const [u,v]=point(0,1.65);b.box(u,.094,v,len,.138,1.36,wall,angle,0,.043)
 }
 }
 }
 if(a.id===262547186){
 b.box(x+5,10,z,3.4,20,3.4,wall)
 b.box(x+5,21,z,.24,4,.28,steel)
 b.box(x+5,21.5,z,.24,.24,2.42,steel)
 }
}
export function architecture(scene:T.Scene,night:boolean){
 const chunks=new Map<string,District>()
 for(const a of buildings){
 const [x,z]=center(a)
 if(isKiosk(a)||Math.abs(z)>410&&levels(a)<9)continue
 const key=`${Math.floor(x/62)}-${Math.floor(z/52)}`
 const b=chunks.get(key)||new District(z,night)
 chunks.set(key,b)
 generic(b,a,landmarks[a.id])
 }
 for(const b of chunks.values()){b.finish();scene.add(b)}
 return [...chunks.values()]
}
