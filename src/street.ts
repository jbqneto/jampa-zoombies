import { odilon } from "./odilon";
import { bus, motorcycle, telephone } from "./transit";
import * as T from "three";
import { roadWidth } from "./frontage";
import { District, lamp, amber, steel, ink } from "./architecture";
import {
	bikeOffset,
	roads,
	east,
	heading,
	nearCrossing,
	streets,
	points,
} from "./map";
import { wreck } from "./wreck";
import { glow, lightCone } from "./effects";

export function street(scene: T.Scene, night: boolean) {
	const zones: District[] = [];
	const white = 0xece7da;
	function section(z: number, x = 0) {
		const b = new District(z, night);
		b.position.set(east(z) + x, 0, z);
		b.rotation.y = heading(z);
		zones.push(b);
		return b;
	}
	// A mão segue a ordem dos nós. X local positivo aponta à direita.
	for (const a of roads) {
		if (
			!streets.some(([, name]) => name === a.tags.name) ||
			a.tags.lit !== "yes"
		)
			continue;
		const bike = a.tags["cycleway:right"] === "lane";
		const width = roadWidth(a);
		let length = 0,
			nextLamp = 16,
			nextDash = 4;
		for (let i = 1; i < a.points.length; i++) {
			const [x, z] = a.points[i - 1],
				[u, v] = a.points[i];
			const d = Math.hypot(u - x, v - z);
			if (d < 0.01) continue;
			const angle = Math.atan2(x - u, z - v);
			const span = (at: number) => {
				const f = (at - length) / d;
				const b = new District(z + f * (v - z), night);
				b.position.set(x + f * (u - x), 0, z + f * (v - z));
				b.rotation.y = angle;
				zones.push(b);
				return b;
			};
			if (bike && x > -300) {
				const b = span(length + d / 2);
				if (a.id === 247349100 && d > 100) odilon(b, width, d);
				// A pintura termina antes da faixa principal.
				const gap = i === a.points.length - 1 ? 5 : 0;
				if (d > gap) {
					b.box(
						width / 2 - 0.82,
						-0.003,
						gap / 2,
						1.52,
						0.005,
						d - gap,
						0xa44332,
						0,
						0,
						0,
						"wall",
					);
					b.box(width / 2 - 1.6, 0.001, gap / 2, 0.12, 0.005, d - gap, white);
					for (; nextDash < length + d - gap - 1.4; nextDash += 6) {
						for (let j = 1; j <= 2; j++)
							b.box(
								-width / 2 + j * 3.0,
								0.001,
								length + d / 2 - nextDash,
								0.109,
								0.005,
								2.4,
								white,
							);
					}
				}
			}
			for (; nextLamp < length + d; nextLamp += 30) {
				const f = (nextLamp - length) / d;
				const px = x + (u - x) * f,
					pz = z + (v - z) * f;
				if (px < -200 || px > east(pz) - 9) continue;
				const b = span(nextLamp);
				lamp(b, width / 2 + 0.54, 0, night && Math.sin(nextLamp) < -0.7);
			}
			length += d;
		}
	}
	// O nó da SEMOB indica a parada, o abrigo fica recuado no passeio.
	for (const {
		tags,
		p: [x, z],
	} of points) {
		if (
			tags.highway !== "bus_stop" ||
			Math.abs(x - east(z)) > 10 ||
			Math.abs(z) > 330
		)
			continue;
		const b = section(z, -5.64);
		b.rod(0, 1.58, 0, 0.076, 3.16, steel);
		b.block(0, 0, 0.1, 0.1);
		b.sign(0, 2.68, 0, 1.42, 0.39, "ÔNIBUS", "#b0e2ff", Math.PI * 0.5);
		if (tags.shelter !== "yes") continue;
		for (const s of [-1, 1]) {
			b.box(-1.69, 1.47, s * 1.98, 0.123, 2.94, 0.118, steel);
			b.box(-1.01, 2.83, s * 1.98, 1.62, 0.107, 0.116, ink);
		}
		b.box(-1, 2.92, 0, 2.07, 0.15, 4.54, 0x354347, 0, 0, 0.059);
		b.box(-1.71, 1.64, 0, 0.058, 1.92, 3.87, 0x506573);
		b.sign(-1.65, 1.93, 0, 3.57, 0.58, "CABO BRANCO", "#f0f3db", Math.PI * 0.5);
		if (tags.bench === "yes") {
			b.box(-1.27, 0.55, 0, 0.59, 0.109, 3.34, steel);
			for (const s of [-1, 1])
				b.box(-1.27, 0.29, s * 1.18, 0.44, 0.55, 0.124, steel);
		}
		b.block(-1.29, 0, 1.02, 4.04, 2.88);
	}
	for (let z = -330; z < 361; z += 30) {
		const b = section(z);
		for (let i = -15; i < 15; i += 3) {
			const a = heading(z + i) - heading(z);
			const u = east(z + i) - east(z) - i * Math.tan(heading(z));
			const t = i / Math.cos(heading(z));
			b.box(5.11 + u, 0.042, t, 0.22, 0.115, 3.14, white, a);
			if (!nearCrossing(z + i, 5))
				b.box(u - 5.09, 0.043, t, 0.217, 0.132, 3.16, 0xc3bfb7, a);
			if (!nearCrossing(z + i, 4) && i % 2)
				b.box(u - 1.21, 0.006, t, 0.113, 0.009, 2.61, white, a);
			b.box(
				u + bikeOffset(z + i) * Math.cos(heading(z)),
				0.075,
				t,
				0.074,
				0.006,
				1.22,
				0xffcb54,
				a,
			);
			if (i === 0) {
				b.box(4.79, 0.009, 0, 0.33, 0.013, 0.87, ink);
				for (let j = -5; j <= 5; j++)
					b.box(4.79, 0.019, j * 0.073, 0.32, 0.01, 0.028, steel);
			}
		}
		if (!nearCrossing(z, 5)) {
			const x = -5.49;
			b.rod(x, 5.22, 0, 0.27, 10.44, 0x928d85);
			b.block(x, 0, 0.3, 0.3);
			for (const y of [6.8, 9.97]) b.box(x, y, 0, 1.86, 0.13, 0.12, steel);
			b.rod(x - 0.56, 7.88, 0, 0.71, 1.29, steel);
			for (const h of [7.28, 7.47, 8.48])
				b.rod(x - 0.56, h, 0, 0.76, 0.048, ink);
			const end = nearCrossing(z + 30, 5) ? 60 : 30;
			const dx = east(z + end) - east(z);
			const u = dx * Math.cos(b.rotation.y) - end * Math.sin(b.rotation.y);
			const v = dx * Math.sin(b.rotation.y) + end * Math.cos(b.rotation.y);
			for (let j = 0; j < 7; j++) {
				const h = j < 3 ? 10.19 : 7.02,
					w = x + ((j % 3) - 1) * 0.71;
				b.rod(w, h - 0.14, 0, 0.125, 0.32, ink);
				b.wire(
					[
						[w, h, 0],
						[w + u * 0.48, h - 0.66 - (j % 3) * 0.114, v * 0.5],
						[w + u, h, v],
					],
					j === 6 ? 0.039 : 0.015,
				);
			}
		}
		b.rod(8.58, 4.52, 0, 0.144, 9, steel);
		b.block(8.58, 0, 0.19, 0.19);
		for (const s of [-1, 1]) {
			const on = night && (z === 0 || z % 90 !== 0);
			if (on && s === 1) lightCone(b, 9.78, 0);
			b.box(8.58 + s * 0.86, 8.91, 0, 2.05, 0.11, 0.14, steel, 0, 0, s * 0.47);
			b.box(8.58 + s * 1.98, 9.34, 0, 0.93, 0.125, 0.44, ink);
			b.box(8.58 + s * 1.98, 9.257, 0, 0.84, 0.05, 0.4, on ? amber : white);
			if (on)
				glow(b, 8.58 + s * 1.98, 9.17, 0, 4.1, new T.Color(2.4, 1.3, 0.59));
		}
		if (z % 60 === 0) {
			b.rod(15, 0.48, 0, 0.56, 0.85, 0x186354);
			b.rod(15, 0.931, 0, 0.598, 0.068, ink);
			for (let k = 0; k < 6; k++)
				b.box(14, 0.31, -4 + k * 0.098, 2.34, 0.067, 0.088, 0x875338);
			for (const x of [13, 15]) b.box(x, 0.193, -3.76, 0.18, 0.34, 0.58, steel);
			b.block(14, -3.76, 2.33, 0.56, 0.42);
		}
	}
	bus(section(-140.8, -3.41));
	for (const z of [-111, -41, 10, 75, 151]) {
		const bike = section(z, -8.31);
		bike.rotation.y += 1.29;
		motorcycle(bike, z < 0 ? 0x941b14 : 0x15344a);
	}
	for (const z of [-128, -6.8, 113]) telephone(section(z, -6.8));
	if (night) {
		const rollover = section(43, 3.43);
		wreck(rollover, 0, 0, false, 0x825c43);
		rollover.rotation.order = "YXZ";
		rollover.rotation.z = Math.PI;
		rollover.position.y = 1.56;
		rollover.box(0, 0.34, 0, 1.69, 0.13, 4.26, ink);
		rollover.box(-0.64, 0.25, 0.02, 0.094, 0.1, 4.44, steel);
	}
	const zebras = points.filter(
		({ tags, p: [x, z] }) =>
			tags.crossing === "marked" &&
			Math.abs(z) < 330 &&
			Math.abs(x - east(z)) < 1,
	);
	for (const {
		p: [, z],
	} of zebras) {
		const b = section(z);
		b.box(0, 0.015, 0, 10, 0.014, 4.33, 0xa43d33);
		for (let j = 0; j < 14; j++)
			b.box(-4.71 + j * 0.72, 0.025, 0, 0.38, 0.01, 3.78, white);
		for (const side of [-1, 1]) {
			for (let i = 0; i < 5; i++)
				b.box(
					side * 2.35,
					0.014,
					side * 3.1 + i * 0.086 * side,
					2.1 - 0.39 * i,
					0.014,
					0.078,
					white,
				);
		}
	}
	for (const [z, name] of streets) {
		const b = section(z);
		b.rod(-5.65, 1.59, 5.18, 0.083, 3.2, steel);
		for (const s of [0, Math.PI])
			b.sign(
				-5.65,
				2.93,
				5.18,
				2.95,
				0.49,
				name.replace("Avenida", "Av."),
				"#aaddff",
				s + Math.PI * 0.5,
			);
	}
	for (let j = -35; j <= 36; j++) {
		const z = j * 8 + 3;
		if (
			zebras.some((a) => Math.abs(a.p[1] - z) < 4.8) ||
			nearCrossing(z, 7) ||
			j % 5 === 0 ||
			(night && j % 3 === 0)
		)
			continue;
		const b = section(z, 3.68);
		b.rotation.y += Math.PI + (night ? 0.238 * Math.sin(z) : 0);
		if (j % 6 === 4 || j % 6 === -4) {
			b.prop("covered_car", 0, 0, 4.52);
			b.block(0, 0, 1.94, 4.52, 1.57);
		} else
			wreck(
				b,
				0,
				0,
				night && j % 7 === 1,
				[0xe9e9e9, 0x333843, 0x8e2225, 0xb7bdc1, 0x243450, 0x928876, 0xfcf9f2][
					Math.abs(j) % 7
				],
			);
	}
	// Estacionamento ilustrativo nos vazios em torno de Buarque.
	for (const z of [-42, -22, -12, 9, 33, 43]) {
		const b = section(z, -9.6);
		for (let j = -2; j < 2; j++)
			b.box(0, 0.001, j * 2.52, 5.25, 0.012, 0.084, white);
		if (z === 33 || z === -22) {
			const car = section(z - 1.28, -9.6);
			car.rotation.y += Math.PI / 2;
			wreck(car, 0, 0, false, z === 33 ? 0x374852 : 0x9c9b8a);
		}
		for (let i = 0; i < 2; i++) {
			b.prop("planter_box_01", -2.87, -3.7 + i * 5, 1.87, Math.PI * 0.5);
			b.block(-2.87, -3.7 + i * 5, 0.88, 1.87, 0.88);
			b.prop("fern_02", -2.87, -3.7 + i * 5, 2.16, z + i, 0.75);
		}
	}
	for (const b of zones) {
		b.finish();
		scene.add(b);
	}
	return zones;
}
