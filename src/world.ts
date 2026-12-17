import * as T from "three";
import { canvas, texture } from "./atmosphere";
import { east, kiosks, streets } from "./map";

let seed = 123;
function rand() {
	seed = (seed * 16807) % 2147483647;
	return seed / 2147483647;
}
function pick<T>(list: T[]) {
	return list[Math.floor(rand() * list.length)];
}
type Paint = string | T.Color;
const warm = new T.Color(5, 2, 0.48),
	neon = new T.Color(0.12, 3, 2.7),
	pink = new T.Color(5, 0.16, 0.29);
const dark = "#222035",
	wood = "#874939",
	steel = "#35364c";
const pi = Math.PI;
function repeat(c: CanvasRenderingContext2D) {
	const t = texture(c);
	t.wrapS = t.wrapT = T.RepeatWrapping;
	t.anisotropy = 4;
	return t;
}
function paving(kind: string) {
	const c = canvas(512);
	c.fillStyle = kind;
	c.fillRect(0, 0, 512, 512);
	if (kind === "mosaic") {
		for (let j = 0; j < 64; j++)
			for (let i = 0; i < 64; i++) {
				const l =
					(Math.sin(i * 0.19635 + 1.6 * Math.cos(j * 0.098175)) > 0.54
						? 21
						: 76) +
					rand() * 13;
				c.fillStyle = `hsl(32 16% ${l}%)`;
				c.fillRect(i * 8, j * 8, 7.6, 7.6);
			}
	} else if (kind === "#464052") {
		for (let i = 0; i < 95; i++) {
			c.strokeStyle = "rgba(20,14,30,.035)";
			c.lineWidth = rand() * 11;
			c.beginPath();
			c.moveTo(rand() * 512, 0);
			c.lineTo(rand() * 512, 512);
			c.stroke();
		}
	}
	const pixels = c.getImageData(0, 0, 512, 512);
	for (let i = 0; i < pixels.data.length; i += 4) {
		const v = (rand() - 0.5) * (kind === "mosaic" ? 28 : 56);
		for (let k = 0; k < 3; k++) pixels.data[i + k] += v;
	}
	c.putImageData(pixels, 0, 0);
	return new T.MeshStandardMaterial({
		map: repeat(c),
		roughness: kind === "#464052" ? 0.61 : 0.9,
	});
}
function leaf() {
	const c = canvas(256, 512);
	c.fillStyle = "#fff";
	c.fillRect(126, 0, 4, 512);
	for (const s of [-1, 1])
		for (let i = 0; i < 57; i++) {
			const y = i * 7.5,
				w = (64 + rand() * 53) * Math.sin(((y + 60) / 490) * pi) ** 0.57;
			c.beginPath();
			c.moveTo(128, y);
			c.quadraticCurveTo(
				128 + s * w * 0.8,
				y + 12,
				128 + s * w,
				y + 55 + rand() * 45,
			);
			c.lineTo(128, y + 9);
			c.fill();
		}
	const g = new T.PlaneGeometry(1.34, 1, 2, 10);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const a = 0.5 - p.getY(i);
		p.setXYZ(
			i,
			p.getX(i),
			Math.sin(a * pi) * 0.92 - a * 0.8 - Math.abs(p.getX(i)) * 0.42,
			3.8 * a,
		);
	}
	g.computeVertexNormals();
	return {
		g,
		m: new T.MeshLambertMaterial({
			map: texture(c),
			side: T.DoubleSide,
			alphaTest: 0.42,
		}),
	};
}

