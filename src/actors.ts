import { anatomy } from "./anatomy";
import { hair } from "./hair";
import * as T from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { glow } from "./effects";
import { models, surfaces, canvas, texture } from "./assets";

// Todos os clones partem da mesma pose de referência.
const restBounds = new WeakMap<T.Object3D, T.Box3>();
export function infected(scene: T.Scene, x: number, z: number, kind = 0) {
	const model = models.city;
	const variant = Math.abs(Math.floor(x * 735 + z * 214)) % 4;
	const body = clone(model.scene);
	let bounds = restBounds.get(model.scene);
	if (!bounds) {
		bounds = new T.Box3().setFromObject(body, true);
		restBounds.set(model.scene, bounds);
	}
	const size = bounds.getSize(new T.Vector3());
	const height = [1.86, 1.73, 2.38][kind];
	body.scale.multiplyScalar(height / size.y);
	if (kind === 1) body.scale.x *= 0.88;
	if (kind === 2) {
		body.scale.x *= 1.43;
		body.scale.z *= 1.29;
	}
	body.position.set(x, (-bounds.min.y * height) / size.y, z);
	body.rotation.y = Math.PI;
	body.traverse((m) => {
		if (m instanceof T.Mesh) {
			m.castShadow = true;
			if (m instanceof T.SkinnedMesh) {
				// Inclui braços estendidos, inclinação de corrida e queda.
				m.boundingSphere = new T.Sphere(new T.Vector3(), 2.14);
				m.frustumCulled = true;
			}
		}
	});
	scene.add(body);
	const mixer = new T.AnimationMixer(body);
	let action = mixer.clipAction(
		model.animations.find((a) => a.name === "walk") as T.AnimationClip,
	);
	action.play();
	action.time = Math.abs(x);
	body.traverse((o) => {
		if (o instanceof T.SkinnedMesh) {
			o.material = o.material.clone();
			o.material.color.multiplyScalar(1.15);
			const mat = o.material as T.MeshStandardMaterial;
			mat.customProgramCacheKey = () => `beach${kind}`;
			mat.onBeforeCompile = (shader) => {
				shader.uniforms.variant = { value: variant };
				shader.vertexShader = `varying vec3 restPose; uniform float variant;\n${shader.vertexShader.replace(
					"#include <begin_vertex>",
					`#include <begin_vertex>
 restPose=position;
 float jaw=smoothstep(.689,.735,position.y)*(1.-smoothstep(.76,.815,position.y));
 transformed.x*=1.+jaw*(variant-.95)*.13;
 transformed.z+=jaw*.013*(variant-1.6);
 transformed.x+=.009*(variant-1.5)*smoothstep(.764,.90,position.y);
 
 ${
		kind === 2
			? `float mass=smoothstep(-.19,.25,position.y)*(1.-smoothstep(.59,.72,position.y));
 transformed.z+=mass*(position.z+.021)*.53;
 transformed.x+=mass*.19*position.x*(1.-smoothstep(.18,.4,abs(position.x)));`
			: ""
 }`,
				)}`;
				shader.fragmentShader = `varying vec3 restPose; uniform float variant;\n${shader.fragmentShader.replace(
					"#include <map_fragment>",
					`#include <map_fragment>
 vec3 v=restPose;
 float h=v.y*.524+.5;
 float value=dot(diffuseColor.rgb,vec3(.29,.57,.14));
 vec3 cloth=vec3(1.);
 if(h>.54&&h<.82&&abs(v.x)<${kind === 1 ? ".17" : ".299"}){
 vec2 cell=fract(v.xy*(8.+variant*1.9)+sin(v.yx*18.)*.2)-.5;
 float petal=cos(atan(cell.y,cell.x)*5.)*.099;
 float flower=1.-smoothstep(.17,.21,length(cell)+petal);
 cloth=${kind === 0 ? "mix(mix(vec3(.12,.49,.59),vec3(1.2,.22,.11),variant*.33),vec3(2.4,1.91,1.36),flower)" : kind === 1 ? "mix(vec3(.076,.119,.133),vec3(2.45,.32,.11),step(.7,fract(h*14.)))" : "mix(vec3(2.8,1.51,.089),vec3(3.2),step(.84,fract(h*10.)))"};
 }else if(h>.30&&h<.54){
 cloth=${kind === 2 ? "vec3(2.1,.14,.12)" : "vec3(.31,.41,.58)"};
 }else if(h<.30||h>.82||abs(v.x)>.3){
 cloth=mix(vec3(1.1,1.13,1.01),vec3(.64,.52,.39),variant*.29);
 }
 diffuseColor.rgb=mix(diffuseColor.rgb,cloth*value,.84);
 float hem=smoothstep(.531,.55,h+.007*sin(v.x*127.))*(1.-smoothstep(.811,.83,h));
 diffuseColor.rgb*=1.-.24*hem*(.49+.51*sin(v.x*103.+v.y*7.+sin(v.y*34.)));
 diffuseColor.rgb*=.79+.19*smoothstep(.03,.54,h);`,
				)}`;
			};
			mat.roughness = kind === 1 ? 0.37 : 0.5;
			if (kind > 0) o.material.map = surfaces[kind === 1 ? "runner" : "tank"];
		}
	});
	const upper = ["UpperArmL", "UpperArmR"].map((name) =>
		body.getObjectByName(name),
	);
	const inverse = new T.Matrix4(),
		q = new T.Quaternion(),
		axis = new T.Vector3(),
		hand = new T.Vector3();
	function stagger(t: number) {
		body.updateMatrixWorld();
		upper.forEach((arm, j) => {
			if (!arm?.parent) return;
			const forearm = arm.children[0];
			if (!forearm) return;
			axis.copy(forearm.position).normalize().applyQuaternion(arm.quaternion);
			inverse.copy(arm.parent.matrixWorld).invert();
			hand
				.set(j ? -0.23 : 0.28, -0.85, 0.29 + 0.32 * Math.sin(2 * t + j * 2 + x))
				.normalize()
				.applyQuaternion(body.quaternion)
				.transformDirection(inverse);
			arm.quaternion.premultiply(q.setFromUnitVectors(axis, hand)).normalize();
		});
	}
	const head = body.getObjectByName("Head") || body;
	if (kind === 1 || (kind === 0 && variant !== 3))
		hair(head, kind === 1 || variant === 2);
	const pose = anatomy(body, kind, variant);
	const torso = body.getObjectByName("Torso");
	const hips = body.getObjectByName("Hips");
	const neck = body.getObjectByName("Neck");
	const forearmBone = body.getObjectByName("LowerArmL");
	if (kind === 2 && forearmBone) {
		const plate = new T.Mesh(
			new RoundedBoxGeometry(0.21, 0.26, 0.23, 1, 0.04),
			new T.MeshStandardMaterial({
				color: 0x682b14,
				metalness: 0.61,
				roughness: 0.7,
			}),
		);
		plate.name = "plate";
		plate.scale.setScalar(1 / body.scale.y);
		forearmBone.add(plate);
	}
	let state = "walk";
	function animate(name: string, dt: number, t: number, rate = 1) {
		if (name !== state) {
			const previous = action;
			state = name;
			action = mixer.clipAction(
				model.animations.find((a) => a.name === name) as T.AnimationClip,
			);
			action
				.reset()
				.setLoop(name === "death" ? T.LoopOnce : T.LoopRepeat, Infinity);
			action.clampWhenFinished = true;
			action.fadeIn(0.1).play();
			previous.fadeOut(0.1);
		}
		action.timeScale = rate;
		mixer.update(dt);
		pose(t, name);
		if (torso && name === "hit")
			torso.rotateZ(
				(variant % 2 ? 1 : -1) *
					0.22 *
					Math.sin(Math.min(1, action.time / 0.19) * Math.PI),
			);
		if (neck && name === "death")
			neck.rotation.z =
				(variant % 2 ? 1 : -1) * Math.min(0.48, action.time * 0.78);
		if (name === "walk") stagger(t);
		if (name === "walk" || name === "run") {
			if (neck)
				neck.rotation.z =
					0.19 * Math.sin(x * 5) + 0.058 * Math.sin(t * 2.6 + x);
			if (torso) torso.rotation.x = kind === 1 ? 0.36 : 0.09 * Math.sin(x);
		}
	}
	return {
		body,
		animate,
		kind,
		height,
		head,
		torso,
		hips,
		health: [68, 48, 236][kind],
		dead: 0,
		cooldown: 0,
		hurt: 0,
		attack: 0,
		stuck: 0,
	};
}
export function armory(env: T.Texture) {
	const arms = new T.Scene(),
		eye = new T.PerspectiveCamera(54, 1, 0.012, 8);
	arms.environment = env;
	arms.environmentIntensity = 0.57;
	const key = new T.DirectionalLight(0xc0e5ff, 2.83),
		rim = new T.DirectionalLight(0x6bb2e4, 1.35);
	key.position.set(0.9, 1, 0.25);
	rim.position.set(-1, 0.11, -0.62);
	arms.add(key, rim, new T.HemisphereLight(0xcfdfff, 0x646476, 0.47));
	const rifle = models.m4a1.scene;
	const pistol = models.p226.scene;
	pistol.scale.setScalar(0.5);
	arms.add(pistol);
	const flashLight = new T.PointLight(0xffc767, 0, 1.6);
	arms.add(flashLight);
	const flash = glow(arms, 0, 0, 0, 0.32, new T.Color(9, 4, 1.1));
	let ads = 0;
	rifle.scale.setScalar(0.5);
	arms.add(rifle);
	const optic = new T.Group();
	// Janela da mira holográfica com aro chanfrado em três camadas.
	const hood = new T.Shape();
	const outline = (s: T.Path, w: number, h: number) => {
		s.moveTo(-w, -h);
		s.lineTo(-w, h - 0.023);
		s.quadraticCurveTo(-w, h, -w + 0.025, h);
		s.lineTo(w - 0.025, h);
		s.quadraticCurveTo(w, h, w, h - 0.023);
		s.lineTo(w, -h);
		s.closePath();
	};
	outline(hood, 0.057, 0.05);
	const cut = new T.Path();
	outline(cut, 0.048, 0.041);
	hood.holes.push(cut);
	const housing = new T.ExtrudeGeometry(hood, {
		depth: 0.054,
		bevelSegments: 2,
		bevelThickness: 0.003,
		bevelSize: 0.002,
	});
	const lens = new T.Mesh(
		housing,
		new T.MeshStandardMaterial({
			color: 0x363b3d,
			map: surfaces.concrete_wall_004_Diffuse,
			roughness: 0.48,
			metalness: 0.63,
		}),
	);
	optic.add(lens);
	const mount = new T.Mesh(
		new RoundedBoxGeometry(0.112, 0.069, 0.152, 2, 0.014),
		new T.MeshStandardMaterial({
			color: 0x525e68,
			map: surfaces.concrete_wall_004_Diffuse,
			metalness: 0.63,
			roughness: 0.48,
		}),
	);
	mount.position.set(0, -0.076, 0.042);
	optic.add(mount);
	optic.position.set(0, 0.255, 0.008);
	rifle.add(optic);
	for (let i = -1; i <= 1; i++) {
		const screw = new T.Mesh(
			new T.CylinderGeometry(0.008, 0.008, 0.007, 8),
			new T.MeshStandardMaterial({
				color: 0x808996,
				roughness: 0.37,
				metalness: 0.7,
			}),
		);
		screw.rotation.x = Math.PI / 2;
		screw.position.set(i * 0.031, -0.072, 0.12);
		optic.add(screw);
	}
	const shade = new T.Mesh(
		new T.BoxGeometry(0.066, 0.017, 0.007),
		new T.MeshBasicMaterial({ color: 0x091319 }),
	);
	shade.position.set(0, -0.091, 0.118);
	optic.add(shade);
	for (let i = -2; i < 3; i++) {
		const led = new T.Mesh(
			new T.BoxGeometry(0.005, 0.007, 0.003),
			new T.MeshBasicMaterial({
				color: i === -1 ? new T.Color(4, 0.05, 0) : 0x45535e,
			}),
		);
		led.position.set(i * 0.011, -0.091, 0.123);
		optic.add(led);
	}
	rifle.traverse((m) => {
		if (m instanceof T.Mesh && m.material.name === "arms")
			m.material.color.setHex(0x86bace);
	});

	const cap = new T.MeshStandardMaterial({
		color: 0x495362,
		metalness: 0.65,
		roughness: 0.43,
	});
	for (const s of [-1, 1]) {
		const ring = new T.Mesh(new T.TorusGeometry(0.053, 0.005, 8, 36), cap);
		ring.position.z = s < 0 ? -0.008 : 0.086;
		optic.add(ring);
	}
	for (const side of [-1, 1]) {
		const guard = new T.Mesh(
			new RoundedBoxGeometry(0.008, 0.091, 0.068, 2, 0.002),
			cap,
		);
		guard.position.set(side * 0.062, -0.017, 0.027);
		optic.add(guard);
	}
	const c = canvas(256, 64);
	c.fillStyle = "#19212a";
	c.fillRect(0, 0, 256, 64);
	c.font = '700 36px "Barlow Condensed"';
	c.fillStyle = "#a5adb4";
	c.fillText("−   NV    +     •    03", 15, 45);
	const marking = new T.Mesh(
		new T.PlaneGeometry(0.097, 0.024),
		new T.MeshStandardMaterial({ map: texture(c), roughness: 0.6 }),
	);
	marking.position.set(0, -0.071, 0.122);
	optic.add(marking);
	for (let j = 0; j < 7; j++) {
		const vent = new T.Mesh(new T.BoxGeometry(0.118, 0.008, 0.006), cap);
		vent.position.set(0, -0.071, 0.009 + j * 0.012);
		optic.add(vent);
	}
	for (const s of [-1, 1]) {
		const wheel = new T.Mesh(
			new T.CylinderGeometry(0.018, 0.018, 0.018, 18),
			cap,
		);
		wheel.rotation.z = Math.PI / 2;
		wheel.position.set(s * 0.055, 0.002, 0.013);
		optic.add(wheel);
	}
	const glass = new T.Mesh(
		new T.PlaneGeometry(0.099, 0.083),
		new T.MeshBasicMaterial({
			transparent: true,
			opacity: 0.12,
			color: 0x137794,
		}),
	);
	glass.position.z = 0.025;
	optic.add(glass);
	const dot = new T.Mesh(
		new T.CircleGeometry(0.0025),
		new T.MeshBasicMaterial({ color: new T.Color(4, 0.01, 0.004) }),
	);
	dot.position.z = 0.052;
	optic.add(dot);
	const reticle = new T.Mesh(
		new T.RingGeometry(0.012, 0.0129, 48),
		new T.MeshBasicMaterial({
			color: new T.Color(1.6, 0.01, 0.004),
			transparent: true,
			opacity: 0.75,
		}),
	);
	reticle.position.z = 0.052;
	optic.add(reticle);
	const weapons = [rifle, pistol].map((gun) => {
		const clip = gun.getObjectByName("Magazine");
		const slide = gun.getObjectByName("ChargingHandle");
		const arm = gun.getObjectByName("Forearm_L");
		return {
			gun,
			clip,
			slide,
			arm,
			rest: clip?.position.clone(),
			base: arm?.quaternion.clone(),
			bolt: slide?.position.clone(),
			tip: gun.getObjectByName("MuzzleSocket"),
		};
	});
	return {
		arms,
		eye,
		update(
			t: number,
			aspect: number,
			dt: number,
			game: {
				index: number;
				aim: boolean;
				kick: number;
				reload: number;
				flash: number;
				sway: number;
				change: number;
			},
			warm: number,
		) {
			eye.aspect = aspect;
			eye.updateProjectionMatrix();
			ads = T.MathUtils.lerp(ads, game.aim ? 1 : 0, 1 - Math.exp(-dt * 17));
			rim.color.set(0x6bb2e4).lerp(new T.Color(0xff7f23), warm);
			rim.intensity = 1.1 + warm * 3;
			const { index, kick, reload, sway, change } = game;
			const { gun, clip, arm, slide, base, rest, bolt, tip } = weapons[index];
			rifle.visible = index === 0;
			pistol.visible = !rifle.visible;
			const dip = Math.sin(reload * Math.PI);
			const shift =
				(1 - ads) * (0.002 * Math.sin(t * 1.77) + 0.007 * Math.sin(sway));
			gun.position.set(
				(index ? 0.076 : 0.105) * (1 - ads) + shift + dip * 0.03,
				T.MathUtils.lerp(
					index ? -0.14 : -0.194,
					index ? -0.069 : -0.1275,
					ads,
				) +
					shift -
					dip * 0.085 -
					change * 0.28,
				(index ? -0.44 : -0.39) + kick * 0.036 + ads * 0.032,
			);
			gun.rotation.set(
				(1 - ads) * 0.032 + kick * 0.086 + dip * 0.27 - change * 0.66,
				(1 - ads) * (index ? 0.108 : 0.146) - dip * 0.29,
				-0.032 * (1 - ads) + dip * 0.54,
			);
			if (clip && rest) clip.position.copy(rest).y -= dip * 0.45;
			if (arm && base) {
				arm.quaternion.copy(base);
				arm.rotateX(dip * 0.74);
				arm.rotateY(dip * 0.64);
			}
			if (slide && bolt) slide.position.copy(bolt).z += kick * 0.047;
			flash.visible = game.flash > 0;
			flashLight.intensity = flash.visible ? 0.68 : 0;
			if (flash.visible) {
				tip?.getWorldPosition(flash.position);
				flashLight.position.copy(flash.position);
				flash.material.rotation = t * 37;
			}
		},
	};
}
