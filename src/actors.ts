import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {models} from './assets'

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
 action.play()
 return {body,mixer}
}
export function armory(env:T.Texture){
 const arms=new T.Scene(),eye=new T.PerspectiveCamera(54,1,.012,8)
 arms.environment=env;arms.environmentIntensity=.43
 const key=new T.DirectionalLight(0xbfdfff,2.1),rim=new T.DirectionalLight(0xff9541,1.1)
 key.position.set(.9,1,.25);rim.position.set(-1,.11,-.62)
 arms.add(key,rim,new T.HemisphereLight(0xcfdfff,0x646476,.47))
 const rifle=models.m4a1.scene
 rifle.scale.setScalar(.5)
 arms.add(rifle)
 const optic=new T.Group()
 for(let i=0;i<5;i++){
 const lens=new T.Mesh(new T.CylinderGeometry(.053,.053,.019,32,1,true),new T.MeshStandardMaterial({color:i%2?0x383945:0x191d21,roughness:.43,metalness:.63,side:T.DoubleSide}))
 lens.rotation.x=Math.PI/2;lens.position.z=i*.019;optic.add(lens)
 }
 const mount=new T.Mesh(new T.BoxGeometry(.091,.077,.14),new T.MeshStandardMaterial({color:0x252730}))
 mount.position.set(0,-.076,.042);optic.add(mount)
 optic.position.set(0,.255,.008)
 rifle.add(optic)
 return {arms,eye,update(t:number,aspect:number){
 eye.aspect=aspect;eye.updateProjectionMatrix()
 rifle.position.set(.129,-.217+Math.sin(t*1.77)*.0019,-.368)
 rifle.rotation.set(.034,.12,-.042)
 }}
}
