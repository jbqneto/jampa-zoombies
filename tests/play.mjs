import assert from "node:assert/strict";
import { chromium } from "playwright";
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
const errors = [];
async function open(mobile) {
	const page = await browser.newPage({
		viewport: mobile
			? { width: 844, height: 390 }
			: { width: 1280, height: 720 },
		isMobile: mobile,
		hasTouch: mobile,
		deviceScaleFactor: mobile ? 2 : 1,
	});
	page.setDefaultTimeout(12000);
	page.on("pageerror", (e) => errors.push(String(e)));
	page.on("console", (m) => {
		if (m.text().startsWith("Passou")) console.log(m.text());
		if (m.type() === "error") errors.push(m.text());
	});
	await page.goto("http://localhost:5173/?debug");
	await page.waitForFunction(() => window.snapshot?.frames >= 8);
	return page;
}
const snap = (p) =>
	p.evaluate(() => ({ ...window.snapshot, time: performance.now() }));
async function measure(page, target) {
	const a = await snap(page);
	await page.waitForTimeout(3000);
	const b = await snap(page);
	const fps = ((b.frames - a.frames) * 1000) / (b.time - a.time);
	console.log(target, "FPS →", fps.toFixed(1), "posição", b.x, b.z);
	const vx = b.worldX - a.worldX,
		vz = b.z - a.z;
	const [fx, , fz] = a.direction;
	const alignment =
		(vx * fx + vz * fz) / (Math.hypot(vx, vz) * Math.hypot(fx, fz));
	assert(
		alignment > 0.996,
		`Direção da câmera e movimento divergiram: ${alignment}`,
	);
	assert(b.z > a.z + 3 && fps <= target + 2);
}
async function desktop() {
	const p = await open(false);
	await p.click("#play");
	await p.waitForFunction(() => document.pointerLockElement?.id === "view");
	await p.keyboard.down("w");
	await measure(p, 30);
	await p.keyboard.up("w");
	await p.evaluate(() => document.exitPointerLock());
	await p.click("#options");
	await p.selectOption("#fps", "60");
	await p.selectOption("#quality", "2");
	await p.check("#invert");
	await p.click("#bindings button:first-of-type >> nth=0");
	await p.keyboard.press("ArrowUp");
	await p.click("#close");
	await p.reload();
	await p.waitForFunction(() => window.snapshot?.frames >= 8);
	assert(await p.isChecked("#invert"));
	assert.equal(await p.inputValue("#quality"), "2");
	assert.equal(await p.inputValue("#fps"), "60");
	assert.equal(await p.textContent("#bindings button"), "ArrowUp");
	await p.click("#play");
	await p.waitForFunction(() => document.pointerLockElement);
	await p.evaluate(() =>
		window.dispatchEvent(
			new MouseEvent("mousemove", { movementX: 112, movementY: 20 }),
		),
	);
	await p.keyboard.down("ArrowUp");
	await p.keyboard.press("Space");
	await p.waitForFunction(() => window.snapshot.alt > 0.2);
	assert((await snap(p)).pitch > 0.07);
	await measure(p, 60);
	await p.waitForFunction(() =>
		document.querySelector("#progress").textContent.includes("1 / 7"),
	);
	await p.keyboard.up("ArrowUp");
	await p.evaluate(() => document.exitPointerLock());
	await p.click("#options");
	await p.click("#reset");
	await p.click("#close");
	if (process.env.ROUTE) {
		await p.click("#play");
		await p.waitForFunction(() => document.pointerLockElement);
		await p.keyboard.down("w");
		await p.keyboard.down("Shift");
		await p.evaluate(async () => {
			const { east } = await import("/src/map.ts");
			for (const [u, v] of [
				[11, 388],
				[10, 439],
				[32, 440],
				[10, 440],
				[10, 520],
				[-4, 520],
				[10, 520],
				[10, 598],
				[10, 690],
				[12, 806],
				[10, 864],
			]) {
				const start = performance.now();
				while (true) {
					const { x, z, yaw } = window.snapshot;
					if (Math.hypot(u - x, v - z) < 1.05) {
						console.log("Passou", u, v);
						break;
					}
					if (performance.now() - start > 21000)
						throw Error(JSON.stringify({ u, v, x, z }));
					const angle = Math.atan2(x + east(z) - u - east(v), v - z);
					window.dispatchEvent(
						new MouseEvent("mousemove", {
							movementX: Math.round((angle - yaw) / 0.0025),
						}),
					);
					await new Promise((resolve) => setTimeout(resolve, 115));
				}
			}
		});
		console.log("Rota", await p.textContent("#progress"));
		assert.match(await p.textContent("#progress"), /7 \/ 7/);
	}
	await p.close();
}
async function mobile() {
	const p = await open(true);
	await p.setViewportSize({ width: 390, height: 844 });
	await p.waitForSelector("#rotate");
	await p.setViewportSize({ width: 844, height: 390 });
	await p.waitForSelector("#rotate", { state: "hidden" });
	await p.tap("#options");
	const values = {
		side: 8,
		bottom: 13,
		opacity: 88,
		size: 109,
		sensitivity: 130,
	};
	await p.evaluate((values) => {
		for (const [k, v] of Object.entries(values)) {
			const el = document.getElementById(k);
			el.value = v;
			el.dispatchEvent(new Event("input", { bubbles: true }));
		}
	}, values);
	await p.tap("#close");
	await p.reload();
	await p.waitForFunction(() => window.snapshot?.frames >= 6);
	for (const [k, v] of Object.entries(values))
		assert.equal(await p.inputValue(`#${k}`), String(v));
	await p.tap("#play");
	await p.waitForSelector("#stick");
	const cdp = await p.context().newCDPSession(p);
	const send = (type, ...touchPoints) =>
		cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
	async function center(selector, id) {
		const { x, y, width, height } = await p.locator(selector).boundingBox();
		return { x: x + width / 2, y: y + height / 2, id };
	}
	const stick = await center("#stick", 1),
		look = { x: 570, y: 140, id: 2 },
		run = await center("#run", 3),
		jump = await center("#jump", 4);
	await send("touchStart", stick, look, run);
	stick.y -= 50;
	look.x += 45;
	look.y += 40;
	await send("touchMove", stick, look, run);
	await send("touchStart", stick, look, run, jump);
	await p.waitForFunction(() => window.snapshot.alt > 0.1);
	await measure(p, 30);
	await send("touchEnd");
	const state = await snap(p);
	assert(state.pitch < 0 && state.yaw > -0.1);
	assert(state.z > 347);
	await p.screenshot({ path: "/tmp/orla-mobile.jpg" });
	await p.tap("#pause");
	await p.waitForSelector("#play");
	await p.tap("#sound");
	assert.equal(await p.getAttribute("#sound", "aria-pressed"), "false");
	await p.close();
}
try {
	if (!process.env.MOBILE) await desktop();
	await mobile();
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
