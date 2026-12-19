import { execFileSync } from "node:child_process";
import { pair } from "../scripts/pair.mjs";
function run(file, views = [], night = false) {
	execFileSync(process.execPath, [file, ...views], {
		stdio: "inherit",
		env: { ...process.env, NIGHT: night ? "1" : "" },
	});
}
run("scripts/plan.mjs");
pair("plan", "references/ref-map-cabo-branco.jpg", undefined, 840);
run("tests/geo.mjs", [
	"grid",
	"sabores",
	"jardim",
	"hit",
	"tropical",
	"odilon",
	"block",
	"avenue",
	"bakery",
	"tororo",
	"promenade",
	"stop",
	"transit",
	"moto",
	"seafront",
	"sand",
	"skyline",
	"horizon",
]);
run("tests/walk.mjs");
run(
	"tests/geo.mjs",
	[
		"hero",
		"boardwalk",
		"approach",
		"checkpoint",
		"shops",
		"hotel",
		"avenueNight",
		"fire",
		"trio",
		"face",
		"props",
		"rollover",
		"coast",
	],
	true,
);
run("tests/play.mjs");
run("tests/compare.mjs");
