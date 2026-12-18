import * as T from "three";
import { canvas, texture } from "./assets";
import { buildings, isKiosk } from "./map";

// Oclusão de contato pré-calculada no plano dos lotes. O mapa é estático,
// assim a base das paredes continua sombreada além do alcance do sol local.
export function lotShade(material: T.MeshStandardMaterial) {
	const c = canvas(1024, 2048);
	c.fillStyle = "white";
	c.fillRect(0, 0, 1024, 2048);
	c.scale(3, 3);
	c.translate(272, 340);
	for (const a of buildings) {
		if (isKiosk(a)) continue;
		c.beginPath();
		for (const [x, z] of a.points) c.lineTo(x, z);
		c.closePath();
		for (const [w, value] of [
			[7, "#eee"],
			[4, "#ddd"],
			[2, "#bbb"],
			[0.99, "#777"],
			[0.52, "#444"],
		] as const) {
			c.lineWidth = w;
			c.lineJoin = "round";
			c.strokeStyle = value;
			c.stroke();
		}
	}
	const map = texture(c);
	map.flipY = false;
	material.onBeforeCompile = (shader) => {
		shader.uniforms.contactMap = { value: map };
		shader.vertexShader = `varying vec2 plan;\n${shader.vertexShader.replace(
			"#include <begin_vertex>",
			`#include <begin_vertex>
 plan=3.*(position.xz+vec2(272.,340.))/vec2(1024.,2048.);`,
		)}`;
		shader.fragmentShader = `varying vec2 plan;uniform sampler2D contactMap;\n${shader.fragmentShader.replace(
			"#include <color_fragment>",
			`#include <color_fragment>
 float ao=texture2D(contactMap,plan).r;
 vec3 stain=texture2D(map,vMapUv*.31+vMapUv.yx*.073).rgb;
 diffuseColor.rgb*=max(.15,ao)*(.42+stain*1.6);`,
		)}`;
	};
}

// O vidro usa o ângulo de observação para deslocar cortinas e persianas
// atrás dos caixilhos. Não é um interior navegável.
export const windowPane = new T.MeshStandardMaterial({
	color: 0xafcbd3,
	metalness: 0.59,
	roughness: 0.24,
});
windowPane.onBeforeCompile = (shader) => {
	shader.vertexShader = `varying vec3 pane; varying vec2 offset;\n${shader.vertexShader.replace(
		"#include <begin_vertex>",
		`#include <begin_vertex>
 vec3 v=cameraPosition-instanceMatrix[3].xyz;
 vec3 u=normalize(instanceMatrix[0].xyz);
 float depth=abs(dot(v,normalize(instanceMatrix[2].xyz)));
 pane=vec3(position.xy+.5,fract(dot(instanceMatrix[3].xyz,vec3(.126,.781,.37))));
 offset=vec2(dot(v,u),v.y)*.125/max(depth,.63);`,
	)}`;
	shader.fragmentShader = `varying vec3 pane; varying vec2 offset;\n${shader.fragmentShader.replace(
		"#include <color_fragment>",
		`#include <color_fragment>
 vec2 uv=pane.xy-offset;
 float border=min(min(pane.x,1.-pane.x),min(pane.y,1.-pane.y));
 float lamp=step(.73,pane.z);
 float curtain=step(abs(uv.x-.5),.44*pane.z);
 float shade=smoothstep(.04,.31,pane.y)*(1.-.56*smoothstep(.81,1.,pane.y));
 float blinds=.75+.21*cos(uv.y*118.);
 float fabric=.7+.24*sin(uv.x*96.)+.1*cos(uv.x*173.);
 vec3 room=mix(vec3(.29,.39,.45),vec3(.96,.81,.62),lamp);
 room*=mix(blinds,fabric*2.7,curtain);
 diffuseColor.rgb*=room*shade*(.31+.69*smoothstep(.0,.066,border));
 if(pane.y>.77+pane.z*.18)diffuseColor.rgb*=.42;`,
	)}`;
};
