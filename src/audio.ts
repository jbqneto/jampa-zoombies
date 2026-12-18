let context: AudioContext | undefined;
let noise: AudioBuffer;
export function mute() {
	context?.suspend();
}
export function listen(enabled: boolean) {
	if (!enabled) return mute();
	if (!window.AudioContext) return;
	if (!context) {
		const c = new AudioContext();
		context = c;
		const compressor = c.createDynamicsCompressor();
		compressor.connect(c.destination);
		noise = c.createBuffer(1, c.sampleRate * 7, c.sampleRate);
		const data = noise.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		for (const [hz, level, rate] of [
			[420, 0.103, 0.137],
			[1150, 0.043, 0.164],
			[6200, 0.026, 0.13],
		]) {
			const source = c.createBufferSource(),
				filter = c.createBiquadFilter(),
				gain = c.createGain(),
				lfo = c.createOscillator(),
				depth = c.createGain();
			source.buffer = noise;
			source.loop = true;
			filter.frequency.value = hz;
			filter.Q.value = -4;
			gain.gain.value = level;
			depth.gain.value = level * (hz > 2000 ? 0.14 : 0.73);
			lfo.frequency.value = rate;
			lfo.connect(depth).connect(gain.gain);
			source.connect(filter).connect(gain).connect(compressor);
			source.start();
			lfo.start();
		}
	}
	context.resume();
}
type Cue =
	| "rifle"
	| "pistol"
	| "growl"
	| "step"
	| "reload"
	| "thunder"
	| "hit"
	| "pickup"
	| "hurt";
export function cue(name: Cue, volume = 1) {
	const c = context;
	if (c?.state !== "running") return;
	function pulse(
		duration: number,
		hz: number,
		level: number,
		delay = 0,
		tone = 0,
	) {
		if (!c) return;
		const when = c.currentTime + delay;
		const src = tone ? c.createOscillator() : c.createBufferSource();
		if (src instanceof OscillatorNode) {
			src.type = "sawtooth";
			src.frequency.setValueAtTime(tone, when);
			src.frequency.exponentialRampToValueAtTime(tone * 0.42, when + duration);
		} else src.buffer = noise;
		const filter = c.createBiquadFilter(),
			amp = c.createGain();
		filter.frequency.setValueAtTime(hz, when);
		filter.frequency.exponentialRampToValueAtTime(hz * 0.31, when + duration);
		amp.gain.setValueAtTime(0.00001, when);
		amp.gain.linearRampToValueAtTime(
			level * volume,
			when + Math.min(0.11, duration * 0.08),
		);
		amp.gain.exponentialRampToValueAtTime(0.00001, when + duration);
		src.connect(filter).connect(amp).connect(c.destination);
		src.start(when);
		src.stop(when + duration);
	}
	switch (name) {
		case "rifle":
		case "pistol":
			pulse(0.105, name === "rifle" ? 7500 : 4200, 0.58);
			pulse(0.42, 580, 0.91);
			pulse(0.19, 240, 0.3, 0, name === "rifle" ? 146 : 112);
			pulse(0.35, 1850, 0.11, 0.08);
			break;
		case "growl":
			pulse(1.13, 580, 0.23, 0, 119 + Math.random() * 29);
			pulse(0.89, 380, 0.31, 0.06, 88);
			pulse(0.74, 820, 0.2, 0.08);
			break;
		case "step":
			pulse(0.18, 430, 0.41);
			pulse(0.16, 3300, 0.049, 0.043);
			break;
		case "reload":
			for (const d of [0, 0.38, 0.77, 0.91]) pulse(0.107, 3340, 0.25, d);
			break;
		case "thunder":
			for (const d of [0, 0.27, 0.68, 1.3]) pulse(2.8, 280 - d * 66, 0.81, d);
			break;
		case "hit":
			pulse(0.12, 1680, 0.42);
			pulse(0.065, 1440, 0.14, 0, 960);
			break;
		case "hurt":
			pulse(0.3, 430, 0.68);
			pulse(0.4, 380, 0.33, 0, 160);
			break;
		case "pickup":
			pulse(0.16, 1510, 0.074, 0, 720);
			pulse(0.22, 1630, 0.07, 0.07, 980);
	}
}
