import * as T from "three";
import { east } from "./map";
export function stars(scene: T.Scene, hud: HTMLElement, tip: HTMLElement) {
	const shape = new T.Shape();
	for (let i = 0; i <= 10; i++) {
		const r = i % 2 ? 0.17 : 0.38,
			a = (i * Math.PI) / 5;
		if (i === 0) shape.moveTo(0, r);
		else shape.lineTo(Math.sin(a) * r, Math.cos(a) * r);
	}
	const geo = new T.ExtrudeGeometry(shape, {
		depth: 0.07,
		bevelThickness: 0.03,
		bevelSize: 0.034,
		bevelSegments: 2,
	});
	const material = new T.MeshStandardMaterial({
		color: "#ffbb28",
		emissive: 0xff8708,
		emissiveIntensity: 1.55,
	});
	const items = [
		[11, 343],
		[11, 388],
		[32, 440],
		[-4, 520],
		[10, 598],
		[10, 690],
		[12, 806],
	].map(([x, z]) => {
		const m = new T.Mesh(geo, material);
		m.position.set(east(z) + x, 1.3, z);
		scene.add(m);
		return m;
	});
	let count = 0,
		message = 0;
	return (
		pos: T.Vector3,
		t: number,
		dt: number,
		active: boolean,
		hint: number,
		yaw: number,
	) => {
		if (!active) {
			for (const item of items) item.visible = false;
			return;
		}
		let direction = 0;
		let closest = Infinity;
		for (const item of items) {
			if (item.userData.collected) continue;
			item.visible = true;
			item.rotation.y = t * 1.6;
			item.position.y = 1.23 + 0.14 * Math.sin(t * 3);
			const distance = item.position.distanceTo(pos);
			if (distance < 1.85) {
				item.visible = false;
				item.userData.collected = true;
				count++;
				message = 2;
				tip.textContent =
					count === items.length
						? "Todas as estrelas coletadas! Explore à vontade."
						: "Estrela coletada!";
			} else if (distance < closest) {
				closest = distance;
				direction =
					Math.atan2(pos.x - item.position.x, item.position.z - pos.z) - yaw;
			}
		}
		const bearing = Math.round((direction * 4) / Math.PI);
		const arrow = "↑↗→↘↓↙←↖"[((bearing % 8) + 8) % 8];
		const target =
			count === items.length ? "✓" : `· ${Math.round(closest)} m ${arrow}`;
		const label = `⭐ ${count} / ${items.length} ${target}`;
		if (hud.textContent !== label) hud.textContent = label;
		message -= dt;
		if (message <= 0 && hint > 4 && tip.textContent) tip.textContent = "";
	};
}
