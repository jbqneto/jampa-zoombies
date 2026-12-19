import * as T from "three";
import { canvas } from "./assets";

// Máscara de pegadas em um trecho de 32 metros. Bordas claras sugerem
// a areia empurrada para fora do sulco do calcanhar.
export function tracks() {
	const c = canvas(1024, 1024);
	c.fillStyle = "#aaa";
	c.fillRect(0, 0, 1024, 1024);
	c.scale(32, 32);
	for (let i = 0; i < 5; i++) {
		const phi = i * 0.76 + 0.22;
		for (let j = 0; j < 68; j++) {
			const u = (j - 34) * 0.73;
			const x =
				16 +
				Math.sin(phi) * u +
				Math.cos(phi) *
					((i - 2) * 5 + Math.sin(u * 0.32) * 0.49 + (j % 2 ? 0.13 : -0.13));
			const z = 16 + Math.cos(phi) * u - Math.sin(phi) * (i - 2) * 5;
			if (
				x < 0.31 ||
				z < 0.31 ||
				x > 31.69 ||
				z > 31.69 ||
				Math.sin(i * 19 + j * 3) > 0.91
			)
				continue;
			c.save();
			c.translate(x, z);
			c.rotate(-phi + (j % 2 ? 0.14 : -0.14));
			c.globalAlpha = 0.54 + 0.35 * Math.cos(j * 0.3);
			for (const d of [0.03, 0]) {
				c.fillStyle = d ? "#ddd" : "#333";
				for (const [u, v, w, h] of [
					[0, 0.078, 0.047, 0.061],
					[0.01, -0.039, 0.061, 0.084],
				]) {
					c.beginPath();
					c.ellipse(u + d, v, w, h, 0, 0, Math.PI * 2);
					c.fill();
				}
			}
			c.restore();
		}
	}
	const map = new T.CanvasTexture(c.canvas);
	map.wrapS = map.wrapT = T.RepeatWrapping;
	map.anisotropy = 4;
	return map;
}
