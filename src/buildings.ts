import { hitFront } from "./hit";
import { roof } from "./roof";
import { stormPane, windowPane } from "./frontage";
import * as T from "three";
import { District, ink, wood, steel } from "./architecture";
import {
	buildings,
	east,
	center,
	isKiosk,
	levels,
	type Point,
	type Shape,
} from "./map";

const glass = new T.MeshStandardMaterial({
	color: 0x68828d,
	metalness: 0.81,
	roughness: 0.18,
});
const panel = new T.BoxGeometry();
const leafBall = new T.IcosahedronGeometry(1, 1);
const shrub = new T.MeshStandardMaterial({ roughness: 1 });
const trim = [0xf1eddd, 0xd3c5a6, 0xcacccd, 0xe6d7c8, 0xf2e5cb];
const accent = [0x28646a, 0x774832, 0x557483, 0xb78050, 0x39444a];
type Design = {
	label: string;
	facing?: "north" | "south";
	color: number;
	sign?: string;
	slats?: boolean;
	hotel?: boolean;
	canopy?: boolean;
	ramp?: boolean;
};
export const landmarks: Record<number, Design> = {
	1158836180: {
		label: "PADARIA CABO BRANCO",
		color: 0xba5f2d,
		canopy: true,
		sign: "#ffce7f",
		slats: true,
	},
	1158836208: { label: "LUA CHEIA", color: 0x188a98, hotel: true, ramp: true },
	1158836206: {
		label: "POUSADA COSTERA",
		color: 0xb27146,
		slats: true,
		hotel: true,
	},
	696059898: { label: "EMPADINHA BARNABÉ", color: 0x904039, canopy: true },
	935884644: { label: "LOJAS", color: 0x536856, slats: true, canopy: true },
	935941043: { label: "MANAÇAI", color: 0x734269, canopy: true },
	935941042: {
		label: "FARINA   •   KOPENHAGEN",
		color: 0x72452b,
		slats: true,
		ramp: true,
	},
	246031870: {
		label: "SAL E BRASA",
		color: 0x764338,
		slats: true,
		canopy: true,
		ramp: true,
	},
	930742114: {
		label: "JARDIM CABO BRANCO",
		facing: "north",
		color: 0x44693f,
		slats: true,
		ramp: true,
	},
	930717160: {
		label: "HIT CABO BRANCO",
		facing: "north",
		color: 0x31464b,
		hotel: true,
		slats: true,
	},
	930742106: {
		label: "AMBASSADOR FLAT",
		color: 0x367a84,
		hotel: true,
		ramp: true,
	},
	930742102: {
		label: "NORD LUXXOR",
		color: 0x3e555a,
		hotel: true,
		slats: true,
	},
	262547186: { label: "N. SRA. DE GUADALUPE", color: 0xae9562 },
};
// Sem localização confirmada. Um futuro levantamento pode substituir esta função
// e associar o resultado a uma planta precisa sem alterar o gerador de vizinhos.
export function gilvanPlaceholder(site: Shape | null) {
	if (!site) return null;
	const b = new District(center(site)[1]);
	generic(b, site);
	b.finish();
	return b;
}
export function edges(a: Shape) {
	const area = a.points
		.slice(1)
		.reduce((s, [x, z], i) => s + a.points[i][0] * z - a.points[i][1] * x, 0);
	const direction = area > 0 ? 1 : -1;
	return a.points.slice(1).map(([x, z], i) => {
		const [u, v] = a.points[i];
		const length = Math.hypot(u - x, v - z);
		const angle = Math.atan2(direction * (z - v), direction * (u - x));
		const dx = Math.cos(angle),
			dz = -Math.sin(angle);
		const point = (along: number, out: number): Point => [
			(x + u) / 2 + dx * along - dz * out,
			(z + v) / 2 + dz * along + dx * out,
		];
		return { point, length, angle, east: -dz, south: dx };
	});
}
function generic(b: District, a: Shape, custom?: Design) {
	const [x, z] = center(a);
	const floors = levels(a),
		height = floors * 3.15 + 0.46;
	const close = x > east(z) - 95 && Math.abs(z) < 330;
	const detail = close || !!custom;
	const color = custom?.color ?? accent[a.id % accent.length],
		wall = trim[(a.id >> 3) % trim.length];
	const sides = edges(a).filter((s) => s.length > 2.5);
	// Acesso provável pela via transversal quando a lateral leste é geminada.
	function score(side: (typeof sides)[number]) {
		const facing = custom?.facing;
		const alignment = facing
			? side.south * (facing === "north" ? -1 : 1)
			: side.east;
		return alignment * 12 + side.length * 0.11;
	}
	const main = sides.slice().sort((i, j) => score(j) - score(i))[0];
	if (!main) return;
	if ((detail || floors >= 10) && a.id !== 930717160) roof(b, a, height, wall);
	const style = (a.id * 17) % 7;
	for (const face of sides) {
		const { length: w, point, angle } = face;
		const front = face === main;
		const full =
			detail && (face.east > -0.1 || !!custom || Math.abs(z + 77) < 29);
		const flank = full && Math.abs(face.south) > 0.8;
		const bakery = a.id === 1158836180 && face.south > 0.8;
		const buarque = a.id === 935941042 && face.south > 0.9 && w > 60;
		const gallery =
			full &&
			w > 7 &&
			(bakery ||
				buarque ||
				(flank && a.tags.building === "retail" && style % 2 === 0));
		const modules = Math.max(1, Math.floor(w / (3.08 + (a.id % 4) * 0.43)));
		const span = w / modules;
		function box(
			u: number,
			y: number,
			d: number,
			l: number,
			h: number,
			t: number,
			c: number,
			style = "",
		) {
			const [px, pz] = point(u, d);
			if (style === "glass")
				b.place(
					panel,
					h > 1 ? (b.night ? stormPane : windowPane) : glass,
					px,
					y,
					pz,
					l,
					h,
					t,
					c,
					angle,
				);
			else b.box(px, y, pz, l, h, t, c, angle, 0, 0, style);
		}
		if (a.id === 930717160 && front) {
			hitFront(b, w, angle, point, box);
			continue;
		}
		if (floors >= 10 && x < -220) {
			for (let f = 0; f < floors; f++) {
				const y = f * 3.15;
				box(0, y + 0.15, 0.29, w + 0.32, 0.37, 0.81, wall);
				box(
					0,
					y + 1.6,
					0.059,
					w * 0.94,
					1.94,
					0.118,
					f % 6 === 0 ? 0x486878 : 0x374855,
				);
			}
			for (let k = 0; k <= modules; k++)
				box(
					w * (k / modules - 0.5),
					height / 2,
					0.27,
					0.39,
					height,
					0.68,
					k % 4 === 0 ? color : wall,
				);
			continue;
		}
		if (!full && x < -220) {
			for (let f = 0; f < floors; f++)
				box(0, 1.74 + 3.15 * f, 0.02, w * 0.94, 1.5, 0.066, 0x566b74);
			continue;
		}
		box(0, height + 0.09, 0, w, 0.23, 0.33, style === 3 ? steel : wall);
		if (buarque) {
			// A última loja ocupa a esquina mais próxima do ponto publicado.
			// As divisões internas desse imóvel não constam do OSM.
			for (const [label, offset, width, color, paint] of [
				["60 SABORES ARTESANAL", 4.12, 8.18, "#fcf2ce", 0x167465],
				["MUSTA CHEFE", 13.42, 8.44, "#ffe8a6", 0x8c412b],
			] as const) {
				const u = w / 2 - offset;
				box(u, 3.04, 1.71, width, 0.99, 0.23, paint, "wall");
				const [px, pz] = point(u, 1.85);
				b.sign(px, 3.05, pz, width - 0.35, 0.75, label, color, angle);
				for (const sign of [-1, 1]) {
					const end = u + sign * (width / 2 - 0.16);
					box(end, 1.37, 1.51, 0.19, 2.74, 0.22, paint, "wall");
					const [x, z] = point(end, 1.51);
					b.block(x, z, 0.22, 0.22, 2.74);
				}
				for (let k = 0; k < 15; k++) {
					const t = u + ((k - 7) * width) / 15;
					box(t, 2.49, 1.78, width / 15, 0.077, 0.79, k % 2 ? paint : 0xf2e5c4);
					box(t, 2.39, 2.14, width / 15, 0.24, 0.055, k % 2 ? paint : 0xf2e5c4);
				}
				if (offset < 5) {
					box(u, 0.62, 0.56, 4.7, 0.85, 0.58, paint, "wall");
					box(u, 1.24, 0.5, 4.67, 0.46, 0.51, 0xb4dddd, "glass");
					for (let k = 0; k < 10; k++)
						box(
							u + (k - 4.5) * 0.45,
							0.82,
							0.872,
							0.38,
							0.14,
							0.044,
							[0xe6a28d, 0xc0c684, 0xf5df90, 0x855639][k % 4],
						);
				}
			}
		}
		if (gallery) {
			box(0, 2.91, 0.73, w, 0.24, 1.66, wood, "wall");
			box(0, 2.93, 1.55, w, 0.39, 0.18, color);
			box(0, 2.7, 1.58, w, 0.055, 0.12, ink);
			for (let i = 0; i < modules; i++) {
				const u = (i + 0.5) * span - w / 2;
				for (let k = 0; k < 6; k++)
					box(
						u + ((k - 2.5) * span) / 6,
						2.66,
						0.92,
						0.067,
						0.16,
						1.52,
						0x905637,
						"wall",
					);
				box(u, 2.64, 0.76, 1.22, 0.046, 0.09, 0xffd5a5);
				if (bakery && i === Math.floor(modules / 2)) {
					const [px, pz] = point(u, 1.68);
					b.sign(
						px,
						2.96,
						pz,
						Math.min(w - 1, span * 1.69),
						0.71,
						"PADARIA CABO BRANCO",
						"#ffde98",
						angle,
					);
				}
			}
		}
		if (full && (style === 2 || style === 5 || custom?.hotel)) {
			for (let i = 0; i <= modules; i++) {
				box(
					-w / 2 + i * span,
					height * 0.51,
					0.32,
					0.24,
					height,
					0.84,
					style === 2 ? color : wall,
					"wall",
				);
			}
		}

		for (let f = 0; f < floors; f++) {
			const y = f * 3.15;
			const balcony =
				full &&
				f > 0 &&
				(front || custom?.hotel || a.id % 3 === 0 || (flank && style === 4)) &&
				w > 4;
			const depth = balcony ? 1.08 + style * 0.099 : style === 2 ? 0.55 : 0.29;
			box(0, y + 0.13, depth * 0.44, w + 0.09, 0.22, depth, wall);
			if (balcony) {
				box(0, y + 1.27, depth - 0.14, w, 0.064, 0.067, steel);
				box(0, y + 0.39, depth - 0.14, w, 0.037, 0.04, steel);
				if (style === 4 || style === 0) {
					box(
						0,
						y + 0.61,
						depth - 0.08,
						w,
						0.88,
						0.18,
						style === 4 ? color : wall,
						"wall",
					);
				} else if ((a.id + f) % 3 !== 2)
					box(0, y + 0.75, depth - 0.17, w, 0.81, 0.031, 0x719398, "glass");
				for (let j = 0; j <= modules * 3; j++)
					box(
						-w / 2 + (j * w) / (modules * 3),
						y + 0.74,
						depth - 0.13,
						0.043,
						1.02,
						0.054,
						steel,
					);
			}
			for (let j = 0; j < modules; j++) {
				const u = (j + 0.5) * span - w / 2;
				const opening =
					f === 0 && (front || gallery)
						? span * 0.91
						: balcony
							? span * 0.74
							: span * (0.5 + 0.09 * (a.id % 3));
				const horizon = balcony || f === 0 ? 1.48 : 1.75,
					h = balcony || f === 0 ? 2.46 : 1.58;
				const tint = [0x637581, 0xc4d3cc, 0x909eae, 0x4d6268][
					(j * f + f + j + a.id) % 4
				];
				box(u, y + horizon, 0.058, opening, h, 0.096, tint, "glass");
				if (!full) continue;
				const frame =
					style === 1 || style === 3 ? ink : style === 4 ? color : wall;
				if (gallery && f === 0) {
					box(u, 2.14, 0.155, opening, 0.056, 0.145, steel);
					for (const side of [-1, 1])
						box(
							u + side * opening * 0.298,
							1.42,
							0.144,
							0.053,
							2.52,
							0.092,
							steel,
						);
					box(u, 0.53, 0.27, opening, 0.26, 0.29, color, "wall");
				}
				if (
					f > 0 &&
					(style === 1 || style === 5 || bakery) &&
					(j + f) % 3 === 1
				) {
					for (let k = 0; k < 9; k++)
						box(
							u + opening * 0.22,
							y + horizon - h * 0.38 + k * h * 0.096,
							0.29,
							opening * 0.42,
							0.071,
							0.165,
							0x8c5a37,
							"wall",
						);
				}

				if (b.night && f === 0 && (a.id + j) % 3 !== 0) {
					for (let k = 0; k < 4; k++) {
						const [px, pz] = point(u, 0.298 + 0.029 * k);
						b.box(
							px,
							0.64 + 0.43 * k,
							pz,
							opening + 0.09,
							0.22,
							0.077,
							0x76513b,
							angle,
							0,
							Math.sin(j * 8 + k) * 0.16,
							"rust",
						);
					}
				}
				if (b.night && full && f > 0 && (a.id * 7 + j * 3 + f) % 11 === 0) {
					const [px, pz] = point(u, 0.115);
					b.box(
						px,
						y + horizon,
						pz,
						opening * 0.94,
						h * 0.94,
						0.01,
						new T.Color(0.49, 0.253, 0.086),
						angle,
					);
				}
				box(u, y + horizon, 0.17, 0.06, h, 0.083, steel);
				box(u, y + horizon + h / 2, 0.27, opening + 0.23, 0.155, 0.62, frame);
				box(u, y + horizon - h / 2, 0.16, opening + 0.18, 0.125, 0.37, frame);
				for (const s of [-1, 1])
					box(
						u + s * (opening / 2 + 0.065),
						y + horizon,
						0.17,
						0.132,
						h,
						0.38,
						frame,
					);
				const slat = custom?.slats || a.id % 5 === 1;
				if (slat && j % 2 === 0 && (front || (flank && f > 0))) {
					for (let k = 0; k < 8; k++)
						box(
							u - opening * 0.45 + 0.111 * k,
							y + 1.45,
							0.423,
							0.066,
							2.62,
							0.12,
							0x98633e,
						);
				} else if (!balcony && (a.id + j + f) % 4 === 0) {
					box(u - 0.59, y + 0.68, 0.32, 0.82, 0.39, 0.45, 0xafa99c);
					for (let k = 0; k < 4; k++)
						box(
							u - 0.59,
							y + 0.55 + 0.069 * k,
							0.556,
							0.72,
							0.036,
							0.023,
							steel,
						);
				}
				if (balcony && (j + f + a.id) % 4 === 0) {
					box(u, y + 0.45, 0.94, 1.42, 0.56, 0.52, color);
					for (let k = 0; k < 5; k++) {
						const [px, pz] = point(u - 0.56 + 0.26 * k, 0.98);
						b.place(
							leafBall,
							shrub,
							px,
							y + 0.82 + 0.09 * Math.sin(j + k),
							pz,
							0.28,
							0.31,
							0.32,
							k % 2 ? 0x456127 : 0x667f2a,
						);
					}
				}
			}
			if (full) box(-w * 0.48, y + 1.54, 0.21, 0.23, 3.1, 0.5, color);
		}
		if (full && front && w > 5) {
			const [a, c] = point(-w * 0.5 + 0.35, 0.53);
			b.rod(a, height * 0.5, c, 0.105, height, steel);
			for (let j = 0; j < floors; j++)
				b.rod(a, j * 3.15 + 0.41, c, 0.143, 0.111, ink);
			if (w > 7) {
				for (const i of [-1, 1]) {
					const [px, pz] = point(i * (w / 2 - 1.42), 1.08);
					b.prop("planter_box_01", px, pz, 1.63, angle);
					b.prop("fern_02", px, pz, 1.95, angle, 0.655);
					b.block(px, pz, 1.34, 1.34, 0.88);
				}
			}
		}
		if (front && b.night && custom?.hotel && w > 9) {
			const [px, pz] = point(w * 0.39, 0.95);
			b.sign(
				px,
				height * 0.58,
				pz,
				1.3,
				Math.min(7, height * 0.7),
				"HOTEL",
				"#ff5a47",
				angle + 1.12,
				true,
			);
		}
		if (front && custom) {
			const width = Math.min(w, Math.max(4.5, custom.label.length * 0.51));
			box(0, 3.01, 0.71, w, 0.83, 1.47, color);
			const [sx, sz] = point(0, 1.46);
			b.sign(
				sx,
				3.01,
				sz,
				width,
				0.79,
				custom.label,
				custom.sign || "#f1eee1",
				angle,
			);
			for (let j = 0; j < modules; j++) {
				const u = (j + 0.5) * span - w / 2;
				box(u, 2.25, 0.148, span * 0.91, 0.06, 0.105, steel);
				for (const i of [-1, 1]) {
					box(u + i * 0.133, 1.11, 0.24, 0.036, 0.55, 0.084, 0xd3cdbf);
					box(u + i * 0.44 * span, 1.36, 0.121, 0.043, 2.39, 0.141, steel);
				}
				if (!custom.hotel) {
					for (let k = 0; k < 3; k++) {
						box(u, 0.76 + k * 0.34, 0.138, span * 0.77, 0.037, 0.19, wood);
						for (let n = 0; n < 6; n++) {
							const [px, pz] = point(u + (n - 2.5) * 0.24, 0.148);
							b.rod(
								px,
								0.875 + k * 0.34,
								pz,
								0.114,
								0.18,
								[0x777e37, 0x96673b, 0x9b4437, 0xb6b8ab][(k + n) % 4],
							);
						}
					}
				}
			}
			if (custom.canopy) {
				for (let i = 0; i < modules * 5; i++) {
					const u = ((i + 0.5) * span) / 5 - w / 2;
					const [px, pz] = point(u, 1.37);
					b.box(
						px,
						2.51,
						pz,
						span / 5,
						0.085,
						2.32,
						i % 2 ? wall : color,
						angle,
						0.16,
					);
					box(u, 2.23, 2.49, span / 5, 0.21, 0.057, i % 2 ? wall : color);
				}
			}
			if (custom.hotel) {
				const [tx, tz] = point(-w * 0.32, 1.68);
				b.sign(
					tx,
					height + 0.75,
					tz,
					Math.min(w, 10),
					1.27,
					custom.label,
					b.night ? "#ff6749" : "#ffc6b3",
					angle,
				);
			}
			if (custom.ramp) {
				const len = Math.min(6, w * 0.79);
				for (const d of [1.01, 2.3]) {
					for (let i = 0; i < 6; i++)
						box(
							(i / 5 - 0.5) * len,
							0.56 + i * 0.05,
							d,
							0.047,
							0.97,
							0.047,
							steel,
						);
					const [u, v] = point(0, d);
					b.box(u, 1.18, v, len, 0.048, 0.048, steel, angle, 0, 0.043);
				}
				const [u, v] = point(0, 1.65);
				b.box(u, 0.094, v, len, 0.138, 1.36, wall, angle, 0, 0.043);
			}
		}
	}
	if (a.id === 262547186) {
		b.box(x + 5, 10, z, 3.4, 20, 3.4, wall);
		b.box(x + 5, 21, z, 0.24, 4, 0.28, steel);
		b.box(x + 5, 21.5, z, 0.24, 0.24, 2.42, steel);
	}
}
export function architecture(scene: T.Scene, night: boolean) {
	const chunks = new Map<string, District>();
	for (const a of buildings) {
		const [x, z] = center(a);
		if (isKiosk(a) || (Math.abs(z) > 410 && levels(a) < 9)) continue;
		const key = `${Math.floor(x / 62)}-${Math.floor(z / 52)}`;
		const b = chunks.get(key) || new District(z, night);
		chunks.set(key, b);
		generic(b, a, landmarks[a.id]);
	}
	for (const b of chunks.values()) {
		b.finish();
		scene.add(b);
	}
	return [...chunks.values()];
}
