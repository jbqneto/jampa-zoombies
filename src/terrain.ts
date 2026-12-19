import { tracks } from "./tracks";
import { exterior } from "./cladding";
import { lotShade, roadWidth } from "./frontage";
import { paving } from "./pavement";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
	roads,
	bikeOffset,
	bikeHalfWidth,
	east,
	coast,
	elevation,
	buildings,
	levels,
	isKiosk,
	center,
	type Shape,
} from "./map";
import { surfaces } from "./assets";

export function ribbon(pairs: number[][], repeat: number) {
	const pos: number[] = [],
		uv: number[] = [],
		tri: number[] = [];
	let length = 0;
	pairs.forEach(([x, y, z, u, v, w], i) => {
		pos.push(x, y, z, u, v, w);
		if (i) {
			const p = pairs[i - 1];
			length += Math.hypot(p[0] - x, p[2] - z);
			const a = i * 2;
			tri.push(a - 2, a, a - 1, a - 1, a, a + 1);
		}
		uv.push(
			0,
			length / repeat,
			Math.hypot(u - x, w - z) / repeat,
			length / repeat,
		);
	});
	const g = new T.BufferGeometry();
	g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
	g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
	g.setIndex(tri);
	g.computeVertexNormals();
	return g;
}
export function footprints(scene: T.Scene, night: boolean) {
	const groups = new Map<string, T.BufferGeometry[]>();
	for (const a of buildings) {
		const [x, z] = center(a);
		if (isKiosk(a)) continue;
		const shape = new T.Shape(
			a.points.slice(0, -1).map(([x, z]) => new T.Vector2(x, -z)),
		);
		const h = Number(a.tags.height) || levels(a) * 3.15 + 0.46;
		const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
		g.rotateX(-Math.PI / 2);
		const palette = [
			0xfff0d7, 0xdddfd9, 0xc0ad9d, 0xe6e1d6, 0xc0caca, 0xd3beaa, 0xd5dfe6,
		];
		const pigment = new T.Color(palette[(a.id * 31) % palette.length]);
		const colors = new Float32Array(g.attributes.position.count * 3);
		for (let i = 0; i < colors.length; i += 3) pigment.toArray(colors, i);
		g.setAttribute("color", new T.BufferAttribute(colors, 3));
		const uv = g.attributes.uv;
		for (let i = 0; i < uv.count; i++)
			uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6);
		const key = `${Math.floor(z / 55)}/${Math.floor(x / 65)}`;
		const list = groups.get(key) || [];
		list.push(g);
		groups.set(key, list);
	}
	const mat = exterior(night);
	for (const list of groups.values()) {
		const mesh = new T.Mesh(mergeGeometries(list), mat);
		mesh.castShadow = mesh.receiveShadow = true;
		scene.add(mesh);
	}
}
export function route(a: Shape, width: number, y: number) {
	return ribbon(
		a.points.map(([x, z], i) => {
			const [x0, z0] = a.points[Math.max(0, i - 1)],
				[x1, z1] = a.points[Math.min(i + 1, a.points.length - 1)];
			const k = (width * 0.5) / Math.max(0.001, Math.hypot(x1 - x0, z1 - z0));
			const u = (z1 - z0) * k,
				v = (x0 - x1) * k;
			return [x - u, y, z - v, x + u, y, z + v];
		}),
		4,
	);
}
export function terrain(scene: T.Scene, night = false) {
	const walk = paving(night);
	const cement = new T.MeshStandardMaterial({
		color: 0xe4e3e1,
		map: surfaces.concrete_wall_004_Diffuse,
	});
	lotShade(cement);
	const asphalt = new T.MeshStandardMaterial({
		color: 0x98b1c8,
		map: surfaces.worn_asphalt_Diffuse,
		roughnessMap: surfaces.worn_asphalt_Rough,
		normalMap: surfaces.worn_asphalt_nor_gl,
		normalScale: new T.Vector2(0.45, 0.45),
		roughness: 0.94,
	});
	const sand = new T.MeshStandardMaterial({
		map: surfaces.coast_sand_01_Diffuse,
		normalMap: surfaces.coast_sand_01_nor_gl,
		roughness: 1,
	});
	const trackMap = tracks();
	sand.onBeforeCompile = (shader) => {
		shader.uniforms.trackMap = { value: trackMap };
		shader.vertexShader = `varying float damp;varying vec2 beach;\n${shader.vertexShader.replace(
			"#include <begin_vertex>",
			`#include <begin_vertex>
 beach=position.xz;damp=1.-smoothstep(-3.11,-2.61,position.y);`,
		)}`;
		shader.fragmentShader = `varying float damp; varying vec2 beach; uniform sampler2D trackMap;\n${shader.fragmentShader
			.replace(
				"#include <color_fragment>",
				`#include <color_fragment>
 vec3 detail=texture2D(map,vMapUv*vec2(.31,.18)).rgb;
 float trail=texture2D(trackMap,beach/32.).r;
 vec3 patchColor=texture2D(map,beach*.032+detail.rg*.076).rgb;
 float dampEdge=clamp(damp+.39*(patchColor.r-.44),0.,1.);
 float wind=sin(beach.x*17.+beach.y*3.+detail.r*14.)*.032;
 diffuseColor.rgb*=(.64+.81*detail+wind)*(.79+.54*patchColor)*(1.-.66*dampEdge);
 diffuseColor.rgb*=1.+(trail-.667)*(.76-.41*damp);
 
 `,
			)
			.replace(
				"#include <roughnessmap_fragment>",
				`#include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.23,damp);`,
			)}`;
	};
	const bike = new T.MeshStandardMaterial({
		map: surfaces.concrete_wall_004_Diffuse,
		color: 0xb85044,
		normalMap: surfaces.worn_asphalt_nor_gl,
		normalScale: new T.Vector2(0.29, 0.29),
		roughnessMap: surfaces.worn_asphalt_Rough,
	});
	const lines = new T.MeshStandardMaterial({ color: 0xf2e5cf });
	function put(g: T.BufferGeometry, m: T.Material) {
		const mesh = new T.Mesh(g, m);
		mesh.receiveShadow = true;
		scene.add(mesh);
	}
	// Ainda sem levantamento de acessibilidade. A faixa de piso contrastante
	// marca a linha de circulação levantada, sem atestar piso tátil no local.
	const promenade = roads.filter(
		(a) =>
			a.tags.highway === "footway" &&
			a.tags.surface === "paving_stones" &&
			a.points.every(([x, z]) => x - east(z) > 8.45 && x - east(z) < 15),
	);
	if (promenade.length) {
		const border = new T.MeshStandardMaterial({
			map: surfaces.concrete_wall_004_Diffuse,
			color: 0xb79866,
		});
		put(mergeGeometries(promenade.map((a) => route(a, 0.34, 0.063))), border);
	}
	const service = new T.MeshStandardMaterial({
		map: walk.map,
		color: 0x999891,
		roughness: 0.84,
	});
	const segments: T.BufferGeometry[] = [];
	for (const a of roads) {
		if (
			![
				"primary",
				"secondary",
				"residential",
				"tertiary",
				"service",
				"unclassified",
				"primary_link",
			].includes(a.tags.highway)
		)
			continue;
		if (a.tags.name === "Avenida Cabo Branco") continue;
		const road = route(a, roadWidth(a), -0.006 - (a.id % 9) * 0.0005);
		if (a.tags.surface === "paving_stones") put(road, service);
		else segments.push(road);
	}
	put(mergeGeometries(segments), asphalt);
	for (let start = -460; start < 530; start += 90) {
		function strip(a: number, b: number, y: number, m: T.Material, size = 4) {
			const pairs = Array.from({ length: 91 }, (_, i) => {
				const z = start + i,
					x = east(z);
				return [x + a, y, z, x + b, y, z];
			});
			put(ribbon(pairs, size), m);
		}
		strip(-650, night ? -5 : 5, -0.02, cement, 4);
		if (!night) strip(-5, 5, 0, asphalt);
		strip(5, 16, 0.059, walk, 6);
		function cycleStrip(a: number, b: number, y: number, m: T.Material) {
			put(
				ribbon(
					Array.from({ length: 91 }, (_, i) => {
						const z = start + i,
							x = east(z) + bikeOffset(z),
							h = bikeHalfWidth(z);
						return [x + a * h, y, z, x + b * h, y, z];
					}),
					4,
				),
				m,
			);
		}
		cycleStrip(-1, 1, 0.069, bike);
		cycleStrip(-0.94, -0.87, 0.074, lines);
		cycleStrip(0.87, 0.94, 0.074, lines);
		for (const x of [-4.88, 2.38])
			strip(x, x + 0.089, x > 5 ? 0.074 : 0.009, lines);
		for (const [a, b] of [
			[0, 0.1],
			[0.1, 0.3],
			[0.3, 0.55],
			[0.55, 0.8],
			[0.8, 1.04],
		]) {
			put(
				ribbon(
					Array.from({ length: 91 }, (_, i) => {
						const z = start + i,
							x = east(z) + 15.98,
							w = coast(z) - x;
						return [
							x + w * a,
							elevation(x + w * a, z),
							z,
							x + w * b,
							elevation(x + w * b, z),
							z,
						];
					}),
					6,
				),
				sand,
			);
		}
	}
}
