import { launch, open } from "./session.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const output = "docs/compare/performance.json";
const waveOnly = process.argv.includes("--wave-only");
const results = JSON.parse(readFileSync(output, "utf8")).filter(
	(r) => !r.scenario || (waveOnly && r.mode === "day"),
);
assert.equal(
	results.length,
	waveOnly ? 18 : 12,
	"Execute npm run benchmark primeiro",
);
const browser = await launch();
try {
	for (const mobile of [false, true]) {
		for (const mode of waveOnly ? ["night"] : ["day", "night"]) {
			const p = await open(browser, mobile, mode, 1920);
			if (mode === "day") {
				await p.goto("http://localhost:5173/?compare");
				await p
					.locator("#loading")
					.waitFor({ state: "hidden", timeout: 45000 });
				await p.evaluate(() => document.body.classList.remove("review"));
			}
			const preset = mobile ? 0 : 2;
			await p.click("#options");
			await p.selectOption("#quality", String(preset));
			await p.selectOption("#difficulty", "0");
			await p.click("#close");
			await p[mobile ? "tap" : "click"]("#play");
			await p.waitForTimeout(600);
			if (mobile) {
				await p.evaluate(() =>
					document
						.querySelector("#look")
						.addEventListener(
							"pointerdown",
							(e) => (window.finger = e.pointerId),
						),
				);
				const c = await p.context().newCDPSession(p);
				await c.send("Input.dispatchTouchEvent", {
					type: "touchStart",
					touchPoints: [{ x: 471, y: 142 }],
				});
			}
			const routes =
				mode === "day"
					? [
							["odilon", -39, -77, -1.47],
							["buarque", -26, 0.36, -1.67],
							["maria", -12, 98, -1.75],
						]
					: [["wave3"]];
			for (const route of routes) {
				const report = await p.evaluate(
					async ({ route, mobile }) => {
						const [scenario, x, z, angle] = route;
						const combat = scenario === "wave3";
						if (!combat) window.lookAt(x, 1.66, z, angle, 0);
						const wait = (ms) => new Promise((r) => setTimeout(r, ms));
						await wait(490);
						const key = (code, yes) =>
							window.dispatchEvent(
								new KeyboardEvent(yes ? "keydown" : "keyup", { code }),
							);
						let shooting = false;
						const shoot = (yes) => {
							if (yes !== shooting) {
								key("KeyF", yes);
								shooting = yes;
							}
						};
						function turn(dx, dy) {
							if (!mobile)
								window.dispatchEvent(
									new MouseEvent("mousemove", { movementX: dx, movementY: dy }),
								);
							else {
								window.pointerX = (window.pointerX ?? 471) + dx / 1.8;
								window.pointerY = (window.pointerY ?? 142) + dy / 1.8;
								window.dispatchEvent(
									new PointerEvent("pointermove", {
										pointerId: window.finger,
										clientX: window.pointerX,
										clientY: window.pointerY,
									}),
								);
							}
						}
						const begin = performance.now(),
							gaps = [];
						const first = window.snapshot();
						let frames = -1,
							previous = 0,
							steps = 0,
							spin = 0,
							last = first,
							control = 0;
						if (!combat) {
							key("KeyW", true);
							key("ShiftLeft", true);
						}
						while (performance.now() - begin < 105000) {
							const now = await new Promise(requestAnimationFrame);
							const s = window.snapshot();
							if (s.frames === frames) continue;
							if (!s.active && !s.ended) throw Error("Foco perdido");
							frames = s.frames;
							const dt = now - begin;
							steps += Math.hypot(
								s.pos[0] - last.pos[0],
								s.pos[2] - last.pos[2],
							);
							spin += Math.abs(s.yaw - last.yaw);
							last = s;
							if (!combat || s.wave === 3) {
								if (previous) gaps.push(now - previous);
								previous = now;
							}
							if (combat) {
								if (s.ended) break;
								if (now < control) continue;
								control = now + 68;
								const [x, y, z] = s.pos;
								const dist = ([u, , v]) => Math.hypot(u - x, v - z);
								const foe = s.enemies.sort((a, b) => dist(a) - dist(b))[0];
								if (!foe || dist(foe) > 11) {
									shoot(false);
									if (s.ammo[0] < 20 && !s.reload) {
										key("KeyR", true);
										key("KeyR", false);
									}
									continue;
								}
								const theta = Math.atan2(foe[0] - x, z - foe[2]) - s.yaw;
								turn(
									Math.atan2(Math.sin(theta), Math.cos(theta)) / 0.0025,
									(s.pitch - Math.atan2(foe[1] + 1.33 - y, dist(foe))) / 0.0025,
								);
								shoot(true);
							} else {
								if (dt > 6000) break;
								if (dt > 1850)
									turn(
										(angle + (2 * Math.PI * (dt - 1850)) / 4150 - s.yaw) /
											0.0025,
										0,
									);
							}
						}
						key("KeyW", false);
						key("ShiftLeft", false);
						shoot(false);
						const ms = gaps.reduce((a, b) => a + b, 0);
						gaps.sort((a, b) => a - b);
						const q = (f) =>
							Math.round(gaps[Math.floor(f * (gaps.length - 1))] * 10) / 10;
						const canvas = document.querySelector("#view");
						return {
							scenario,
							frames: gaps.length,
							ms: Math.round(ms),
							fps: Math.round((10000 * gaps.length) / ms) / 10,
							p95: q(0.95),
							p99: q(0.99),
							max: q(1),
							meters: Math.round(steps * 10) / 10,
							degrees: Math.round((spin * 180) / Math.PI),
							kills: last.kills,
							width: canvas.width,
							height: canvas.height,
						};
					},
					{ route, mobile },
				);
				console.log(mobile, JSON.stringify(report));
				assert(report.frames > 60);
				if (mode === "day") assert(report.meters > 5 && report.degrees > 320);
				else assert.equal(report.kills, 24);
				results.push({ mobile, mode, preset, ...report });
			}
			await p.close();
		}
	}
	assert.equal(results.length, 20);
	writeFileSync(output, JSON.stringify(results, null, 2));
} finally {
	await browser.close();
}
