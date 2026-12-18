import * as T from 'three'
import {canvas,texture} from './assets'
export function paving(night:boolean){
 const c=canvas(1024,1024)
 c.fillStyle='#817b71';c.fillRect(0,0,1024,1024)
 const n=night?96:32
 const size=1024/n
 for(let j=0;j<n;j++)for(let i=-1;i<n;i++){
 const wave=Math.cos(i*Math.PI*4/n+1.6*Math.sin(j*Math.PI*4/n))
 const light=night?(wave<-.34?22:78):j%12<2?49:72
 c.fillStyle=`hsl(${j%12<2&&!night?9:33} ${j%12<2&&!night?28:12}% ${light+Math.random()*14}%)`
 c.fillRect((i+(night?0:j%2*.5))*size,j*size,size-1,size-1)
 }
 const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:night?.24:.8})
}
