import { MeshoptSimplifier } from "meshoptimizer/simplifier";
import * as T from "three";
import type { District } from "./architecture";

// Cada recurso compartilha os mesmos vértices e materiais com o nível distante.
// Só a lista de índices muda e só é calculada uma vez por malha.
const cache = new WeakMap<T.BufferGeometry, T.BufferGeometry>();
function simplified(geo: T.BufferGeometry) {
	const cached = cache.get(geo);
	if (cached) return cached;
	const source = geo.index;
	if (!source || source.count < 1200) return geo;
	const p = geo.attributes.position;
	const xyz = new Float32Array(p.count * 3);
	for (let i = 0; i < p.count; i++) {
		xyz[i * 3] = p.getX(i);
		xyz[i * 3 + 1] = p.getY(i);
		xyz[i * 3 + 2] = p.getZ(i);
	}
	const [indices] = MeshoptSimplifier.simplify(
		new Uint32Array(source.array),
		xyz,
		3,
		Math.floor((source.count * 0.18) / 3) * 3,
		0.045,
		["Permissive"],
	);
	const coarse = new T.BufferGeometry();
	for (const key in geo.attributes)
		coarse.setAttribute(key, geo.attributes[key]);
	coarse.setIndex(new T.BufferAttribute(indices, 1));
	cache.set(geo, coarse);
	return coarse;
}

export function detail(zones: District[]) {
	const entries: {
		item: T.InstancedMesh;
		high: T.BufferGeometry;
		low: T.BufferGeometry;
		center: T.Vector3;
	}[] = [];
	for (const zone of zones) {
		zone.updateMatrixWorld();
		// Distritos imóveis. Vento e chuva são animados nos shaders.
		zone.traverse((node) => {
			node.matrixAutoUpdate = false;
			node.matrixWorldAutoUpdate = false;
		});
		for (const item of zone.children) {
			if (
				!(item instanceof T.InstancedMesh) ||
				!item.geometry.index ||
				item.geometry.index.count < 1200
			)
				continue;
			const high = item.geometry,
				low = simplified(high);
			const center = new T.Vector3();
			item.computeBoundingSphere();
			if (item.boundingSphere) center.copy(item.boundingSphere.center);
			center.applyMatrix4(item.matrixWorld);
			entries.push({ item, high, low, center });
		}
	}
	return (point: T.Vector3, q: number) => {
		const cutoff = q < 0 ? 0 : [19, 29, 39][q];
		for (const { item, high, low, center } of entries) {
			if (!item.parent?.visible) continue;
			item.geometry =
				center.distanceToSquared(point) > cutoff * cutoff ? low : high;
		}
	};
}
