import url from "../data/processed/cabo.json?url";
// Arquivo estático local. Mantém o recorte fora do parser de JavaScript.
const response = await fetch(url);
if (!response.ok) throw new Error("Falha ao carregar o mapa local");
const raw = await response.json();
export type Point = [number, number];
export type Shape = {
	id: number;
	points: Point[];
	tags: Record<string, string>;
};
export type Feature = { id: number; p: Point; tags: Record<string, string> };
export const { roads, land, buildings, points, junctions } = raw as unknown as {
	roads: Shape[];
	land: Shape[];
	buildings: Shape[];
	points: Feature[];
	junctions: { p: Point; name: string }[];
};
export const axis = roads
	.filter(
		(a) =>
			a.tags.name === "Avenida Cabo Branco" && a.tags.highway !== "pedestrian",
	)
	.flatMap((a) => a.points)
	.sort((a, b) => a[1] - b[1]);
const shoreline = land
	.filter((a) => a.tags.natural === "coastline")
	.flatMap((a) => a.points)
	.sort((a, b) => a[1] - b[1]);
function sample(line: Point[], z: number) {
	const i = line.findIndex((p) => p[1] >= z);
	if (i === -1) return line[line.length - 1][0];
	if (!i) return line[0][0];
	const [x, a] = line[i - 1],
		[y, b] = line[i];
	return x + ((y - x) * (z - a)) / (b - a);
}
export const east = (z: number) => sample(axis, z);
export const coast = (z: number) => sample(shoreline, z);
// A ciclovia bidirecional e o passeio longitudinal cruzam as travessias
// nos mesmos nós do levantamento. O eixo da pista fica intacto.
const cycle = roads
	.find((a) => a.id === 241937190)
	?.points.slice()
	.reverse();
export const bikeOffset = (z: number) => {
	const measured = cycle?.length ? sample(cycle, z) - east(z) : 6.75;
	return Math.max(6.34, Math.min(7.16, measured));
};
export const bikeHalfWidth = (z: number) =>
	Math.min(1.45, bikeOffset(z) - 5.26, 8.24 - bikeOffset(z));
export const heading = (z: number) =>
	Math.atan((east(z + 1) - east(z - 1)) / 2);
export const streets = junctions.map((j) => [j.p[1], j.name] as const);
export const nearCrossing = (z: number, d = 7) =>
	streets.some(([k]) => Math.abs(k - z) < d);
export function center(a: Shape): Point {
	const p = a.points.slice(1);
	return [0, 1].map(
		(i) => p.reduce((sum, v) => sum + v[i], 0) / p.length,
	) as Point;
}
export function contains(poly: Point[], x: number, z: number) {
	let inside = false;
	for (let i = 1; i < poly.length; i++) {
		const [a, b] = poly[i - 1],
			[u, v] = poly[i];
		if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b))
			inside = !inside;
	}
	return inside;
}
export const isKiosk = (a: Shape) => {
	const [x, z] = center(a);
	return x > east(z) + 4 && x < east(z) + 50;
};
export const levels = (a: Shape) =>
	Number(
		a.tags["building:levels"] ||
			(isKiosk(a)
				? 1
				: (
						{
							246031870: 2,
							262547186: 3,
							696059898: 1,
							1158836180: 1,
							930742102: 6,
							930717160: 6,
							1158836208: 4,
							1158836206: 4,
							935941042: 3,
						} as Record<number, number>
					)[a.id] || 2 + (a.id % 4)),
	);
export const elevation = (x: number, z: number) =>
	-0.02 -
	Math.max(0, Math.min(1.05, (x - east(z) - 26) / (coast(z) - east(z) - 26))) *
		3.1;
