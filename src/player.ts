import * as T from "three";
import { east, elevation, heading } from "./map";
import type { navigation } from "./navigation";
import type { controls } from "./controls";
import { cue } from "./audio";
export type Input = ReturnType<ReturnType<typeof controls>["read"]>;
export function floor(x: number, z: number) {
	const offset = x - east(z);
	return offset > 5 && offset < 16 ? 0.065 : elevation(x, z);
}
export function player(
	camera: T.PerspectiveCamera,
	nav: ReturnType<typeof navigation>,
) {
	const pos = camera.position;
	let yaw = 0,
		pitch = 0,
		rise = 0,
		speed = 0,
		steps = 0;
	function pose(x: number, y: number, z: number, a: number, v: number) {
		pos.set(x, y, z);
		yaw = a;
		pitch = v;
		rise = speed = steps = 0;
		camera.rotation.set(pitch, -yaw, 0, "YXZ");
	}
	function reset() {
		pose(east(25) - 1, 1.66, 25, -heading(25), -0.035);
	}
	function update(move: Input, dt: number) {
		yaw += move.yaw;
		pitch = T.MathUtils.clamp(pitch - move.pitch, -1.34, 1.34);
		const distance =
			(dt * (move.aim ? 2.54 : move.run ? 6.6 : 4.15)) /
			Math.max(1, Math.hypot(move.forward, move.right));
		const x = pos.x,
			z = pos.z;
		nav.move(
			pos,
			(move.forward * Math.sin(yaw) + move.right * Math.cos(yaw)) * distance,
			(move.right * Math.sin(yaw) - move.forward * Math.cos(yaw)) * distance,
		);
		if (move.jump && !rise) speed = 4.64;
		speed -= dt * 12.3;
		rise = Math.max(0, rise + speed * dt);
		if (!rise) {
			const previous = steps;
			steps += Math.hypot(x - pos.x, z - pos.z);
			if (Math.floor(previous / 1.82) !== Math.floor(steps / 1.82))
				cue("step", 0.43);
			speed = 0;
		}
		pos.y = 1.67 + floor(pos.x, pos.z) + rise + 0.028 * Math.sin(steps * 3.46);
		camera.rotation.set(pitch, -yaw, 0, "YXZ");
	}
	reset();
	return {
		reset,
		pose,
		update,
		get yaw() {
			return yaw;
		},
	};
}
