import {clock} from './atmosphere'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-900.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
import * as T from 'three'
import {load} from './assets'
import {world} from './world'
import {el,controls,settings} from './controls'
import {east} from './map'

async function start(){
 const params=new URLSearchParams(location.search)
 const night=false
 document.body.classList.toggle('day',!night)
 const renderer=new T.WebGLRenderer({canvas:el('view'),powerPreference:'high-performance',antialias:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.1,1800)
 const env=await load(renderer,value=>el('bar').style.width=value*95+'%',night)
 await document.fonts.load('700 90px "Barlow Condensed"')
 const level=world(scene,env)
 const input=controls(()=>{
 camera.aspect=innerWidth/innerHeight
 const scale=Math.min(devicePixelRatio,[940,1376,1920][settings.quality]/innerWidth)
 renderer.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale),false)
 camera.updateProjectionMatrix()
 })
 let yaw=0,pitch=0,last=0,next=0
 camera.position.set(east(25),1.65,25)
 const plan=new T.OrthographicCamera(-155,155,345,-345,1,1600)
 plan.position.set(-74,500,72);plan.rotation.x=-Math.PI/2
 let flat=false
 if(import.meta.env.DEV&&params.has('compare')){
 document.body.classList.add('review')
 Object.assign(window,{lookAt:(x:number,y:number,z:number,a:number,v:number,overhead=false)=>{
 camera.position.set(x,y,z);yaw=a;pitch=v;flat=overhead
 scene.fog=flat?null:new T.FogExp2(0xc9dcec,.0037)
 }})
 }
 function frame(now:number){
 requestAnimationFrame(frame)
 if(now<next-1||document.hidden)return
 const interval=1000/settings.fps
 next=Math.max(next+interval,now+interval*.5)
 const dt=Math.min(.09,(now-last)/1000);last=now
 clock.value+=dt
 if(input.active){
 const move=input.read()
 yaw+=move.yaw;pitch=T.MathUtils.clamp(pitch-move.pitch,-1.34,1.34)
 const distance=dt*(move.run?6.6:4.15)/Math.max(1,Math.hypot(move.forward,move.right))
 camera.position.z-=(move.forward*Math.cos(yaw)-move.right*Math.sin(yaw))*distance
 camera.position.x+=(move.forward*Math.sin(yaw)+move.right*Math.cos(yaw))*distance
 }
 camera.rotation.set(pitch,-yaw,0,'YXZ')
 level.update(camera.position,settings.quality)
 renderer.render(scene,flat?plan:camera)
 el('loading').hidden=true
 }
 requestAnimationFrame(frame)
}
start().catch(e=>{el('loading').textContent=String(e);console.error(e)})
