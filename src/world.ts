import * as T from 'three'
import {District,frontage,kiosk,lamp,pi,steel} from './architecture'
import {fire,mist,weather} from './effects'
import {wreck} from './wreck'

export function world(scene:T.Scene){
 const b=new District(350)
 scene.add(b)
 const lights=[new T.PointLight(0xff6319,54,10),new T.PointLight(0xffb354,18,8),new T.PointLight(0xffce81,61,13)]
 scene.add(...lights)
 const base=327
 for(let j=-1;j<5;j++){
 const z=base+12+j*16
 frontage(b,-8.7,z,15.88,j===0?8:4+(j+3)%4,['PADARIA','HIT CABO BRANCO','60 SABORES','JARDIM CABO BRANCO','HOTEL','SUL'][j+1])
 kiosk(b,9.43,z-1,j===0?'TROPICAL BAR':'ILHA  0'+(j+4))
 for(const s of [-1,1])lamp(b,s*5.81,z-3,j===1&&s===1)
 b.wire([[-8,10,z],[-.4,8,z+1],[7,10,z]],.022)
 b.wire([[-8,9,z-2],[1,7.8,z],[7,9.6,z]],.015)
 for(const s of [-1,1])for(let i=0;i<8;i++){
 b.box(s*5.56,.084,z-7+i*2,.24,.188,1.982,0x999999,0,0,0,'wall')
 b.box(s*6.92,.062,z-7+i*2,2.48,.13,1.99,0x847f77,0,0,0,'wall')
 }
 mist(b,z)
 }
 for(const [x,z] of [[3.48,336],[-3.4,359],[3.1,383]]){
 wreck(b,x,z);fire(b,x,.77,z-1.5)
 }
 wreck(b,-3.96,337,true)
 wreck(b,3.8,365,true)
 for(const [x,z] of [[-3.4,350],[3.5,351],[2,374],[-4,329]]){
 b.prop('concrete_road_barrier_02',x,z,3.42,.12)
 b.block(x,z,3.42,.8,1)
 for(let j=0;j<7;j++)b.box(x-1.25+j*.413,.71,z-.41,.17,.36,.065,0xe6a43b,.12,0,-.52)
 }
 for(let i=0;i<21;i++){
 const x=(i%2?1:-1)*5.09,z=331+i*2.73
 b.prop(['wooden_crate_01','barrel_03','old_military_crate'][i%3],x,z,1.03,i*.75)
 b.block(x,z,.83,.83,.9)
 for(let j=0;j<3;j++)b.prop('trashbag',x+Math.sin(j)*.42,z-.86-j*.41,.69+j*.09,j)
 }
 for(let i=0;i<80;i++)b.box(Math.sin(i*81)*5,.04,331+i*.47,.11+i%6*.062,.071,.18,steel,i,0,.14,'rust')
 b.finish()
 scene.fog=new T.FogExp2(0x687d96,.032)
 const rain=weather(scene)
 scene.add(new T.HemisphereLight(0xc8dfff,0x5c5361,.44))
 const sun=new T.DirectionalLight(0xb9d8ff,1.17)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(1024)
 Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:90})
 sun.shadow.normalBias=.021;sun.shadow.bias=-.0002
 sun.position.set(13,28,360);sun.target.position.set(0,0,340);scene.add(sun,sun.target)
 return {
 covers:b.covers,
 update(t:number,q:number){
 rain(q)
 lights[0].position.set(3.43,2.09,334.15)
 lights[0].intensity=72+12*Math.sin(t*21)+7*Math.cos(t*33)
 lights[1].position.set(-3.42,2,357)
 lights[2].position.set(-4.22,5.45,335.5)
 }
 }
}
