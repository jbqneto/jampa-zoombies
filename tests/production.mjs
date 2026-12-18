import { preview } from "vite";
import { launch } from "./session.mjs";
import assert from "node:assert/strict";
const server = await preview({
	preview: { host: "127.0.0.1", port: 4175, strictPort: true },
});
const browser = await launch();
try {
	const page = await browser.newPage({
		viewport: { width: 1280, height: 720 },
	});
	const issues = [];
	page.on("pageerror", (e) => issues.push(e.message));
	page.on("response", (r) => {
		if (r.status() >= 400) issues.push(r.url());
	});
	page.on("console", (m) => {
		if (m.type() === "error") issues.push(m.text());
	});
	await page.route("**/*", (r) => {
		if (r.request().url().startsWith("http://127.0.0.1:4175/"))
			return r.continue();
		issues.push(r.request().url());
		return r.abort();
	});
	await page.goto("http://127.0.0.1:4175/");
	await page.locator("#loading").waitFor({ state: "hidden", timeout: 45000 });
	await page.screenshot({
		path: "docs/compare/ours-menu-day.jpg",
		quality: 94,
	});
	await page.click("#mode");
	await page.waitForURL(/mode=night/);
	await page.locator("#loading").waitFor({ state: "hidden", timeout: 45000 });
	await page.screenshot({
		path: "docs/compare/ours-menu-night.jpg",
		quality: 94,
	});
	await page.click("#play");
	await page.mouse.click(590, 330);
	await page.waitForFunction(
		() => Number(document.getElementById("bullets").textContent) < 30,
	);
	assert.equal(await page.evaluate(() => typeof window.snapshot), "undefined");
	assert.deepEqual(issues, []);
	console.log("Production OK");
} finally {
	await browser.close();
	await server.close();
}
