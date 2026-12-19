import { clock } from "./atmosphere";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { canvas, models, surfaces, texture } from "./assets";
import { soft, glow } from "./effects";

export const pi = Math.PI;
export const ink = 0x20232b,
	steel = 0x535763,
	wood = 0x725244;
export const amber = new T.Color(7, 4.2, 1.9),
	red = new T.Color(5, 0.12, 0.08);
export type Paint = number | T.Color;
const cube = new T.BoxGeometry(),
	round = new RoundedBoxGeometry(1, 1, 1, 1, 0.1);
const pipe = new T.CylinderGeometry(0.5, 0.5, 1, 10);
const patch = new T.PlaneGeometry().rotateX(-pi / 2);
const metal = new T.MeshStandardMaterial({ roughness: 0.45, metalness: 0.25 });
const basic = new T.MeshBasicMaterial();
const shadow = new T.MeshBasicMaterial({
	map: soft,
	color: 0x030405,
	transparent: true,
	opacity: 0.94,
	depthWrite: false,
});
const obj = new T.Object3D();
export type Cover = { x: number; z: number; w: number; d: number; h: number };
const propBounds = new WeakMap<T.Object3D, T.Box3>();
export class District extends T.Group {
	batches = new Map<
		string,
		{ geo: T.BufferGeometry; mat: T.Material; items: [T.Matrix4, T.Color][] }
	>();
	covers: Cover[] = [];
	concrete = new T.MeshStandardMaterial({
		map: surfaces.concrete_wall_004_Diffuse,
	});
	rust = new T.MeshStandardMaterial({
		map: surfaces.rusty_metal_04_Diffuse,
		metalness: 0.42,
		roughness: 0.6,
	});
	constructor(
		public center: number,
		public night = false,
	) {
		super();
	}
	block(x: number, z: number, w: number, d: number, h = 4) {
		this.covers.push({ x, z, w, d, h });
		this.place(patch, shadow, x, 0.024, z, w * 2.7, 1, d * 2.15, 0xffffff);
	}
	batch(
		geo: T.BufferGeometry,
		mat: T.Material,
		matrix: T.Matrix4,
		color: Paint,
	) {
		const key = `${geo.id}-${mat.id}`;
		let b = this.batches.get(key);
		if (!b) {
			b = { geo, mat, items: [] };
			this.batches.set(key, b);
		}
		b.items.push([matrix.clone(), new T.Color(color)]);
	}
	place(
		geo: T.BufferGeometry,
		mat: T.Material,
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		color: Paint,
		ry = 0,
		rx = 0,
		rz = 0,
	) {
		obj.position.set(x, y, z);
		obj.rotation.set(rx, ry, rz, "YXZ");
		obj.scale.set(w, h, d);
		obj.updateMatrix();
		this.batch(geo, mat, obj.matrix, color);
	}
	box(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		color: Paint,
		ry = 0,
		rx = 0,
		rz = 0,
		style = "",
	) {
		this.place(
			style === "round" || style === "debris" ? round : cube,
			typeof color !== "number"
				? basic
				: style === "wall" || style === "debris"
					? this.concrete
					: style === "rust"
						? this.rust
						: metal,
			x,
			y,
			z,
			w,
			h,
			d,
			color,
			ry,
			rx,
			rz,
		);
	}
	rod(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		c: Paint,
		rz = 0,
		rx = 0,
	) {
		this.place(
			pipe,
			typeof c === "number" ? metal : basic,
			x,
			y,
			z,
			w,
			h,
			w,
			c,
			0,
			rx,
			rz,
		);
	}
	wire(p: number[][], width = 0.013, c = ink) {
		const curve = new T.CatmullRomCurve3(
			p.map(([x, y, z]) => new T.Vector3(x, y, z)),
		);
		const tube = new T.TubeGeometry(
			curve,
			Math.min(32, p.length * 5),
			width,
			5,
		);
		const m = new T.Mesh(tube, new T.MeshStandardMaterial({ color: c }));
		this.add(m);
	}
	prop(
		name: string,
		x: number,
		z: number,
		size: number,
		ry = 0,
		y = 0,
		rz = 0,
	) {
		const model = models[name].scene;
		model.updateMatrixWorld();
		const bounds =
			propBounds.get(model) ?? new T.Box3().setFromObject(model, true);
		propBounds.set(model, bounds);
		const v = bounds.getSize(new T.Vector3()),
			mid = bounds.getCenter(new T.Vector3());
		const scale = size / Math.max(v.x, v.y, v.z);
		obj.rotation.set(0, ry, rz, "YXZ");
		obj.scale.set(
			scale,
			name.startsWith("concrete") ? 0.43 * scale : scale,
			scale,
		);
		obj.position.set(x, y, z);
		obj.updateMatrix();
		obj.matrix.multiply(
			new T.Matrix4().makeTranslation(-mid.x, -bounds.min.y, -mid.z),
		);
		model.traverse((o) => {
			if (o instanceof T.Mesh)
				this.batch(
					o.geometry,
					o.material,
					obj.matrix.clone().multiply(o.matrixWorld),
					0xffffff,
				);
		});
		return v.multiplyScalar(scale);
	}
	sign(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		text: string,
		color: string,
		angle: number,
		vertical = false,
	) {
		const c = canvas(vertical ? 128 : 768, vertical ? 768 : 128);
		c.fillStyle = this.night ? "#11151c" : "#233237";
		c.fillRect(0, 0, c.canvas.width, c.canvas.height);
		c.strokeStyle = c.fillStyle = color;
		c.shadowColor = color;
		c.shadowBlur = this.night ? 9 : 0;
		c.lineWidth = 2.2;
		c.strokeRect(6, 6, c.canvas.width - 12, c.canvas.height - 12);
		c.textAlign = "center";
		c.textBaseline = "middle";
		c.font = '700 92px "Barlow Condensed",sans-serif';
		if (vertical)
			Array.from(text).forEach((a, i) => {
				c.fillText(a, 64, (768 * (i + 0.5)) / text.length);
			});
		else c.fillText(text, 384, 64, 724);
		const map = texture(c);
		map.anisotropy = 8;
		const m = new T.Mesh(
			new T.PlaneGeometry(w, h),
			new T.MeshBasicMaterial({
				map,
				color: new T.Color().setScalar(this.night ? 2.45 : 0.66),
			}),
		);
		m.position.set(x, y, z);
		m.rotation.y = angle;
		if (this.night)
			m.userData.neon = text.includes("HOTEL")
				? "rgb(197,41,20)"
				: text === "FARMÁCIA"
					? "rgb(6,89,61)"
					: "rgb(124,86,52)";
		this.add(m);
	}
	finish() {
		for (const { geo, mat, items } of this.batches.values()) {
			const mesh = new T.InstancedMesh(geo, mat, items.length);
			items.forEach(([m, c], i) => {
				mesh.setMatrixAt(i, m);
				mesh.setColorAt(i, c);
			});
			if (mat === bark) mesh.customDepthMaterial = trunkShadow;
			mesh.castShadow = mesh.receiveShadow = mat !== basic && !mat.transparent;
			this.add(mesh);
		}
		this.batches.clear();
	}
}
export function lamp(b: District, x: number, z: number, broken = false) {
	const s = Math.sign(x);
	b.rod(x, 0.56, z, 0.26, 1.12, ink);
	const top = x - (broken ? 2.3 : 0) * s;
	b.rod(
		(x + top) / 2,
		2.86,
		z,
		0.118,
		broken ? 6.18 : 5.72,
		steel,
		broken ? s * 0.414 : 0,
	);
	b.wire(
		[
			[top, 5.12, z],
			[top, 5.78, z],
			[top - 0.47 * s, 6.16, z],
			[top - 1.45 * s, 6.05, z],
			[top - 1.59 * s, 5.88, z],
		],
		0.068,
		steel,
	);
	b.rod(top - 1.59 * s, 5.83, z, 0.77, 0.15, ink);
	b.rod(top - 1.59 * s, 5.73, z, 0.65, 0.083, b.night ? amber : 0xe4e1d6);
	if (b.night)
		glow(b, top - 1.59 * s, 5.63, z, 3.9, new T.Color(2.1, 1.36, 0.53));
	b.block(x, z, 0.25, 0.25);
}

