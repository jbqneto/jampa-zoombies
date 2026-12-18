import { chromium } from "playwright";
export const launch = () =>
	chromium.launch({
		channel: "chrome",
		headless: !process.env.DISPLAY,
		args: [
			"--enable-unsafe-swiftshader",
			"--ignore-gpu-blocklist",
			"--window-position=2200,1400",
			"--disable-backgrounding-occluded-windows",
		],
	});
export async function open(browser, mobile, mode = "night", width = 1280) {
	const p = await browser.newPage({
		viewport: mobile
			? { width: 844, height: 390 }
			: { width, height: (width * 9) / 16 },
		hasTouch: mobile,
		isMobile: mobile,
	});
	p.on("pageerror", console.error);
	p.on("console", (m) => {
		if (m.type() === "error") console.error(m.text().slice(0, 200));
	});
	await p.goto(
		`http://localhost:5173/?mode=${mode}${process.argv[1].endsWith("performance.mjs") ? "&stats" : ""}`,
	);
	await p.locator("#loading").waitFor({ state: "hidden", timeout: 45000 });
	return p;
}
