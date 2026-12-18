import * as T from 'three'
export function daylight(scene:T.Scene,env:T.Texture){
 scene.background=scene.environment=env
 scene.backgroundIntensity=.45;scene.environmentIntensity=.53
 scene.fog=new T.FogExp2(0xc9dcec,.0037)
 const sun=new T.DirectionalLight(0xffdfae,2.38)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:300})
 sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.038;sun.shadow.bias=-.00015;sun.shadow.autoUpdate=false
 scene.add(sun,sun.target)
 return (pos:T.Vector3,q:number)=>{
 const size=[1024,1536,2048][q]
 if(sun.target.position.distanceTo(pos)>9||sun.shadow.mapSize.x!==size||!sun.shadow.map){
 if(sun.shadow.mapSize.x!==size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.setScalar(size)}
 sun.target.position.copy(pos);sun.target.position.y=0
 sun.position.copy(sun.target.position).add(new T.Vector3(-76,84,54))
 sun.shadow.needsUpdate=true
 }
 }
}
