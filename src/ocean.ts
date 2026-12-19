import * as T from "three";
import { coast } from "./map";
import { clock } from "./atmosphere";
import { surfaces } from "./assets";

// Três trens de ondas de períodos e direções diferentes. O comprimento de onda
// diminui junto da praia. A crista íngreme se desfaz em espuma sobre a areia.
const surf = `
float phase(float d,float z,float t){
 float modulate=1.+.066*sin(z*.036+t*.15)+.025*cos(z*.14+t*.38);
 return d*modulate*.84+6.*log(1.+max(0.,d)*.19)+t*1.53+
 .67*sin(z*.49+.21*t)+.85*sin(z*.15+d*.18)+.21*cos(z*1.37);
}
float swell(float d,float z,float t){
 float w=phase(d,z,t);
 float set=.55+.23*cos(.24*d+t*.44+z*.061)+.12*sin(.41*z)+.21*cos(.031*z-.47*t+.081*d);
 return set*(sin(w)+.19*sin(w*2.-1.4))+.39*sin(d*.44+z*.21+t*.79)+.18*cos(z*.65-.32*d-t*.92);
}
`;
export function ocean(scene: T.Scene, night: boolean) {
	const g = new T.PlaneGeometry(1, 1, 88, 780);
	const p = g.attributes.position;
	const edge = [];
	for (let i = 0; i < p.count; i++) {
		const z = (0.5 - p.getY(i)) * 1050 - 490;
		const u = p.getX(i) + 0.5;
		const d = -4.1 + u * 36 + u ** 9 * 1600;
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
 ${surf}
 uniform float time,storm;attribute float edge;varying float dist;varying vec3 v;
 void main(){
 v=position;dist=edge;
 float amp=(.079+.32*storm)*mix(.21,1.,smoothstep(-2.,12.,edge));
 v.y+=swell(edge,v.z,time)*amp;
 v.x-=cos(phase(edge,v.z,time))*.14*storm;
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`,
			fragmentShader: `
 varying float dist;varying vec3 v;
 ${surf}
 uniform sampler2D normalTex;
 uniform float time,storm;
 void main(){
 vec2 uv=v.xz*vec2(.124,.041);
 vec3 a=texture2D(normalTex,uv+time*vec2(.051,.007)).rgb-.5;
 vec3 b=texture2D(normalTex,uv*2.7-time*vec2(.031,.01)+a.xy*.28).rgb-.5;
 float wave=swell(dist,v.z,time);
 float energy=mix(1.,.04,smoothstep(12.,172.,dist));
 vec3 n=normalize(cross(dFdx(v),dFdy(v)));
 if(n.y<0.)n=-n;
 n=normalize(n+vec3((a.r+b.g)*1.67+wave*.042,0.,b.r+a.g));
 vec3 eye=normalize(cameraPosition-v);float f=pow(1.-clamp(dot(n,eye),0.,1.),5.);
 float depth=smoothstep(-1.,46.,dist);
 vec3 col=mix(vec3(.176,.235,.21),vec3(.018,.094,.135),depth);
 col*=.89+.19*sin(dist*.128+a.x*5.+v.z*.033);
 col=mix(col,vec3(.12,.225,.31),f*.53);
 col*=mix(vec3(1.),vec3(.062,.134,.178),storm);
 float glint=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.8,.21,.6)))),55.);
 float froth=texture2D(normalTex,uv*4.+b.xy*1.8+time*.041).r-.5;
 vec2 broken=texture2D(normalTex,uv*.55+a.xy*.58-time*.026).rg-.5;
 float turbulence=(a.y+b.x+froth)*2.1+dot(broken,vec2(4.,3.));
 float lace=sin(uv.x*143.+sin(uv.y*163.)*1.6+turbulence*17.)*.35+sin(uv.y*192.+uv.x*67.+a.x*21.)*.28;
 float foam=smoothstep(.52,.97,wave+turbulence)*energy*exp(-abs(dist)*.046);
 float shore=1.-smoothstep(.0,2.1,abs(dist+.15-1.6*wave));
 foam+=shore*smoothstep(-.18,.32,turbulence+.13*sin(v.z*2.+dist*3.1));
 foam*=clamp(.53+.21*sin(v.z*.5+dist*.62)+lace*.52+turbulence,.04,1.);
 foam*=.61+.39*storm;
 float breaker=smoothstep(.31,.91,swell(dist+1.6,v.z+3.,time-.68)+.58*turbulence);
 foam+=.25*breaker*exp(-abs(dist-4.)*.14)*smoothstep(-.41,.4,lace+froth);
 
 float shallow=smoothstep(-1.,8.,dist)*(1.-smoothstep(8.,85.,dist));
 col+=vec3(.006,.026,.023)*shallow*max(0.,wave+.45)*storm;
 col+=vec3(glint*(.43-.35*storm))+foam*(1.-storm*.64);
 col=mix(col,mix(vec3(.125,.206,.244),vec3(.033,.06,.085),storm),smoothstep(70.,870.,length(cameraPosition-v))*.73);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
		}),
	);
	scene.add(water);
}
