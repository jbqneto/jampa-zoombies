import * as T from "three";
import { canvas, surfaces, texture } from "./assets";
import { clock } from "./atmosphere";
const _TAU = Math.PI * 2;
export function radial() {
	const c = canvas(128, 128),
		g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
	for (const [x, a] of [
		[0, 1],
		[0.12, 0.65],
		[0.38, 0.22],
		[0.72, 0.05],
		[1, 0],
	])
		g.addColorStop(x, `rgba(255,255,255,${a})`);
	c.fillStyle = g;
	c.fillRect(0, 0, 128, 128);
	return texture(c);
}
export const soft = radial();
export function glow(
	parent: T.Object3D,
	x: number,
	y: number,
	z: number,
	size: number,
	color: T.Color,
) {
	const s = new T.Sprite(
		new T.SpriteMaterial({
			map: soft,
			color,
			transparent: true,
			blending: T.AdditiveBlending,
			depthWrite: false,
		}),
	);
	s.position.set(x, y, z);
	s.scale.setScalar(size);
	parent.add(s);
	return s;
}
// Quads orientados para a câmera. As partículas usam uma chamada por material.
function cloud(
	parent: T.Object3D,
	name: string,
	particles: number[][],
	color: string,
	additive: boolean,
) {
	const g = new T.InstancedBufferGeometry();
	const plane = new T.PlaneGeometry();
	g.index = plane.index;
	g.setAttribute("position", plane.attributes.position);
	g.setAttribute("uv", plane.attributes.uv);
	g.setAttribute(
		"origin",
		new T.InstancedBufferAttribute(
			new Float32Array(particles.flatMap((a) => a.slice(0, 3))),
			3,
		),
	);
	g.setAttribute(
		"data",
		new T.InstancedBufferAttribute(
			new Float32Array(particles.flatMap((a) => a.slice(3))),
			4,
		),
	);
	const m = new T.ShaderMaterial({
		forceSinglePass: true,
		uniforms: { time: clock, sheet: { value: surfaces[name] || soft } },
		transparent: true,
		depthWrite: false,
		blending: additive ? T.AdditiveBlending : T.NormalBlending,
		side: T.DoubleSide,
		vertexShader: `
 uniform float time;
 attribute vec3 origin;
 attribute vec4 data;
 varying vec2 coord;
 varying float phase;
 varying float opacity;
 void main(){
 phase=fract(time*data.z+data.w);
 vec3 w=origin;
 vec2 size=data.xy;
 opacity=1.;
 coord=uv;
 ${
		name.startsWith("flame")
			? `
 float frame=floor(phase*64.);
 coord=(vec2(mod(frame,16.),3.-floor(frame/16.))+uv)/vec2(16.,4.);
 w.y+=size.y*.35;
 `
			: name.startsWith("wispy")
				? `
 float frame=floor(phase*63.);
 coord=(vec2(mod(frame,8.),7.-floor(frame/8.))+uv)/8.;
 w.y+=phase*10.8;w.x+=phase*3.1+sin(phase*7.+data.w*81.)*phase;size*=.47+phase*2.15;
 opacity=smoothstep(.0,.18,phase)*(1.-smoothstep(.42,1.,phase));
 `
				: name === "splash"
					? `w.xz=cameraPosition.xz+mod(w.xz-cameraPosition.xz+vec2(16.),32.)-16.;w.y=phase*.1;opacity=1.-phase;`
					: name === "spark"
						? `
 w.y+=phase*4.;w.x+=sin(data.w*100.+phase*6.)*.42;opacity=1.-phase;
 `
						: name === "fog"
							? `
 w.x+=sin(time*.25+data.w*30.)*2.;
 opacity=.54+.25*sin(time*.45+data.w*35.);
 `
							: `
 w.xz=cameraPosition.xz+mod(w.xz-cameraPosition.xz+vec2(16.),32.)-16.;
 float farRain=step(.62,data.w);
 w.xz+=farRain*(w.xz-cameraPosition.xz)*.95;
 w.y=(1.-phase)*14.+min(0.,cameraPosition.y-1.6);w.x+=phase*(1.3+farRain*1.2);
 size*=1.+farRain*.9;
 opacity=.72+.22*sin(data.w*93.);
 size*=smoothstep(.8,2.,length(cameraPosition-w));
 `
 }
 vec4 pos=modelViewMatrix*vec4(w,1.);
 pos.xy+=position.xy*size;
 ${name === "rain" ? "pos.x-=position.y*.035;" : ""}
 gl_Position=projectionMatrix*pos;
 }`,
		fragmentShader: `uniform sampler2D sheet;varying vec2 coord;varying float phase,opacity;void main(){
 vec4 texel=texture2D(sheet,coord);
 gl_FragColor=${color};gl_FragColor.a*=opacity;
 }`,
	});
	const mesh = new T.Mesh(g, m);
	mesh.frustumCulled = false;
	mesh.renderOrder = additive ? 5 : 3;
	parent.add(mesh);
	return mesh;
}
export function weather(scene: T.Scene) {
	const drops = Array.from({ length: 2900 }, () => [
		Math.random() * 32,
		0,
		Math.random() * 32,
		0.012 + Math.random() * 0.013,
		0.24 + Math.random() * 0.45,
		1.1 + Math.random() * 0.4,
		Math.random(),
	]);
	const rain = cloud(
		scene,
		"rain",
		drops,
		"vec4(.54,.65,.82,texel.a*.58)",
		true,
	);
	const bursts = Array.from({ length: 280 }, () => [
		Math.random() * 32,
		0,
		Math.random() * 32,
		0.095,
		0.15,
		2.1,
		Math.random(),
	]);
	cloud(scene, "splash", bursts, "vec4(.45,.65,.88,texel.a*.35)", true);
	return (q: number) => {
		rain.geometry.instanceCount = [1100, 1850, 2900][q];
	};
}
export function mist(group: T.Group, z: number) {
	cloud(
		group,
		"fog",
		Array.from({ length: 15 }, () => [
			Math.random() * 28 - 14,
			1.4 + Math.random() * 2,
			z + Math.random() * 24,
			19,
			4 + Math.random() * 4,
			0.08,
			Math.random(),
		]),
		"vec4(.26,.33,.41,texel.a*.28)",
		false,
	);
}
export function fire(scene: T.Object3D, x: number, y: number, z: number) {
	const group = new T.Group();
	scene.add(group);
	group.position.set(x, y, z);
	const particles = Array.from({ length: 9 }, (_, i) => [
		((i % 4) - 1.5) * 0.4,
		0,
		Math.random() * 1.3 - 0.67,
		1 + Math.random() * 0.64,
		1.6 + Math.random() * 1.97,
		0.38 + Math.random() * 0.24,
		Math.random(),
	]);
	cloud(
		group,
		"flame03_16x4",
		particles,
		"vec4(pow(texel.rgb,vec3(1.7,2.4,4.))*vec3(3.5,.87,.19),texel.a*.86)",
		true,
	);
	cloud(
		group,
		"wispysmoke02_8x8",
		Array.from({ length: 14 }, () => [
			Math.random() - 0.5,
			0.82,
			Math.random() - 0.5,
			5,
			6,
			0.12,
			Math.random(),
		]),
		"vec4(vec3(.023,.026,.032)+texel.r*.035,texel.a*.67)",
		false,
	);
	cloud(
		group,
		"spark",
		Array.from({ length: 65 }, () => [
			Math.random() * 2 - 1,
			0.24,
			Math.random() * 1.6 - 0.8,
			0.03,
			0.096,
			0.32 + Math.random() * 0.76,
			Math.random(),
		]),
		"vec4(6.,1.22,.08,texel.a)",
		true,
	);
	glow(group, 0, 1.34, 0, 7, new T.Color(1.25, 0.126, 0.008));
	return group;
}

