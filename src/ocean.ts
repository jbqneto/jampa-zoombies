import * as T from "three";
import { coast } from "./map";
import { clock } from "./atmosphere";
import { surfaces } from "./assets";

export function ocean(scene: T.Scene, night: boolean) {
	const g = new T.PlaneGeometry(1, 1, 55, 520);
	const p = g.attributes.position;
	const edge = [];
	for (let i = 0; i < p.count; i++) {
		const z = (0.5 - p.getY(i)) * 1500 - 650;
		const u = p.getX(i) + 0.5;
		const d = -3.1 + u * 52 + u ** 8 * 1250;
		edge.push(d);
		p.setXYZ(i, coast(z) + d, -3.12, z);
	}
	g.setAttribute("edge", new T.Float32BufferAttribute(edge, 1));
	const water = new T.Mesh(
		g,
		new T.ShaderMaterial({
			uniforms: {
				time: clock,
				normalTex: { value: surfaces.coast_sand_01_nor_gl },
				storm: { value: night ? 1 : 0 },
			},
			vertexShader: `
 uniform float time,storm;attribute float edge;varying float dist;varying vec3 v;
 void main(){
 v=position;dist=edge;
 v.y+=sin(edge*1.12+time*1.39+sin(v.z*.25))*(.044+.087*storm)+.018*sin(v.z*2.+time);
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`,
			fragmentShader: `
 varying float dist;varying vec3 v;
 uniform sampler2D normalTex;
 uniform float time,storm;
 void main(){
 vec2 uv=v.xz*vec2(.124,.041);
 vec3 a=texture2D(normalTex,uv+time*vec2(.051,.007)).rgb-.5;
 vec3 b=texture2D(normalTex,uv*2.7-time*vec2(.031,.01)+a.xy*.28).rgb-.5;
 float wave=sin(dist*1.12+time*1.39+sin(v.z*.25)+a.x*2.);
 vec3 n=normalize(vec3((a.r+b.g)*1.3+wave*.12,1.,b.r+a.g));
 vec3 eye=normalize(cameraPosition-v);float f=pow(1.-clamp(dot(n,eye),0.,1.),5.);
 float depth=smoothstep(-1.,46.,dist);
 vec3 col=mix(vec3(.24,.34,.263),vec3(.024,.20,.201),depth);
 col*=.89+.19*sin(dist*.128+a.x*5.+v.z*.033);
 col=mix(col,vec3(.31,.53,.73),f*.64);
 col*=mix(vec3(1.),vec3(.067,.115,.15),storm);
 float glint=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.8,.21,.6)))),55.);
 float foam=smoothstep(.72,1.18,wave+(a.y+b.x)*3.1)*exp(-abs(dist)*.069);
 col+=vec3(glint*(.72-.65*storm))+foam*(1.-storm*.64);
 col=mix(col,mix(vec3(.36,.57,.67),vec3(.033,.06,.085),storm),smoothstep(70.,870.,length(cameraPosition-v))*.73);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
		}),
	);
	scene.add(water);
}
