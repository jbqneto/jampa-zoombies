import * as T from 'three'
import {type District,pi,steel,ink,amber} from './architecture'
import {glow} from './effects'

const tyre=new T.TorusGeometry(.288,.091,10,36)
const rubber=new T.MeshStandardMaterial({roughness:.89})
const rim=new T.CylinderGeometry(.213,.213,.088,32)
const chrome=new T.MeshStandardMaterial({roughness:.24,metalness:.71})
// Perfis transversais da carroceria. O eixo longitudinal aponta para +Z.
function shell(b:District,x:number,z:number,profile:number[][],color:number,glass=false){
 const v:number[]=[],uv:number[]=[],index:number[]=[]
 const points=new T.CatmullRomCurve3(profile.map(([u,w,,top])=>new T.Vector3(u,w,top))).getPoints(28)
 for(const [i,{x:u,y:w,z:top}] of points.entries()){
 const base=glass?.89:.33
 for(const [j,[side,h]] of [[-.98,base],[-1,base+.061],[-1,top-.16],[-.98,top-.076],[-.92,top-.014],[-.72,top+.017],[0,top+.038],[.72,top+.017],[.92,top-.014],[.98,top-.076],[1,top-.16],[1,base+.061],[.98,base]].entries()){
 v.push(x+side*w,h,z+u)
 uv.push((side+1)*.5,(u+2.5)*.2)
 if(i&&j){const k=i*13+j;index.push(k-14,k-1,k,k,k-13,k-14)}
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({color,map:glass||!b.night?null:b.rust.map,metalness:glass?.4:.39,roughness:glass?.099:b.night?.48:.23,side:T.DoubleSide})
 if(glass){
 mat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 vec3 ref=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 outgoingLight+=vec3(.066,.09,.115)*(.38+edge*1.6)*smoothstep(-.4,.28,ref.y)*${b.night?'.14':'1.'};
 #include <opaque_fragment>`)
 }
 }
 const part=new T.Mesh(geo,mat);part.castShadow=true;b.add(part)
}
export function wreck(b:District,x:number,z:number,van=false,paint=0x867679){
 const box=b.box.bind(b),body=van?0x65746b:paint
 shell(b,x,z,[[-2.42,.84,.42,.71],[-2.21,.98,.46,.91],[-1.42,1.015,.4,1.01],[.86,1.01,.44,1.04],[1.68,1.02,.37,.98],[2.22,.96,.41,.92],[2.36,.91,.44,.78]],body)
 const roof=van?2.36:1.46
 shell(b,x,z,[[-1.57,.96,.71,.958],[-.66,.85,.87,roof],[.23,.85,.87,roof+.052],[van?2.15:.78,.85,.91,roof],[van?2.34:1.72,.94,.79,.981]],0x131a21,true)
 box(x,roof+.056,z+(van?.77:.08),1.59,.094,van?2.95:1.51,body,0,0,0,'round')
 for(const s of [-1,1]){
 const flank=x+s*.995
 box(flank,.762,z,.042,.023,4.11,steel)
 box(flank,.65,z,.046,.64,.018,ink)
 box(x+s*.876,1.23,z+1.16,.11,1.13,.14,body,0,-1.099)
 box(x+s*.89,.975,z,.062,.047,2.38,steel)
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
 b.place(tyre,rubber,x+s*.967,.379,u,1,1,1.6,0x141619,pi/2)
 b.place(rim,chrome,x+s*1.07,.379,u,1,1,1,steel,0,0,pi/2)
 b.rod(x+s*1.119,.379,u,.388,.031,0x272935,pi/2)
 for(let j=0;j<10;j++){
 const a=j*pi/5
 box(x+s*1.14,.379+.116*Math.cos(a),u+.116*Math.sin(a),.019,.15,.029,0xb4b8b8,0,a)
 }
 b.rod(x+s*1.148,.379,u,.108,.038,0xa3a5a9,pi/2)
 box(flank,.93,z+t*.42,.072,.054,.23,steel)
 }
 }
 for(const s of [-1,1]){
 box(x,.607,z+s*2.347,1.84,.49,.136,body,0,0,0,'round')
 box(x,.386,z+s*2.387,1.9,.159,.124,ink,0,0,0,'round')
 box(x,.642,z+s*2.427,1.089,.284,.072,ink,0,0,0,'round')
 for(let j=-3;j<=3;j++)box(x,.642+j*.04,z+s*2.469,1.037,.012,.017,steel)
 box(x,.421,z+s*2.512,.47,.13,.024,0xddddce)
 for(const j of [-1,1]){
 const lens=s>0?0xc22111:0xd9e4ed
 box(x+j*.729,.742,z+s*2.423,.419,.158,.08,0x27282b,j*s*.22,0,j*.16,'round')
 box(x+j*.724,.759,z+s*2.474,.374,.081,.038,lens,j*s*.22,0,j*.16,'round')
 box(x+j*.748,.505,z+s*2.427,.191,.051,.035,0xab9e75)
 }
 if(van)for(const j of [-1,1])for(const offset of [.645,.866]){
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
