import { type District, steel, ink } from "./architecture";
import { center, contains, type Shape } from "./map";

// Coberturas de serviço ancoradas dentro da planta, inclusive nos lotes em L.
export function roof(b: District, a: Shape, h: number, wall: number) {
	let [x, z] = center(a);
	const clear = (u: number, v: number) =>
		[-1, 1].every((i) =>
			[-1, 1].every((j) => contains(a.points, u + 2.28 * i, v + 1.94 * j)),
		);
	if (!clear(x, z)) {
		const point = a.points.find(([u, v]) => clear((u + x) / 2, (v + z) / 2));
		if (!point) return;
		x = (x + point[0]) / 2;
		z = (z + point[1]) / 2;
	}
	const style = a.id % 5;
	const height = style === 0 ? 2.45 : style === 1 ? 0.44 : 1.55;
	b.box(x, h + height / 2, z, 4.14, height, 3.54, wall, 0, 0, 0, "wall");
	b.box(x, h + height, z, 4.47, 0.15, 3.82, 0x9ca4a7);
	const y = h + height + 0.08;
	if (style === 0 || style === 2 || style === 4) {
		const paint = style === 4 ? 0x39454a : 0x285379;
		b.rod(x, y + 0.74, z, 2.38, 1.48, paint);
		for (let i = 0; i < 5; i++)
			b.rod(x, y + 0.13 + i * 0.31, z, 2.47, 0.065, 0x263e52);
		b.rod(x, y + 1.54, z, 2.59, 0.18, 0x233d55);
		b.rod(x + 1.52, h + (height + 1.27) / 2, z, 0.085, height + 1.27, steel);
		b.box(x + 1.36, y + 1.18, z, 0.39, 0.083, 0.086, steel);
	} else {
		for (let i = -1; i <= 1; i++) {
			b.box(x + i * 1.28, y + 0.45, z, 1.12, 0.91, 1.57, 0xaeafb0);
			b.rod(x + i * 1.28, y + 0.92, z, 0.78, 0.038, ink);
			for (let j = 0; j < 5; j++)
				b.box(
					x + i * 1.28,
					y + 0.17 + j * 0.12,
					z + 0.8,
					0.94,
					0.051,
					0.041,
					steel,
				);
		}
	}
	if (style === 1 || style === 4) return;
	const mast = 2.68 + style * 0.62;
	b.rod(x - 1.85, y + mast / 2, z + 1.35, 0.067, mast, steel);
	b.box(x - 1.85, y + mast - 0.31, z + 1.35, 1.62, 0.036, 0.034, ink);
	for (let j = 0; j < 6; j++)
		b.box(
			x - 2.56 + j * 0.28,
			y + mast - 0.29,
			z + 1.35,
			0.025,
			0.026,
			0.55 + j * 0.082,
			steel,
		);
}
