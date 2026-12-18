import * as T from 'three'
import {footprints,terrain} from './terrain'
import {daylight} from './lighting'
export function world(scene:T.Scene,env:T.Texture){
 terrain(scene);footprints(scene)
 const sun=daylight(scene,env)
 return {update:(pos:T.Vector3,q:number)=>sun(pos,q)}
}
