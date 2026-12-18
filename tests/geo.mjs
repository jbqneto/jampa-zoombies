import {chromium} from 'playwright'
import {pair} from '../scripts/pair.mjs'
const browser=await chromium.launch({channel:'chrome',headless:!process.env.DISPLAY,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--window-position=2200,1400','--disable-backgrounding-occluded-windows']})
const top='references/ref-map-cabo-branco.jpg'
const photo='references/commons/commons-orla-tambau-cabo-branco.jpg'
const cameras={
 trio:['references/nano-banana/03-zombies-sheet.jpg',-10.6,1.58,24,0,-.091],
 face:['references/nano-banana/08-zombie-closeup.jpg',-11.78,1.6,20.23,0,-.049],
 props:['references/nano-banana/05-props-sheet.jpg',-6,1.8,25,-.68,-.12],
 coast:['references/nano-banana/06-vista-cliff-beach.jpg',123,.24,66,2.37,-.08],
 hero:['references/nano-banana/01-hero-fps.jpg',-11.14,1.65,25,-.168,-.035],
 boardwalk:['references/nano-banana/02-promenade-kiosks.jpg',-1,1.7,23,-.04,-.035],
 grid:[top,-16,1.66,0,0,0,true],
 block:[photo,-36,16,-32,2.71,-.32],
 bakery:[photo,-32,1.74,-92,-1.81,.068],
 tororo:[photo,-6,1.73,2,2.03,.095], 
 avenue:[photo,-23,1.7,-48,2.86,.025],
 promenade:[photo,-3,1.72,-12,.14,.035],
 stop:[photo,-29,1.7,-131,-1.05,.05],
 seafront:['references/commons/commons-orla-joao-pessoa.jpg',163,13,229,-.62,-.13],
}
try{
const p=await browser.newPage()
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,320))})
await p.goto(`http://localhost:5173/?compare${process.env.NIGHT?'&mode=night':''}`)
await p.locator('#loading').waitFor({state:'hidden',timeout:16000})
for(const key of process.argv.slice(2)){
 const [ref,...pose]=cameras[key]
 const flat=key==='grid'
 await p.setViewportSize(flat?{width:576,height:1280}:{width:1280,height:800})
 await p.evaluate(args=>window.lookAt(...args),pose)
 await p.evaluate(key=>window.showcase?.(key),key)
 await p.waitForTimeout(520)
 const path=`docs/compare/ours-${key}.jpg`
 await p.screenshot({path,quality:94})
 pair(key,ref,path,flat?840:470)
}
}finally{await browser.close()}
