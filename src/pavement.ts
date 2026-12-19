import * as T from "three";
import { canvas, texture, surfaces } from "./assets";
export function paving(night: boolean) {
	const c = canvas(1024, 1024);
	c.fillStyle = "#817b71";
	c.fillRect(0, 0, 1024, 1024);
	const n = night ? 96 : 32;
	const size = 1024 / n;
	for (let j = 0; j < n; j++)
		for (let i = -1; i < n; i++) {
			const wave = Math.cos(
				(i * Math.PI * 4) / n + 1.6 * Math.sin((j * Math.PI * 4) / n),
			);
			const light = night ? (wave < -0.34 ? 7 : 39) : j % 8 < 2 ? 38 : 59;
			c.fillStyle = `hsl(${j % 8 < 2 && !night ? 9 : 33} ${j % 8 < 2 && !night ? 28 : 12}% ${light + Math.random() * 14}%)`;
			c.fillRect(
				(i + (night ? 0 : (j % 2) * 0.5)) * size,
				j * size,
				size - (night ? 0.62 : 1),
				size - (night ? 0.62 : 1),
			);
		}
	const map = texture(c);
	map.wrapS = map.wrapT = T.RepeatWrapping;
	map.anisotropy = 8;
	return new T.MeshStandardMaterial({
		map,
		roughness: night ? 0.34 : 0.8,
		normalMap: night ? surfaces.worn_asphalt_nor_gl : null,
		normalScale: new T.Vector2(0.27, 0.27),
	});
}
