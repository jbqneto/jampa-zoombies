import * as T from "three";
import { surfaces, canvas, texture } from "./assets";

// Máscara de fissuras com ramificações. A orientação muda de uma parede
// para outra e a textura é compartilhada por todos os lotes.
function fractures() {
	const c = canvas(1024, 1024);
	c.fillStyle = "black";
	c.fillRect(0, 0, 1024, 1024);
	let seed = 812;
	const rand = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	function line(x: number, y: number, n: number, a: number, w: number) {
		for (let i = 0; i < n; i++) {
			const u = x + Math.sin(a) * 8 + (rand() - 0.5) * 8,
				v = y + Math.cos(a) * 7 + (rand() - 0.5) * 7;
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(u, v);
			c.lineWidth = w * (1 - i / n);
			c.strokeStyle = "white";
			c.stroke();
			if (w > 1 && rand() < 0.11) line(x, y, 10, a + rand() * 2 - 1, w * 0.43);
			x = u;
			y = v;
			a += (rand() - 0.5) * 0.51;
		}
	}
	for (let i = 0; i < 18; i++)
		line(rand() * 1024, rand() * 1024, 12 + rand() * 47, rand() * 5, 2.4);
	const map = texture(c);
	map.wrapS = map.wrapT = T.RepeatWrapping;
	return map;
}

export function exterior(night: boolean) {
	const m = new T.MeshStandardMaterial({
		map: surfaces.concrete_wall_004_Diffuse,
		roughness: night ? 0.58 : 0.88,
		vertexColors: true,
	});
	const cracks = fractures();
	m.customProgramCacheKey = () => (night ? "storm-render" : "day-render");
	m.onBeforeCompile = (s) => {
		s.uniforms.cracks = { value: cracks };
		s.vertexShader = `varying vec3 site;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n site=position;")}`;
		s.fragmentShader = `varying vec3 site; uniform sampler2D cracks;\n${s.fragmentShader.replace(
			"#include <color_fragment>",
			`#include <color_fragment>
 const float wet=${night ? "1." : "0."};
 vec3 N=abs(normalize(cross(dFdx(site),dFdy(site))));
 vec2 st=mix(vec2(site.x+site.z*.23,site.y),vec2(site.z-site.x*.23,site.y),step(N.z,N.x));
 st=mix(st,site.xz,step(.6,N.y));
 vec2 tile=st*vec2(1.84,4.7);
 vec2 seam=abs(fract(tile+.5)-.5);
 float grout=smoothstep(.0,.034+fwidth(tile.y),seam.y)*smoothstep(.0,.019+fwidth(tile.x),seam.x);
 float joint=mix(grout,1.,smoothstep(.08,.51,fwidth(tile.y)));
 float floorY=mod(site.y,3.15);
 float shadow=smoothstep(.0,.76,3.15-floorY);
 float stain=texture2D(map,st*vec2(.77,.084)).r;
 float grit=texture2D(map,st*.083).r;
 float damage=smoothstep(.24,.57,stain*1.63+grit*.44);
 float base=1.-smoothstep(.04,1.3,site.y);
 float runoff=clamp((1.-damage)*(.61+base+(1.-shadow)*.62),0.,1.);
 vec3 rust=mix(vec3(.24,.135,.057),vec3(.09,.142,.094),step(.23,grit));
 float fracture=texture2D(cracks,st*.135).r;
 diffuseColor.rgb*=mix(vec3(1.),rust,runoff*(.29+wet*.63));
 diffuseColor.rgb*=mix(.72,1.,joint)*(.54+.46*shadow)*(1.-base*.43)*(1.-fracture*(.18+.79*wet));
 if(N.y>.65)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.53,.59,.65),.74);
 `,
		)}`;
	};
	return m;
}
