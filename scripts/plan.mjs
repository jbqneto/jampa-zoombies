import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
const data = JSON.parse(await readFile("data/processed/cabo.json"));
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 576, height: 1280 } });
await p.setContent(
	'<canvas width="576" height="1280" style="position:fixed;inset:0"></canvas>',
);
await p.evaluate((d) => {
	const c = document.querySelector("canvas").getContext("2d");
	c.fillStyle = "#eee9e0";
	c.fillRect(0, 0, 576, 1280);
	c.translate(426, 506);
	c.scale(1.86, 1.86);
	c.fillStyle = "#efd6a4";
	c.fillRect(6, -310, 200, 850);
	function line(a, color, w, fill) {
		c.beginPath();
		a.points.forEach(([x, z]) => {
			c.lineTo(x, z);
		});
		c.strokeStyle = color;
		c.lineWidth = w;
		c.stroke();
		if (fill) {
			c.fillStyle = fill;
			c.fill();
		}
	}
	for (const a of d.buildings) line(a, "#9b9186", 0.4, "#c7c1b6");
	for (const a of d.roads)
		line(
			a,
			a.tags.name === "Avenida Cabo Branco" ? "#477091" : "#8ba3b7",
			a.tags.name ? 7 : 2,
		);
	for (const a of d.land)
		if (a.tags.natural === "coastline") line(a, "#2baea7", 1);
	for (const a of d.points)
		if (a.tags.natural === "tree") {
			c.fillStyle = "#487e42";
			c.beginPath();
			c.arc(...a.p, 1.3, 0, 7);
			c.fill();
		}
	c.font = "bold 8px sans-serif";
	for (const {
		p: [x, z],
		name,
	} of [...d.junctions, { p: [0, 0], name: "Tororó" }]) {
		c.fillStyle = "#e65324";
		c.beginPath();
		c.arc(x, z, 3.8, 0, 7);
		c.fill();
		c.fillStyle = "#292735";
		c.fillText(name, x - (name === "Tororó" ? -7 : 134), z - 6);
	}
}, data);
await p.screenshot({ path: "docs/compare/ours-plan.jpg", quality: 94 });
await browser.close();
