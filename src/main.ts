import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-900.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
import * as T from 'three'
import {load} from './assets'
import {clock,pipeline} from './atmosphere'
import {world} from './world'
import {armory,infected} from './actors'
import {el,settings,controls} from './controls'

async function start(){
 const renderer=new T.WebGLRenderer({canvas:el('view'),powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.045,300)
 const env=await load(renderer,value=>el('bar').style.width=value*95+'%')
 scene.environment=env;scene.environmentIntensity=.15
 scene.background=env;scene.backgroundIntensity=.018
 const sky=new T.Mesh(new T.SphereGeometry(195,40,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{clouds:{value:env}},vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D clouds;varying vec3 dir;void main(){
 vec3 d=normalize(dir);vec2 uv=vec2(atan(d.z,d.x)*.15915+.5,asin(d.y)*.31831+.5);
 float l=texture2D(clouds,uv).r;
 float light=exp(-length(d-vec3(.035,.19,.98))*6.);
 vec3 sky=vec3(.071,.098,.147)*(min(1.7,l*.095)+.07+light*6.2);
 gl_FragColor=vec4(sky,1.);
 }`}))
 sky.renderOrder=-2;scene.add(sky)
 await document.fonts.load('700 90px "Barlow Condensed"')
 const level=world(scene),draw=pipeline(renderer,scene)
 const gun=armory(env)
 const units=[infected(scene,1.14,331.87),infected(scene,-1.47,335.5),infected(scene,.12,342.5)]
 const input=controls(()=>{
 camera.aspect=innerWidth/innerHeight
 const scale=Math.min(devicePixelRatio,[940,1376,1920][settings.quality]/innerWidth)
 renderer.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale),false)
 camera.updateProjectionMatrix()
 })
 let yaw=0,pitch=.033,t=0,last=0,next=0
 camera.position.set(0,1.59,327)
 if(import.meta.env.DEV&&location.search.includes("compare"))Object.assign(window,{lookAt:(x:number,z:number,a:number,v:number)=>{camera.position.set(x,1.59,z);yaw=a;pitch=v}})
 
 function frame(now:number){
 requestAnimationFrame(frame)
 if(now<next-1||document.hidden)return
 const interval=1000/settings.fps
 next=Math.max(next+interval,now+interval*.5)
 const dt=Math.min(.09,(now-last)/1000);last=now;t+=dt
 if(input.active){
 const move=input.read()
 yaw+=move.yaw;pitch=T.MathUtils.clamp(pitch-move.pitch,-1.34,1.34)
 const distance=dt*(move.run?6.6:4.15)/Math.max(1,Math.hypot(move.forward,move.right))
 camera.position.z+=(move.forward*Math.cos(yaw)-move.right*Math.sin(yaw))*distance
 camera.position.x+=(-move.forward*Math.sin(yaw)-move.right*Math.cos(yaw))*distance
 }
 camera.rotation.set(pitch,Math.PI-yaw,0,'YXZ')
 for(const u of units){u.animate('walk',dt,t)}
 sky.position.copy(camera.position);clock.value=t;level.update(t,settings.quality)
 gun.update(t,camera.aspect,dt,{index:0,aim:false,kick:0,reload:0,flash:0,sway:0,change:0},0);draw(camera,gun.arms,gun.eye,settings.quality)
 el('loading').hidden=true
 }
 requestAnimationFrame(frame)
}
start().catch(e=>{el('loading').textContent=String(e);console.error(e)})
