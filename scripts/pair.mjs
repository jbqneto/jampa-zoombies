import { execFileSync } from "node:child_process";
import { copyFileSync } from "node:fs";
export function pair(
	name,
	reference,
	ours = `docs/compare/ours-${name}.jpg`,
	height = 480,
) {
	const dir = "docs/compare/";
	copyFileSync(reference, `${dir}ref-${name}.jpg`);
	execFileSync("ffmpeg", [
		"-y",
		"-loglevel",
		"error",
		"-i",
		reference,
		"-i",
		ours,
		"-filter_complex",
		`[0:v]scale=-2:${height}[a];[1:v]scale=-2:${height}[b];[a][b]hstack`,
		"-q:v",
		"2",
		`${dir}pair-${name}.jpg`,
	]);
}
if (process.argv[2] && process.argv[1].endsWith("pair.mjs"))
	pair(
		process.argv[2],
		process.argv[3],
		process.argv[4],
		Number(process.argv[5] || 480),
	);
