import { District, ink, steel, wood } from "./architecture";
import { tables } from "./kiosks";
import { glow } from "./effects";
import * as T from "three";

// Mobiliário desmontável nos recuos comerciais. A base de edifícios
// continua delimitada pelos polígonos do levantamento.
export function terraces(scene: T.Scene, night: boolean) {
	const zones: District[] = [];
	for (const [x, z, n, angle, paint] of [
		[-32.2, -17.8, 4, 0.106, 0x76513a],
		[-32.8, 22.2, 3, 0.109, 0x295759],
		[-45.3, -95.4, 2, 0.026, 0xa54e2e],
		[-34.2, -102.8, 3, 0.062, 0x476965],
		[-17.2, 78, 3, 0.15, 0x745144],
	]) {
		const b = new District(z, night);
		b.position.set(x, 0, z);
		b.rotation.y = angle;
		const length = n * 3.22;
		b.box(0, 0.034, 0, 5.64, 0.1, length + 0.38, 0xc0ad8e, 0, 0, 0, "wall");
		b.box(0, 2.95, 0, 5.43, 0.123, length, paint, 0, 0, -0.074, "wall");
		for (let k = 0; k < 16; k++) {
			const u = (k - 7.5) * 0.331;
			b.box(u, 3.027 - 0.074 * u, 0, 0.032, 0.039, length, steel);
		}
		for (const s of [-1, 1]) {
			b.box(
				2.56 * s,
				2.79 - s * 0.17,
				0,
				0.19,
				0.29,
				length + 0.26,
				wood,
				0,
				0,
				0,
				"wall",
			);
			for (let i = 0; i <= n; i++) {
				const v = 3.22 * (i - n / 2);
				b.box(
					2.48 * s,
					1.42 - s * 0.08,
					v,
					0.135,
					2.85 - s * 0.16,
					0.135,
					steel,
				);
				b.block(2.48 * s, v, 0.2, 0.2, 2.8);
				b.box(2.48 * s, 0.16, v, 0.29, 0.26, 0.29, ink);
			}
		}
		for (let i = 0; i < n; i++) {
			const v = (i + 0.5 - n / 2) * 3.22;
			tables(b, -0.5, v);
			for (let j = 0; j < 5; j++) {
				const u = v + (j - 2) * 0.644;
				b.box(0, 2.81, u, 5.66, 0.19, 0.092, 0x6a4834, 0, 0, -0.074, "wall");
				if (!night || Math.sin(i * 12 + j + z) < 0.24)
					b.box(2.72, 2.57, u, 0.04, 0.32, 0.64, j % 2 ? paint : 0xe9d2ac);
			}
			b.rod(0, 2.58, v, 0.032, 0.47, steel);
			b.rod(0, 2.34, v, 0.42, 0.13, ink);
			if (night && i % 2 === 0) {
				b.rod(0, 2.26, v, 0.32, 0.061, new T.Color(3.2, 1.28, 0.45));
				glow(b, 0, 2.21, v, 2.6, new T.Color(0.94, 0.32, 0.06));
			}
			if (i !== 1) {
				b.prop("planter_box_01", 2.4, v, 2.06, Math.PI / 2, 0.08);
				b.prop("fern_02", 2.4, v, 2.19, i, 0.91);
				b.block(2.4, v, 0.79, 2, 0.94);
			}
		}
		b.finish();
		scene.add(b);
		zones.push(b);
	}
	return zones;
}
