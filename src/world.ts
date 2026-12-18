import {street} from './street'
import {ocean} from './ocean'
import {vegetation} from './vegetation'
import {kiosks} from './kiosks'
import {architecture} from './buildings'
import * as T from 'three'
import {footprints,terrain} from './terrain'
import {daylight} from './lighting'
export function world(scene:T.Scene,env:T.Texture){
 terrain(scene);footprints(scene)
 architecture(scene,false)
 kiosks(scene,false)
 ocean(scene,false);vegetation(scene,false)
 street(scene,false)
 const sun=daylight(scene,env)
 return {update:(pos:T.Vector3,q:number)=>sun(pos,q)}
}
