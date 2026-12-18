import {street} from './street'
import {ocean} from './ocean'
import {vegetation} from './vegetation'
import {kiosks} from './kiosks'
import {architecture} from './buildings'
import type * as T from 'three'
import {footprints,terrain} from './terrain'
import {daylight} from './lighting'
import {navigation,obstacles} from './navigation'

export function world(scene:T.Scene,env:T.Texture){
 const night=false
 terrain(scene,night);footprints(scene)
 const facades=architecture(scene,night)
 const zones=[...kiosks(scene,night),...vegetation(scene,night),...street(scene,night)]
 ocean(scene,night)
 const sun=daylight(scene,env)
 const nav=navigation(obstacles(zones))
 return {nav,update:(pos:T.Vector3,q:number,flat=false)=>{
 sun(pos,q)
 const range=flat?Infinity:[90,145,225][q]
 for(const b of zones)b.visible=Math.abs(b.center-pos.z)<range
 for(const b of facades)b.visible=Math.abs(b.center-pos.z)<range+32
 }}
}
