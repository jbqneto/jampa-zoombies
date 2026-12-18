import { existsSync, copyFileSync } from "node:fs";
import { pair } from "../scripts/pair.mjs";
for (const [id, view] of [
	["358", "hud"],
	["382", "interval"],
	["nextwave", "interval"],
	["contact-sheet", "hero"],
]) {
	pair(
		`black-rain-${id}`,
		`references/ref-black-rain-${id}.jpg`,
		`docs/compare/ours-${view}.jpg`,
		530,
	);
}

// Fotogramas adicionais do vídeo permanecem fora deste repositório.
for (const [id, view] of [
	[334, "hero"],
	[340, "hud"],
	[346, "trio"],
	[352, "approach"],
	[358, "checkpoint"],
	[364, "shops"],
	[370, "avenueNight"],
	[376, "fire"],
	[382, "interval"],
]) {
	const ref = `../zombies/reference/frames/${id}.jpg`;
	if (existsSync(ref))
		pair(`frame-${id}`, ref, `docs/compare/ours-${view}.jpg`, 470);
}

copyFileSync("scripts/gallery.html", "docs/compare/index.html");