function canopy() {
	const c = canvas(256, 512);
	c.fillStyle = "#fff";
	c.fillRect(126, 0, 4, 512);
	for (const s of [-1, 1])
		for (let i = 0; i < 64; i++) {
			c.fillStyle = ["#ccd690", "#99aa63", "#819148", "#afc276"][i % 4];
			const y = i * 7.28,
				w = (54 + Math.random() * 67) * Math.sin(((y + 42) / 490) * pi) ** 0.65;
			c.beginPath();
			c.moveTo(128, y);
			c.quadraticCurveTo(
				128 + s * w * 0.85,
				y + 19,
				128 + s * w,
				y + 58 + Math.random() * 54,
			);
			c.quadraticCurveTo(128 + s * w * 0.61, y + 37, 128, y + 6.6);
			c.fill();
		}
	const g = new T.PlaneGeometry(1.48, 1, 4, 10),
		p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const t = 0.5 - p.getY(i);
		p.setXYZ(
			i,
			p.getX(i),
			Math.sin(t * pi) * 0.92 - t * 0.93 - Math.abs(p.getX(i)) * 0.51,
			4.6 * t,
		);
	}
	g.computeVertexNormals();
	return {
		g,
		m: new T.MeshStandardMaterial({
			map: texture(c),
			side: T.DoubleSide,
			alphaTest: 0.32,
			roughness: 0.7,
		}),
	};
}
const leaf = canopy();
const trunk = new T.CylinderGeometry(0.131, 0.226, 1, 9, 10);
const bark = new T.MeshStandardMaterial({ roughness: 0.89 });
bark.onBeforeCompile = (s) => {
	s.vertexShader =
		"varying float stem;\n" +
		s.vertexShader.replace(
			"#include <begin_vertex>",
			`#include <begin_vertex>
 float rise=position.y+.5;
 stem=rise*length(instanceMatrix[1].xyz);
 transformed.x+=sin(instanceMatrix[3].z)*1.17*rise*rise;
 transformed.z+=sin(rise*3.25)*.34;
 transformed.xz*=1.+.041*cos(stem*43.)+.28*exp(-stem*2.);
 `,
		);
	s.fragmentShader =
		"varying float stem;\n" +
		s.fragmentShader.replace(
			"#include <color_fragment>",
			`#include <color_fragment>
 float wrap=stem*6.9+sin(stem*14.)*.13;
 float ridge=smoothstep(.04,.18,fract(wrap));
 diffuseColor.rgb*=.42+.47*ridge+.23*fract(sin(floor(wrap)*91.)*381.);
 `,
		);
};
const trunkShadow = new T.MeshDepthMaterial({
	depthPacking: T.RGBADepthPacking,
});
trunkShadow.onBeforeCompile = bark.onBeforeCompile;
leaf.m.onBeforeCompile = (shader) => {
	shader.uniforms.wind = clock;
	shader.vertexShader = `uniform float wind;\n${shader.vertexShader.replace(
		"#include <begin_vertex>",
		`#include <begin_vertex>
 transformed.x+=.145*sin(wind*1.7+instanceMatrix[3].z+position.z*.49)*position.z;
 transformed.y+=.037*cos(wind*2.1+instanceMatrix[3].x)*position.z;`,
	)}`;
};
export function palm(b: District, x: number, z: number, h: number, y = 0) {
	const bend = Math.sin(z) * 1.17;
	b.place(
		trunk,
		bark,
		x,
		y + h * 0.5,
		z,
		1,
		h,
		1,
		Math.cos(x) > 0.3 ? 0x86715d : 0x665348,
	);
	const crown = 0.83 + 0.21 * Math.sin(z * 12.7) + 0.21 * Math.min(h / 9, 1);
	for (let i = 0; i < 7; i++)
		b.rod(
			x + bend * (1 - (i * 0.125) / h) ** 2,
			y + h - i * 0.125,
			z,
			0.51 - i * 0.021,
			0.1,
			0x33231e,
		);
	for (let i = 0; i < 17 + Math.floor(4 * crown); i++)
		b.place(
			leaf.g,
			leaf.m,
			x + bend,
			h + y,
			z,
			crown * (0.92 + 0.19 * Math.sin(i + z)),
			crown,
			crown * (0.73 + (i % 4) * 0.11),
			i > 16 && Math.cos(z + i) > 0.36
				? 0x98703a
				: [0x345729, 0x709448, 0x87a04c, 0x648849][i % 4],
			i * 2.39 + z,
			-1.08 + i * 0.106 + 0.19 * Math.sin(z + i * 2),
			0.22 * Math.sin(i),
		);
	b.block(x, z, 0.44, 0.44);
}
export function debris(b: District, x: number, z: number) {
	for (let i = 0; i < 18; i++) {
		const a = i * 1.93,
			u = x + Math.sin(a) * i * 0.078,
			v = z + Math.cos(a) * i * 0.11;
		b.box(
			u,
			0.17 + 0.67 * (1 - i / 18),
			v,
			0.55 + (i % 5) * 0.11,
			0.29,
			0.49,
			0xeae3da,
			i,
			Math.cos(i) * 0.78,
			Math.sin(i) * 0.75,
			"debris",
		);
		if (i % 3 === 0)
			b.box(u, 0.51, v, 0.153, 0.104, 2.38, 0x786352, i, 0.35, 0.15, "rust");
	}
	b.block(x, z, 2.2, 2.6, 0.9);
}
