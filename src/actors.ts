import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {models,surfaces} from './assets'

export function infected(scene:T.Scene,x:number,z:number){
 const model=models.city
 const body=clone(model.scene)
 const bounds=new T.Box3().setFromObject(body,true)
 const size=bounds.getSize(new T.Vector3())
 body.scale.multiplyScalar(1.86/size.y)
 body.position.set(x,-bounds.min.y*1.86/size.y,z)
 body.rotation.y=Math.PI
 body.traverse(m=>{if(m instanceof T.Mesh){m.castShadow=true;m.frustumCulled=false}})
 scene.add(body)
 const mixer=new T.AnimationMixer(body)
 const action=mixer.clipAction(model.animations.find(a=>a.name==='walk') as T.AnimationClip)
 action.play();action.time=Math.abs(x)
 body.traverse(o=>{if(o instanceof T.SkinnedMesh){o.material=o.material.clone();o.material.color.multiplyScalar(1.43)}})
 const upper=['UpperArmL','UpperArmR'].map(name=>body.getObjectByName(name))
 const q=new T.Quaternion(),axis=new T.Vector3(),hand=new T.Vector3()
 function stagger(t:number){
 body.updateMatrixWorld()
 upper.forEach((arm,j)=>{
 if(!arm?.parent)return
 const forearm=arm.children[0]
 if(!forearm)return
 axis.copy(forearm.position).normalize().applyQuaternion(arm.quaternion)
 arm.parent.getWorldQuaternion(q).invert()
 hand.set(j?-.23:.28,-.85,.29+.32*Math.sin(2*t+j*2+x)).normalize().applyQuaternion(body.quaternion).applyQuaternion(q)
 arm.quaternion.premultiply(q.setFromUnitVectors(axis,hand))
 })
 }
 return {body,mixer,stagger}
}
export function armory(env:T.Texture){
 const arms=new T.Scene(),eye=new T.PerspectiveCamera(54,1,.012,8)
 arms.environment=env;arms.environmentIntensity=.75
 const key=new T.DirectionalLight(0xc0e5ff,4.3),rim=new T.DirectionalLight(0x6bb2e4,1.35)
 key.position.set(.9,1,.25);rim.position.set(-1,.11,-.62)
 arms.add(key,rim,new T.HemisphereLight(0xcfdfff,0x646476,.47))
 const rifle=models.m4a1.scene
 rifle.scale.setScalar(.5)
 arms.add(rifle)
 const optic=new T.Group()
 for(let i=0;i<5;i++){
 const lens=new T.Mesh(new T.CylinderGeometry(.053,.053,.019,32,1,true),new T.MeshStandardMaterial({color:i%2?0x343e45:0x191d21,map:surfaces.concrete_wall_004_Diffuse,roughness:.43,metalness:.63,side:T.DoubleSide}))
 lens.rotation.x=Math.PI/2;lens.position.z=i*.019;optic.add(lens)
 }
 const mount=new T.Mesh(new RoundedBoxGeometry(.112,.069,.152,2,.014),new T.MeshStandardMaterial({color:0x525e68,map:surfaces.concrete_wall_004_Diffuse,metalness:.63,roughness:.48}))
 mount.position.set(0,-.076,.042);optic.add(mount)
 optic.position.set(0,.255,.008)
 rifle.add(optic)
 for(let i=-1;i<=1;i++){
 const screw=new T.Mesh(new T.CylinderGeometry(.008,.008,.007,8),new T.MeshStandardMaterial({color:0x808996,roughness:.37,metalness:.7}))
 screw.rotation.x=Math.PI/2;screw.position.set(i*.031,-.072,.12);optic.add(screw)
 }
 const shade=new T.Mesh(new T.BoxGeometry(.066,.017,.007),new T.MeshBasicMaterial({color:0x091319}))
 shade.position.set(0,-.091,.118);optic.add(shade)
 for(let i=-2;i<3;i++){
 const led=new T.Mesh(new T.BoxGeometry(.005,.007,.003),new T.MeshBasicMaterial({color:i===-1?new T.Color(4,.05,0):0x45535e}))
 led.position.set(i*.011,-.091,.123);optic.add(led)
 }
 rifle.traverse(m=>{if(m instanceof T.Mesh&&m.material.name==='arms')m.material.color.setHex(0x86bace)})
 
 const cap=new T.MeshStandardMaterial({color:0x495362,metalness:.65,roughness:.43})
 for(const s of [-1,1]){
 const ring=new T.Mesh(new T.TorusGeometry(.053,.005,8,36),cap)
 ring.position.z=s<0?-.008:.086;optic.add(ring)
 }
 for(let i=0;i<24;i++){
 const a=i/24*Math.PI*2
 const grip=new T.Mesh(new T.BoxGeometry(.007,.005,.033),cap)
 grip.position.set(Math.sin(a)*.053,Math.cos(a)*.053,.054);grip.rotation.z=-a;optic.add(grip)
 }
 for(let j=0;j<7;j++){
 const vent=new T.Mesh(new T.BoxGeometry(.118,.008,.006),cap)
 vent.position.set(0,-.071,.009+j*.012);optic.add(vent)
 }
 for(const s of [-1,1]){
 const wheel=new T.Mesh(new T.CylinderGeometry(.018,.018,.018,18),cap)
 wheel.rotation.z=Math.PI/2;wheel.position.set(s*.055,.002,.013);optic.add(wheel)
 }
 const glass=new T.Mesh(new T.CircleGeometry(.051,32),new T.MeshBasicMaterial({transparent:true,opacity:.12,color:0x137794}))
 glass.position.z=.044;optic.add(glass)
 const dot=new T.Mesh(new T.CircleGeometry(.0025),new T.MeshBasicMaterial({color:new T.Color(4,.01,.004)}))
 dot.position.z=.084;optic.add(dot)
 return {arms,eye,update(t:number,aspect:number){
 eye.aspect=aspect;eye.updateProjectionMatrix()
 rifle.position.set(.095,-.182+Math.sin(t*1.77)*.0019,-.368)
 rifle.rotation.set(.032,.146,-.032)
 }}
}
