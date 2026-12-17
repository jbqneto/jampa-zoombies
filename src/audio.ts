let context:AudioContext|undefined
let noise:AudioBuffer
export function mute(){context?.suspend()}
export function listen(enabled:boolean){
 if(!enabled)return mute()
 if(!window.AudioContext)return
 if(!context){
 const c=new AudioContext()
 context=c
 const compressor=c.createDynamicsCompressor()
 compressor.connect(c.destination)
 noise=c.createBuffer(1,c.sampleRate*7,c.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 for(const [hz,level,rate] of [[420,.103,.137],[1150,.043,.164],[6200,.026,.13]]){
 const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),lfo=c.createOscillator(),depth=c.createGain()
 source.buffer=noise;source.loop=true;filter.frequency.value=hz;filter.Q.value=-4
 gain.gain.value=level;depth.gain.value=level*(hz>2000?.14:.73)
 lfo.frequency.value=rate;lfo.connect(depth).connect(gain.gain)
 source.connect(filter).connect(gain).connect(compressor)
 source.start();lfo.start()
 }
 }
 context.resume()
}
type Cue='rifle'|'pistol'|'growl'|'step'|'reload'|'thunder'|'hit'|'pickup'|'hurt'
export function cue(name:Cue,volume=1){
 const c=context
 if(!c||c.state!=='running')return
 function pulse(duration:number,hz:number,level:number,delay=0,tone=0){
 if(!c)return
 const when=c.currentTime+delay
 const src=tone?c.createOscillator():c.createBufferSource()
 if(src instanceof OscillatorNode){
 src.type='sawtooth';src.frequency.setValueAtTime(tone,when)
 src.frequency.exponentialRampToValueAtTime(tone*.42,when+duration)
 }else src.buffer=noise
 const filter=c.createBiquadFilter(),amp=c.createGain()
 filter.frequency.setValueAtTime(hz,when)
 filter.frequency.exponentialRampToValueAtTime(hz*.31,when+duration)
 amp.gain.setValueAtTime(.00001,when)
 amp.gain.linearRampToValueAtTime(level*volume,when+Math.min(.11,duration*.08))
 amp.gain.exponentialRampToValueAtTime(.00001,when+duration)
 src.connect(filter).connect(amp).connect(c.destination);src.start(when);src.stop(when+duration)
 }
 switch(name){
 case 'rifle':case 'pistol':
 pulse(.105,name==='rifle'?7500:4200,.58);pulse(.42,580,.91);pulse(.19,240,.3,0,name==='rifle'?146:112);pulse(.35,1850,.11,.08);break
 case 'growl':pulse(1.13,580,.23,0,119+Math.random()*29);pulse(.89,380,.31,.06,88);pulse(.74,820,.2,.08);break
 case 'step':pulse(.18,430,.41);pulse(.16,3300,.049,.043);break
 case 'reload':for(const d of [0,.38,.77,.91])pulse(.107,3340,.25,d);break
 case 'thunder':for(const d of [0,.27,.68,1.3])pulse(2.8,280-d*66,.81,d);break
 case 'hit':pulse(.12,1680,.42);pulse(.065,1440,.14,0,960);break
 case 'hurt':pulse(.3,430,.68);pulse(.4,380,.33,0,160);break
 case 'pickup':pulse(.16,1510,.074,0,720);pulse(.22,1630,.07,.07,980)
 }
}
