import * as T from "three";
import { canvas, texture } from "./assets";
import { buildings, roads, isKiosk } from "./map";

// Oclusão de contato pré-calculada no plano dos lotes. O mapa é estático,
// assim a base das paredes continua sombreada além do alcance do sol local.
export function roadWidth(a: { tags: Record<string, string> }) {
	return (
		Number.parseFloat(a.tags.width) ||
		(a.tags.lanes === "3" && a.tags["cycleway:right"] === "lane" ? 10.65 : 0) ||
		(a.tags.highway === "primary" || a.tags.name === "Avenida Cabo Branco"
			? 10
			: a.tags.highway === "service"
				? 4
				: 7.5)
	);
}
export function lotShade(material: T.MeshStandardMaterial) {
	const c = canvas(1024, 2048);
	c.fillStyle = "white";
	c.fillRect(0, 0, 1024, 2048);
	c.scale(3, 3);
	c.translate(272, 340);
	// Faixas de concreto no contorno das vias. O canal verde identifica o
	// passeio e o vermelho guarda a sombra junto ao meio-fio e às fachadas.
	for (const a of roads) {
		if (
			![
				"primary",
				"secondary",
				"tertiary",
				"residential",
				"service",
				"unclassified",
				"primary_link",
			].includes(a.tags.highway)
		)
			continue;
		const w = roadWidth(a);
		c.beginPath();
		for (const [x, z] of a.points) c.lineTo(x, z);
		c.lineJoin = "round";
		for (const [extra, color] of [
			[4.8, "#b9b9b9"],
			[4.35, "#fff0cf"],
			[0.68, "#999999"],
			[0.19, "#484848"],
		] as const) {
			c.lineWidth = w + extra;
			c.strokeStyle = color;
			c.stroke();
		}
	}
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
 vec3 land=texture2D(contactMap,plan).rgb;
 float ao=land.r;
 float pavement=smoothstep(.04,.31,land.r-land.b);
 vec2 world=plan*vec2(1024.,2048.)/3.;
 vec2 local=mat2(.988,-.154,.154,.988)*world;
 vec2 grid=local*mix(.59,1.64,pavement);
 vec2 edge=abs(fract(grid+.5)-.5);
 vec2 fade=smoothstep(vec2(.0),.009+fwidth(grid),edge);
 float joints=mix(min(fade.x,fade.y),1.,smoothstep(.028,.21,fwidth(grid.x)));
 float tile=fract(sin(dot(floor(grid),vec2(21.3,17.1)))*393.27);
 diffuseColor.rgb*=mix(vec3(.64,.74,.92),vec3(1.33,1.39,1.49),pavement);
 diffuseColor.rgb*=mix(.53,1.,joints)*(.85+.26*tile);
 
 vec3 stain=texture2D(map,vMapUv*.31+vMapUv.yx*.073).rgb;
 diffuseColor.rgb*=max(.15,ao)*(.42+stain*1.6);`,
		)}`;
	};
}

// O vidro usa o ângulo de observação para deslocar cortinas e persianas
// atrás dos caixilhos. Não é um interior navegável.
function paneMaterial(night: boolean) {
	const windowPane = new T.MeshStandardMaterial({
		color: 0xafcbd3,
		metalness: 0.59,
		roughness: 0.24,
	});
	windowPane.customProgramCacheKey = () =>
		night ? "storm-glass" : "coastal-glass";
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
 if(pane.y>.77+pane.z*.18)diffuseColor.rgb*=.42;
 ${
		night
			? `float powered=step(.866,pane.z);
 float lintel=smoothstep(.72,.76,uv.y)*(1.-smoothstep(.77,.8,uv.y));
 float frame=1.-step(.485,pane.x)*step(pane.x,.515);
 vec3 bulb=mix(vec3(.11,.23,.27),vec3(.62,.27,.078),step(.922,pane.z));
 totalEmissiveRadiance+=bulb*powered*frame*shade*smoothstep(.02,.12,border)*(.21+.08*blinds+.12*fabric+lintel*.44)*(1.-.78*curtain);
 `
			: "totalEmissiveRadiance+=room*shade*(.023+.048*curtain)*smoothstep(.0,.08,border);"
 }`,
		)}`;
	};

	return windowPane;
}
export const windowPane = paneMaterial(false),
	stormPane = paneMaterial(true);
