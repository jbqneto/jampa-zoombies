import * as T from "three";
import { type District, ink, steel, amber, pi } from "./architecture";

const rubber = new T.MeshStandardMaterial({ roughness: 0.8 });
const hoop = new T.TorusGeometry(0.298, 0.065, 8, 28);
const solid = new T.MeshStandardMaterial({
	roughness: 0.42,
	side: T.DoubleSide,
});
const hood = new T.SphereGeometry(1, 28, 15, 0, Math.PI, 0, Math.PI * 0.83);
export function telephone(b: District) {
	b.rod(0, 0.84, 0, 0.112, 1.66, steel);
	b.place(hood, solid, 0, 1.63, 0, 0.53, 0.74, 0.57, 0xe06b29, -pi * 0.5);
	b.box(-0.25, 1.47, 0, 0.28, 0.59, 0.32, 0x535f64, 0, 0, 0, "round");
	b.box(-0.094, 1.57, 0, 0.043, 0.14, 0.245, ink);
	b.box(-0.044, 1.45, -0.18, 0.076, 0.31, 0.071, ink, 0, 0, 0, "round");
	for (const y of [1.32, 1.6])
		b.box(-0.016, y, -0.18, 0.12, 0.083, 0.11, ink, 0, 0, 0, "round");
	for (let j = 0; j < 12; j++)
		b.box(
			-0.092,
			1.42 - 0.038 * Math.floor(j / 3),
			-0.046 + 0.046 * (j % 3),
			0.056,
			0.026,
			0.032,
			0xb6b8ad,
		);
	b.wire(
		[
			[0, 1.31, -0.18],
			[0.082, 0.948, -0.079],
			[-0.194, 1.19, 0.032],
		],
		0.012,
	);
	b.block(0, 0, 0.7, 0.74, 2.1);
}
export function motorcycle(b: District, paint: number) {
	for (const s of [-1, 1]) {
		const z = 0.739 * s;
		b.place(hoop, rubber, 0, 0.37, z, 1, 1, 1.4, 0x0c0d0e, pi / 2);
		b.rod(0, 0.37, z, 0.134, 0.21, steel, pi / 2);
		for (let i = 0; i < 8; i++)
			b.box(0, 0.37, z, 0.021, 0.58, 0.02, steel, 0, (i * pi) / 8);
		b.box(0.095 * s, 0.736, -0.62, 0.054, 0.89, 0.059, 0x96948d, 0, 0.29);
		b.box(s * 0.12, 0.44, 0.43, 0.06, 0.073, 0.74, steel, 0, 0.23);
		b.box(s * 0.19, 0.41, 0.53, 0.084, 0.093, 0.88, ink, 0, 0.21);
	}
	b.box(0, 0.58, 0.04, 0.45, 0.48, 0.56, steel, 0, 0.26, 0, "round");
	for (let i = 0; i < 5; i++)
		b.box(0, 0.47 + i * 0.045, 0, 0.47, 0.02, 0.36, ink);
	b.box(0, 0.91, -0.17, 0.54, 0.35, 0.66, paint, 0, 0.16, 0, "round");
	b.box(0, 0.93, 0.467, 0.49, 0.179, 0.86, ink, 0, 0.17, 0, "round");
	b.box(0, 1.12, -0.55, 0.91, 0.05, 0.06, steel);
	b.box(
		0,
		1,
		-0.737,
		0.33,
		0.23,
		0.14,
		b.night ? amber : 0xe6e1d3,
		0,
		0.21,
		0,
		"round",
	);
	b.block(0, 0, 0.66, 2.08, 1.11);
}
export function bus(b: District) {
	const skin = b.night ? "rust" : "round";
	b.box(0, 1.71, 0, 2.43, 2.75, 10.43, 0xe1e3d8, 0, 0, 0, skin);
	b.box(0, 2.11, 0, 2.48, 1.42, 10.53, 0x142630, 0, 0, 0, "round");
	b.box(0, 3.18, 0.9, 1.87, 0.33, 4.59, 0x9ca39e, 0, 0, 0, "round");
	b.box(0, 0.81, -5.22, 2.34, 0.42, 0.14, 0x176c74);
	b.box(0, 0.48, -5.26, 2.37, 0.169, 0.16, steel);
	b.sign(
		0,
		2.76,
		-5.32,
		2.06,
		0.36,
		b.night ? "FORA DE SERVIÇO" : "CABO BRANCO",
		"#ffb33a",
		pi,
	);
	for (const side of [-1, 1]) {
		b.box(
			side * 0.91,
			0.81,
			-5.31,
			0.45,
			0.18,
			0.069,
			side < 0 && b.night ? amber : 0xeae3cc,
		);
		b.box(side * 1.25, 1.17, 0, 0.08, 0.42, 10.22, 0x0b757d, 0, 0, 0, skin);
		b.box(side * 1.25, 0.84, 0, 0.08, 0.12, 10.22, 0xd19325);
		b.box(side * 1.26, 2.26, 0, 0.04, 0.044, 10.2, steel);
		for (let i = 0; i < 8; i++) {
			const z = (i - 3.5) * 1.44;
			b.box(side * 1.25, 2.16, z, 0.081, 1.48, 0.083, ink);
		}
		for (const z of [-3.15, 3.34]) {
			b.rod(side * 1.19, 0.536, z, 1.12, 0.32, 0x111315, pi / 2);
			b.rod(side * 1.36, 0.536, z, 0.68, 0.054, steel, pi / 2);
			b.rod(side * 1.41, 0.536, z, 0.32, 0.11, ink, pi / 2);
		}
		b.box(side * 1.39, 2.42, -4.88, 0.42, 0.065, 0.09, ink);
		b.box(side * 1.54, 2.18, -4.88, 0.118, 0.53, 0.263, ink, 0, 0, 0, "round");
		for (let i = 0; i < 5; i++)
			b.box(side * 1.23, 0.57 + i * 0.071, 4.39, 0.082, 0.043, 0.99, ink);
	}
	for (const z of [-4.26, 1.33]) {
		b.box(-1.296, 1.47, z, 0.08, 2.31, 1.14, ink);
		for (const s of [-1, 1])
			b.box(-1.35, 1.71, z + s * 0.26, 0.044, 1.73, 0.42, 0x304550);
	}
	b.box(0, 0.39, 5.25, 2.38, 0.22, 0.11, steel);
	for (let i = 0; i < 8; i++)
		b.box(0, 0.63 + i * 0.075, 5.23, 1.47, 0.038, 0.08, ink);
	for (const side of [-1, 1]) {
		b.box(side * 0.99, 0.88, 5.24, 0.185, 0.79, 0.092, ink);
		for (let i = 0; i < 3; i++)
			b.box(
				side * 0.99,
				0.68 + 0.23 * i,
				5.3,
				0.14,
				0.164,
				0.076,
				i === 2 ? 0xef9418 : 0xb92616,
			);
	}
	b.sign(0, 2.49, 5.31, 1.64, 0.36, "JOÃO PESSOA", "#e6efee", 0);
	b.sign(0.41, 1.49, 5.32, 0.56, 0.27, "0317", "#f4e3bf", 0);
	b.box(0, 2.11, -5.27, 0.048, 1.39, 0.05, steel);
	for (let i = 0; i < 2; i++)
		b.box(-0.61 + i * 1.1, 1.73, -5.29, 0.87, 0.037, 0.036, ink, 0, 0, 0.37);
	b.block(0, 0, 2.75, 10.58, 3.23);
}
