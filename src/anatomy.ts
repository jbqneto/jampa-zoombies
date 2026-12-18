import * as T from "three";

const band = new T.TorusGeometry(0.098, 0.014, 7, 32);
const brim = new T.SphereGeometry(1, 16, 6);
const sportsRed = new T.MeshStandardMaterial({
	color: 0xb12a18,
	roughness: 0.36,
});
const tie = new T.MeshStandardMaterial({ color: 0x211c1c, roughness: 0.39 });
const plait = new T.CylinderGeometry(0.019, 0.028, 0.084, 7);
// Variantes do mesmo esqueleto de captura. Conservam os nomes dos canais
// animados e alteram proporções a partir da escala local de repouso.
export function anatomy(body: T.Object3D, kind: number, variant: number) {
	const bones: [T.Object3D, T.Vector3][] = [];
	function proportion(name: string, x: number, y: number, z: number) {
		const joint = body.getObjectByName(name);
		if (joint)
			bones.push([joint, joint.scale.clone().multiply(new T.Vector3(x, y, z))]);
	}
	const head = body.getObjectByName("Head") ?? body;
	proportion(
		"Head",
		kind === 2 ? 0.86 : 0.95 + 0.055 * variant,
		kind === 1 ? 1.12 : 1.04 - variant * 0.034,
		1,
	);
	proportion("Neck", 1, kind === 1 ? 1.06 : 1, 1);
	if (kind === 2) proportion("Torso", 1.04, 1, 1.07);
	if (kind === 1) proportion("Abdomen", 0.87, 0.94, 0.87);
	for (const side of ["L", "R"]) {
		proportion(
			`UpperArm${side}`,
			kind === 2 ? 1.12 : 1,
			kind === 1 ? 1.18 : 1,
			kind === 2 ? 1.12 : 1,
		);
		proportion(`LowerArm${side}`, 1, kind === 2 ? 1.14 : 1, 1);
	}
	const chain: T.Bone[] = [];
	if (kind === 1) {
		const visor = new T.Mesh(band, sportsRed);
		visor.position.set(0, 0.14, 0.036);
		visor.rotation.x = Math.PI / 2 + 0.11;
		visor.scale.y = 1.1;
		head.add(visor);
		const peak = new T.Mesh(brim, sportsRed);
		peak.position.set(0, 0.122, 0.16);
		peak.scale.set(0.108, 0.009, 0.093);
		peak.rotation.x = 0.16;
		head.add(peak);
		let root: T.Object3D = head;
		for (let i = 0; i < 5; i++) {
			const joint = new T.Bone();
			joint.name = `Ponytail${i}`;
			if (!i) joint.position.set(0, 0.146, -0.075);
			else joint.position.y = -0.072;
			const braid = new T.Mesh(plait, i === 0 ? sportsRed : tie);
			braid.position.y = -0.038;
			joint.add(braid);
			root.add(joint);
			root = joint;
			chain.push(joint);
		}
	}
	return (t: number, action: string) => {
		for (const [joint, scale] of bones) joint.scale.copy(scale);
		for (let i = 0; i < chain.length; i++) {
			const joint = chain[i];
			const energy = action === "death" ? 0 : 1;
			joint.rotation.x =
				(i === 0 ? 0.85 : -0.19) + energy * 0.13 * Math.cos(t * 10 - i * 0.67);
			joint.rotation.z = 0.14 * energy * Math.sin(t * 7 - i * 0.49);
		}
	};
}
