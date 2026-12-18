import * as T from "three";
import { type District, pi, steel, ink, amber } from "./architecture";
import { glow } from "./effects";

const tyre = new T.TorusGeometry(0.288, 0.091, 10, 36);
const rubber = new T.MeshStandardMaterial({ roughness: 0.89 });
const rim = new T.CylinderGeometry(0.213, 0.213, 0.088, 32);
const chrome = new T.MeshStandardMaterial({ roughness: 0.24, metalness: 0.71 });
// Perfis transversais da carroceria. O eixo longitudinal aponta para +Z.
function shell(
	b: District,
	x: number,
	z: number,
	profile: number[][],
	color: number,
	glass = false,
) {
	const v: number[] = [],
		uv: number[] = [],
		index: number[] = [];
	const points = new T.CatmullRomCurve3(
		profile.map(([u, w, , top]) => new T.Vector3(u, w, top)),
	).getPoints(28);
	for (const [i, { x: u, y: w, z: top }] of points.entries()) {
		const base = glass ? 0.89 : 0.33;
		for (const [j, [side, h]] of [
			[-0.98, base],
			[-1, base + 0.061],
			[-1, top - 0.16],
			[-0.98, top - 0.076],
			[-0.92, top - 0.014],
			[-0.72, top + 0.017],
			[0, top + 0.038],
			[0.72, top + 0.017],
			[0.92, top - 0.014],
			[0.98, top - 0.076],
			[1, top - 0.16],
			[1, base + 0.061],
			[0.98, base],
		].entries()) {
			v.push(x + side * w, h, z + u);
			uv.push((side + 1) * 0.5, (u + 2.5) * 0.2);
			if (i && j) {
				const k = i * 13 + j;
				index.push(k - 14, k - 1, k, k, k - 13, k - 14);
			}
		}
	}
	const geo = new T.BufferGeometry();
	geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
	geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
	geo.setIndex(index);
	geo.computeVertexNormals();
	const mat = new T.MeshStandardMaterial({
		color,
		map: glass || !b.night ? null : b.rust.map,
		metalness: glass ? 0.4 : 0.39,
		roughness: glass ? 0.099 : b.night ? 0.48 : 0.23,
		side: T.DoubleSide,
	});
	if (glass) {
		mat.onBeforeCompile = (shader) => {
			shader.fragmentShader = shader.fragmentShader.replace(
				"#include <opaque_fragment>",
				`
 float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 vec3 ref=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 outgoingLight+=vec3(.066,.09,.115)*(.38+edge*1.6)*smoothstep(-.4,.28,ref.y)*${b.night ? ".14" : "1."};
 #include <opaque_fragment>`,
			);
		};
	}
	const part = new T.Mesh(geo, mat);
	part.castShadow = true;
	b.add(part);
}
export function wreck(
	b: District,
	x: number,
	z: number,
	van = false,
	paint = 0x867679,
) {
	const box = b.box.bind(b),
		body = van ? 0x65746b : paint;
	shell(
		b,
		x,
		z,
		[
			[-2.42, 0.84, 0.42, 0.71],
			[-2.21, 0.98, 0.46, 0.91],
			[-1.42, 1.015, 0.4, 1.01],
			[0.86, 1.01, 0.44, 1.04],
			[1.68, 1.02, 0.37, 0.98],
			[2.22, 0.96, 0.41, 0.92],
			[2.36, 0.91, 0.44, 0.78],
		],
		body,
	);
	const roof = van ? 2.36 : 1.46;
	shell(
		b,
		x,
		z,
		[
			[-1.57, 0.96, 0.71, 0.958],
			[-0.66, 0.85, 0.87, roof],
			[0.23, 0.85, 0.87, roof + 0.052],
			[van ? 2.15 : 0.78, 0.85, 0.91, roof],
			[van ? 2.34 : 1.72, 0.94, 0.79, 0.981],
		],
		0x131a21,
		true,
	);
	box(
		x,
		roof + 0.056,
		z + (van ? 0.77 : 0.08),
		1.59,
		0.094,
		van ? 2.95 : 1.51,
		body,
		0,
		0,
		0,
		"round",
	);
	for (const s of [-1, 1]) {
		const flank = x + s * 0.995;
		box(flank, 0.762, z, 0.042, 0.023, 4.11, steel);
		box(flank, 0.65, z, 0.046, 0.64, 0.018, ink);
		box(x + s * 0.876, 1.23, z + 1.16, 0.11, 1.13, 0.14, body, 0, -1.099);
		box(x + s * 0.89, 0.975, z, 0.062, 0.047, 2.38, steel);
		box(flank, 0.39, z, 0.084, 0.144, 2.38, ink);
		box(x + s * 0.88, (roof + 1) / 2, z + 0.14, 0.105, roof - 1, 0.119, ink);
		box(
			x + s * 0.86,
			(roof + 1) / 2,
			z - 1.08,
			0.085,
			van ? 1.64 : 1.047,
			0.098,
			steel,
			0,
			van ? 0.56 : 1,
		);
		box(x + s * 1.08, 1.04, z - 0.86, 0.26, 0.148, 0.22, ink, 0, 0, 0, "round");
		if (van) {
			box(
				x + s * 0.91,
				1.62,
				z + 1.23,
				0.14,
				1.39,
				2.11,
				0x939c92,
				0,
				0,
				0,
				"wall",
			);
			box(x + s * 0.989, 1.51, z + 1.25, 0.04, 0.26, 2.09, 0x9e3029);
			box(flank, 1.91, z + 1.17, 0.038, 0.64, 0.19, 0xbf3c2c);
			box(flank, 1.91, z + 1.17, 0.038, 0.19, 0.64, 0xbf3c2c);
		}
		for (const t of [-1, 1]) {
			const u = z + t * 1.52;
			b.place(
				tyre,
				rubber,
				x + s * 0.967,
				0.379,
				u,
				1,
				1,
				1.6,
				0x141619,
				pi / 2,
			);
			b.place(
				rim,
				chrome,
				x + s * 1.07,
				0.379,
				u,
				1,
				1,
				1,
				steel,
				0,
				0,
				pi / 2,
			);
			b.rod(x + s * 1.119, 0.379, u, 0.388, 0.031, 0x272935, pi / 2);
			for (let j = 0; j < 10; j++) {
				const a = (j * pi) / 5;
				box(
					x + s * 1.14,
					0.379 + 0.116 * Math.cos(a),
					u + 0.116 * Math.sin(a),
					0.019,
					0.15,
					0.029,
					0xb4b8b8,
					0,
					a,
				);
			}
			b.rod(x + s * 1.148, 0.379, u, 0.108, 0.038, 0xa3a5a9, pi / 2);
			box(flank, 0.93, z + t * 0.42, 0.072, 0.054, 0.23, steel);
		}
	}
	for (const s of [-1, 1]) {
		box(x, 0.607, z + s * 2.347, 1.84, 0.49, 0.136, body, 0, 0, 0, "round");
		box(x, 0.386, z + s * 2.387, 1.9, 0.159, 0.124, ink, 0, 0, 0, "round");
		box(x, 0.642, z + s * 2.427, 1.089, 0.284, 0.072, ink, 0, 0, 0, "round");
		for (let j = -3; j <= 3; j++)
			box(x, 0.642 + j * 0.04, z + s * 2.469, 1.037, 0.012, 0.017, steel);
		box(x, 0.421, z + s * 2.512, 0.47, 0.13, 0.024, 0xddddce);
		for (const j of [-1, 1]) {
			const lens = s > 0 ? 0xc22111 : 0xd9e4ed;
			box(
				x + j * 0.729,
				0.742,
				z + s * 2.423,
				0.419,
				0.158,
				0.08,
				0x27282b,
				j * s * 0.22,
				0,
				j * 0.16,
				"round",
			);
			box(
				x + j * 0.724,
				0.759,
				z + s * 2.474,
				0.374,
				0.081,
				0.038,
				lens,
				j * s * 0.22,
				0,
				j * 0.16,
				"round",
			);
			box(x + j * 0.748, 0.505, z + s * 2.427, 0.191, 0.051, 0.035, 0xab9e75);
		}
		if (van)
			for (const j of [-1, 1])
				for (const offset of [0.645, 0.866]) {
					b.rod(
						x + j * offset,
						0.694,
						z + s * 2.445,
						0.222,
						0.12,
						steel,
						0,
						pi / 2,
					);
					b.rod(
						x + j * offset,
						0.694,
						z + s * 2.51,
						0.183,
						0.022,
						van && j < 0 && s < 0 ? amber : s > 0 ? 0xa32012 : 0xdbdbca,
						0,
						pi / 2,
					);
				}
	}
	if (van) {
		for (const side of [-1, 1]) {
			box(x + side * 0.79, roof + 0.18, z + 0.92, 0.056, 0.17, 2.38, steel);
			box(
				x + side * 1.14,
				1.63,
				z - 0.97,
				0.29,
				0.45,
				0.18,
				steel,
				0,
				0,
				0,
				"round",
			);
			box(
				x + side * 0.46,
				1.34,
				z - 1.42,
				0.64,
				0.042,
				0.038,
				steel,
				0,
				0,
				0.19,
			);
			box(
				x + side * 0.51,
				0.69,
				z - 2.565,
				0.065,
				0.66,
				0.067,
				steel,
				0,
				0,
				0.11,
			);
		}
		for (let i = 0; i < 6; i++)
			box(x, roof + 0.16, z - 0.16 + i * 0.43, 1.73, 0.049, 0.048, steel);
		for (let i = -2; i < 3; i++)
			box(x + 0.32 * i, 1.65, z - 1.17, 0.028, 1.58, 0.037, ink, 0, 0.552);
		for (let i = 0; i < 3; i++)
			box(x, 0.42 + i * 0.18, z - 2.596, 1.14, 0.047, 0.056, steel);
		for (let i = 0; i < 5; i++)
			box(
				x - 0.29 + i * 0.13,
				1.015,
				z - 1.85,
				0.052,
				0.04,
				0.47,
				ink,
				0,
				0.07,
			);
		box(x, roof + 0.18, z - 0.27, 1.38, 0.19, 0.41, ink);
		box(
			x - 0.46,
			roof + 0.19,
			z - 0.28,
			0.38,
			0.16,
			0.45,
			new T.Color(1.3, 0.014, 0.017),
		);
		glow(b, x - 0.73, 0.7, z - 2.6, 1.38, new T.Color(0.75, 0.49, 0.21));
	}
	if (!van && b.night) {
		for (let i = 0; i < 18; i++) {
			const offset = Math.sin(i * 31.1) * 0.86;
			box(
				x + offset,
				0.997 + 0.056 * Math.sin(i),
				z - 1.86 + Math.cos(i) * 0.27,
				0.12,
				0.19,
				0.29,
				0x5c514e,
				i,
				0.46,
				i * 0.18,
				"rust",
			);
		}
		for (const s of [-1, 1]) {
			box(
				x + s * 0.68,
				1.105,
				z - 1.91,
				0.37,
				0.11,
				0.73,
				0x655a53,
				0,
				s * 0.14,
				s * 0.68,
				"rust",
			);
			b.wire(
				[
					[x + s * 0.74, 0.97, z - 2.22],
					[x + s * 0.72, 1.26, z - 2.02],
					[x + s * 0.3, 1.1, z - 1.76],
				],
				0.042,
				steel,
			);
		}
		b.rod(x, 1.15, z - 1.85, 0.45, 0.12, steel);
		box(x, 0.34, z - 2.61, 2.15, 0.114, 0.137, 0x4c4947, 0, 0, -0.071, "round");
	}
	b.block(x, z, 2.18, 4.98, roof);
}
