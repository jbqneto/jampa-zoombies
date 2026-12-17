import * as T from "three";
import { east } from "./map";

export function canvas(w: number, h = w) {
	const el = document.createElement("canvas");
	el.width = w;
	el.height = h;
	const c = el.getContext("2d");
	if (!c) throw Error("Canvas indisponível");
	return c;
}
export function texture(c: CanvasRenderingContext2D) {
	const t = new T.CanvasTexture(c.canvas);
	t.colorSpace = T.SRGBColorSpace;
	return t;
}
const vertexShader = `
varying vec3 v;
void main(){
 v=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
}`;
const noise = `
uniform sampler2D grain;
varying vec3 v;
float n(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 p){return n(p)*.49+n(p*2.1)*.27+n(p*4.4)*.16+n(p*8.9)*.08;}
`;
export function atmosphere(scene: T.Scene) {
	const grain = new T.DataTexture(
		Uint8Array.from({ length: 65536 }, () => Math.random() * 256),
		256,
		256,
		T.RedFormat,
	);
	grain.magFilter = grain.minFilter = T.LinearFilter;
	grain.wrapS = grain.wrapT = T.RepeatWrapping;
	grain.needsUpdate = true;
	const time = { value: 0 };
	const sky = new T.Mesh(
		new T.SphereGeometry(1100, 40, 24),
		new T.ShaderMaterial({
			side: T.BackSide,
			depthWrite: false,
			uniforms: { grain: { value: grain } },
			vertexShader,
			fragmentShader: `${noise}
 void main(){
 vec3 d=normalize(v-cameraPosition);
 float h=max(0.,d.y);
 vec3 sun=normalize(vec3(.036,.156,1.));
 float r=distance(sun,d);
 vec3 col=mix(vec3(1.,.22,.13),vec3(.32,.065,.22),smoothstep(.0,.28,h));
 col=mix(col,vec3(.014,.042,.175),smoothstep(.14,.66,h));
 col=mix(col,vec3(.03,.17,.34),min(1.,r*.72)*smoothstep(.0,.48,h));
 vec2 p=d.xz/(h+.048)*vec2(2.2,5.);
 float f=fbm(p+fbm(p*.67)*1.8);
 float clouds=smoothstep(.48,.74,f)*smoothstep(.025,.17,h);
 col=mix(col,mix(vec3(1.3,.32,.16),vec3(.084,.049,.16),smoothstep(.46,.69,f)+.15*h),clouds*.82);
 col+=vec3(1.,.34,.047)*(.092/(r+.045)+.62*exp(-r*6.));
 col+=vec3(4.,2.8,1.4)*(1.-smoothstep(.037,.039,r));
 gl_FragColor=vec4(col,1.);
 }`,
		}),
	);
	sky.renderOrder = -2;
	scene.add(sky);
	const water = new T.PlaneGeometry(660, 1550, 1, 155);
	water.rotateX(-Math.PI / 2);
	water.translate(368, -0.19, 650);
	const pos = water.attributes.position;
	for (let i = 0; i < pos.count; i++)
		pos.setX(i, pos.getX(i) + east(pos.getZ(i)));
	scene.add(
		new T.Mesh(
			water,
			new T.ShaderMaterial({
				uniforms: { time, grain: { value: grain } },
				vertexShader,
				fragmentShader: `${noise}
 uniform float time;
 void main(){
 vec2 q=v.xz*vec2(1.5,.32);
 float t=time*.52;
 float wave=fbm(q-vec2(t,t*.28))+fbm(q*2.7+vec2(t*1.6,-t));
 float dist=length(v-cameraPosition);
 float shore=v.x-38.-(v.z<342.?(342.-v.z)*.008:v.z<505.?(v.z-342.)*.061:v.z<520.?10.:v.z<694.?10.+(v.z-520.)*.167:v.z<813.?39.+(v.z-694.)*.21:64.+(v.z-813.)*.301);
 vec3 col=mix(vec3(.012,.13,.18),vec3(.75,.31,.32),smoothstep(.78,1.38,wave));
 col+=vec3(.8,.71,.56)*smoothstep(1.12,1.39,wave+.3*sin(shore*2.+t*3.+wave*3.))*exp(-abs(shore-3.)*.085);
 col=mix(col,vec3(.68,.30,.31),smoothstep(28.,380.,dist));
 gl_FragColor=vec4(col,1.);
 }`,
			}),
		),
	);
	return (camera: T.Camera, t: number) => {
		sky.position.copy(camera.position);
		time.value = t;
	};
}

// Extração de luzes em resolução reduzida e composição em espaço linear.
export function pipeline(renderer: T.WebGLRenderer) {
	// Alguns navegadores móveis aceitam WebGL 2 sem alvos de cor HDR.
	const type =
		renderer.extensions.has("EXT_color_buffer_float") ||
		renderer.extensions.has("EXT_color_buffer_half_float")
			? T.HalfFloatType
			: T.UnsignedByteType;
	const target = new T.WebGLRenderTarget(1, 1, { type });
	const bright = new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false });
	const texel = new T.Vector2();
	const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	function pass(fragment: string) {
		return new T.Mesh(
			new T.PlaneGeometry(2, 2),
			new T.ShaderMaterial({
				uniforms: {
					base: { value: target.texture },
					light: { value: bright.texture },
					px: { value: texel },
				},
				vertexShader:
					"varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}",
				fragmentShader: `varying vec2 p;uniform sampler2D base,light;uniform vec2 px;
 void main(){${fragment}}`,
			}),
		);
	}
	const extract = pass(`vec3 c=vec3(0.);
 for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++)c+=max(texture2D(base,p+vec2(float(x),float(y))*px*1.5).rgb-.87,0.);
 gl_FragColor=vec4(c*.04,1.);`);
	const compose = pass(`vec3 c=texture2D(base,p).rgb;
 // Suaviza as bordas de alto contraste antes de aplicar o brilho
 vec3 nearColor=(texture2D(base,p+px*.55).rgb+texture2D(base,p-px*.55).rgb
 +texture2D(base,p+vec2(px.x,-px.y)*.55).rgb+texture2D(base,p-vec2(px.x,-px.y)*.55).rgb)*.25;
 c=mix(c,nearColor,.48*smoothstep(.04,.31,length(c-nearColor)));
 vec3 b=texture2D(light,p).rgb;
 for(int i=0;i<8;i++){float a=float(i)*.7854;b+=texture2D(light,p+vec2(cos(a),sin(a))*px*6.).rgb;}
 c+=b*.055;
 c*=1.08-.64*dot(p-.5,p-.5);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `);
	return (scene: T.Scene, view: T.Camera, quality: number) => {
		const { width: w, height: h } = renderer.domElement;
		target.setSize(w, h);
		bright.setSize(
			Math.ceil(w / (quality === 2 ? 3 : 5)),
			Math.ceil(h / (quality === 2 ? 3 : 5)),
		);
		texel.set(1 / w, 1 / h);
		renderer.setRenderTarget(target);
		renderer.render(scene, view);
		renderer.setRenderTarget(bright);
		renderer.render(extract, camera);
		renderer.setRenderTarget(null);
		renderer.render(compose, camera);
	};
}
