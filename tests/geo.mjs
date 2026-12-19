import { launch } from "../scripts/browser.mjs";
import { pair } from "../scripts/pair.mjs";
const browser = await launch();
const top = "references/ref-map-cabo-branco.jpg";
const photo = "references/commons/commons-orla-tambau-cabo-branco.jpg";
const rain = "references/ref-black-rain-358.jpg";
const cameras = {
	sand: [photo, 69, -0.19, 42, -0.34, -0.53],
	moto: [
		"references/nano-banana/05-props-sheet.jpg",
		-21,
		1.66,
		-37,
		-1.03,
		-0.125,
	],
	transit: [
		"references/nano-banana/05-props-sheet.jpg",
		-30,
		1.65,
		-151,
		-2.68,
		0.027,
	],
	rollover: [
		"references/nano-banana/05-props-sheet.jpg",
		-6.8,
		1.65,
		50,
		0.46,
		-0.08,
	],

	hotel: [rain, -71, 1.66, 231, -3.01, 0.32],
	skyline: [photo, 61, 11, 101, -2.085, 0.009],
	horizon: [
		"references/nano-banana/06-vista-cliff-beach.jpg",
		105,
		1.64,
		41,
		2.29,
		-0.026,
	],
	sabores: [top, -42, 1.66, 0.7, -0.11, 0.13],
	jardim: [top, -120, 1.66, 117, 3.03, 0.26],
	hit: [top, -71, 1.66, 231, -3.01, 0.32],
	tropical: [photo, -26, 1.66, -230, 1.05, 0.084],
	odilon: [top, -34, 1.65, -78, -1.41, 0.03],
	approach: [rain, -11.72, 1.66, 18.64, -0.21, -0.062],
	checkpoint: [rain, -14.21, 1.66, 14.18, -0.34, -0.068],
	shops: [rain, -38, 1.68, -81, -1.15, 0.095],
	avenueNight: [rain, -23.85, 1.68, -63, -0.31, -0.033],
	fire: [rain, -10.04, 1.65, 15.77, -0.88, -0.08],

	trio: [
		"references/nano-banana/03-zombies-sheet.jpg",
		-10.6,
		1.58,
		24,
		0,
		-0.091,
	],
	face: [
		"references/nano-banana/08-zombie-closeup.jpg",
		-11.78,
		1.6,
		20.23,
		0,
		-0.049,
	],
	props: [
		"references/nano-banana/05-props-sheet.jpg",
		-6,
		1.8,
		25,
		-0.68,
		-0.12,
	],
	coast: [
		"references/nano-banana/06-vista-cliff-beach.jpg",
		123,
		0.24,
		66,
		2.37,
		-0.08,
	],
	hero: [
		"references/nano-banana/01-hero-fps.jpg",
		-11.14,
		1.65,
		25,
		-0.168,
		-0.035,
	],
	boardwalk: [
		"references/nano-banana/02-promenade-kiosks.jpg",
		-1,
		1.7,
		23,
		-0.04,
		-0.035,
	],
	grid: [top, -16, 1.66, 0, 0, 0, true],
	block: [photo, -36, 16, -32, 2.71, -0.32],
	bakery: [photo, -40, 1.74, -88, -1.37, 0.068],
	tororo: [photo, -6, 1.73, 2, 2.03, 0.095],
	avenue: [photo, -23, 1.7, -48, 2.86, 0.025],
	promenade: [photo, -3, 1.72, -12, 0.14, 0.035],
	stop: [photo, -29, 1.7, -131, -1.05, 0.05],
	seafront: [
		"references/commons/commons-orla-joao-pessoa.jpg",
		163,
		13,
		229,
		-0.62,
		-0.13,
	],
};
try {
	const p = await browser.newPage();
	p.on("pageerror", console.error);
	p.on("console", (m) => {
		if (m.type() !== "debug") console.log(m.text().slice(0, 320));
	});
	await p.goto(
		`http://localhost:5173/?compare${process.env.NIGHT ? "&mode=night" : ""}`,
	);
	await p.locator("#loading").waitFor({ state: "hidden", timeout: 16000 });
	for (const key of process.argv.slice(2)) {
		const [ref, ...pose] = cameras[key];
		const flat = key === "grid";
		await p.setViewportSize(
			flat ? { width: 576, height: 1280 } : { width: 1280, height: 800 },
		);
		await p.evaluate((args) => window.lookAt(...args), pose);
		await p.evaluate((key) => window.showcase?.(key), key);
		await p.waitForTimeout(520);
		const path = `docs/compare/ours-${key}.jpg`;
		await p.screenshot({ path, quality: 94 });
		pair(key, ref, path, flat ? 840 : 470);
	}
} finally {
	await browser.close();
}
