import * as T from "three";
import { canvas } from "./assets";
import { east } from "./map";

// Aproximação de luz difusa na rua. A textura em planta é calculada uma
// vez e amostrada por posição real, inclusive nas instâncias de mobiliário.
export function bounce(scene: T.Scene, fires: T.Vector3[]) {
	const c = canvas(512, 1024);
	c.fillStyle = "black";
	c.fillRect(0, 0, 512, 1024);
	c.globalCompositeOperation = "lighter";
	c.scale(1.5, 1.5);
	c.translate(215, 335);
	function spot(x: number, z: number, r: number, rgb: string) {
		const brush = c.createRadialGradient(x, z, 0, x, z, r);
		brush.addColorStop(0, rgb);
		brush.addColorStop(1, "transparent");
		c.fillStyle = brush;
		c.fillRect(x - r, z - r, r * 2, r * 2);
	}
	for (let z = -330; z <= 330; z += 30) {
		if (z !== 0 && z % 90 === 0) continue;
		spot(east(z) + 8.7, z, 12, "rgb(87,60,35)");
	}
	for (const p of fires) {
		spot(p.x, p.z, 20, "rgb(106,33,8)");
		spot(p.x, p.z, 8, "rgb(224,79,12)");
	}
	spot(-22.8, 8, 13, "rgb(14,167,108)");
	spot(-56, -86, 14, "rgb(203,114,52)");
	const pt = new T.Vector3();
	scene.traverse((o) => {
		if (o.userData.neon) {
			o.getWorldPosition(pt);
			spot(pt.x, pt.z, 10, o.userData.neon);
		}
	});
	const light = new T.CanvasTexture(c.canvas);
	light.flipY = false;
	const seen = new Set<T.Material>();
	scene.traverse((o) => {
		if (
			!(o instanceof T.Mesh) ||
			!(o.material instanceof T.MeshStandardMaterial) ||
			seen.has(o.material)
		)
			return;
		const m = o.material;
		seen.add(m);
		const before = m.onBeforeCompile.bind(m);
		const key = m.customProgramCacheKey();
		m.customProgramCacheKey = () => `${key}-bounce`;
		m.onBeforeCompile = (s, r) => {
			before(s, r);
			s.uniforms.spillLight = { value: light };
			s.vertexShader =
				"varying vec3 worldSite;\n" +
				s.vertexShader.replace(
					"#include <project_vertex>",
					`
 vec4 sitePos=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 sitePos=instanceMatrix*sitePos;
 #endif
 worldSite=(modelMatrix*sitePos).xyz;
 #include <project_vertex>`,
				);
			s.fragmentShader =
				"uniform sampler2D spillLight;varying vec3 worldSite;\n" +
				s.fragmentShader.replace(
					"#include <opaque_fragment>",
					`
 vec3 spill=texture2D(spillLight,(worldSite.xz+vec2(215.,335.))*vec2(1.5/512.,1.5/1024.)).rgb;
 float altitude=1.-smoothstep(2.,11.,worldSite.y);
 outgoingLight+=spill*altitude*(.043+diffuseColor.rgb*.76);
 #include <opaque_fragment>`,
				);
		};
	});
	return light;
}
