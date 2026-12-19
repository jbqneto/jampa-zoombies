import { type District, ink, steel, wood, palm } from "./architecture";
import type { Point } from "./map";

type Box = (
	u: number,
	y: number,
	d: number,
	w: number,
	h: number,
	t: number,
	c: number,
	style?: string,
) => void;

// Elevação voltada à Belli, ajustada à frente da planta antiga.
// O vão da garagem é recessivo, sem acesso ao interior.
export function hitFront(
	b: District,
	w: number,
	angle: number,
	point: (u: number, d: number) => Point,
	box: Box,
) {
	const stone = 0xbcb8aa,
		metal = 0x343936;
	const n = 6,
		span = w / n;
	for (let j = 0; j < n; j++) {
		const u = (j + 0.5) * span - w / 2;
		const entry = j === 2 || j === 3;
		box(
			u,
			1.51,
			0.092,
			span,
			2.96,
			0.18,
			entry ? 0x101212 : 0x39464a,
			entry ? "" : "glass",
		);
		if (!entry)
			for (let k = -6; k <= 6; k++)
				box(u + (k * span) / 13, 1.46, 1.04, 0.057, 2.86, 0.125, wood, "wall");
		box(u, 2.83, 1.46, 1.17, 0.07, 0.092, b.night ? 0xffab5a : stone);
		for (let f = 1; f <= 5; f++) {
			const y = f * 3.15;
			box(
				u,
				y + 1.53,
				0.08,
				span - 0.09,
				2.91,
				0.145,
				(f + j) % 4 === 1 ? 0x838579 : 0xc2bdb2,
				"glass",
			);
			for (let k = -1; k <= 1; k++)
				box(u + (k * span) / 4, y + 1.55, 0.18, 0.044, 2.94, 0.085, ink);
			box(u - span / 2, y + 1.55, 0.48, 0.12, 3.1, 0.94, metal);
			if (f === 5) continue;
			const d = f === 4 ? 1.31 : 1.75;
			box(u, y + 0.64, d, span, 1.11, 0.048, 0x72838a, "glass");
			box(u, y + 1.21, d, span, 0.056, 0.06, steel);
			for (let k = 0; k < 3; k++)
				box(
					u + span * (k / 3 - 0.5),
					y + 0.65,
					d + 0.02,
					0.034,
					1.13,
					0.052,
					ink,
				);
			box(u - span / 2, y + 1.59, d - 0.22, 0.155, 3.14, 0.28, wood, "wall");
			if ((j + f * 3) % 5 === 0)
				for (let k = 0; k < 7; k++)
					box(
						u - span * 0.48 + k * 0.094,
						y + 1.57,
						0.77,
						0.038,
						2.92,
						0.17,
						0x996c49,
						"wall",
					);
		}
	}
	for (let f = 1; f <= 6; f++) {
		const y = f * 3.15,
			d = f >= 5 ? 1.43 : 2.04;
		box(0, y, 0.5 * d, w + 0.34, 0.23, d, metal);
		box(0, y - 0.13, d - 0.1, w + 0.37, 0.055, 0.17, steel);
		if (f === 4 || f === 5) {
			box(0, y, 2.98, w + 0.48, 0.12, 0.143, metal);
			for (let j = 0; j <= n; j++)
				box(j * span - w / 2, y, 1.53, 0.115, 0.12, 3.13, metal);
		}
	}
	for (const s of [-1, 1]) {
		const [treeX, treeZ] = point(s * 7.8, 5.2);
		palm(b, treeX, treeZ, s > 0 ? 6.72 : 8.6);
		box(s * 6.92, 0.17, 5.18, 5.51, 0.36, 1.52, stone, "wall");
		const [bedX, bedZ] = point(s * 6.92, 5.18);
		b.block(bedX, bedZ, 5.55, 2.38, 0.36);
		for (let k = 0; k < 6; k++) {
			const [px, pz] = point(s * (4.76 + k * 0.88), 5.14);
			b.prop("fern_02", px, pz, 1.58, k, 0.36);
		}
		box(s * span, 1.47, 1.11, 0.28, 2.94, 1.53, stone, "wall");
		const [x, z] = point(s * span, 1.11);
		b.block(x, z, 0.55, 1.57, 3);
		for (let j = 0; j < 3; j++) {
			const [px, pz] = point(s * (span + 0.98 + j * 2.08), 2.52);
			b.prop("planter_box_01", px, pz, 2.05, angle);
			b.prop("fern_02", px, pz, 2.08, j, 0.8);
			b.block(px, pz, 1.99, 1.07, 0.91);
		}
	}
	for (let j = 0; j < 7; j++) {
		box(0, 0.27 + j * 0.29, 0.189, span * 1.98, 0.058, 0.06, steel);
	}
	for (let i = -1; i <= 1; i++)
		box(i * 2.08, 1.23, 0.227, 0.072, 2.46, 0.11, metal);
	const y = 19.36;
	box(w * 0.21, y + 1.21, -3.14, w * 0.53, 2.57, 5.5, stone, "wall");
	box(w * 0.21, y + 2.55, -3.08, w * 0.57, 0.21, 6.18, metal);
	for (let i = 0; i < 4; i++)
		box(
			w * (0.014 + 0.13 * i),
			y + 1.27,
			-0.32,
			w * 0.107,
			1.97,
			0.16,
			0xacb4ba,
			"glass",
		);
	for (let j = 0; j < 10; j++)
		box(-w * 0.26, y + 0.24, -0.35 + j * 0.21, w * 0.4, 0.47, 0.06, 0x526135);
	const [x, z] = point(0, 2.09);
	b.sign(x, 3.13, z, 6, 0.55, "HIT CABO BRANCO", "#efe1c5", angle);
	if (b.night) {
		const [u, v] = point(0, 1.54);
		b.sign(u, 16.04, v, 10, 1.04, "HOTEL CABO BRANCO", "#ff6749", angle);
	}
}
