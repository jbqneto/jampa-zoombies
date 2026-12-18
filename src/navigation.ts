import * as T from "three";
import { coast, contains, buildings, isKiosk, levels } from "./map";
import type { Cover, District } from "./architecture";

export function obstacles(zones: District[]) {
	return zones.flatMap((b) =>
		b.covers.map((c) => {
			const a = Math.cos(b.rotation.y),
				s = Math.sin(b.rotation.y);
			return {
				...c,
				x: b.position.x + a * c.x + s * c.z,
				z: b.position.z - s * c.x + a * c.z,
				w: Math.abs(a) * c.w + Math.abs(s) * c.d,
				d: Math.abs(s) * c.w + Math.abs(a) * c.d,
			};
		}),
	);
}
const left = -212,
	top = -288;
// Campo de distância compartilhado por todos os infectados. Só é recalculado
// quando o jogador troca de célula, com vizinhos diagonais sem cortar quinas.
export function navigation(covers: Cover[]) {
	const width = 824,
		height = 1144,
		n = width * height;
	const solid = new Uint8Array(n),
		distance = new Int32Array(n),
		queue = new Int32Array(n);
	const cell = (x: number, z: number) =>
		Math.round((z - top) * 2) * width + Math.round((x - left) * 2);
	const xOf = (i: number) => (i % width) * 0.5 + left,
		zOf = (i: number) => Math.floor(i / width) * 0.5 + top;
	const walls = new Float32Array(n);
	for (let row = 0; row < height; row++) {
		const z = top + row * 0.5,
			edge = coast(z) + 1;
		for (let col = 0; col < width; col++) {
			if (
				z <= -285 ||
				z >= 278 ||
				col < 4 ||
				col > 804 ||
				left + col * 0.5 > edge
			)
				solid[row * width + col] = 1;
		}
	}
	for (const a of buildings) {
		if (isKiosk(a)) continue;
		const xs = a.points.map((p) => p[0]),
			zs = a.points.map((p) => p[1]);
		const right = Math.min(190, Math.ceil(Math.max(...xs))),
			bottom = Math.min(278, Math.ceil(Math.max(...zs)));
		const start = Math.max(-210, Math.floor(Math.min(...xs)));
		for (
			let z = Math.max(-285, Math.floor(Math.min(...zs)));
			z <= bottom;
			z += 0.5
		) {
			for (let x = start; x <= right; x += 0.5) {
				if (!contains(a.points, x, z)) continue;
				const i = cell(x, z);
				walls[i] = levels(a) * 3.15;
				for (const d of [0, -1, 1, -width, width]) solid[i + d] = 1;
			}
		}
	}
	for (const c of covers) {
		const w = c.w * 0.5 + 0.43,
			d = c.d * 0.5 + 0.43;
		for (let z = Math.ceil((c.z - d) * 2) * 0.5; z <= c.z + d; z += 0.5)
			for (let x = Math.ceil((c.x - w) * 2) * 0.5; x <= c.x + w; x += 0.5)
				if (z >= -285 && z <= 278 && x >= -210 && x <= 190)
					solid[cell(x, z)] = 1;
	}
	function free(x: number, z: number) {
		return x >= -210 && x <= 190 && z >= -285 && z <= 278 && !solid[cell(x, z)];
	}
	let last = -1;
	const neighbors = [-1, 1, -width, width];
	function refresh(pos: T.Vector3) {
		const root = cell(pos.x, pos.z);
		if (last === root) return;
		last = root;
		distance.fill(-1);
		distance[root] = 0;
		let head = 0,
			tail = 1;
		queue[0] = root;
		while (head < tail) {
			const cur = queue[head++];
			if (distance[cur] >= 156) continue;
			for (const d of neighbors) {
				const i = cur + d;
				if (!solid[i] && distance[i] === -1) {
					distance[i] = distance[cur] + 1;
					queue[tail++] = i;
				}
			}
		}
	}
	const target = new T.Vector3(),
		scratch = new T.Vector3();
	function path(p: T.Vector3, goal: T.Vector3) {
		const dx = goal.x - p.x,
			dz = goal.z - p.z;
		const samples = Math.ceil(Math.hypot(dx, dz) * 4);
		let direct = true;
		for (let j = 1; j < samples; j++)
			if (!free(p.x + (dx * j) / samples, p.z + (dz * j) / samples)) {
				direct = false;
				break;
			}
		if (direct) return target.copy(goal);
		const id = cell(p.x, p.z);
		let best = Infinity,
			index = id;
		for (let a = -1; a <= 1; a++)
			for (let b = -1; b <= 1; b++) {
				const i = id + a + b * width;
				if (
					distance[i] < 0 ||
					solid[i] ||
					(a && b && (solid[id + a] || solid[id + b * width]))
				)
					continue;
				const score =
					distance[i] + 0.001 * Math.hypot(xOf(i) - goal.x, zOf(i) - goal.z);
				if (score < best) {
					best = score;
					index = i;
				}
			}
		return target.set(xOf(index), 0, zOf(index));
	}
	function move(p: T.Vector3, dx: number, dz: number) {
		const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
		for (let i = 0; i < steps; i++) {
			if (free(p.x + dx / steps, p.z)) p.x += dx / steps;
			if (free(p.x, p.z + dz / steps)) p.z += dz / steps;
		}
	}
	const boxes = covers.map(
		(c) =>
			new T.Box3(
				new T.Vector3(c.x - c.w / 2, -4, c.z - c.d / 2),
				new T.Vector3(c.x + c.w / 2, c.h, c.z + c.d / 2),
			),
	);
	function obstruction(ray: T.Ray, limit: number) {
		for (const box of boxes) {
			if (box.min.z > ray.origin.z + limit || box.max.z < ray.origin.z - limit)
				continue;
			if (ray.intersectBox(box, scratch))
				limit = Math.min(limit, scratch.distanceTo(ray.origin));
		}
		for (let d = 0.15; d < limit; d += 0.22) {
			ray.at(d, scratch);
			const h = walls[cell(scratch.x, scratch.z)];
			if (h && scratch.y < h) return d;
		}
		return limit;
	}
	return {
		free,
		refresh,
		move,
		path,
		obstruction,
		reachable: (x: number, z: number) => free(x, z) && distance[cell(x, z)] > 0,
	};
}
