import { listen, mute } from "./audio";
export function el<T extends HTMLElement = HTMLElement>(id: string) {
	return document.getElementById(id) as T;
}
export const touch =
	navigator.maxTouchPoints > 0 && matchMedia("(pointer:coarse)").matches;
const defaults = {
	fps: touch ? 30 : 60,
	difficulty: 1,
	quality: touch ? 0 : 1,
	sensitivity: 100,
	invert: false,
	opacity: 70,
	side: 6,
	bottom: 9,
	size: 100,
	sound: true,
	keys: [
		"KeyW",
		"KeyS",
		"KeyA",
		"KeyD",
		"ShiftLeft",
		"Space",
		"KeyR",
		"KeyQ",
		"KeyF",
		"KeyE",
	],
};
const initial = () => structuredClone(defaults);
export const settings = initial();
try {
	const saved = JSON.parse(localStorage.jampaZ || "{}");
	if (
		[30, 60].includes(saved.fps) &&
		[0, 1, 2].includes(saved.quality) &&
		Array.isArray(saved.keys) &&
		saved.keys.length === defaults.keys.length &&
		saved.keys.every((k: unknown) => typeof k === "string")
	)
		Object.assign(settings, saved);
} catch {}
const fields = [
	"fps",
	"difficulty",
	"quality",
	"sensitivity",
	"invert",
	"opacity",
	"side",
	"bottom",
	"size",
] as const;
const dialog = document.querySelector("dialog") as HTMLDialogElement;
function sound() {
	listen(settings.sound);
}
export function controls(resize: () => void) {
	let shooting = false,
		pressed = false,
		aim = false,
		reload = false,
		swap = false;
	let playing = false,
		binding = -1,
		drag = -1,
		steer = -1,
		lastX = 0,
		lastY = 0,
		mx = 0,
		my = 0,
		dx = 0,
		dy = 0,
		jump = false;
	const held = new Set<string>();
	const stick = el("stick"),
		knob = document.querySelector("b") as HTMLElement,
		view = el("view");
	const buttons = [
		"Avançar",
		"Recuar",
		"Esquerda",
		"Direita",
		"Correr",
		"Pular",
		"Recarregar",
		"Trocar arma",
		"Disparar",
		"Mirar",
	].map((title, i) => {
		const row = document.createElement("label"),
			btn = document.createElement("button");
		row.textContent = title;
		row.append(btn);
		el("bindings").append(row);
		btn.onclick = () => {
			binding = i;
			sync();
		};
		return btn;
	});
	function sync() {
		try {
			localStorage.jampaZ = JSON.stringify(settings);
		} catch {}
		for (const id of fields) {
			const input = el<HTMLInputElement>(id);
			if (id === "invert") input.checked = settings[id];
			else input.value = String(settings[id]);
		}
		buttons.forEach((b, i) => {
			b.textContent =
				binding === i
					? "Pressione…"
					: settings.keys[i].replace(/^Key/, "").replace("Space", "Espaço");
		});
		el("on").style.display = settings.sound ? "" : "none";
		el("off").style.display = settings.sound ? "none" : "";
		el("sound").setAttribute("aria-pressed", String(settings.sound));
		const style = el("touch").style;
		style.setProperty("--size", String(settings.size / 100));
		style.setProperty("--opacity", String(settings.opacity / 100));
		style.setProperty("--side", `${settings.side}vw`);
		style.setProperty("--bottom", `${settings.bottom}vh`);
	}
	for (const id of fields)
		el<HTMLInputElement>(id).oninput = () => {
			const input = el<HTMLInputElement>(id);
			if (id === "invert") settings.invert = input.checked;
			else settings[id] = Number(input.value);
			sync();
			if (id === "quality") resize();
		};
	el("reset").onclick = () => {
		Object.assign(settings, initial());
		binding = -1;
		sync();
		resize();
		sound();
	};
	el("options").onclick = () => dialog.showModal();
	el("close").onclick = () => dialog.close();
	dialog.onclose = () => {
		binding = -1;
		sync();
	};
	el("sound").onclick = () => {
		settings.sound = !settings.sound;
		sync();
		sound();
	};
	async function lock() {
		if (touch)
			try {
				await (
					screen.orientation as ScreenOrientation & {
						lock: (v: string) => Promise<void>;
					}
				).lock("landscape");
			} catch {}
	}
	el("full").onclick = async () => {
		try {
			if (document.fullscreenElement) await document.exitFullscreen();
			else {
				await document.documentElement.requestFullscreen();
				await lock();
			}
		} catch {
			el("full").hidden = true;
		}
	};
	el("full").hidden = !document.fullscreenEnabled;
	function reset() {
		held.clear();
		shooting = pressed = aim = reload = swap = false;
		drag = steer = -1;
		dx = dy = mx = my = 0;
		jump = false;
		knob.style.transform = "";
	}
	function toggle(active: boolean) {
		playing = active;
		reset();
		el("menu").hidden = active;
		el("hud").hidden = !active;
		el("pause").hidden = !active;
		el("touch").hidden = !touch;
		document.body.classList.toggle("playing", active);
		el("aim").classList.remove("active");
		if (!active) {
			document.exitPointerLock?.();
			return;
		}
		sound();
		if (touch) lock();
		else view.requestPointerLock?.()?.catch(() => {});
		el("tip").textContent = "";
		el("play").querySelector("span")?.replaceChildren("Retomar");
	}
	el("play").onclick = () => {
		el("play").blur();
		toggle(true);
	};
	el("pause").onclick = () => toggle(false);
	document.onpointerlockchange = () => {
		if (!document.pointerLockElement && playing) toggle(false);
	};
	window.onblur = () => {
		if (playing) toggle(false);
	};
	document.onvisibilitychange = () => {
		if (document.hidden) {
			mute();
			if (playing) toggle(false);
		} else sound();
	};
	function rotate() {
		const portrait = touch && innerHeight > innerWidth;
		el("rotate").hidden = !portrait;
		if (portrait) {
			if (playing) toggle(false);
			dialog.close();
		}
		resize();
	}
	window.onresize = rotate;
	window.onkeydown = (e) => {
		if (binding >= 0) {
			e.preventDefault();
			if (e.code !== "Escape" && e.code) {
				const other = settings.keys.indexOf(e.code);
				if (other >= 0) settings.keys[other] = settings.keys[binding];
				settings.keys[binding] = e.code;
			}
			binding = -1;
			sync();
			return;
		}
		if (!playing) return;
		if (e.code === "Escape") {
			toggle(false);
			return;
		}
		if (settings.keys.includes(e.code)) {
			e.preventDefault();
			held.add(e.code);
			if (e.code === settings.keys[6] && !e.repeat) reload = true;
			if (e.code === settings.keys[7] && !e.repeat) swap = true;
			if (e.code === settings.keys[8] && !e.repeat) pressed = true;
			if (e.code === settings.keys[5] && !e.repeat) jump = true;
		}
	};
	window.onkeyup = (e) => held.delete(e.code);
	function moveStick(e: PointerEvent) {
		const r = stick.getBoundingClientRect(),
			radius = r.width * 0.29;
		mx = (e.clientX - r.left - r.width / 2) / radius;
		my = (e.clientY - r.top - r.height / 2) / radius;
		const len = Math.max(1, Math.hypot(mx, my));
		mx /= len;
		my /= len;
		knob.style.transform = `translate(${mx * radius}px,${my * radius}px)`;
	}
	stick.onpointerdown = (e) => {
		steer = e.pointerId;
		stick.setPointerCapture(steer);
		moveStick(e);
	};
	for (const area of [view, el("look")])
		area.onpointerdown = (e) => {
			if (!playing || document.pointerLockElement) return;
			drag = e.pointerId;
			lastX = e.clientX;
			lastY = e.clientY;
			area.setPointerCapture(drag);
		};
	window.oncontextmenu = (e) => {
		if (playing) e.preventDefault();
	};
	window.onmousedown = (e) => {
		if (!playing || touch) return;
		if (e.button === 0) pressed = shooting = true;
		if (e.button === 2) aim = true;
	};
	window.onmouseup = (e) => {
		if (touch) return;
		if (e.button === 0) shooting = false;
		if (e.button === 2) aim = false;
	};
	window.onwheel = (e) => {
		if (playing && Math.abs(e.deltaY) > 1) swap = true;
	};
	el("reload").onpointerdown = () => {
		reload = true;
	};
	el("swap").onpointerdown = () => {
		swap = true;
	};
	el("aim").onpointerdown = () => {
		aim = !aim;
		el("aim").classList.toggle("active", aim);
	};
	let trigger = -1;
	el("fire").onpointerdown = (e) => {
		trigger = drag = e.pointerId;
		lastX = e.clientX;
		lastY = e.clientY;
		el("fire").setPointerCapture(trigger);
		shooting = pressed = true;
	};
	window.onmousemove = (e) => {
		if (playing && document.pointerLockElement) {
			dx += e.movementX;
			dy += e.movementY;
		}
	};
	window.onpointermove = (e) => {
		if (steer === e.pointerId) moveStick(e);
		if (drag === e.pointerId) {
			dx += (e.clientX - lastX) * 1.8;
			dy += (e.clientY - lastY) * 1.8;
			lastX = e.clientX;
			lastY = e.clientY;
		}
	};
	el("jump").onpointerdown = () => {
		jump = true;
	};
	el("run").onpointerdown = (e) => {
		el("run").setPointerCapture(e.pointerId);
		held.add(`run${e.pointerId}`);
	};
	window.onpointerup = window.onpointercancel = (e: PointerEvent) => {
		if (e.pointerId === trigger) {
			shooting = false;
			trigger = -1;
		}
		held.delete(`run${e.pointerId}`);
		if (steer === e.pointerId) {
			steer = -1;
			mx = my = 0;
			knob.style.transform = "";
		}
		if (drag === e.pointerId) drag = -1;
	};
	sync();
	rotate();
	return {
		toggle,
		get active() {
			return playing;
		},
		read() {
			const [w, s, a, d, run] = settings.keys.map((k) => Number(held.has(k)));
			const ads = aim || held.has(settings.keys[9]);
			const scale = 0.000025 * settings.sensitivity * (ads ? 0.55 : 1);
			const input = {
				shoot: pressed || shooting || held.has(settings.keys[8]),
				pressed,
				aim: ads,
				reload,
				swap,
				forward: w - s - my,
				right: d - a + mx,
				run: run || Array.from(held).some((k) => k.startsWith("run")),
				jump,
				yaw: dx * scale,
				pitch: dy * scale * (settings.invert ? -1 : 1),
			};
			dx = dy = 0;
			jump = pressed = reload = swap = false;
			return input;
		},
	};
}
