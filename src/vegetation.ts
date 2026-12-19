import * as T from "three";
import { District, palm } from "./architecture";
import {
	points,
	buildings,
	isKiosk,
	center,
	elevation,
	east,
	nearCrossing,
} from "./map";

import { canvas, texture } from "./assets";
const bush = new T.PlaneGeometry(1.7, 1.25).translate(0, 0.57, 0);
const c = canvas(256, 192);
for (let i = 0; i < 94; i++) {
	const a = Math.sin(i * 42) * 1.12,
		x = 128 + 56 * Math.sin(i * 15);
	c.save();
	c.translate(x, 192);
	c.rotate(a);
	const h = (81 + 104 * Math.abs(Math.cos(i))) * (1 - Math.abs(a) * 0.37);
	const gradient = c.createLinearGradient(0, 0, 0, -h);
	gradient.addColorStop(0, "#262010");
	gradient.addColorStop(1, i % 3 ? "#ffe9a7" : "#9db772");
	c.fillStyle = gradient;
	c.beginPath();
	c.moveTo(0, 0);
	c.quadraticCurveTo(-15, -h * 0.83, 0, -h);
	c.quadraticCurveTo(13, -h * 0.54, 0, 0);
	c.fill();
	c.restore();
}
const green = new T.MeshStandardMaterial({
	roughness: 0.85,
	map: texture(c),
	side: T.DoubleSide,
	alphaTest: 0.47,
});
export function vegetation(scene: T.Scene, night: boolean) {
	const zones = new Map<number, District>();
	const huts = buildings.filter(isKiosk).map(center);
	function zone(z: number) {
		const i = Math.floor(z / 45);
		const b = zones.get(i) || new District(z, night);
		zones.set(i, b);
		return b;
	}
	function plant(x: number, z: number, h: number) {
		if (huts.some(([u, v]) => Math.hypot(u - x, v - z) < 5.4)) return;
		const b = zone(z),
			y = elevation(x, z);
		palm(b, x, z, h, y);
		const base = x - east(z);
		if (base < 15) return;
		if (Math.abs(z) < 170 && Math.cos(z) > 0.2)
			b.prop("fern_02", x + 0.37, z - 0.4, 2.09, z, y);
		for (let j = 0; j < 16 + 7 * Math.sin(z); j++) {
			const u = x + 3.7 * Math.sin(j * 23 + z);
			if (u - east(z) < 16) continue;
			const v = z + Math.cos(j * 2.44) * 2.6;
			const scale = 0.22 + Math.abs(Math.cos(j + z)) * 0.59;
			for (let i = 0; i < 3; i++)
				b.place(
					bush,
					green,
					u,
					elevation(u, v) - 0.04,
					v,
					scale,
					0.86 * scale,
					scale,
					[0x83a34a, 0xabc555, 0x9cad50, 0x678e39][j % 4],
					j + i * 1.04,
				);
		}
	}
	for (const {
		tags,
		p: [x, z],
	} of points)
		if (tags.natural === "tree" && Math.abs(z) < 420)
			plant(x, z, Number(tags.height) || 7.8);
	for (let z = -370; z < 401; z += 9) {
		if (!nearCrossing(z, 5) && z % 4 && z !== 17)
			plant(east(z) - 6.3, z, 5.6 + Math.sin(z) * 1.57);
		if (
			!points.some(
				(a) =>
					a.tags.natural === "tree" &&
					Math.hypot(a.p[0] - east(z) - 18, a.p[1] - z) < 6,
			)
		)
			plant(east(z) + 18 + 2 * Math.cos(z), z, 8.35 + Math.sin(z) * 2.11);
	}
	for (let z = -275; z < 267; z += 7.38) {
		if (Math.sin(z * 0.12) < -0.19 || Math.abs(z) < 12) continue;
		const x = east(z) + 23.9 + 4.5 * Math.sin(z * 0.51);
		plant(x, z, 5.9 + Math.cos(z * 0.75) * 1.98);
	}
	for (const b of zones.values()) {
		b.finish();
		scene.add(b);
	}
	return [...zones.values()];
}
