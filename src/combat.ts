import * as T from "three";
import { infected } from "./actors";
import { clock } from "./atmosphere";
import { cue } from "./audio";
import { el, settings, touch } from "./controls";
import { impacts, glow } from "./effects";
import { east, axis, roads, streets } from "./map";
import type { navigation } from "./navigation";
import { floor, type Input } from "./player";

type Unit = ReturnType<typeof infected>;
const lanes = [
	axis,
	...roads
		.filter((a) => streets.some(([, name]) => name === a.tags.name))
		.map((a) => a.points),
];
const sizes = [30, 15],
	reloadTime = [1.62, 1.1];
const supplies = new T.BoxGeometry(0.52, 0.28, 0.36);
const paint = [0xe9a323, 0xdd3021].map(
	(color) =>
		new T.MeshStandardMaterial({
			color,
			emissive: color,
			emissiveIntensity: 0.3,
		}),
);
const stripe = new T.MeshBasicMaterial({ color: 0xffffff });
export function combat(
	scene: T.Scene,
	camera: T.PerspectiveCamera,
	nav: ReturnType<typeof navigation>,
	stop: () => void,
) {
	const pos = camera.position,
		fx = impacts(scene),
		scratch = new T.Vector3(),
		ray = new T.Ray();
	const flash = new T.PointLight(0xffbb64, 0, 9);
	scene.add(flash);
	let review = "";
	const units: Unit[] = [],
		drops: { box: T.Group; med: boolean }[] = [];
	const ammo = [30, 15],
		reserve = [120, 45];
	const gun = {
		index: 0,
		aim: false,
		kick: 0,
		reload: 0,
		flash: 0,
		sway: 0,
		change: 0,
	};
	const context = el<HTMLCanvasElement>("radar").getContext("2d");
	if (!context) throw Error("Radar indisponível");
	const radar = context;
	let hp = 100,
		wave = 1,
		kills = 0,
		score = 0,
		delay = 0,
		ended = false,
		hit = 0,
		hurt = 0,
		cool = 0,
		growl = 2,
		message = 0,
		started = false;
	function drop(x: number, z: number, med: boolean) {
		const box = new T.Group();
		box.add(new T.Mesh(supplies, paint[Number(med)]));
		for (let i = 0; i < 2; i++) {
			const bar = new T.Mesh(supplies, stripe);
			bar.scale.set(i && med ? 0.41 : 0.1, 0.11, i && med ? 0.14 : 0.54);
			bar.position.set(med ? 0 : i * 0.17 - 0.085, 0.15, 0);
			box.add(bar);
		}
		glow(box, 0, 0.3, 0, 1.6, new T.Color(med ? 0xff4433 : 0xffbb22));
		box.position.set(x, floor(x, z) + 0.23, z);
		scene.add(box);
		drops.push({ box, med });
	}
	function removeDrop(box: T.Group) {
		box.traverse((o) => {
			if (o instanceof T.Sprite) o.material.dispose();
		});
		scene.remove(box);
	}
	function clear(u: Unit) {
		scene.remove(u.body);
		u.body.traverse((o) => {
			if (o instanceof T.SkinnedMesh) {
				o.material.dispose();
				o.skeleton.dispose();
			} else if (o instanceof T.Mesh && o.name === "plate") {
				o.geometry.dispose();
				o.material.dispose();
			}
		});
	}
	function spawn(x: number, z: number, kind: number) {
		const u = infected(scene, x, z, kind);
		u.body.position.y = floor(x, z);
		units.push(u);
	}
	function around() {
		const start = Math.random() * Math.PI * 2;
		for (let i = 0; i < 150; i++) {
			const a = start + i * 2.4,
				r = 14 + (i % 17);
			if (
				i < 82 &&
				camera
					.getWorldDirection(scratch)
					.dot(ray.direction.set(Math.cos(a), 0, Math.sin(a))) > 0.39
			)
				continue;
			const x = pos.x + Math.cos(a) * r,
				z = pos.z + Math.sin(a) * r;
			if (
				nav.reachable(x, z) &&
				!units.some(
					(u) => Math.hypot(u.body.position.x - x, u.body.position.z - z) < 1.3,
				)
			)
				return [x, z];
		}
		return [pos.x, pos.z];
	}
	function next() {
		nav.refresh(pos);
		if (wave === 1) {
			for (const [offset, z] of [
				[-1, 18],
				[0.69, 14],
				[-2.22, 10],
				[-0.65, 5],
				[1, 1],
			])
				spawn(east(z) + offset, z, 0);
		} else {
			for (let i = 0; i < wave * 3 + 2; i++) {
				const [x, z] = around();
				spawn(x, z, i % 5 === 0 ? 2 : i % 2 ? 1 : 0);
			}
		}
	}
	function reset() {
		for (const u of units) clear(u);
		for (const d of drops) removeDrop(d.box);
		drops.length = units.length = 0;
		wave = 1;
		hp = 100;
		started = ended = false;
		score = kills = delay = hit = hurt = cool = message = 0;
		ammo.splice(0, 2, ...sizes);
		reserve.splice(0, 2, 120, 45);
		Object.assign(gun, {
			index: 0,
			aim: false,
			kick: 0,
			reload: 0,
			change: 0,
			flash: 0,
		});
		el("result").hidden = true;
		drop(east(9.68) - 6.65, 9.68, true);
		next();
	}
	reset();
	function finish(win: boolean) {
		ended = true;
		stop();
		el("result").hidden = false;
		el("result").textContent =
			`${win ? "ORLA SEGURA" : "FIM DE JOGO"}　${score} PTS`;
		el("play").querySelector("span")?.replaceChildren("Reiniciar");
	}
	function shoot() {
		const i = gun.index;
		ammo[i]--;
		cool = i ? 0.23 : 0.102;
		gun.flash = 0.055;
		cue(i ? "pistol" : "rifle");
		const spread = (gun.aim ? 0.002 : 0.009) + gun.kick * 0.013;
		ray.origin.copy(pos);
		camera.getWorldDirection(ray.direction);
		ray.direction.x += (Math.random() - 0.5) * spread;
		ray.direction.y += (Math.random() - 0.5) * spread + gun.kick * 0.009;
		ray.direction.normalize();
		gun.kick = 1;
		let range = nav.obstruction(ray, 75),
			victim: Unit | undefined,
			critical = false;
		const sphere = new T.Sphere();
		for (const u of units) {
			if (u.dead) continue;
			const p = u.body.position,
				d = p.distanceTo(pos);
			const assist = touch ? Math.min(0.34, d * 0.026) : 0.023;
			for (const h of [0.91, 0.7, 0.5, 0.28, 0.12]) {
				sphere.center.copy(p);
				sphere.center.y += h * u.height;
				// Os centros acompanham a inclinação da cabeça e do tronco no rig.
				if (h > 0.9) u.head.localToWorld(sphere.center.set(0, 0.1, 0.036));
				else if (h === 0.7 && u.torso)
					u.torso.localToWorld(sphere.center.set(0, 0.071, 0.02));
				else if (h === 0.5 && u.hips)
					u.hips.localToWorld(sphere.center.set(0, 0, 0.01));
				sphere.radius =
					(h > 0.9 ? 0.18 : 0.245) * (u.kind === 2 ? 1.52 : 1) + assist;
				if (!ray.intersectSphere(sphere, scratch)) continue;
				const dist = scratch.distanceTo(pos);
				if (dist < range) {
					range = dist;
					victim = u;
					critical = h > 0.9;
				}
			}
		}
		if (range < 75) fx.burst(ray.at(range, scratch), !!victim);
		if (!victim) return;
		victim.health -= (i ? 36 : 34) * (critical ? 2.45 : 1);
		hit = 0.16;
		cue("hit");
		victim.hurt = 0.16;
		if (victim.health <= 0) {
			score += 100 + 50 * victim.kind + (critical ? 50 : 0);
			victim.dead = 0.001;
			kills++;
			const p = victim.body.position;
			if (kills % 2 === 0) drop(p.x, p.z, kills % 4 === 0);
		}
	}
	function weapons(move: Input, dt: number) {
		gun.flash = Math.max(0, gun.flash - dt);
		gun.kick *= Math.exp(-dt * 17);
		gun.change = Math.max(0, gun.change - dt * 3);
		gun.aim = move.aim && !gun.reload;
		gun.sway += dt * Math.hypot(move.right, move.forward) * 9;
		cool -= dt;
		if (move.swap && !gun.change) {
			gun.index = 1 - gun.index;
			gun.change = 1;
			gun.reload = 0;
		}
		const i = gun.index;
		if (gun.reload) {
			gun.reload = Math.max(0, gun.reload - dt / reloadTime[i]);
			if (!gun.reload) {
				const count = Math.min(sizes[i] - ammo[i], reserve[i]);
				ammo[i] += count;
				reserve[i] -= count;
			}
		} else if (!gun.change) {
			if (
				(move.reload || (!ammo[i] && move.shoot)) &&
				reserve[i] &&
				ammo[i] < sizes[i]
			) {
				gun.reload = 1;
				cue("reload");
			} else if ((i ? move.pressed : move.shoot) && ammo[i] && cool <= 0)
				shoot();
		}
		flash.position.copy(pos);
		flash.intensity = gun.flash ? 35 : 0;
	}
	function chase(u: Unit, dt: number) {
		const p = u.body.position,
			k = u.kind,
			t = clock.value;
		if (u.dead) {
			u.dead += dt;
			u.animate("death", dt, t, k === 2 ? 0.74 : k === 1 ? 1.19 : 1);
			return;
		}
		const factor = [0.78, 1, 1.29][settings.difficulty];
		const dx = pos.x - p.x,
			dz = pos.z - p.z,
			dist = Math.hypot(dx, dz);
		u.cooldown -= dt;
		u.hurt -= dt;
		const reach = k === 2 ? 1.71 : 1.26;
		const path = nav.path(p, pos);
		const direct = path.x === pos.x && path.z === pos.z;
		if (dist < reach && pos.y - p.y < 2.32 && direct) {
			u.body.rotation.y = Math.atan2(dx, dz);
			u.animate(
				u.hurt > 0 ? "hit" : k === 1 ? "attack_run" : "attack",
				dt,
				t,
				k === 2 ? 0.83 : 1,
			);
			if (u.cooldown <= 0 && u.hurt <= 0) {
				hp = Math.max(0, hp - Math.round([12, 9, 24][k] * factor));
				hurt = 0.57;
				u.cooldown = 1.22;
				cue("hurt");
			}
			return;
		}
		const x = path.x - p.x,
			z = path.z - p.z;
		const speed = [1.34, 3.55, 1.63][k] * factor * (1 + wave * 0.06);
		const step =
			(dt * speed * (u.hurt > 0 ? 0.16 : 1)) / Math.max(0.05, Math.hypot(x, z));
		const oldX = p.x,
			oldZ = p.z;
		let vx = x * step,
			vz = z * step;
		for (const other of units) {
			if (other === u || other.dead) continue;
			const a = p.x - other.body.position.x,
				b = p.z - other.body.position.z;
			const d = Math.hypot(a, b);
			if (d < 0.71 && d > 0.001) {
				vx += (dt * a * (0.71 - d) * 3) / d;
				vz += (dt * b * (0.71 - d) * 3) / d;
			}
		}
		nav.move(p, vx, vz);
		p.y = floor(p.x, p.z);
		u.body.rotation.y +=
			Math.atan2(
				Math.sin(Math.atan2(x, z) - u.body.rotation.y),
				Math.cos(Math.atan2(x, z) - u.body.rotation.y),
			) * Math.min(1, dt * 11);
		u.animate(
			u.hurt > 0 ? "hit" : k === 1 ? "run" : "walk",
			dt,
			t,
			k === 1 ? 1 : speed * 0.79,
		);
		u.stuck = Math.hypot(oldX - p.x, oldZ - p.z) < dt * 0.1 ? u.stuck + dt : 0;
		if (dist > 62 || u.stuck > 3) {
			const [x, z] = around();
			p.set(x, floor(x, z), z);
			u.stuck = 0;
		}
	}
	function collect() {
		for (let j = drops.length - 1; j >= 0; j--) {
			const { box, med } = drops[j];
			if (
				Math.hypot(box.position.x - pos.x, box.position.z - pos.z) > 1.49 ||
				(med && hp === 100)
			)
				continue;
			const heal = Math.min(100 - hp, 36);
			if (med) hp += heal;
			else {
				reserve[0] += 30;
				reserve[1] += 15;
			}
			cue("pickup");
			removeDrop(box);
			drops.splice(j, 1);
			message = 1.1;
			el("tip").textContent = med ? `VIDA +${heal}` : "MUNIÇÃO +30 / +15";
		}
	}
	function readout(id: string, value: string) {
		const target = el(id);
		if (target.textContent !== value) target.textContent = value;
	}
	function hud(yaw: number) {
		const i = gun.index;
		el("dot").hidden = gun.aim && i === 0;
		readout("round", String(wave).padStart(2, "0"));
		readout("remaining", String(units.filter((u) => !u.dead).length));
		readout("hp", String(hp));
		el("health").style.clipPath = `inset(0 ${100 - hp}% 0 0)`;
		readout("score", `${score} PTS`);
		readout("bullets", String(ammo[i]));
		readout("reserve", String(reserve[i]));
		el("bullets").classList.toggle("low", ammo[i] < 7);
		el("weapon").parentElement?.classList.toggle("secondary", i === 1);
		readout("weapon", i ? "P226　 SEMI" : "VXR-30　 AUTO");
		el("hit").style.opacity = String(hit * 7);
		el("blood").style.opacity = String(hurt);
		readout("banner", delay > 0 ? `NEXT WAVE IN ${Math.ceil(delay)}` : "");
		readout(
			"notice",
			gun.reload
				? `RECARREGANDO　${Math.ceil((1 - gun.reload) * 100)}%`
				: ammo[i] < 7
					? reserve[i]
						? touch
							? "RELOAD"
							: `[${settings.keys[6].replace("Key", "")}] RELOAD`
						: "TROQUE DE ARMA"
					: "",
		);
		if (message <= 0) readout("tip", "");
		radar.clearRect(0, 0, 160, 160);
		radar.save();
		radar.translate(80, 80);
		radar.rotate(-yaw);
		radar.scale(3.2, 3.2);
		radar.translate(-pos.x, -pos.z);
		radar.strokeStyle = "#b6c4ce38";
		for (const lane of lanes) {
			radar.lineWidth = lane === axis ? 10 : 6;
			radar.beginPath();
			for (const [x, z] of lane) radar.lineTo(x, z);
			radar.stroke();
		}
		radar.restore();
		radar.fillStyle = "#b4d7ef25";
		radar.beginPath();
		radar.moveTo(80, 80);
		radar.arc(80, 80, 74, -2.14, -1);
		radar.fill();
		radar.fillStyle = "#ff4940";
		for (const u of units) {
			if (u.dead) continue;
			const dx = u.body.position.x - pos.x,
				dz = u.body.position.z - pos.z;
			const scale = Math.min(3.2, 69 / Math.hypot(dx, dz));
			radar.beginPath();
			radar.arc(
				80 + (dx * Math.cos(yaw) + dz * Math.sin(yaw)) * scale,
				80 + (dz * Math.cos(yaw) - dx * Math.sin(yaw)) * scale,
				5,
				0,
				Math.PI * 2,
			);
			radar.fill();
		}
		radar.fillStyle = "#ffcb59";
		for (const { box } of drops) {
			const dx = box.position.x - pos.x,
				dz = box.position.z - pos.z;
			radar.fillRect(
				77 + 3.2 * (dx * Math.cos(yaw) + dz * Math.sin(yaw)),
				77 + 3.2 * (dz * Math.cos(yaw) - dx * Math.sin(yaw)),
				6,
				6,
			);
		}
		radar.fillStyle = "white";
		radar.beginPath();
		radar.moveTo(80, 71);
		radar.lineTo(86, 87);
		radar.lineTo(80, 83);
		radar.lineTo(74, 87);
		radar.fill();
	}
	return {
		gun,
		reset,
		showcase: import.meta.env.DEV
			? (pose: string) => {
					review = pose;
					for (const u of units) clear(u);
					units.length = 0;
					if (pose === "trio") {
						for (let i = 0; i < 3; i++)
							spawn(pos.x + (i - 1) * 1.43, pos.z - 3.49, i);
					} else if (pose === "face") spawn(pos.x, pos.z - 0.95, 0);
					else if (pose === "approach" || pose === "hero") next();
				}
			: undefined,
		get ended() {
			return ended;
		},
		state: () => ({
			hp,
			score,
			wave,
			kills,
			delay,
			ammo: [...ammo],
			reserve: [...reserve],
			...gun,
			ended,
			enemies: units
				.filter((u) => !u.dead)
				.map((u) => u.body.position.toArray()),
		}),
		update(move: Input | null, dt: number, yaw: number) {
			if (move) {
				started = true;
				weapons(move, dt);
				nav.refresh(pos);
				hurt = Math.max(0, hurt - dt);
				hit = Math.max(0, hit - dt);
				message -= dt;
				for (const u of units) chase(u, dt);
				for (let j = units.length - 1; j >= 0; j--)
					if (units[j].dead > 3) clear(units.splice(j, 1)[0]);
				if (hp > 0) collect();
				growl -= dt;
				if (growl <= 0) {
					cue("growl", 0.56);
					growl = 3 + Math.random() * 4;
				}
				if (hp <= 0) finish(false);
				else if (delay > 0) {
					delay = Math.max(0, delay - dt);
					if (!delay) {
						wave++;
						next();
					}
				} else if (units.every((u) => u.dead)) {
					if (wave === 3) finish(true);
					else delay = 5;
				}
				fx.update(dt);
			} else if (!started) {
				for (const u of units) {
					u.body.rotation.y = 0.17;
					u.animate(u.kind === 1 ? "run" : "walk", dt, clock.value);
				}
			}
			camera.fov = T.MathUtils.lerp(
				camera.fov,
				review === "face" ? 32 : gun.aim ? 41 : 61,
				1 - Math.exp(-dt * 15),
			);
			camera.updateProjectionMatrix();
			hud(yaw);
		},
	};
}
