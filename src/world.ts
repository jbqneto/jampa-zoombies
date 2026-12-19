import { terraces } from "./terraces";
import { stormPane } from "./frontage";
import { detail } from "./lod";
import { storm, ruins } from "./storm";
import { street } from "./street";
import { ocean } from "./ocean";
import { vegetation } from "./vegetation";
import { kiosks } from "./kiosks";
import { architecture } from "./buildings";
import * as T from "three";
import { footprints, terrain } from "./terrain";
import { daylight } from "./lighting";
import { navigation, obstacles } from "./navigation";

export function world(scene: T.Scene, env: T.Texture, night: boolean) {
	terrain(scene, night);
	footprints(scene, night);
	const facades = architecture(scene, night);
	const zones = [
		...kiosks(scene, night),
		...terraces(scene, night),
		...vegetation(scene, night),
		...street(scene, night),
	];
	ocean(scene, night);
	const damage = night ? ruins(scene) : null;
	if (damage) zones.push(...damage.zones);
	const sun = damage ? storm(scene, env, damage.fires) : daylight(scene, env);
	const chunks = facades.map((b) => ({
		b,
		bounds: new T.Box3().setFromObject(b),
		trim: night
			? b.children.filter(
					(item) => !(item instanceof T.Mesh && item.material === stormPane),
				)
			: [],
		detailed: true,
	}));
	// Na tempestade a névoa já cobre o relevo a 140 m. Evita processar
	// centenas de milhares de vértices das quadras fora desse horizonte.
	const distant = night
		? scene.children
				.filter((m): m is T.Mesh => m instanceof T.Mesh && m.castShadow)
				.map((m) => ({ m, bounds: new T.Box3().setFromObject(m) }))
		: [];
	const geometry = detail([...facades, ...zones]);
	// Limita a geometria secundária no espelho. Céu e volumes estruturais
	// continuam preenchendo o horizonte. Usa a caixa inteira em ruas longas.
	const reflected = night
		? [
				...chunks,
				...zones.map((b) => ({ b, bounds: new T.Box3().setFromObject(b) })),
			]
		: [];
	const hidden: T.Group[] = [];
	function lod(pos: T.Vector3, q: number) {
		if (q < 0) {
			for (const { b, bounds } of reflected) {
				if (!b.visible || bounds.distanceToPoint(pos) < 36) continue;
				hidden.push(b);
				b.visible = false;
			}
		} else if (hidden.length) {
			for (const b of hidden) b.visible = true;
			hidden.length = 0;
		}
		geometry(pos, q);
	}
	const nav = navigation(obstacles([...facades, ...zones]));
	return {
		nav,
		lod,
		update: (pos: T.Vector3, q: number, flat = false) => {
			sun(pos, q);
			const range = flat
				? Infinity
				: night
					? [46, 60, 74][q]
					: [90, 145, 225][q];
			for (const { m, bounds } of distant)
				m.visible = bounds.distanceToPoint(pos) < 126;
			for (const b of zones) b.visible = Math.abs(b.center - pos.z) < range;
			for (const chunk of chunks) {
				const { b, bounds } = chunk;
				const dist = bounds.distanceToPoint(pos);
				b.visible = night ? dist < 126 : bounds.max.y > 30 || dist < range + 42;
				// Mantenha os vãos até a fachada sumir na névoa.
				const detailed = dist < range;
				if (!night || !b.visible || chunk.detailed === detailed) continue;
				chunk.detailed = detailed;
				for (const item of chunk.trim) item.visible = chunk.detailed;
			}
			if (!night) lod(pos, q);
		},
	};
}
