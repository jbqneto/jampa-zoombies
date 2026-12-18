import { launch, open } from "./session.mjs";
import assert from "node:assert/strict";
const browser = await launch();
try {
	const page = await open(browser, false);
	await page.click("#options");
	await page.selectOption("#difficulty", "0");
	await page.click("#close");
	await page.click("#play");
	await page.mouse.down();
	let lastWave = 0,
		check = 0;
	const start = Date.now();
	while (Date.now() - start < 100000) {
		const s = await page.evaluate(() => window.snapshot());
		if (s.wave !== lastWave) {
			console.log("Wave", s.wave, s.hp, s.kills);
			lastWave = s.wave;
		}
		if (s.ended) break;
		if (Date.now() > check) {
			console.log(
				JSON.stringify({
					active: s.active,
					hp: s.hp,
					kills: s.kills,
					frames: s.frames,
					enemies: s.enemies,
					ammo: s.ammo,
					reserve: s.reserve,
				}),
			);
			check = Date.now() + 5000;
		}
		if (!s.active) throw Error("Perdeu o foco");
		const [x, y, z] = s.pos;
		const dist = ([a, , b]) => Math.hypot(a - x, b - z);
		const target = s.enemies.sort((a, b) => dist(a) - dist(b))[0];
		if (!target || dist(target) > 11) {
			await page.mouse.up();
			if (s.ammo[0] < 20 && !s.reload) await page.keyboard.press("r");
			await page.waitForTimeout(140);
			continue;
		}
		const yaw = Math.atan2(target[0] - x, z - target[2]) - s.yaw;
		const movementX = Math.atan2(Math.sin(yaw), Math.cos(yaw)) / 0.0025;
		const movementY =
			(s.pitch - Math.atan2(target[1] + 1.33 - y, dist(target))) / 0.0025;
		await page.evaluate(
			(args) => window.dispatchEvent(new MouseEvent("mousemove", args)),
			{ movementX, movementY },
		);
		await page.mouse.down();
		await page.waitForTimeout(99);
	}
	await page.mouse.up();
	const s = await page.evaluate(() => window.snapshot());
	console.log("Final", s.hp, s.kills, s.wave, s.score);
	assert.equal(s.kills, 24);
	assert.match(await page.textContent("#result"), /ORLA SEGURA/);
} finally {
	await browser.close();
}
