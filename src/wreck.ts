import * as T from 'three'
import {type District,pi,steel,ink,amber} from './architecture'
import {glow} from './effects'

// Perfis transversais da carroceria. O eixo longitudinal aponta para +Z.
function shell(b:District,x:number,z:number,profile:number[][],color:number,glass=false){
 const v:number[]=[],uv:number[]=[],index:number[]=[]
 for(const [i,[u,w,base,top]] of profile.entries()){
 for(const [j,[side,h]] of [[-1,base],[-.98,top-.084],[-.87,top],[0,top+.036],[.87,top],[.98,top-.084],[1,base]].entries()){
 v.push(x+side*w,h,z+u)
 uv.push((side+1)*.5,(u+2.5)*.2)
 if(i&&j){const k=i*7+j;index.push(k-8,k-1,k,k,k-7,k-8)}
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({color,map:glass||!b.night?null:b.rust.map,metalness:glass?.65:.42,roughness:glass?.19:b.night?.61:.26,side:T.DoubleSide})
 const part=new T.Mesh(geo,mat);part.castShadow=true;b.add(part)
}
export function wreck(b:District,x:number,z:number,van=false,paint=0x867679){
 const box=b.box.bind(b),body=van?0x65746b:paint
 shell(b,x,z,[[-2.42,.84,.42,.71],[-2.21,.98,.46,.91],[-1.42,1.015,.4,1.01],[.86,1.01,.44,1.04],[1.68,1.02,.37,.98],[2.22,.96,.41,.92],[2.36,.91,.44,.78]],body)
 const roof=van?2.36:1.55
 shell(b,x,z,[[-1.51,.94,.71,1.01],[-.66,.86,.87,roof],[van?2.15:.81,.87,.91,roof],[van?2.34:1.52,.94,.79,1.01]],0x131a21,true)
 box(x,roof+.05,z+(van?.77:.08),1.68,.112,van?2.95:1.65,body,0,0,0,'round')
 for(const s of [-1,1]){
 const flank=x+s*.995
 box(flank,.86,z,.076,.076,4.27,steel)
 box(flank,.39,z,.084,.144,2.38,ink)
 box(x+s*.88,(roof+1)/2,z+.14,.105,roof-1,.119,ink)
 box(x+s*.86,(roof+1)/2,z-1.08,.085,van?1.64:1.047,.098,steel,0,van?.56:1)
 box(x+s*1.08,1.04,z-.86,.26,.148,.22,ink,0,0,0,'round')
 if(van){
 box(x+s*.91,1.62,z+1.23,.14,1.39,2.11,0x939c92,0,0,0,'wall')
 box(x+s*.989,1.51,z+1.25,.04,.26,2.09,0x9e3029)
 box(flank,1.91,z+1.17,.038,.64,.19,0xbf3c2c)
 box(flank,1.91,z+1.17,.038,.19,.64,0xbf3c2c)
 }
 for(const t of [-1,1]){
 const u=z+t*1.52
 b.rod(flank,.417,u,.86,.31,0x111016,pi/2)
 b.rod(x+s*1.157,.417,u,.57,.055,steel,pi/2)
 b.rod(x+s*1.19,.417,u,.37,.06,0x282530,pi/2)
 for(let j=0;j<8;j++)b.rod(x+s*1.22,.417+.142*Math.sin(j*pi/4),u+.142*Math.cos(j*pi/4),.065,.044,ink,pi/2)
 box(flank,.93,z+t*.42,.072,.054,.23,steel)
 }
 }
 for(const s of [-1,1]){
 box(x,.62,z+s*2.35,1.92,.47,.12,ink,0,0,0,'round')
 box(x,.372,z+s*2.41,2.03,.18,.17,0x777779,0,0,0,'round')
 for(let j=-10;j<=10;j++)box(x+j*.052,.67,z+s*2.423,.025,.306,.045,steel)
 box(x,.421,z+s*2.512,.47,.13,.024,0xddddce)
 for(const j of [-1,1])for(const offset of [.645,.866]){
 b.rod(x+j*offset,.694,z+s*2.445,.222,.12,steel,0,pi/2)
 b.rod(x+j*offset,.694,z+s*2.51,.183,.022,van&&j<0&&s<0?amber:s>0?0xa32012:0xdbdbca,0,pi/2)
 }
 }
 if(van){
 for(const side of [-1,1]){
 box(x+side*.79,roof+.18,z+.92,.056,.17,2.38,steel)
 box(x+side*1.14,1.63,z-.97,.29,.45,.18,steel,0,0,0,'round')
 box(x+side*.46,1.34,z-1.42,.64,.042,.038,steel,0,0,.19)
 box(x+side*.51,.69,z-2.565,.065,.66,.067,steel,0,0,.11)
 }
 for(let i=0;i<6;i++)box(x,roof+.16,z-.16+i*.43,1.73,.049,.048,steel)
 for(let i=-2;i<3;i++)box(x+.32*i,1.65,z-1.17,.028,1.58,.037,ink,0,.552)
 for(let i=0;i<3;i++)box(x,.42+i*.18,z-2.596,1.14,.047,.056,steel)
 for(let i=0;i<5;i++)box(x-.29+i*.13,1.015,z-1.85,.052,.04,.47,ink,0,.07)
 box(x,roof+.18,z-.27,1.38,.19,.41,ink)
 box(x-.46,roof+.19,z-.28,.38,.16,.45,new T.Color(1.3,.014,.017))
 glow(b,x-.73,.7,z-2.6,1.38,new T.Color(.75,.49,.21))
 }
 if(!van&&b.night){
 for(let i=0;i<18;i++){
 const offset=Math.sin(i*31.1)*.86
 box(x+offset,.997+.056*Math.sin(i),z-1.86+Math.cos(i)*.27,.12,.19,.29,0x5c514e,i,.46,i*.18,'rust')
 }
 for(const s of [-1,1]){
 box(x+s*.68,1.105,z-1.91,.37,.11,.73,0x655a53,0,s*.14,s*.68,'rust')
 b.wire([[x+s*.74,.97,z-2.22],[x+s*.72,1.26,z-2.02],[x+s*.3,1.1,z-1.76]],.042,steel)
 }
 b.rod(x,1.15,z-1.85,.45,.12,steel)
 box(x,.34,z-2.61,2.15,.114,.137,0x4c4947,0,0,-.071,'round')
 }
 b.block(x,z,2.18,4.98,roof)
}