// Partículas curtas reutilizadas para impactos no cenário e nos infectados.
export function impacts(scene: T.Scene) {
	const points = new Float32Array(96 * 3),
		colors = new Float32Array(points.length);
	const g = new T.BufferGeometry();
	const positions = new T.BufferAttribute(points, 3),
		tints = new T.BufferAttribute(colors, 3);
	g.setAttribute("position", positions);
	g.setAttribute("color", tints);
	const particles = Array.from({ length: 96 }, () => ({
		v: new T.Vector3(),
		time: 0,
	}));
	const cloud = new T.Points(
		g,
		new T.PointsMaterial({
			vertexColors: true,
			size: 0.059,
			map: soft,
			transparent: true,
			depthWrite: false,
			alphaTest: 0.17,
		}),
	);
	cloud.frustumCulled = false;
	scene.add(cloud);
	let i = 0;
	return {
		burst(p: T.Vector3, blood: boolean) {
			for (let j = 0; j < 21; j++) {
				i = (i + 1) % particles.length;
				positions.setXYZ(i, p.x, p.y, p.z);
				particles[i].time = 0.17 + Math.random() * 0.29;
				particles[i].v
					.set(Math.random() - 0.5, Math.random() - 0.27, Math.random() - 0.5)
					.multiplyScalar(3.9);
				if (blood) tints.setXYZ(i, 0.24, 0.007, 0.012);
				else if (j % 3) tints.setXYZ(i, 0.46, 0.39, 0.33);
				else tints.setXYZ(i, 4, 1.3, 0.12);
			}
			tints.needsUpdate = true;
		},
		update(dt: number) {
			particles.forEach(({ v, time }, i) => {
				if (time <= 0) {
					positions.setY(i, -10);
					return;
				}
				v.y -= dt * 7;
				particles[i].time -= dt;
				positions.setXYZ(
					i,
					positions.getX(i) + v.x * dt,
					positions.getY(i) + v.y * dt,
					positions.getZ(i) + v.z * dt,
				);
			});
			positions.needsUpdate = true;
		},
	};
}

// A névoa iluminada pelo poste perde intensidade até as bordas e o piso.
// Apenas a face posterior é desenhada para evitar brilho duplicado.
const shaft = new T.CylinderGeometry(0.28, 4.7, 9, 24, 1, true);
const suspended = new T.ShaderMaterial({
	side: T.BackSide,
	transparent: true,
	blending: T.AdditiveBlending,
	depthWrite: false,
	vertexShader: `
 varying vec3 eye,axis;
 varying vec2 coord;
 void main(){
 vec4 point=modelViewMatrix*vec4(position,1.);
 eye=-point.xyz;
 axis=normalMatrix*normal;
 coord=uv;
 gl_Position=projectionMatrix*point;
 }`,
	fragmentShader: `
 varying vec3 eye,axis;
 varying vec2 coord;
 uniform float time;
 void main(){
 float facing=abs(dot(normalize(axis),normalize(eye)));
 float beam=.019+.19*pow(coord.y,3.);
 float distanceFade=smoothstep(0.,2.,length(eye))*(1.-smoothstep(27.,70.,length(eye)));
 gl_FragColor=vec4(1.,.72,.41,distanceFade*beam*pow(facing,2.)*smoothstep(.0,.32,coord.y));
 }`,
});
export function lightCone(parent: T.Object3D, x: number, z: number) {
	const mist = new T.Mesh(shaft, suspended);
	mist.position.set(x, 4.6, z);
	parent.add(mist);
}
