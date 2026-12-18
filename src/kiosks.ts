import * as T from "three";
import { District, pi, steel, wood } from "./architecture";
import { buildings, center, isKiosk, east } from "./map";

const names: Record<number, string> = {
	788616071: "TORORÓ",
	788616073: "ZEZÉ",
	788616077: "TROPICAL BAR",
	788616076: "ESTRELA DO MAR",
	788616068: "COWBOY",
	788616075: "DO NINO",
};
const tile = new T.ConeGeometry(1, 1, 4, 1, false, Math.PI / 4);
const plastic = new T.MeshStandardMaterial({ roughness: 0.48 });
const seat = new T.BoxGeometry();
function chair(
	b: District,
	x: number,
	z: number,
	a: number,
	fallen: boolean,
	color: number,
) {
	const rot = new T.Quaternion().setFromEuler(
		new T.Euler(fallen ? -1.49 : 0, a, 0, "YXZ"),
	);
	const p = new T.Vector3(x, fallen ? 0.28 : 0.12, z);
	const part = (
		u: number,
		y: number,
		v: number,
		w: number,
		h: number,
		d: number,
	) => {
		const m = new T.Matrix4().compose(
			new T.Vector3(u, y, v).applyQuaternion(rot).add(p),
			rot,
			new T.Vector3(w, h, d),
		);
		b.batch(seat, plastic, m, color);
	};
	part(0, 0.43, 0, 0.49, 0.06, 0.47);
	for (const i of [-1, 1]) {
		for (const j of [-1, 1])
			part(i * 0.19, 0.206, j * 0.184, 0.046, 0.452, 0.042);
		part(i * 0.218, 0.559, 0, 0.044, 0.193, 0.38);
	}
	for (let i = -2; i <= 2; i++)
		part(i * 0.099, 0.706, 0.208, 0.069, 0.57, 0.047);
	part(0, 0.956, 0.208, 0.482, 0.101, 0.056);
}
export function tables(b: District, x: number, z: number) {
	b.rod(x, 0.852, z, 0.956, 0.081, 0xeee9dd);
	b.rod(x, 0.45, z, 0.144, 0.78, steel);
	b.block(x, z, 1.3, 1.3, 0.96);
	for (let i = 0; i < 3; i++) {
		const a = (i * 2 * pi) / 3 + x;
		chair(
			b,
			x + Math.sin(a) * 0.899,
			z + Math.cos(a) * 0.899,
			a,
			b.night && i === 1,
			b.night ? (i ? 0xb3292a : 0xebba28) : 0xf8f8ef,
		);
	}
}
export function kiosks(scene: T.Scene, night: boolean) {
	const zones: District[] = [];
	for (const a of buildings) {
		const [x, z] = center(a);
		if (!isKiosk(a) || Math.abs(z) > 370) continue;
		const b = new District(z, night);
		const points = a.points;
		const dx = points[1][0] - points[0][0],
			dz = points[1][1] - points[0][1];
		const r = -Math.atan2(dz, dx),
			span = Math.hypot(dx, dz);
		b.position.set(x, 0, z);
		b.rotation.y = r;
		const roof = span * 0.93;
		const tiled = a.id % 3 !== 0;
		const name = names[a.id] || a.tags.name?.toUpperCase();
		b.box(0, 0.046, 0, span, 0.17, span, 0xd3c5a5, 0, 0, 0, "wall");
		b.box(0, 1.57, 0, 3.8, 3, 3.8, 0x978573, 0, 0, 0, "wall");
		b.block(0, 0, 4.7, 4.7);
		for (let k = 0; k < 4; k++) {
			const angle = (k * pi) / 2,
				c = Math.cos(angle),
				s = Math.sin(angle);
			b.box(s * 1.94, 1.93, c * 1.94, 3.68, 1.44, 0.106, 0x212e2e, angle);
			if (night) {
				for (let j = 0; j < 4; j++)
					b.box(
						s * 2.08 + c * (j - 1.5) * 0.81,
						1.86,
						c * 2.08 - s * (j - 1.5) * 0.81,
						0.68,
						0.084,
						0.085,
						new T.Color(0.49, 0.24, 0.055),
						angle,
					);
				b.box(
					s * 2.04,
					2.54,
					c * 2.04,
					3.53,
					0.04,
					0.05,
					new T.Color(1.13, 0.53, 0.17),
					angle,
				);
			}
			b.box(s * 2.12, 1.16, c * 2.12, 4.49, 0.117, 0.62, wood, angle);
			for (let j = 0; j < 14; j++) {
				const u = (j - 6.5) * 0.255;
				b.box(
					s * 1.94 + c * u,
					0.64,
					c * 1.94 - s * u,
					0.237,
					0.99,
					0.14,
					0x83533a,
					angle,
					0,
					0,
					"rust",
				);
				if (night && j % 4 === 0)
					b.box(
						s * 2 + c * u,
						1.92,
						c * 2 - s * u,
						0.139,
						1.5,
						0.087,
						wood,
						angle,
						0,
						j * 0.029,
					);
				if (j % 3)
					b.rod(
						s * 2.17 + c * u,
						1.357,
						c * 2.17 - s * u,
						0.078,
						0.26,
						j % 2 ? 0x4b8342 : 0xb76f28,
					);
			}
			b.box(s * 3.23, 3.03, c * 3.23, 6.52, 0.23, 0.188, wood, angle);
			if (name)
				b.sign(s * 3.38, 2.77, c * 3.38, 4.5, 0.59, name, "#ffe7b4", angle);
			b.rod((s + c) * 3.11, 1.56, (c - s) * 3.11, 0.175, 3.13, wood);
			if (tiled) {
				for (let j = 0; j < 22; j++) {
					if (night && k === 1 && j > 11 && j < 15) continue;
					const u = (j - 10.5) * 0.303;
					const len = 3.63 - Math.abs(u) * 1.09;
					b.box(
						s * (3.28 - len * 0.46) + c * u,
						3.13 + len * 0.19,
						c * (3.28 - len * 0.46) - s * u,
						0.31,
						0.122,
						len,
						j % 2 ? 0x814939 : 0xad6e4a,
						angle,
						0.39,
						0,
						"rust",
					);
				}
			}
		}
		if (night) {
			for (let i = 0; i < 5; i++) {
				b.box(
					-3.46 + i * 0.45,
					2.52,
					3.26,
					0.14,
					1.77,
					0.078,
					wood,
					0,
					0.29,
					-0.25 + i * 0.12,
					"rust",
				);
			}
		}
		if (!tiled) b.box(0, 3.21, 0, roof, 0.28, roof, 0xd8d8ca);
		else b.place(tile, plastic, 0, 3.69, 0, 4.67, 1.32, 4.67, 0x885742);
		b.finish();
		scene.add(b);
		zones.push(b);
		if (name) {
			const patio = new District(z, night);
			// Algumas mesas ficam voltadas para a ciclovia e outras na areia.
			tables(patio, east(z + 5.25) + 13.87, z + 5.25);
			if (night) {
				const near = east(z + 5.52);
				chair(patio, near + 9.65, z + 6.01, 1.3, true, 0xc53327);
				for (let j = 0; j < 7; j++) {
					const u = near + 14.74 + Math.sin(j * 3.1);
					patio.box(
						u,
						0.171 + (j % 3) * 0.069,
						z + 7.82 + Math.cos(j) * 0.57,
						0.14,
						0.08,
						1.72,
						wood,
						j * 0.24,
						0.094,
						0.12,
						"rust",
					);
				}
				patio.prop(
					"wooden_crate_01",
					near + 15.2,
					z + 6.93,
					1.13,
					-0.37,
					0.115,
				);
				patio.block(near + 15.2, z + 6.93, 1.17, 1.2, 1.23);
			}
			for (let i = 0; i < 3; i++) tables(patio, x + 6.6 + i * 3.2, z - 6);
			for (let i = 0; i < 2; i++) {
				patio.rod(x + 8 + i * 4, 1.42, z - 6, 0.067, 2.93, wood);
				patio.place(
					new T.ConeGeometry(2.06, 1.19, 16),
					plastic,
					x + 8 + i * 4,
					2.85,
					z - 6,
					1,
					1,
					1,
					0xc59f65,
				);
			}
			patio.finish();
			scene.add(patio);
			zones.push(patio);
		}
	}
	return zones;
}
