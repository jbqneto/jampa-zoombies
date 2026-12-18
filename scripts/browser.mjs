import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
// Capturas permanecem locais mesmo em um checkout novo.
mkdirSync("docs/compare", { recursive: true });
export const launch = (headless = !process.env.DISPLAY) =>
	chromium.launch({
		channel: "chrome",
		headless,
		args: [
			"--mute-audio",
			"--enable-unsafe-swiftshader",
			"--ignore-gpu-blocklist",
			"--window-position=2200,1400",
			"--disable-backgrounding-occluded-windows",
		],
	});
