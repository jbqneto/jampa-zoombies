import { roadWidth } from "./frontage";
import { east, roads, streets } from "./map";
import { ribbon, route } from "./terrain";
import * as T from "three";
import { surfaces } from "./assets";

export const clock = { value: 0 };
const vertexShader =
	"varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}";
export function pipeline(
	renderer: T.WebGLRenderer,
	scene: T.Scene,
	lod: (pos: T.Vector3, quality: number) => void,
) {
	const type =
		renderer.extensions.has("EXT_color_buffer_float") ||
		renderer.extensions.has("EXT_color_buffer_half_float")
			? T.HalfFloatType
			: T.UnsignedByteType;
	// Iluminação, reflexo e bloom não usam alfa. Em WebGL 2 com suporte
	// completo a cor flutuante, o HDR compacto ocupa 4 bytes por pixel.
	const opaque = renderer.extensions.has("EXT_color_buffer_float")
		? ({ type: T.UnsignedInt101111Type, format: T.RGBFormat } as const)
		: { type };
	const depthTexture = new T.DepthTexture(1, 1);
	const target = new T.WebGLRenderTarget(1, 1, { ...opaque, depthTexture });
	const viewModel = new T.WebGLRenderTarget(1, 1, { type });
	const reflection = new T.WebGLRenderTarget(1, 1, opaque);
	const bright = new T.WebGLRenderTarget(1, 1, {
		...opaque,
		depthBuffer: false,
	});
	const plane = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	const mirror = new T.PerspectiveCamera();
	const matrix = new T.Matrix4(),
		px = new T.Vector2();
	// A projeção da câmera espelhada é distorcida pelo relevo do asfalto e pelos pingos.
	const road = new T.Mesh(
		ribbon(
			Array.from({ length: 721 }, (_, i) => {
				const z = i - 360,
					x = east(z);
				return [x - 5, 0.003, z, x + 5, 0.003, z];
			}),
			4,
		),
		new T.ShaderMaterial({
			uniforms: {
				mirrorMap: { value: reflection.texture },
				spillLight: { value: scene.userData.spill },
				projector: { value: matrix },
				time: clock,
				grain: { value: surfaces.worn_asphalt_Diffuse },
				normalTex: { value: surfaces.worn_asphalt_nor_gl },
				rgh: { value: surfaces.worn_asphalt_Rough },
			},
			vertexShader: `varying vec3 v;varying float lateral;void main(){lateral=uv.x*4.;v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
			fragmentShader: `
 uniform sampler2D mirrorMap,grain,normalTex,rgh,spillLight;
 uniform mat4 projector;
 uniform float time;
 varying vec3 v; varying float lateral;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.5);}
 void main(){
 float dist=length(v-cameraPosition);
 vec2 uv=v.xz*.215;
 vec3 n=texture2D(normalTex,uv).rgb-.5;
 float rough=texture2D(rgh,uv).r;
 float patchNoise=texture2D(grain,uv*.21).r;
 float pool=smoothstep(.19,.62,patchNoise*3.+.19*sin(v.z*.51)+.09*sin(v.z*1.72+v.x*2.9)+n.r*.26);
 vec2 rain=v.xz*2.7;
 float phase=fract(time*2.8+hash(floor(rain)));
 vec2 cell=fract(rain)-.5;
 float ring=abs(length(cell)-phase*.48);
 vec2 ripple=cell*(1.-phase)*(1.-smoothstep(.0,.053,ring));
 vec4 ref=projector*vec4(v,1.);
 vec2 sampleUV=ref.xy/ref.w*.5+.5;
 sampleUV+=((n.xy*.032+vec2(.004)*sin(v.z*3.1+v.x*2.))*(1.15-pool)+ripple*.056)*min(1.,9./dist);
 vec3 image=texture2D(mirrorMap,clamp(sampleUV,.002,.998)).rgb;
 // Reflexo alongado nos sulcos. A amplitude cai com a distância.
 vec2 blur=vec2(0.,(.007+.035*abs(n.y))*(1.3-.77*pool));
 image=.54*image+.23*(texture2D(mirrorMap,sampleUV+blur).rgb+texture2D(mirrorMap,sampleUV-blur).rgb);
 vec3 base=texture2D(grain,uv).rgb;
 float fresnel=pow(1.-clamp(cameraPosition.y/dist,0.,1.),3.);
 vec3 col=base*vec3(.15,.19,.23)*(.6+rough);
 float side=lateral+(v.y>.05?5.:-5.);
 float lampX=v.y>.05?10.3:6.14;
 vec2 beam=vec2(side-lampX,mod(v.z+15.+lampX*.16,30.)-15.);
 float light=exp(-dot(beam,beam)*.044);
 float streak=exp(-abs(beam.x)*1.41)*exp(-abs(beam.y)*.126);
 col+=vec3(.36,.237,.13)*streak*pool;
 col+=vec3(.164,.123,.062)*light*(.21+pool)*(.46+n.g*2.7);
 vec3 bounceLight=texture2D(spillLight,(v.xz+vec2(215.,335.))*vec2(1.5/512.,1.5/1024.)).rgb;
 col+=bounceLight*(.018+.056*pool+.089*abs(n.y));
 col+=image*(.13+fresnel*.39+pool*.24)*(.54+rough*.5);
 col+=vec3(.06,.08,.105)*length(ripple);
 #ifdef OVERLAY
 float wet=.23+.57*pool+.28*fresnel;
 vec3 glint=image*(.19+.78*fresnel+.44*pool);
 float streaks=exp(-abs(beam.x+n.x*.91)*.94-abs(beam.y)*.085);
 glint+=vec3(.86,.61,.37)*streaks*(.19+.79*pool)*(.31+3.8*abs(n.y));
 gl_FragColor=vec4((glint+col*.54)*wet*(1.-smoothstep(26.,76.,dist)),1.);
 #else
 gl_FragColor=vec4(mix(col,vec3(.045,.065,.09),smoothstep(20.,100.,dist)),1.);
 #endif
 }`,
		}),
	);
	const sheen = new T.ShaderMaterial({
		defines: { OVERLAY: 1 },
		vertexShader: road.material.vertexShader,
		fragmentShader: road.material.fragmentShader,
	});
	sheen.uniforms = road.material.uniforms;
	sheen.transparent = true;
	sheen.depthWrite = false;
	sheen.blending = T.AdditiveBlending;
	const walk = new T.Mesh(
		ribbon(
			Array.from({ length: 721 }, (_, i) => {
				const z = i - 360,
					x = east(z);
				return [x + 5, 0.084, z, x + 16, 0.084, z];
			}),
			4,
		),
		sheen,
	);
	// Os ramais usam a mesma projeção planar em uma camada aditiva fina.
	const sideStreets = new T.Group();
	for (const a of roads)
		if (streets.some(([, name]) => name === a.tags.name)) {
			sideStreets.add(new T.Mesh(route(a, roadWidth(a), -0.0006), sheen));
		}
	scene.add(road, walk, sideStreets);
	const uniforms = {
		front: { value: viewModel.texture },
		base: { value: target.texture },
		depth: { value: depthTexture },
		light: { value: bright.texture },
		px: { value: px },
		time: clock,
	};
	function pass(code: string) {
		return new T.Mesh(
			new T.PlaneGeometry(2, 2),
			new T.ShaderMaterial({
				uniforms,
				vertexShader,
				fragmentShader: `
 varying vec2 p; uniform vec2 px;uniform sampler2D base,depth,light,front;uniform float time;
 float zAt(vec2 uv){return .045/(1.00015-texture2D(depth,uv).r);}
 void main(){${code}}`,
			}),
		);
	}
	const extract = pass(`vec3 c=vec3(0.);
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=max(texture2D(base,p+vec2(float(x),float(y))*px*2.).rgb-.53,0.);
 gl_FragColor=vec4(c*.111,1.);`);
	const compose = pass(`
 vec3 c=texture2D(base,p).rgb;
 c=mix(c,(texture2D(base,p+px*.68).rgb+texture2D(base,p-px*.68).rgb+texture2D(base,p+vec2(px.x,-px.y)*.68).rgb+texture2D(base,p-vec2(px.x,-px.y)*.68).rgb)*.25,.44);
 float z=zAt(p);float ao=0.;
 vec3 b=texture2D(light,p).rgb;
 for(int i=0;i<5;i++){
 float a=float(i)*2.39996;vec2 dir=vec2(cos(a),sin(a));
 float dz=z-zAt(p+dir*px*min(12.,32./z)*(1.+float(i)*.2));
 ao+=smoothstep(.04,.19,dz)*(1.-smoothstep(.22,1.45,dz));
 b+=texture2D(light,p+dir*px*(3.+float(i)*2.2)).rgb;
 }
 c*=1.-ao*.121;
 c+=min(b*.045,vec3(.69));vec4 gun=texture2D(front,p);c=c*(1.-gun.a)+gun.rgb;
 c*=1.02-1.23*dot(p-.5,p-.5);
 c=mix(c,vec3(dot(c,vec3(.25,.65,.1))),.05);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.b*=1.-.5*smoothstep(.31,.77,c.r-c.g*1.9)*(1.-smoothstep(.75,2.,c.b));gl_FragColor.rgb+=.029*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))+time))-.5);
 `);
	let count = 0;
	renderer.autoClear = false;
	return (
		camera: T.PerspectiveCamera,
		arms: T.Scene,
		eye: T.PerspectiveCamera,
		quality: number,
	) => {
		const { width: w, height: h } = renderer.domElement;
		target.setSize(w, h);
		bright.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
		px.set(1 / w, 1 / h);
		const scale = [0.29, 0.32, 0.34][quality];
		reflection.setSize(Math.round(w * scale), Math.round(h * scale));
		// Reflexos atualizam a cada três quadros quando a câmera está parada.
		const turn =
			Math.abs(mirror.rotation.y - camera.rotation.y) +
			Math.abs(mirror.rotation.x + camera.rotation.x);
		const step = Math.hypot(
			mirror.position.x - camera.position.x,
			mirror.position.z - camera.position.z,
			mirror.position.y + camera.position.y,
		);
		if (
			count++ % 3 === 0 ||
			step > 0.13 ||
			(turn > 0.041 && count % 2 === 0) ||
			turn > 0.28 ||
			mirror.fov !== camera.fov
		) {
			mirror.copy(camera);
			mirror.position.y *= -1;
			mirror.rotation.x *= -1;
			mirror.updateMatrixWorld();
			matrix.multiplyMatrices(
				mirror.projectionMatrix,
				mirror.matrixWorldInverse,
			);
			sideStreets.visible = walk.visible = road.visible = false;
			renderer.shadowMap.autoUpdate = false;
			renderer.setRenderTarget(reflection);
			renderer.clear();
			// A água desfoca os detalhes finos. Usa a malha distante no reflexo.
			lod(camera.position, -1);
			renderer.render(scene, mirror);
			renderer.shadowMap.autoUpdate = true;
			sideStreets.visible = walk.visible = road.visible = true;
		}
		lod(camera.position, quality);
		renderer.setRenderTarget(target);
		renderer.clear();
		renderer.render(scene, camera);
		viewModel.setSize(w, h);
		renderer.setRenderTarget(viewModel);
		renderer.setClearColor(0, 0);
		renderer.clear();
		renderer.render(arms, eye);
		renderer.setClearColor(0, 1);
		renderer.setRenderTarget(bright);
		renderer.clear();
		renderer.render(extract, plane);
		renderer.setRenderTarget(null);
		renderer.clear();
		renderer.render(compose, plane);
	};
}
