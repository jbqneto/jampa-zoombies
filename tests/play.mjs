import { launch, open } from "./session.mjs";
import { pair } from "../scripts/pair.mjs";
import assert from "node:assert/strict";
const browser = await launch();
async function play(mobile) {
	const page = await open(browser, mobile);
	const state = () => page.evaluate(() => window.snapshot());
	const action = (key, id) =>
		mobile ? page.tap(`#${id}`) : page.keyboard.press(key);
	if (mobile) {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.locator("#rotate").waitFor();
		await page.setViewportSize({ width: 844, height: 390 });
		await page.locator("#rotate").waitFor({ state: "hidden" });
	}
	await page.click("#options");
	await page.selectOption("#difficulty", "2");
	await page.click("#close");
	await page[mobile ? "tap" : "click"]("#play");
	await page.waitForTimeout(300);
	const name = mobile ? "touch" : "hud";
	const shot = async (id, ref) => {
		const path = `docs/compare/ours-${id}.jpg`;
		await page.screenshot({ path, quality: 94 });
		pair(id, `references/${ref}.jpg`, path, 470);
	};
	await shot(name, "nano-banana/07-hud-ui");
	console.log(name, await state());
	await action("q", "swap");
	await page.waitForFunction(
		() => window.snapshot().index === 1 && !window.snapshot().change,
	);
	if (mobile) await page.tap("#fire");
	else {
		await page.mouse.down();
		await page.mouse.up();
	}
	await page.waitForFunction(() => window.snapshot().ammo[1] === 14);
	await action("r", "reload");
	await page.waitForFunction(() => window.snapshot().reload > 0);
	if (!mobile) await shot("pistol", "nano-banana/04-weapons-fps");
	await page.waitForFunction(() => window.snapshot().ammo[1] === 15);
	await action("q", "swap");
	await page.waitForFunction(
		() => window.snapshot().index === 0 && !window.snapshot().change,
	);
	if (mobile) {
		await page.tap("#aim");
		await page.waitForFunction(() => window.snapshot().aim);
		await page.tap("#aim");
	} else {
		await page.mouse.down({ button: "right" });
		await page.waitForFunction(() => window.snapshot().aim);
		await page.mouse.up({ button: "right" });
	}
	await page.evaluate(() =>
		document.getElementById("fire").addEventListener("pointerdown", (e) => {
			window.finger = e.pointerId;
		}),
	);
	const point = await page.locator("#fire").boundingBox();
	const cdp = await page.context().newCDPSession(page);
	const press = (down) =>
		mobile
			? cdp.send("Input.dispatchTouchEvent", {
					type: down ? "touchStart" : "touchEnd",
					touchPoints: down
						? [{ x: point.x + point.width / 2, y: point.y + point.height / 2 }]
						: [],
				})
			: down
				? page.mouse.down()
				: page.mouse.up();
	await press(true);
	for (let i = 0; i < 200; i++) {
		const s = await state();
		if (!s.enemies.length || s.ended || s.wave > 1) break;
		const [x, y, z] = s.pos;
		const dist = ([a, , b]) => Math.hypot(a - x, b - z);
		const target = s.enemies.sort((a, b) => dist(a) - dist(b))[0];
		const yaw = Math.atan2(target[0] - x, z - target[2]) - s.yaw;
		const dx = Math.atan2(Math.sin(yaw), Math.cos(yaw)) / 0.0025,
			dy = (s.pitch - Math.atan2(target[1] + 1.31 - y, dist(target))) / 0.0025;
		if (mobile) {
			await page.evaluate(
				([dx, dy, x, y]) => {
					const fire = document.getElementById("fire");
					window.aimX = (window.aimX ?? x) + dx / 1.8;
					window.aimY = (window.aimY ?? y) + dy / 1.8;
					fire.dispatchEvent(
						new PointerEvent("pointermove", {
							pointerId: window.finger,
							bubbles: true,
							clientX: window.aimX,
							clientY: window.aimY,
						}),
					);
				},
				[dx, dy, point.x + point.width / 2, point.y + point.height / 2],
			);
		} else
			await page.evaluate(
				([movementX, movementY]) =>
					window.dispatchEvent(
						new MouseEvent("mousemove", { movementX, movementY }),
					),
				[dx, dy],
			);
		await page.waitForTimeout(86);
	}
	await press(false);
	console.log("after shots", await state());
	assert((await state()).kills >= 5);
	if (!mobile) await shot("interval", "ref-black-rain-nextwave");
	await page.waitForFunction(() => window.snapshot().wave === 2);
	await page.waitForFunction(() => window.snapshot().ended, null, {
		timeout: 50000,
	});
	assert.equal((await state()).hp, 0);
	await page[mobile ? "tap" : "click"]("#play");
	await page.waitForFunction(
		() => window.snapshot().hp === 100 && window.snapshot().active,
	);
	await page.close();
	console.log(name, "passed");
}
try {
	if (!process.argv.includes("touch")) await play(false);
	if (!process.argv.includes("desktop")) await play(true);
} finally {
	await browser.close();
}
