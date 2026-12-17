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
	const p = await browser.newPage({ viewport: { width: 1080, height: 640 } });
	const errors = [];
	p.on("pageerror", (e) => errors.push(String(e)));
	p.on("console", (m) => {
		if (m.type() === "error") errors.push(m.text());
	});
	await p.addInitScript(() => {
		window.AudioContext = class extends AudioContext {
			constructor() {
				super();
				window.audio = this;
			}
		};
	});
	await p.goto(process.env.URL || "http://localhost:5173/");
	console.log(
		await p.evaluate(() => {
			const gl = document.querySelector("canvas").getContext("webgl2");
			return gl.getParameter(
				gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
			);
		}),
	);
	await p.waitForTimeout(1000);
	await p.screenshot({ path: "/tmp/orla.jpg" });
	await p.click("#options");
	await p.screenshot({ path: "/tmp/orla-options.jpg" });
	await p.click("#close");
	if (await p.isVisible("#full")) {
		await p.click("#full");
		await p.waitForFunction(() => document.fullscreenElement);
		await p.click("#full");
		await p.waitForFunction(() => !document.fullscreenElement);
		console.log("Tela cheia OK");
	}
	await p.click("#play");
	await p.waitForFunction(
		() => document.pointerLockElement && window.audio.state === "running",
	);
	await p.evaluate(() =>
		window.dispatchEvent(
			new MouseEvent("mousemove", { movementX: -516, movementY: 105 }),
		),
	);
	await p.waitForTimeout(250);
	await p.screenshot({ path: "/tmp/orla-beach.jpg" });
	await p.evaluate(() =>
		window.dispatchEvent(
			new MouseEvent("mousemove", { movementX: 1256, movementY: -70 }),
		),
	);
	await p.waitForTimeout(250);
	await p.screenshot({ path: "/tmp/orla-hotel.jpg" });
	await p.evaluate(() => document.exitPointerLock());
	await p.click("#sound");
	await p.waitForFunction(() => window.audio.state === "suspended");
	assert.deepEqual(errors, []);
	console.log("Áudio, entrada e renderização sem erros");
} finally {
	await browser.close();
}
