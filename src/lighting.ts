import { clock } from "./atmosphere";
import { cloudsGLSL, cloudVolume } from "./clouds";
import { horizon } from "./horizon";
import * as T from "three";
export function daylight(scene: T.Scene, env: T.Texture) {
	scene.environment = env;
	const sky = new T.Mesh(
		new T.SphereGeometry(1100, 40, 18),
		new T.ShaderMaterial({
			side: T.BackSide,
			depthWrite: false,
			uniforms: {
				time: clock,
				vapor: { value: cloudVolume() },
				sky: { value: env },
			},
			vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
			fragmentShader: `varying vec3 dir; uniform sampler2D sky; uniform float time;
 ${cloudsGLSL}
 ${horizon}
 void main(){
 vec3 n=normalize(dir);
 vec2 uv=vec2(atan(n.z,n.x)*.159155+.5,asin(n.y)*.31831+.5);
 vec3 c=texture2D(sky,uv).rgb;
 float clouds=smoothstep(.33,1.25,c.r);
 c=mix(c*vec3(.49,.85,1.5),c*1.27,clouds);
 c=mix(vec3(.34,.55,.81),c*vec3(.78,.89,1.),smoothstep(-.02,.16,n.y));
 c=cover(c,n,time,0.);
 gl_FragColor=vec4(landscape(c,n,0.,0.),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
		}),
	);
	sky.frustumCulled = false;
	sky.renderOrder = 10;
	scene.add(sky);
	scene.environmentIntensity = 0.69;
	scene.add(new T.HemisphereLight(0xb5dbff, 0xd3c2a3, 0.78));
	scene.fog = new T.FogExp2(0x91abc5, 0.00176);
	const sun = new T.DirectionalLight(0xffe6c6, 3.68);
	sun.castShadow = true;
	Object.assign(sun.shadow.camera, {
		left: -52,
		right: 52,
		top: 52,
		bottom: -52,
		near: 1,
		far: 300,
	});
	sun.shadow.mapSize.setScalar(2048);
	sun.shadow.normalBias = 0.038;
	sun.shadow.bias = -0.00015;
	sun.shadow.autoUpdate = false;
	scene.add(sun, sun.target);
	return (pos: T.Vector3, q: number) => {
		const size = [1024, 1536, 2048][q];
		if (
			sun.target.position.distanceTo(pos) > 9 ||
			sun.shadow.mapSize.x !== size ||
			!sun.shadow.map
		) {
			if (sun.shadow.mapSize.x !== size) {
				sun.shadow.map?.dispose();
				sun.shadow.map = null;
				sun.shadow.mapSize.setScalar(size);
			}
			sun.target.position.copy(pos);
			sun.target.position.y = 0;
			sun.position.copy(sun.target.position).add(new T.Vector3(-79, 63, 36));
			sun.shadow.needsUpdate = true;
		}
	};
}
