import { monitor } from "./monitor";
import { clock, pipeline } from "./atmosphere";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-900.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";
import * as T from "three";
import { load, reinforcements } from "./assets";
import { world } from "./world";
import { el, controls, settings } from "./controls";
import { player } from "./player";

async function start() {
	const params = new URLSearchParams(location.search);
	const night = params.get("mode") === "night";
	el("mode").onclick = () => {
		location.search = night ? "" : "mode=night";
	};
	if (night) {
		el("mode").textContent = "Explorar de dia";
		el("play").querySelector("span")?.replaceChildren("Sobreviver");
	}
	document.body.classList.toggle("day", !night);
	const renderer = new T.WebGLRenderer({
		canvas: el("view"),
		powerPreference: "high-performance",
		antialias: !night,
	});
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = T.PCFShadowMap;
	renderer.toneMapping = T.ACESFilmicToneMapping;
	const scene = new T.Scene(),
		camera = new T.PerspectiveCamera(
			61,
			1,
			night ? 0.045 : 0.1,
			night ? 300 : 1800,
		);
	const gameModules = night
		? Promise.all([import("./combat"), import("./actors")])
		: null;
	const env = await load(
		renderer,
		(value) => (el("bar").style.width = `${value * 95}%`),
		night,
	);
	await document.fonts.load('700 90px "Barlow Condensed"');
	if (night) await reinforcements();
	const level = world(scene, env, night);
	const modules = await gameModules;
	const gun = modules ? modules[1].armory(env) : null,
		draw = night ? pipeline(renderer, scene, level.lod) : null;
	const input = controls(() => {
		camera.aspect = innerWidth / innerHeight;
		const scale = Math.min(
			devicePixelRatio,
			[940, 1376, 1920][settings.quality] / innerWidth,
		);
		renderer.setSize(
			Math.round(innerWidth * scale),
			Math.round(innerHeight * scale),
			false,
		);
		camera.updateProjectionMatrix();
	});
	let last = 0,
		next = 0;
	const meter = monitor(renderer, params.has("stats"));
	const hero = player(camera, level.nav);
	const game = modules
		? modules[0].combat(scene, camera, level.nav, () => input.toggle(false))
		: null;
	if (import.meta.env.DEV)
		Object.assign(window, {
			snapshot: () => ({
				...game?.state(),
				...meter.snapshot(),
				pos: camera.position.toArray(),
				free: level.nav.free(camera.position.x, camera.position.z),
				pitch: camera.rotation.x,
				yaw: hero.yaw,
				active: input.active,
			}),
		});
	const plan = new T.OrthographicCamera(-155, 155, 345, -345, 1, 1600);
	plan.position.set(-74, 500, 72);
	plan.rotation.x = -Math.PI / 2;
	let flat = false;
	if (import.meta.env.DEV && params.has("compare")) {
		document.body.classList.add("review");
		Object.assign(window, {
			showcase: (id: string) => {
				game?.showcase?.(id);
				if (gun) gun.arms.visible = !(id === "trio" || id === "face");
			},
			lookAt: (
				x: number,
				y: number,
				z: number,
				a: number,
				v: number,
				overhead = false,
			) => {
				hero.pose(x, y, z, a, v);
				flat = overhead;
				if (!night) scene.fog = flat ? null : new T.FogExp2(0x91abc5, 0.00176);
			},
		});
	}
	let bearing = -1;
	function frame(now: number) {
		requestAnimationFrame(frame);
		if (now < next - 1 || document.hidden) return;
		const interval = 1000 / settings.fps;
		next = Math.max(next + interval, now + interval * 0.5);
		const dt = Math.min(0.09, (now - last) / 1000);
		last = now;
		clock.value += dt;
		const move = input.active ? input.read() : null;
		if (move && game?.ended) {
			hero.reset();
			game.reset();
		}
		if (move) hero.update(move, dt);
		game?.update(move, dt, hero.yaw);
		const degrees =
			((Math.round((hero.yaw * 180) / Math.PI) % 360) + 360) % 360;
		if (bearing !== degrees) {
			bearing = degrees;
			const compass = el("compass");
			for (let i = 0; i < 5; i++) {
				const angle =
					(Math.round(degrees / 15) * 15 + (i - 2) * 30 + 360) % 360;
				const label =
					["N", "NE", "L", "SE", "S", "SO", "O", "NO"][angle / 45] ||
					String(angle);
				const value = i === 2 ? `${degrees}°` : label;
				if (compass.children[i].textContent !== value)
					compass.children[i].textContent = value;
			}
			compass.style.backgroundPositionX = `${String(-degrees * 1.6)}px`;
		}
		level.update(camera.position, settings.quality, flat);
		if (draw && gun && game) {
			gun.update(clock.value, camera.aspect, dt, game.gun, 0.52);
			draw(camera, gun.arms, gun.eye, settings.quality);
		} else renderer.render(scene, flat ? plan : camera);
		meter.record(now);
		if (!el("loading").hidden) el("loading").hidden = true;
	}
	requestAnimationFrame(frame);
}
start().catch((e) => {
	el("loading").textContent = String(e);
	console.error(e);
});
