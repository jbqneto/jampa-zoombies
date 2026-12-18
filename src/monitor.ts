import type { WebGLRenderer } from "three";
import { el } from "./controls";

export function monitor(renderer: WebGLRenderer, show: boolean) {
	renderer.info.autoReset = false;
	const out = el("stats");
	out.hidden = !show;
	let frames = 0,
		sample = 0,
		start = 0,
		calls = 0,
		triangles = 0;
	function record(now: number) {
		const result = renderer.info.render;
		calls = result.calls;
		triangles = result.triangles;
		renderer.info.reset();
		frames++;
		if (!start) start = now;
		if (show && now - start >= 1000) {
			const { width, height } = renderer.domElement;
			out.textContent = `${Math.round(((frames - sample) * 1000) / (now - start))} fps · ${width} × ${height} · ${calls} draws`;
			sample = frames;
			start = now;
		}
	}
	return { record, snapshot: () => ({ frames, calls, triangles }) };
}
