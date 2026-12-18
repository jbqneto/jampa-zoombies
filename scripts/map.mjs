import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { anchor, project } from "./projection.mjs";
import assert from "node:assert/strict";
const raw = "data/raw/osm-map-cabo-branco.json";
const source =
	"https://api.openstreetmap.org/api/0.6/map.json?bbox=-34.829,-7.130,-34.820,-7.120";
if (process.argv.includes("--fetch")) {
	const response = await fetch(source, {
		headers: { "User-Agent": "JampaZ/4.0 OSM local snapshot" },
	});
	if (!response.ok) throw Error(response.statusText);
	const text = await response.text();
	assert(JSON.parse(text).elements.length > 1000);
	await mkdir("data/raw", { recursive: true });
	await writeFile(`${raw}.tmp`, text);
	await rename(`${raw}.tmp`, raw);
}
const { elements, bounds } = JSON.parse(await readFile(raw, "utf8"));
const nodes = new Map(
	elements.filter((n) => n.type === "node").map((n) => [n.id, project(n)]),
);
const map = {
	anchor,
	bounds,
	source,
	buildings: [],
	roads: [],
	land: [],
	points: [],
	junctions: [],
	relations: [],
};
const avenue = new Set();
for (const { type, tags: t = {}, nodes: ids = [] } of elements)
	if (
		type === "way" &&
		t.name === "Avenida Cabo Branco" &&
		t.highway !== "pedestrian"
	)
		for (const id of ids) avenue.add(id);
for (const { id, type, tags = {}, nodes: ids, members } of elements) {
	if (type === "node") {
		if (Object.keys(tags).length)
			map.points.push({ id, p: nodes.get(id), tags });
	} else if (type === "way") {
		const points = ids.map((i) => nodes.get(i));
		assert(points.every(Boolean));
		const feature = { id, points, tags };
		if (tags.building) map.buildings.push(feature);
		if (tags.highway) {
			map.roads.push(feature);
			if (tags.name && tags.name !== "Avenida Cabo Branco")
				for (const i of ids)
					if (avenue.has(i))
						map.junctions.push({ id: i, p: nodes.get(i), name: tags.name });
		} else if (!tags.building) map.land.push(feature);
	} else if (tags.type === "multipolygon")
		map.relations.push({ id, members, tags });
}
assert.deepEqual(project(anchor), [0, 0]);
assert(map.buildings.length >= 490);
assert(map.junctions.some((n) => n.name.includes("Buarque")));
await mkdir("data/processed", { recursive: true });
await writeFile("data/processed/cabo.json", JSON.stringify(map));
console.log(
	map.buildings.length,
	"edifícios",
	map.roads.length,
	"vias",
	map.points.length,
	"nós com atributos",
	map.junctions.filter((n) => Math.abs(n.p[1]) < 270),
);
