import * as T from "three";

// Campo periódico de densidade em 3D. A luz é integrada entre a base e o
// topo da nuvem, apenas nos pixels do céu ainda visíveis após o terreno.
export function cloudVolume() {
	const n = 32;
	const cells = new Uint8Array(n ** 3);
	let seed = 16799;
	for (let i = 0; i < cells.length; i++) {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		cells[i] = seed >>> 24;
	}
	const noise = new T.Data3DTexture(cells, n, n, n);
	noise.format = T.RedFormat;
	noise.minFilter = noise.magFilter = T.LinearFilter;
	noise.wrapS = noise.wrapT = noise.wrapR = T.RepeatWrapping;
	noise.needsUpdate = true;
	return noise;
}
export const cloudsGLSL = `
uniform highp sampler3D vapor;
vec3 cover(vec3 clear,vec3 d,float t,float storm){
 if(d.y<=.002)return clear;
 float fog=smoothstep(.045,.265,d.y);
 vec3 ray=d/max(.21,d.y);
 vec3 base=ray*.073+vec3(cameraPosition.x*.000025+t*.00037,0.,cameraPosition.z*.000025+t*.00021);
 float trans=1.;
 vec3 scattered=vec3(0.);
 for(int i=0;i<6;i++){
 float h=(float(i)+.5)/6.;
 vec3 q=base+ray*h*.029;
 float mass=texture(vapor,q).r*.68+texture(vapor,q*3.1).r*.23+texture(vapor,q*6.).r*.09;
 float density=smoothstep(.54-.15*storm,.78,mass-.33*pow(abs(h-.5)*2.,3.));
 float light=texture(vapor,q+vec3(-.011,.016,.006)).r;
 float shade=.29+.54*h+.65*(1.-light);
 vec3 lit=mix(vec3(.86,.95,1.08)*shade,vec3(.048,.075,.103)*shade,storm);
 float a=.57*density;
 scattered+=trans*a*lit;
 trans*=1.-a;
 }
 return mix(clear,clear*trans+scattered,fog*.74);
}
`;
