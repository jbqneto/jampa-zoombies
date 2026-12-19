import { bounce } from "./bounce";
import { cloudsGLSL, cloudVolume } from "./clouds";
import { horizon } from "./horizon";
import * as T from "three";
import { District, debris, steel, wood } from "./architecture";
import { fire, weather, mist, glow } from "./effects";
import { east, heading } from "./map";
import { wreck } from "./wreck";
import { clock } from "./atmosphere";
import { cue } from "./audio";

export function ruins(scene: T.Scene) {
	const zones: District[] = [],
		fires: T.Vector3[] = [];
	// Interdição fictícia de Odilon. Deixa uma passagem entre os veículos.
	const corner = new District(-77, true);
	corner.position.set(-56, 0, -76);
	corner.rotation.y = -1.24;
	wreck(corner, -2.61, 1, true);
	fire(corner, -2.61, 1.02, -0.48);
	fires.push(corner.localToWorld(new T.Vector3(-2.61, 2.1, -0.48)));
	wreck(corner, 3.8, -9, false, 0x566268);
	for (let i = 0; i < 3; i++) {
		const x = i * 3.48 - 3.5,
			z = i === 1 ? -15 : 6;
		corner.prop("concrete_road_barrier_02", x, z, 3.21, 0.16 * i);
		corner.block(x, z, 3.22, 0.84, 1.13);
		debris(corner, x, z + 0.74);
	}
	corner.prop("barrel_03", -4.37, 7, 1.17, 0.23);
	corner.block(-4.37, 7, 0.8, 0.8, 1.17);
	corner.finish();
	zones.push(corner);
	scene.add(corner);
	for (let k = -6; k <= 6; k++) {
		const z = 48 * k;
		const b = new District(z, true);
		b.position.set(east(z), 0, z);
		b.rotation.y = heading(z);
		scene.add(b);
		zones.push(b);
		mist(b, -18);
		const flame = (x: number, y: number, v: number) => {
			fire(b, x, y, v);
			fires.push(b.localToWorld(new T.Vector3(x, y + 1.24, v)));
		};
		const drift = Math.sin(k * 17) * 3.1;
		wreck(b, -3.69, 13 + drift, k % 2 !== 0);
		flame(-3.54, 0.92, 11.38 + drift);
		if (k % 2 === 0) {
			flame(3.76, 0.99, 20.64);
			if (k === 0) flame(5.62, 0.35, -5.24);
		} else flame(14.98, 0.32, -8);
		for (const [x, v] of [
			[-3.85, 20],
			[3.72, -9],
			[-3.72, -13 + drift],
		]) {
			b.prop("concrete_road_barrier_02", x, v, 3.35, 0.13);
			b.block(x, v, 3.36, 0.82, 1);
			for (let j = 0; j < 7; j++)
				b.box(
					x - 1.25 + j * 0.413,
					0.71,
					v + 0.41,
					0.17,
					0.36,
					0.065,
					0xe6a43b,
					0.12,
					0,
					-0.52,
				);
		}
		for (let i = 0; i < 15; i++) {
			const x = i % 3 === 0 ? 14.71 : i % 2 ? 5.13 : -5.02,
				v = -22 + i * 3.1 + 0.83 * Math.sin(k * 5 + i);
			b.prop(
				["wooden_crate_01", "barrel_03", "old_military_crate"][i % 3],
				x,
				v,
				1.08,
				i * 0.75,
				x > 5 ? 0.07 : 0,
			);
			b.block(x, v, 0.91, 0.94, 1);
			for (let j = 0; j < 2; j++)
				b.prop(
					"trashbag",
					x + Math.sin(j) * 0.42,
					v - 0.86 - j * 0.41,
					0.69 + j * 0.09,
					j,
					0.07,
				);
		}
		for (let i = 0; i < 122; i++)
			b.box(
				Math.sin(i * 81 + k * 15) * 7 + 2,
				0.089,
				-22 + i * 0.369,
				0.11 + (i % 6) * 0.062,
				0.071,
				0.18,
				i % 5 ? steel : wood,
				i,
				0,
				0.14,
				"rust",
			);
		if (k === 0) {
			// Posto provisório de socorro da ficção, em espaço aberto de Buarque.
			b.prop("old_military_crate", -7.16, 6.82, 1.84, 0.13);
			b.prop("old_military_crate", -7.22, 8.48, 1.84, -0.23);
			b.block(-7.22, 7.65, 1.82, 3.22, 1.41);
			b.rod(-7.11, 1.96, 7.83, 0.083, 3.92, steel);
			// Tenda de triagem da ficção, aberta na frente e nas laterais.
			b.box(-9.24, 2.78, 7.47, 4.76, 0.17, 4.84, 0x50665a, 0, 0, -0.05, "wall");
			b.box(-9.24, 2.36, 5.12, 4.72, 0.8, 0.084, 0x2a4035);
			for (const side of [-1, 1]) {
				b.box(-9.27, 2.64, 7.47 + side * 2.39, 4.84, 0.26, 0.1, steel);
				b.box(-11.49, 1.39, 7.47 + side * 2.21, 0.114, 2.88, 0.114, steel);
				b.block(-11.49, 7.47 + side * 2.21, 0.17, 0.17, 2.8);
			}
			b.box(-9.32, 2.4, 9.92, 4.77, 0.62, 0.074, 0x263e39);
			b.sign(-9.24, 2.42, 9.99, 4, 0.52, "FARMÁCIA", "#a4ffcd", 0);
			b.box(-9.24, 2.69, 8.52, 2.87, 0.047, 0.07, new T.Color(0.58, 2.1, 1.57));
			const green = new T.Color(0.15, 3.72, 1.9);
			b.box(-7.11, 3.71, 7.83, 0.29, 1.32, 0.154, green, 0.31);
			b.box(-7.11, 3.71, 7.83, 1.31, 0.29, 0.154, green, 0.31);

			glow(b, -7.11, 3.7, 8.14, 5.25, new T.Color(0.018, 0.58, 0.34));
			for (let i = 0; i < 6; i++)
				b.box(
					-6.2 + i * 0.34,
					0.132,
					8.82,
					0.31,
					0.17,
					0.26,
					wood,
					i,
					0,
					0.07,
					"rust",
				);
		}
		debris(b, 5.32, 8);
		debris(b, -5.34, -5);
		debris(b, 14, -14);
		for (let j = 0; j < 4; j++)
			b.prop(
				"old_tyre",
				4.77 + j * 0.37,
				8.35 - j * 0.54,
				0.76,
				j,
				0.55 + j * 0.08,
				0.46,
			);
		for (let j = 0; j < 3; j++)
			for (let i = 0; i < 6; i++)
				b.box(
					-3.8 + j * 0.064,
					0.137 + j * 0.22,
					18 + i * 0.588,
					0.86,
					0.265,
					0.65,
					i % 2 ? 0x90866d : 0x736d59,
					0.08 * i,
					0,
					0,
					"round",
				);
		b.block(-3.8, 19.5, 1, 3.6, 0.79);
		b.finish();
	}
	return { zones, fires };
}
export function storm(scene: T.Scene, env: T.Texture, fires: T.Vector3[]) {
	scene.userData.spill = bounce(scene, fires);
	const rain = weather(scene);
	scene.fog = new T.FogExp2(0x3c5061, 0.0175);
	scene.environment = env;
	scene.environmentIntensity = 0.15;
	scene.background = null;
	const sky = new T.Mesh(
		new T.SphereGeometry(195, 40, 28),
		new T.ShaderMaterial({
			side: T.BackSide,
			depthWrite: false,
			uniforms: {
				vapor: { value: cloudVolume() },
				clouds: { value: env },
				time: clock,
			},
			vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
			fragmentShader: `uniform sampler2D clouds;varying vec3 dir;uniform float time;
 ${horizon}
 ${cloudsGLSL}
 void main(){
 vec3 d=normalize(dir);vec2 uv=vec2(atan(d.z,d.x)*.15915+.5,asin(d.y)*.31831+.5);
 float l=texture2D(clouds,uv).r;
 float light=exp(-length(d-vec3(-.17,.19,-.98))*6.);
 vec3 sky=vec3(.048,.078,.099)*(min(2.38,l*.16)+.12+light*2.7);
 sky=cover(sky,d,time*3.,1.);
 float flash=max(0.,1.-mod(time+2.,11.)*3.);
 sky+=flash*vec3(.13,.21,.31)*smoothstep(.0,.21,d.y);
 if(d.z>.3&&d.x>.1&&d.y>.0&&d.y<.53&&flash>.01){
 float channel=d.x-.58+.18*d.y+.017*sin(35.*d.y)+.007*cos(105.*d.y)+.003*sin(270.*d.y);
 sky+=vec3(.54,.77,1.)*flash*(exp(-abs(channel)*880.)+exp(-abs(channel)*14.)*.51)*(1.-smoothstep(.21,.5,d.y));
 }
 gl_FragColor=vec4(landscape(sky,d,1.,.23+1.68*pow(max(0.,cos(time*.6283)),29.)),1.);
 }`,
		}),
	);
	sky.renderOrder = 10;
	scene.add(sky);
	const hemi = new T.HemisphereLight(0xbde5ff, 0x645768, 0.38);
	const moon = new T.DirectionalLight(0xbadfff, 0.76);
	moon.castShadow = true;
	moon.shadow.autoUpdate = false;
	moon.shadow.mapSize.setScalar(1024);
	Object.assign(moon.shadow.camera, {
		left: -22,
		right: 22,
		top: 22,
		bottom: -22,
		near: 1,
		far: 90,
	});
	moon.shadow.normalBias = 0.021;
	moon.shadow.bias = -0.0002;
	const fill = new T.PointLight(0xc9dce6, 12, 11);
	const flames = [
		new T.PointLight(0xff6319, 66, 12),
		new T.PointLight(0xff7926, 53, 11),
	];
	scene.add(hemi, moon, moon.target, fill, ...flames);
	let next = 9,
		frames = 0;
	return (pos: T.Vector3, q: number) => {
		const t = clock.value;
		rain(q);
		sky.position.copy(pos);
		moon.castShadow = q > 0;
		// Intercala o custo da sombra com o reflexo planar, que cai no quadro 0.
		moon.shadow.needsUpdate = frames++ % 3 === 1 || !moon.shadow.map;
		moon.target.position.copy(pos);
		moon.position.copy(pos).add(new T.Vector3(11, 28, -19));
		fill.position.copy(pos);
		fill.position.y += 0.74;
		fires.sort((a, b) => a.distanceToSquared(pos) - b.distanceToSquared(pos));
		flames.forEach((f, i) => {
			f.position.copy(fires[i]);
			f.intensity = 46 + 9 * Math.sin(t * 21 + i) + 7 * Math.cos(t * 33);
		});
		if (t >= next) {
			cue("thunder");
			next = t + 11;
		}
		hemi.intensity =
			0.35 + (next - t < 0.32 ? 1.09 * Math.abs(Math.sin(t * 34)) : 0);
	};
}
