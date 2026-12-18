import { launch, open } from "./session.mjs";
import assert from "node:assert/strict";

const browser = await launch();
try {
	for (const mobile of [false, true]) {
		const p = await open(browser, mobile, "day");
		const read = () => p.evaluate(() => window.snapshot());
		await p.click("#options");
		if (mobile) {
			await p.focus("#size");
			await p.keyboard.press("End");
		} else {
			await p.locator("#bindings button").first().click();
			await p.keyboard.press("i");
		}
		await p.click("#close");
		await p.reload();
		await p.locator("#loading").waitFor({ state: "hidden" });
		const saved = await p.evaluate(() => JSON.parse(localStorage.jampaZ));
		if (mobile) assert.equal(saved.size, 135);
		else assert.equal(saved.keys[0], "KeyI");
		await p[mobile ? "tap" : "click"]("#play");
		const start = await read();
		if (mobile) {
			const c = await p.context().newCDPSession(p);
			const rect = await p.locator("#stick").boundingBox();
			const finger = {
				id: 1,
				x: rect.x + rect.width / 2,
				y: rect.y + rect.height * 0.19,
			};
			const send = (type, touchPoints) =>
				c.send("Input.dispatchTouchEvent", { type, touchPoints });
			await send("touchStart", [finger]);
			await send("touchStart", [finger, { id: 2, x: 472, y: 145 }]);
			await send("touchMove", [finger, { id: 2, x: 534, y: 145 }]);
			await p.waitForTimeout(770);
			await send("touchEnd", []);
			assert(Math.abs((await read()).yaw - start.yaw) > 0.04);
		} else {
			await p.keyboard.down("i");
			await p.waitForTimeout(770);
			await p.keyboard.up("i");
		}
		assert((await read()).pos[2] < start.pos[2] - 1);
		if (mobile) await p.tap("#pause");
		else await p.keyboard.press("Escape");
		await p.waitForFunction(() => !window.snapshot().active);
		const paused = await read();
		await p.waitForTimeout(240);
		assert.deepEqual((await read()).pos, paused.pos);
		await p.close();
		console.log(
			mobile
				? "Multitoque, tamanho e pausa OK"
				: "Remapeamento, persistência e pausa OK",
		);
	}
} finally {
	await browser.close();
}
