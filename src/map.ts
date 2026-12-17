// Amostras do eixo da avenida em metros (sul, leste). © colaboradores do OpenStreetMap, ODbL.
const axis = [
	[-60, -417],
	[100, -436],
	[342, -438],
	[505, -428],
	[520, -428],
	[598, -415],
	[694, -399],
	[813, -374],
	[939, -336],
	[1054, -294],
	[1286, -205],
	[1818, 75],
];
export function east(z: number) {
	const i = Math.max(
		1,
		axis.findIndex((p) => p[0] >= z),
	);
	const [a, x] = axis[i - 1],
		[b, y] = axis[i];
	return x + 438 + ((z - a) * (y - x)) / (b - a);
}
export const streets = [
	[520, "Mons. Odilon Coutinho"],
	[598, "Av. Buarque"],
	[694, "Maria Elizabeth"],
	[813, "Osiris de Belli"],
] as const;
export const kiosks = [
	[19, 364, "Tropical Bar"],
	[26, 356, "Maré"],
	[19, 349, "Ilha 07"],
	[19, 490, "Quiosque Tor…"],
	[26, 497, "Sal"],
	[18, 505, "Coral"],
	[20, 607, "Praia"],
	[27, 613, "Brisa"],
	[17, 621, "Onda"],
	[20, 707, "Sol"],
	[28, 714, "Lua"],
	[19, 722, "Azul"],
] as const;