export function world(scene: T.Scene) {
	const walls: number[][] = [];
	const sections: T.Object3D[] = [];
	function block(x: number, z: number, w: number, d: number) {
		walls.push([
			x - w / 2 - 0.28,
			x + w / 2 + 0.28,
			z - d / 2 - 0.28,
			z + d / 2 + 0.28,
		]);
	}
	const matte = new T.MeshLambertMaterial(),
		lit = new T.MeshBasicMaterial();
	const boxGeo = new T.BoxGeometry(),
		poleGeo = new T.CylinderGeometry(0.5, 0.52, 1, 8);
	const roof = new T.ConeGeometry(1, 1, 8),
		frond = leaf();
	const batches = new Map<
		string,
		{ geo: T.BufferGeometry; mat: T.Material; items: [T.Matrix4, T.Color][] }
	>();
	const obj = new T.Object3D();
	function part(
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
		const key = `${geo.id}-${mat.id}-${Math.floor(z / 52)}`;
		let batch = batches.get(key);
		if (!batch) {
			batch = { geo, mat, items: [] };
			batches.set(key, batch);
		}
		obj.position.set(east(z) + x, y, z);
		obj.rotation.set(rx, ry, rz, "YXZ");
		obj.scale.set(w, h, d);
		obj.updateMatrix();
		batch.items.push([obj.matrix.clone(), new T.Color(color)]);
	}
	function box(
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
		part(
			boxGeo,
			typeof color === "string" ? matte : lit,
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
	function pole(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		color: Paint,
		angle = 0,
	) {
		part(poleGeo, matte, x, y, z, w, h, w, color, 0, 0, angle);
	}
	const glowCanvas = canvas(128);
	const gradient = glowCanvas.createRadialGradient(64, 64, 0, 64, 64, 64);
	for (const [r, a] of [
		[0, 1],
		[0.08, 0.64],
		[0.25, 0.25],
		[0.6, 0.07],
		[1, 0],
	])
		gradient.addColorStop(r, `rgba(255,255,255,${a})`);
	glowCanvas.fillStyle = gradient;
	glowCanvas.fillRect(0, 0, 128, 128);
	const halo = texture(glowCanvas);
	const sprite = new T.SpriteMaterial({
		map: halo,
		color: 0xff913c,
		blending: T.AdditiveBlending,
		depthWrite: false,
		transparent: true,
	});
	const glowGeo = new T.PlaneGeometry().rotateX(-pi / 2);
	const pool = new T.MeshBasicMaterial({
		map: halo,
		transparent: true,
		depthWrite: false,
		blending: T.AdditiveBlending,
	});
	const shade = new T.MeshBasicMaterial({
		map: halo,
		color: 0x100920,
		transparent: true,
		opacity: 0.94,
		depthWrite: false,
	});
	function spot(x: number, z: number, w: number, d: number, color?: T.Color) {
		part(
			glowGeo,
			color ? pool : shade,
			x,
			x > 5 || x < -5 ? 0.036 : 0.016,
			z,
			w,
			1,
			d,
			color || "white",
		);
	}
	const lights: T.Sprite[] = [];
	function glow(x: number, y: number, z: number, size: number) {
		const s = new T.Sprite(sprite);
		s.scale.setScalar(size);
		s.position.set(east(z) + x, y, z);
		scene.add(s);
		lights.push(s);
	}
	function sign(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		text: string,
		color: string,
		angle: number,
	) {
		const c = canvas(512, 128);
		c.fillStyle = "#171528";
		c.fillRect(0, 0, 512, 128);
		c.strokeStyle = c.fillStyle = color;
		c.lineWidth = 3;
		c.strokeRect(6, 6, 500, 116);
		c.font = "bold 80px sans-serif";
		c.textAlign = "center";
		c.textBaseline = "middle";
		c.shadowColor = color;
		c.shadowBlur = 14;
		c.fillText(text, 256, 68, 470);
		const m = new T.Mesh(
			new T.PlaneGeometry(w, h),
			new T.MeshBasicMaterial({
				map: texture(c),
				color: new T.Color(2.6, 2.6, 2.6),
			}),
		);
		m.position.set(east(z) + x, y, z);
		m.rotation.y = angle;
		scene.add(m);
		sections.push(m);
	}
	const sand = paving("#eab377"),
		road = paving("#464052"),
		walk = paving("mosaic"),
		bike = paving("#bd4840"),
		cement = paving("#9c8890");
	function strip(
		a: number,
		b: number,
		y: number,
		endY: number,
		start: number,
		len: number,
		material: T.Material,
	) {
		const g = new T.PlaneGeometry(1, 1, 1, 12),
			p = g.attributes.position,
			uv = g.attributes.uv;
		for (let i = 0; i < p.count; i++) {
			const z = start + (0.5 - p.getY(i)) * len,
				x = i % 2 ? b : a;
			p.setXYZ(i, east(z) + x, i % 2 ? endY : y, z);
			uv.setXY(i, x / 5, z / 5);
		}
		g.computeVertexNormals();
		const mesh = new T.Mesh(g, material);
		mesh.receiveShadow = true;
		scene.add(mesh);
	}
	for (let z = 150; z < 1100; z += 50) {
		strip(-65, 75, -0.58, -0.58, z, 50, sand);
		strip(-54, -5, 0.02, 0.02, z, 50, cement);
		strip(-5, 5, 0, 0, z, 50, road);
		strip(5, 8, 0.02, 0.02, z, 50, bike);
		strip(8, 16, 0.02, 0.02, z, 50, walk);
		strip(16, 25, 0.02, 0.02, z, 50, sand);
		strip(25, 48, 0.02, -0.31, z, 50, sand);
	}
	for (let z = 210; z < 990; z += 5) {
		const tilt = Math.atan((east(z + 5) - east(z - 5)) * 0.1);
		for (const x of [-0.12, 0.12])
			box(x, 0.009, z, 0.105, 0.012, 5.5, "#ffb830", tilt);
		for (const x of [-4.8, 5.1, 7.9])
			box(x, 0.03, z, 0.13, 0.01, 5.5, "#ffecd3", tilt);
		box(6.5, 0.03, z, 0.09, 0.01, 2.4, "#fff2c4", tilt);
		box(-2.6, 0.01, z, 0.1, 0.01, 2.5, "#eeeecc", tilt);
	}
	for (const [z, name] of streets) {
		strip(-55, -5, 0.027, 0.027, z - 4, 8, road);
		box(-27, 0.034, z, 44, 0.01, 0.13, "#edc657");
		for (let i = -4; i <= 4; i++)
			box(i, 0.013, z + 7, 0.56, 0.01, 3, "#f8eaca");
		pole(-6, 1.5, z - 5, 0.08, 3, steel);
		sign(-6, 2.64, z - 5.1, 3, 0.6, name, "#a4efff", pi);
		for (let i = 0; i < 2; i++)
			for (let j = 0; j < 2; j++)
				box(-26 - 18 * i, 5, z + (j ? 1 : -1) * 10, 16, 10, 10, "#976076");
	}
	function palm(x: number, z: number, size: number) {
		const lean = (rand() - 0.56) * 0.4,
			top = x - size * Math.sin(lean);
		pole(
			x - (size / 2) * Math.sin(lean),
			(size / 2) * Math.cos(lean),
			z,
			0.34,
			size,
			"#614042",
			lean,
		);
		const y = size * Math.cos(lean);
		for (let j = 0; j < 6; j++)
			pole(
				top + j * 0.19 * Math.sin(lean),
				y - j * 0.19,
				z,
				0.44,
				0.12,
				"#392937",
				lean,
			);
		for (let i = 0; i < 15; i++) {
			const scale = 0.77 + rand() * 0.45;
			part(
				frond.g,
				frond.m,
				top,
				y,
				z,
				scale,
				scale,
				scale,
				pick(["#25604a", "#405f2e", "#163c39", "#589135"]),
				2.4 * i,
				-0.98 + i * 0.107,
				rand() * 0.4,
			);
		}
		spot(x, z, 3, 3);
		block(x, z, 0.4, 0.4);
	}
	for (let z = 234; z < 970; z += 6 + rand() * 6) {
		if (!kiosks.some(([x, k]) => x < 23 && Math.abs(z - k) < 5))
			palm(
				(z > 329 && z < 342 ? 16.7 : 14) + rand() * 1.8,
				z,
				4.7 + rand() * 5,
			);
		if (rand() > 0.36 && !kiosks.some(([, k]) => Math.abs(z - k) < 6))
			palm(20 + rand() * 5, z + 2, 4 + rand() * 5);
		if (!streets.some(([k]) => Math.abs(z - k) < 6))
			palm(-6.5, z, 5 + rand() * 5);
	}
	function bench(x: number, z: number) {
		for (let j = 0; j < 4; j++)
			box(x + j * 0.15, 0.49, z, 0.13, 0.09, 2.2, wood);
		for (let j = 0; j < 3; j++)
			box(x + 0.5, 0.71 + j * 0.14, z, 0.09, 0.12, 2.2, wood);
		for (const s of [-1, 1])
			box(x + 0.25, 0.27, z + s * 0.82, 0.51, 0.5, 0.1, dark);
		spot(x, z, 3, 4);
		block(x + 0.25, z, 0.58, 2.2);
	}
	for (let z = 246; z < 945; z += 22) {
		const x = 8.42;
		pole(x, 2.86, z, 0.123, 5.72, steel);
		pole(x, 0.46, z, 0.245, 0.92, dark);
		box(x - 0.79, 5.83, z, 2, 0.09, 0.11, steel, 0, 0, -0.2);
		box(x - 1.96, 6, z, 0.96, 0.15, 0.41, steel);
		box(x - 1.96, 5.91, z, 0.84, 0.05, 0.33, warm);
		glow(x - 1.96, 5.82, z, 4.6);
		spot(6.49, z, 11, 14, new T.Color(0.65, 0.27, 0.078));
		block(x, z, 0.22, 0.22);
		if (!kiosks.some(([, k]) => Math.abs(z - k) < 7)) bench(13, z);
	}
	function bar(x: number, z: number, name: string) {
		const color = pick([pink, neon, warm]);
		box(x, 1.48, z, 4.6, 2.96, 4.6, wood);
		for (let i = 0; i < 4; i++) {
			const a = (i * pi) / 2,
				dx = Math.sin(a),
				dz = Math.cos(a);
			box(x + dx * 2.35, 1.86, z + dz * 2.35, 4.19, 1.36, 0.1, dark, a);
			box(x + dx * 2.54, 1.2, z + dz * 2.54, 4.2, 0.11, 0.68, "#ea914e", a);
			box(x + dx * 2.87, 1.11, z + dz * 2.87, 4, 0.055, 0.05, color, a);
			for (let j = 0; j < 12; j++) {
				const u = rand() * 3.5 - 1.75;
				box(
					x + dx * 2.5 + dz * u,
					1.63,
					z + dz * 2.5 - dx * u,
					0.045,
					0.095,
					0.045,
					"#a4cf93",
				);
				box(
					x + dx * 2.5 + dz * u,
					1.43,
					z + dz * 2.5 - dx * u,
					0.085,
					0.32,
					0.085,
					pick(["#008a60", "#cc3720", "#ffb842"]),
				);
			}
		}
		for (const s of [-1, 1])
			for (const t of [-1, 1])
				pole(x + 2.55 * s, 1.6, z + t * 2.55, 0.18, 3.2, wood);
		for (let j = 0; j < 6; j++)
			part(
				roof,
				matte,
				x,
				4 + j * 0.11,
				z,
				4.78 - j * 0.33,
				2.22 - j * 0.12,
				4.78 - j * 0.33,
				j % 2 ? "#864631" : "#af6637",
				pi / 8,
			);
		for (let j = 0; j < 8; j++) {
			const a = (j * pi) / 4;
			box(
				x + Math.sin(a) * 4.27,
				2.94,
				z + Math.cos(a) * 4.27,
				3.59,
				0.102,
				0.11,
				color,
				a,
			);
		}
		sign(x - 2.67, 2.63, z, 4.67, 0.88, name.toUpperCase(), "#63fff1", -pi / 2);
		sign(x, 2.6, z - 2.67, 4.7, 0.88, name.toUpperCase(), "#ffcd79", pi);
		for (let i = 0; i < 7; i++) {
			const h = 2.86 - 0.43 * Math.sin((i * pi) / 6);
			box(x - 3.54, h, z - 2.7 + i * 0.9, 0.12, 0.17, 0.12, warm);
			glow(x - 3.56, h, z - 2.7 + i * 0.9, 1.13);
		}
		spot(x - 2.8, z, 8, 11, new T.Color(0.89, 0.31, 0.08));
		block(x, z, 5.6, 5.6);
		for (const s of [-1, 1]) {
			const u = x - 4.46,
				v = z + s * 1.95;
			pole(u, 0.83, v, 1.09, 0.1, "#e3a65b");
			pole(u, 0.4, v, 0.14, 0.8, steel);
			for (const k of [-1, 1]) {
				box(u, 0.51, v + k * 0.81, 0.48, 0.13, 0.48, "#ec7942");
				box(u, 0.28, v + k * 0.81, 0.22, 0.52, 0.22, steel);
			}
			spot(u, v, 3, 4);
			block(u, v, 1.1, 2.1);
		}
	}
	for (const [x, z, name] of kiosks) bar(x, z, name);
	function car(x: number, z: number) {
		const paint = pick([
			"#ce3c27",
			"#537197",
			"#eeeeee",
			"#25334a",
			"#b94628",
			"#df9c38",
		]);
		box(x, 0.62, z, 1.88, 0.75, 4.34, paint);
		box(x, 1.14, z + 0.15, 1.69, 0.67, 2.47, "#152438");
		box(x, 1.49, z + 0.15, 1.73, 0.11, 2.51, paint);
		for (const s of [-1, 1]) {
			box(
				x,
				1.16,
				z + 0.15 + s * 1.41,
				1.68,
				0.083,
				0.83,
				"#35405b",
				0,
				s * 1.03,
			);
			box(x, 0.34, z + s * 2.18, 1.82, 0.14, 0.12, steel);
			box(x, 0.68, z + s * 2.18, 0.7, 0.21, 0.076, dark);
			box(x + s * 0.943, 0.49, z, 0.046, 0.09, 2.1, dark);
			for (const j of [-0.47, 0.65])
				box(x + s * 0.947, 0.92, z + j, 0.047, 0.046, 0.24, "#ccc8ca");
		}
		for (const s of [-1, 1]) {
			box(x + s * 0.85, 1.16, z, 0.09, 0.63, 0.1, paint);
			box(x + s * 1.01, 1.1, z - 0.96, 0.31, 0.13, 0.17, paint);
			for (const t of [-1, 1]) {
				part(
					poleGeo,
					matte,
					x + s * 0.89,
					0.36,
					z + t * 1.38,
					0.73,
					0.23,
					0.73,
					"#141422",
					0,
					0,
					pi / 2,
				);
				part(
					poleGeo,
					matte,
					x + s * 0.89,
					0.36,
					z + t * 1.38,
					0.41,
					0.25,
					0.41,
					"#868194",
					0,
					0,
					pi / 2,
				);
				box(
					x + s * 0.63,
					0.74,
					z + t * 2.18,
					0.49,
					0.18,
					0.036,
					t === Math.sign(x) ? pink : warm,
				);
				box(x, 0.48, z + t * 2.18, 0.56, 0.14, 0.04, "#c7c4c0");
			}
		}
		spot(x, z, 5, 9);
		block(x, z, 2.03, 4.4);
	}
	for (let z = 270; z < 940; z += 8 + rand() * 12) {
		if (!streets.some(([k]) => Math.abs(k - z) < 11))
			car(rand() > 0.51 ? -3.72 : 3.72, z);
	}
	function hotel(
		z: number,
		width: number,
		levels: number,
		name = "",
		front = -11,
	) {
		const height = levels * 3.1 + 3.8,
			wall = pick(["#dea079", "#f7ded4", "#8d8ba3", "#efca88", "#957284"]);
		box(front - 10, height / 2, z, 19, height, width, wall);
		block(front - 10, z, 20, width);
		box(front - 0.58, 1.8, z, 0.29, 3.6, width - 0.6, "#28324d");
		box(front + 0.77, 3.62, z, 3.3, 0.24, width, wall);
		box(
			front + 2.42,
			3.48,
			z,
			0.1,
			0.11,
			width - 0.15,
			pick([warm, neon, pink]),
		);
		for (let j = 0; j < width - 1; j += 3.5)
			box(front + 0.86, 1.81, z - width / 2 + j + 0.7, 0.4, 3.62, 0.39, wall);
		for (let i = 0; i < levels; i++) {
			const y = 3.92 + i * 3.1;
			box(front, y, z, 3, 0.24, width, wall);
			box(front + 1.32, y + 0.68, z, 0.077, 0.9, width, "#445069");
			box(front + 1.32, y + 1.17, z, 0.1, 0.073, width, "#ddd7be");
			for (let j = 2; j < width; j += 3.6) {
				const u = z - width / 2 + j;
				box(
					front - 0.45,
					y + 1.5,
					u,
					0.2,
					2.51,
					2.52,
					rand() > 0.69 ? new T.Color(1.6, 0.69, 0.27) : "#293248",
				);
				box(front - 0.28, y + 1.5, u, 0.14, 2.52, 0.1, steel);
			}
			for (const s of [-1, 1])
				for (let j = 2; j < 19; j += 4)
					box(
						front - j,
						y + 1.5,
						z + (s * width) / 2,
						2,
						1.6,
						0.08,
						rand() > 0.67 ? new T.Color(1.7, 0.74, 0.29) : "#293248",
					);
		}
		box(front - 8, height + 0.82, z, 6, 1.64, width * 0.44, "#928192");
		if (name)
			sign(
				front + 2.57,
				3.02,
				z,
				Math.min(width, 10),
				1.58,
				name,
				"#ffb380",
				pi / 2,
			);
		if (name === "HIT CABO BRANCO") {
			box(front + 1.6, 9, z - width / 2, 1.35, 7, 0.6, dark);
			for (const [j, l] of Array.from("HOTEL").entries())
				sign(
					front + 1.6,
					11.46 - j * 1.23,
					z - width / 2 - 0.34,
					1.19,
					1.22,
					l,
					"#ff4767",
					pi,
				);
		}
	}
	for (const [z, w, h, title, x] of [
		[276, 27, 6],
		[308, 28, 4],
		[340, 24, 5, "HIT CABO BRANCO"],
		[364, 14, 2, "60 SABORES ARTESANAL", -20],
		[385, 11, 3],
		[405, 17, 5],
		[424, 18, 4],
		[448, 25, 5, "JARDIM CABO BRANCO"],
		[478, 22, 3],
		[505, 12, 1, "PADARIA CABO BRANCO", -23],
		[544, 16, 2],
		[579, 26, 4],
		[625, 21, 6],
		[650, 18, 4],
		[678, 20, 5],
		[714, 12, 3],
		[740, 21, 5],
		[759, 15, 4],
		[788, 33, 6, "NORD LUXXOR"],
		[840, 22, 5],
		[871, 25, 4],
		[906, 33, 4],
		[956, 32, 6],
	] as [number, number, number, string?, number?][])
		hotel(z, w, h, title, x);
	for (let z = 235; z < 967; z += 15)
		if (!streets.some(([k]) => Math.abs(z - k) < 13))
			box(-47, 7, z, 15, 14, 14, "#786074");
	for (let z = 930; z < 1510; z += 12) {
		const y = 10 + rand() * 6 + (z - 930) * 0.026;
		box(20, y / 2 - 2, z, 85, y, 23, "#cd7749");
		box(21, y - 2, z, 86, 3, 23, "#385242");
	}
	// Guarda-sóis e espreguiçadeiras entre as ilhas de quiosques.
	for (let z = 308; z < 906; z += 14 + rand() * 22) {
		if (kiosks.some(([, k]) => Math.abs(k - z) < 8) || Math.abs(z - 440) < 7)
			continue;
		const x = 27 + rand() * 5;
		pole(x, 1, z, 0.079, 2.21, wood);
		const cloth = pick(["#e84434", "#20a99c", "#ff9943"]);
		part(roof, matte, x, 2.21, z, 1.84, 0.77, 1.84, cloth);
		part(roof, matte, x, 2.34, z, 1.39, 0.59, 1.39, "#fff0c8");
		part(roof, matte, x, 2.49, z, 0.86, 0.4, 0.86, cloth);
		for (const s of [-1, 1]) {
			const u = z + s * 0.97;
			box(x + 0.47, 0.24, u, 1.38, 0.13, 0.68, "#f1deb2");
			box(x - 0.49, 0.51, u, 0.86, 0.11, 0.68, cloth, 0, 0, -0.72);
			for (const i of [-0.09, 1]) box(x + i, 0.08, u, 0.085, 0.35, 0.63, wood);
		}
		block(x, z, 0.13, 0.13);
		for (const s of [-1, 1]) block(x + 0.14, z + s * 0.97, 2.1, 0.69);
	}
	// Jangadas em silhueta no horizonte.
	const sail = new T.BufferGeometry();
	sail.setAttribute(
		"position",
		new T.Float32BufferAttribute([0, 0, 0, 0, 5, 0, 0, 0, 3.1], 3),
	);
	sail.computeVertexNormals();
	const fabric = new T.MeshLambertMaterial({ side: T.DoubleSide });
	for (let z = 264; z < 970; z += 57 + rand() * 76) {
		const x = 90 + rand() * 50;
		box(x, 0.07, z, 1.68, 0.63, 6.6, wood);
		pole(x, 3, z, 0.095, 6, dark);
		part(sail, fabric, x, 0.79, z, 1, 1, 1, "#ffeeae");
	}
	for (const { geo, mat, items } of batches.values()) {
		const mesh = new T.InstancedMesh(geo, mat, items.length);
		items.forEach(([m, c], i) => {
			mesh.setMatrixAt(i, m);
			mesh.setColorAt(i, c);
		});
		mesh.castShadow = mesh.receiveShadow = mat === matte || mat === frond.m;
		mesh.computeBoundingSphere();
		mesh.userData.center = mesh.boundingSphere?.center.z;
		sections.push(mesh);
		scene.add(mesh);
	}
	const bulb = new T.PointLight(0xff983f, 19, 10);
	scene.add(bulb);
	const sky = new T.HemisphereLight(0xffddfa, 0xdb91ce, 0.93);
	const sun = new T.DirectionalLight(0xff9a52, 3.35);
	sun.castShadow = true;
	Object.assign(sun.shadow.camera, {
		left: -36,
		right: 36,
		top: 36,
		bottom: -36,
		near: 1,
		far: 170,
	});
	sun.shadow.normalBias = 0.04;
	sun.shadow.bias = -0.00028;
	sun.shadow.autoUpdate = false;
	scene.add(sky, sun, sun.target);
	scene.fog = new T.FogExp2(0xff9879, 0.0073);
	let center = 0;
	return {
		free(x: number, z: number) {
			return (
				z > 292 &&
				z < 865 &&
				x < 40 &&
				x >
					(streets.some(([k]) => Math.abs(z - k) < 4)
						? -43
						: Math.abs(z - 505) < 7
							? -19
							: Math.abs(z - 364) < 8
								? -16
								: -8.7) &&
				!walls.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)
			);
		},
		update(pos: T.Vector3, quality: number) {
			// Um lote distante já está quase inteiramente coberto pela névoa.
			const limit = [255, 310, 380][quality];
			for (const part of sections)
				part.visible =
					Math.abs((part.userData.center ?? part.position.z) - pos.z) < limit;
			for (const l of lights) l.visible = Math.abs(l.position.z - pos.z) < 65;
			const k = kiosks.reduce((a, b) =>
				Math.abs(a[1] - pos.z) < Math.abs(b[1] - pos.z) ? a : b,
			);
			bulb.position.set(east(k[1]) + k[0] - 3.2, 2.45, k[1]);
			const size = [512, 1024, 2048][quality];
			if (
				Math.abs(pos.z - center) > 13 ||
				sun.shadow.mapSize.x !== size ||
				Math.abs(pos.x - sun.target.position.x) > 14
			) {
				if (sun.shadow.mapSize.x !== size) {
					sun.shadow.map?.dispose();
					sun.shadow.map = null;
					sun.shadow.mapSize.setScalar(size);
				}
				center = pos.z;
				sun.target.position.set(pos.x, 0, center);
				sun.position.copy(sun.target.position).add(new T.Vector3(-26, 38, 64));
				sun.shadow.needsUpdate = true;
			}
		},
	};
}
