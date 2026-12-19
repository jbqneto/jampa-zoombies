import { type District, ink, steel, palm } from "./architecture";

// O Z local cresce para oeste. O trecho longo termina no cruzamento
// anterior à orla. Distâncias dos postes e canteiros são estimadas.
export function odilon(b: District, width: number, length: number) {
	const curb = width / 2;
	for (const side of [-1, 1]) {
		for (let i = 4; i < length - 4; i += 1.24) {
			const z = i - length / 2;
			b.box(
				side * (curb + 0.081),
				0.046,
				z,
				0.164,
				0.125,
				1.226,
				i % 5 < 2 ? 0xb5aba0 : 0xcac5bb,
				0,
				0,
				0,
				"wall",
			);
			if (Math.floor(i) % 11 === 3) {
				b.box(side * (curb - 0.184), 0.004, z, 0.36, 0.018, 0.82, ink);
				for (let j = -4; j <= 4; j++)
					b.box(
						side * (curb - 0.18),
						0.018,
						z + j * 0.088,
						0.35,
						0.017,
						0.031,
						steel,
					);
			}
		}
	}
	const x = -(curb + 0.61),
		span = (length - 14) / 4;
	for (let i = 0; i < 5; i++) {
		const z = 7 - length / 2 + i * span;
		b.rod(x, 4.71, z, 0.245, 9.42, 0x897f71);
		b.block(x, z, 0.29, 0.29);
		b.box(x, 9.06, z, 1.86, 0.13, 0.14, steel);
		b.box(x, 6.51, z, 1.02, 0.16, 0.17, ink);
		if (i % 2 === 1) {
			b.rod(x - 0.51, 7.37, z, 0.71, 1.22, steel);
			for (const y of [6.82, 7.76, 7.89])
				b.rod(x - 0.51, y, z, 0.77, 0.061, ink);
			b.box(x + 0.15, 2.1, z, 0.23, 0.6, 0.36, 0x778484);
		}
		for (let j = 0; j < 5; j++) {
			const high = j < 3,
				h = high ? 9.32 : 6.74;
			const u = x + (high ? (j - 1) * 0.71 : (j - 3.5) * 0.59);
			b.rod(u, h - 0.09, z, 0.116, 0.27, ink);
			if (i < 4)
				b.wire(
					[
						[u, h, z],
						[u, h - 0.51 - 0.12 * (j % 3), z + span * 0.5],
						[u, h, z + span],
					],
					high ? 0.018 : 0.034,
				);
		}
		if (i === 4) break;
		const v = z + span * (i % 2 ? 0.62 : 0.35),
			p = curb + 1.06;
		b.box(p, 0.18, v, 1.35, 0.39, 3.54, 0x887968, 0, 0, 0, "wall");
		b.box(p, 0.387, v, 1.14, 0.043, 3.29, 0x32281b);
		b.block(p, v, 1.35, 3.54, 0.41);
		palm(b, p, v, 5.25 + 1.33 * Math.sin(v), 0.39);
		for (const s of [-1, 1]) b.prop("fern_02", p, v + s, 1.71, v + s, 0.43);
		b.prop("planter_box_01", x - 0.35, z + 6, 2.1, Math.PI / 2);
		b.prop("fern_02", x - 0.35, z + 6, 2.34, z, 0.87);
		b.block(x - 0.35, z + 6, 0.85, 2.1, 1);
	}
}
