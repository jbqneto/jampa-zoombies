import * as T from "three";

// Mechas em fitas curvas sobre o crânio, no espaço local do osso Head.
// Vértices compartilhados pelos infectados do mesmo tipo de cabelo.
function locks(short: boolean) {
	const position: number[] = [],
		colors: number[] = [],
		triangles: number[] = [];
	const noise = (j: number) =>
		Math.sin(j * 747.194 + Math.cos(j * 16.43) * 81.34);
	for (let i = 0; i < 198; i++) {
		const a = i * 2.399963,
			front = Math.cos(a);
		const root = 0.1 + 0.44 * (1 + noise(i));
		const length =
			(1.68 - 0.71 * front + 0.23 * noise(i + 2)) * (short ? 0.72 : 1);
		const shade = 0.011 + 0.009 * (1 + noise(i + 4));
		const part = Math.sign(Math.sin(a + 0.29));
		const first = position.length / 3;
		for (let j = 0; j <= 7; j++) {
			const t = j / 7;
			const phi = root * (1 - t) + length * t;
			const angle =
				a + 0.33 * Math.sin(t * 2.54) * part + 0.15 * noise(i + 1) * t;
			const radius =
				0.106 + noise(i + 3) * 0.008 + 0.01 * Math.sin(t * Math.PI);
			const width = (0.011 + 0.005 * noise(i + 6)) * (1 - t * 0.96);
			const s = Math.sin(phi),
				y = 0.115 + 0.114 * Math.cos(phi) - t * t * (short ? 0.008 : 0.044);
			for (const dir of [-1, 1]) {
				const u = dir * width;
				position.push(
					Math.sin(angle) * radius * s + Math.cos(angle) * u,
					y + u * 0.36,
					Math.cos(angle) * radius * 1.15 * s + 0.032 - Math.sin(angle) * u,
				);
				colors.push(shade, shade * 0.82, shade * 0.69);
			}
			if (j) {
				const k = first + j * 2;
				triangles.push(k - 2, k - 1, k, k, k - 1, k + 1);
			}
		}
	}
	const g = new T.BufferGeometry();
	g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
	g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
	g.setIndex(triangles);
	g.computeVertexNormals();
	return g;
}
const dark = new T.MeshStandardMaterial({
	vertexColors: true,
	side: T.DoubleSide,
	roughness: 0.36,
});
const styles = [locks(false), locks(true)];
export function hair(head: T.Object3D, short: boolean) {
	const mesh = new T.Mesh(styles[Number(short)], dark);
	mesh.castShadow = true;
	head.add(mesh);
}
