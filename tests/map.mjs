import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { project, anchor } from "../scripts/projection.mjs";

const map = JSON.parse(readFileSync("data/processed/cabo.json", "utf8"));
const raw = JSON.parse(
	readFileSync("data/raw/osm-map-cabo-branco.json", "utf8"),
);
const points = new Map(
	raw.elements.filter((p) => p.type === "node").map((p) => [p.id, p]),
);
const ways = new Map(
	raw.elements.filter((p) => p.type === "way").map((p) => [p.id, p]),
);
assert.deepEqual(map.anchor, anchor);
assert.deepEqual(project(points.get(7372965579)), [0, 0]);
assert.deepEqual(map.bounds, raw.bounds);
assert.equal(
	map.buildings.length,
	[...ways.values()].filter((w) => w.tags?.building).length,
);
assert.equal(
	map.roads.length,
	[...ways.values()].filter((w) => w.tags?.highway).length,
);
for (const group of [map.buildings, map.roads, map.land]) {
	for (const feature of group) {
		const w = ways.get(feature.id);
		assert.deepEqual(
			feature.points,
			w.nodes.map((n) => project(points.get(n))),
		);
		assert.deepEqual(feature.tags, w.tags ?? {});
	}
}
for (const { p, id, name } of map.junctions) {
	assert.deepEqual(p, project(points.get(id)));
	for (const street of [name, "Avenida Cabo Branco"]) {
		assert(
			[...ways.values()].some(
				(w) => w.tags?.name === street && w.nodes.includes(id),
			),
		);
	}
}
assert.deepEqual(
	map.junctions
		.filter((j) => Math.abs(j.p[1]) < 270)
		.sort((a, b) => a.p[1] - b.p[1])
		.map((j) => j.id),
	[598159593, 602384074, 598159571, 598159574, 587648820],
);
// Confere as unidades com uma aproximação esférica independente a 100 m.
const rad = Math.PI / 180;
for (const [x, z] of [
	[100, 0],
	[0, 100],
]) {
	const [u, v] = project({
		lon: anchor.lon + x / (6371000 * rad * Math.cos(anchor.lat * rad)),
		lat: anchor.lat - z / (6371000 * rad),
	});
	assert(Math.hypot(u - x, v - z) < 0.6);
}
console.log("Plantas, vias, traçado e escala conferidos com o bruto local.");
