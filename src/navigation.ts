import * as T from 'three'
import {east,streets} from './map'
import type {Cover} from './architecture'

export const startZ=292,endZ=865
export function inside(x:number,z:number){
 const u=x-east(z)
 return z>startZ&&z<endZ&&u<35&&(u> -8.12||u> -40&&streets.some(([k])=>Math.abs(k-z)<4.2))
}

// Campo de distância compartilhado por todos os infectados. Só é recalculado
// quando o jogador troca de célula, com vizinhos diagonais sem cortar quinas.
export function navigation(covers:Cover[]){
 const width=329,height=1152,n=width*height
 const solid=new Uint8Array(n),distance=new Int32Array(n),queue=new Int32Array(n)
 const cell=(x:number,z:number)=>Math.round((z-291)*2)*width+Math.round((x+44)*2)
 const xOf=(i:number)=>i%width*.5-44,zOf=(i:number)=>Math.floor(i/width)*.5+291
 const rows=Array.from({length:height},()=>[] as Cover[])
 const row=(z:number)=>rows[Math.round((z-291)*2)]||[]
 for(const c of covers){
 for(let k=Math.floor((c.z-c.d/2-292)*2);k<=Math.ceil((c.z+c.d/2-290)*2);k++)rows[k]?.push(c)
 }
 function free(x:number,z:number,r=.285){
 if(!inside(x,z))return false
 for(const c of row(z))if(Math.abs(c.x-x)<c.w*.5+r&&Math.abs(c.z-z)<c.d*.5+r)return false
 return true
 }
 for(let i=0;i<n;i++)if(!free(xOf(i),zOf(i),.38))solid[i]=1
 let last=-1
 const neighbors=[-1,1,-width,width]
 function refresh(pos:T.Vector3){
 const root=cell(pos.x,pos.z)
 if(last===root)return
 last=root;distance.fill(-1);distance[root]=0
 let head=0,tail=1;queue[0]=root
 while(head<tail){
 const cur=queue[head++]
 for(const d of neighbors){
 const i=cur+d
 if(!solid[i]&&distance[i]===-1){
 distance[i]=distance[cur]+1;queue[tail++]=i
 }
 }
 }
 }
 const target=new T.Vector3(),scratch=new T.Vector3()
 function path(p:T.Vector3,goal:T.Vector3){
 const id=cell(p.x,p.z)
 let best=Infinity,index=id
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
 const i=id+a+b*width
 if(distance[i]<0||solid[i]||a&&b&&(solid[id+a]||solid[id+b*width]))continue
 const score=distance[i]+.001*Math.hypot(xOf(i)-goal.x,zOf(i)-goal.z)
 if(score<best){best=score;index=i}
 }
 return target.set(xOf(index),0,zOf(index))
 }
 function move(p:T.Vector3,dx:number,dz:number){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18))
 for(let i=0;i<steps;i++){
 if(free(p.x+dx/steps,p.z))p.x+=dx/steps
 if(free(p.x,p.z+dz/steps))p.z+=dz/steps
 }
 }
 const boxes=covers.map(c=>new T.Box3(new T.Vector3(c.x-c.w/2,-1,c.z-c.d/2),new T.Vector3(c.x+c.w/2,c.h,c.z+c.d/2)))
 function obstruction(ray:T.Ray,limit:number){
 for(const box of boxes){
 if(box.min.z>ray.origin.z+limit||box.max.z<ray.origin.z-limit)continue
 if(ray.intersectBox(box,scratch))limit=Math.min(limit,scratch.distanceTo(ray.origin))
 }
 return limit
 }
 return {free,refresh,move,path,obstruction,reachable:(x:number,z:number)=>distance[cell(x,z)]>0}
}
