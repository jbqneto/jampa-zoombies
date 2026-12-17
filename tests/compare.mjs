import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
	channel: "chrome",
	headless: !process.env.DISPLAY,
	args: [
		"--enable-unsafe-swiftshader",
		"--ignore-gpu-blocklist",
		"--window-position=2200,1400",
		"--disable-backgrounding-occluded-windows",
	],
});
try {
	const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
 p.on("pageerror",console.error)
 p.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,750))})
 await p.goto('http://localhost:5173/?compare')
 await p.locator('#loading').waitFor({state:'hidden',timeout:16000})
 await p.waitForTimeout(700)
 await p.screenshot({path:'docs/compare/ours-334.jpg',quality:94})
 await p.click('#play')
 for(const [frame,x,z,yaw,pitch] of [[358,0,343,.02,.025],[376,.32,332,-.89,-.065]]){
 await p.evaluate(args=>window.lookAt(...args),[x,z,yaw,pitch])
 await p.waitForTimeout(360)
 await p.screenshot({path:`docs/compare/ours-${frame}.jpg`,quality:94})
 }
 assert.equal(await p.locator('#view').isVisible(),true)
}finally{await browser.close()}
