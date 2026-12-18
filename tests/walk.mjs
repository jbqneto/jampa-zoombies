import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pair } from "../scripts/pair.mjs";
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
	const p = await browser.newPage();
	const state = () => p.evaluate(() => window.snapshot());
	await p.goto("http://localhost:5173/");
	await p.locator("#loading").waitFor({ state: "hidden" });
	await p.click("#play");
	const start = await state();
	assert(start.free && start.active);
	await p.keyboard.down("d");
	await p.waitForTimeout(1700);
	await p.keyboard.up("d");
	const hit = await state();
	console.log(start, hit);
	assert(
		hit.free && hit.pos[0] > start.pos[0] + 1 && hit.pos[0] < start.pos[0] + 4,
	);
	await p.keyboard.down("w");
	await p.waitForTimeout(920);
	const end = await state();
	console.log(end);
	assert(end.free && end.pos[2] < hit.pos[2] - 1);
	const path = "docs/compare/ours-walk.jpg";
	await p.screenshot({ path });
	pair(
		"walk",
		"references/commons/commons-orla-tambau-cabo-branco.jpg",
		path,
		470,
	);
} finally {
	await browser.close();
}
