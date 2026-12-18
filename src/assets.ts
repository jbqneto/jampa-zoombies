import { MeshoptSimplifier } from "meshoptimizer/simplifier";
import * as T from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export const models: Record<string, GLTF> = {};
export const surfaces: Record<string, T.Texture> = {};
export function canvas(w: number, h: number) {
	const c = document.createElement("canvas");
	c.width = w;
	c.height = h;
	const ctx = c.getContext("2d");
	if (!ctx) throw Error("Canvas indisponível");
	return ctx;
}
export function texture(c: CanvasRenderingContext2D) {
	const t = new T.CanvasTexture(c.canvas);
	t.colorSpace = T.SRGBColorSpace;
	return t;
}
export async function load(
	renderer: T.WebGLRenderer,
	progress: (value: number) => void,
	night: boolean,
) {
	const ktx = new KTX2Loader()
		.setTranscoderPath("/basis/")
		.setWorkerLimit(2)
		.detectSupport(renderer);
	const seq = night
		? [
				"m4a1",
				"p226",
				"city",
				"concrete_road_barrier_02",
				"barrel_03",
				"old_tyre",
				"trashbag",
				"wooden_crate_01",
				"old_military_crate",
			]
		: [];
	seq.push("fern_02", "covered_car", "planter_box_01");
	const maps = [
		"coast_sand_01_Diffuse",
		"coast_sand_01_nor_gl",
		"worn_asphalt_Diffuse",
		"worn_asphalt_nor_gl",
		"worn_asphalt_Rough",
		"concrete_wall_004_Diffuse",
		"rusty_metal_04_Diffuse",
		"concrete_debris_Diffuse",
	];
	let current = 0;
	const done = () =>
		progress(++current / (seq.length + maps.length + (night ? 3 : 1)));
	const queue = [
		...seq.map((name) => async () => {
			models[name] = await gltf.loadAsync(`/art/${name}.glb`);
			done();
		}),
		...maps.map((name) => async () => {
			const tex = await ktx.loadAsync(`/art/${name}.ktx2`);
			tex.wrapS = tex.wrapT = T.RepeatWrapping;
			tex.anisotropy = 4;
			surfaces[name] = tex;
			done();
		}),
		...(night ? ["flame03_16x4", "wispysmoke02_8x8"] : []).map(
			(name) => async () => {
				surfaces[name] = await new T.TextureLoader().loadAsync(
					`/art/${name}.webp`,
				);
				done();
			},
		),
	];
	const hdr = new HDRLoader()
		.loadAsync(night ? "/art/storm.hdr" : "/art/day.hdr")
		.then((t) => {
			t.mapping = T.EquirectangularReflectionMapping;
			done();
			return t;
		});
	await Promise.all(
		Array.from({ length: 5 }, async () => {
			while (queue.length) await queue.shift()?.();
		}),
	);
	ktx.dispose();
	await MeshoptSimplifier.ready;
	return await hdr;
}

export async function reinforcements() {
	const loader = new T.TextureLoader();
	await Promise.all(
		["runner", "tank"].map(async (name) => {
			const tex = await loader.loadAsync(`/art/${name}.webp`);
			tex.flipY = false;
			tex.colorSpace = T.SRGBColorSpace;
			surfaces[name] = tex;
		}),
	);
}
