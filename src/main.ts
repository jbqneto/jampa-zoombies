import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";
import * as T from "three";
import { controls, el, settings } from "./controls";
import { world } from "./world";
import { east } from "./map";
import { atmosphere, pipeline } from "./atmosphere";
import { stars } from "./stars";

const renderer = new T.WebGLRenderer({
	canvas: el("view"),
	powerPreference: "high-performance",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene(),
	camera = new T.PerspectiveCamera(67, 1, 0.06, 1450);
const level = world(scene),
	sky = atmosphere(scene),
	draw = pipeline(renderer);
const collect = stars(scene, el("progress"), el("tip"));
function resize() {
	camera.aspect = innerWidth / innerHeight;
	camera.fov = Math.min(80, Math.max(58, 94 / camera.aspect));
	camera.updateProjectionMatrix();
	const scale = Math.min(
		devicePixelRatio,
		[0.86, 1.22, 1.65][settings.quality],
		[850, 1450, 2080][settings.quality] / innerWidth,
	);
	renderer.setSize(
		Math.round(innerWidth * scale),
		Math.round(innerHeight * scale),
		false,
	);
}
const input = controls(resize);
let x = 9.7,
	z = 327,
	yaw = -0.28,
	pitch = 0.07,
	alt = 0,
	vy = 0,
	steps = 0,
	t = 0,
	last = 0,
	next = 0,
	hint = 0;
const diagnostics = import.meta.env.DEV && location.search.includes("debug");
let frames = 0;
function frame(now: number) {
	requestAnimationFrame(frame);
	if (now < next - 1 || document.hidden) return;
	const interval = 1000 / settings.fps;
	next = Math.max(next + interval, now + interval * 0.5);
	const dt = Math.min(0.1, (now - last) / 1000);
	last = now;
	t += dt;
	if (input.active) {
		const move = input.read();
		yaw += move.yaw;
		pitch = T.MathUtils.clamp(pitch - move.pitch, -1.47, 1.47);
		const distance =
			(dt * (move.run ? 8 : 4.4)) /
			Math.max(1, Math.hypot(move.forward, move.right));
		const dz =
			(move.forward * Math.cos(yaw) - move.right * Math.sin(yaw)) * distance;
		const dx =
			(-move.forward * Math.sin(yaw) - move.right * Math.cos(yaw)) * distance;
		const u = x + dx;
		if (level.free(u, z)) x = u;
		const v = x + east(z) - east(z + dz);
		if (level.free(v, z + dz)) {
			z += dz;
			x = v;
		}
		if (move.jump && alt === 0) vy = 4.8;
		vy -= 12 * dt;
		alt = Math.max(0, alt + vy * dt);
		steps += Math.hypot(dx, dz) * 2.1;
		hint += dt;
	} else hint = 0;
	camera.position.set(
		x + east(z),
		1.68 + alt + Math.sin(steps) * 0.032 - Math.max(x - 25, 0) * 0.014,
		z,
	);
	camera.rotation.set(pitch, Math.PI - yaw, 0, "YXZ");
	collect(camera.position, t, dt, input.active, hint, yaw);
	if (diagnostics)
		Object.assign(window, {
			snapshot: {
				x,
				z,
				worldX: camera.position.x,
				direction: camera.getWorldDirection(new T.Vector3()).toArray(),
				alt,
				pitch,
				yaw,
				frames: ++frames,
			},
		});
	sky(camera, t);
	level.update(camera.position, settings.quality);
	draw(scene, camera, settings.quality);
}
requestAnimationFrame(frame);
