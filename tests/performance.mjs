import {launch,open} from './session.mjs'
import {writeFileSync} from 'node:fs'
const browser=await launch()
const measurements=[]
try{
for(const mode of process.argv.length>2?process.argv.slice(2):['night','day'])for(const mobile of [false,true]){
 const page=await open(browser,mobile,mode,1920)
 for(const preset of [0,1,2]){
 await page.click('#options')
 await page.selectOption('#quality',String(preset))
 await page.click('#close')
 await page.waitForTimeout(1100)
 await page.click('#play')
 await page.waitForTimeout(530)
 const result=await page.evaluate(async()=>{
 const canvas=document.querySelector('#view')
 const gl=canvas.getContext('webgl2')
 const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 const first=window.snapshot(),t=performance.now()
 await new Promise(resolve=>setTimeout(resolve,3600))
 const last=window.snapshot(),elapsed=performance.now()-t
 return {gpu,width:canvas.width,height:canvas.height,frames:last.frames-first.frames,ms:Math.round(elapsed),fps:Math.round(10000*(last.frames-first.frames)/elapsed)/10,active:last.active}
 })
 console.log(mode,mobile,preset,result.fps,result.active)
 measurements.push({mode,mobile,preset,...result})
 writeFileSync('docs/compare/performance.json',JSON.stringify(measurements,null,2))
 if(preset===2)break
 await page.keyboard.press('Escape')
 await page.reload({waitUntil:'domcontentloaded'})
 await page.locator('#loading').waitFor({state:'hidden',timeout:45000})
 }
 await page.close()
}
}finally{await browser.close()}
