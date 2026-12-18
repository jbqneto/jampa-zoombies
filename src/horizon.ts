// Horizonte angular. O farol fica fora do terreno navegável, a quase 4 km.
// A direção e o tamanho aparente variam com a posição local do observador.
export const horizon = `
vec3 landscape(vec3 color,vec3 dir,float night,float pulse){
 color=mix(color,vec3(.039,.071,.091),night*.87*(1.-smoothstep(.0,.13,abs(dir.y))));
 vec3 target=vec3(2977.298,43.,2578.665)-cameraPosition;
 float d=length(target.xz);
 vec2 delta=normalize(dir.xz)-normalize(target.xz);
 float along=dot(delta,vec2(target.z,-target.x)/d);
 float y=dir.y*d+cameraPosition.y;
 float edge=28.+sin(along*53.)*2.+cos(along*170.)*1.1+.67*sin(along*750.);
 vec3 land=mix(vec3(.205,.277,.328),vec3(.031,.055,.064),night);
 if(abs(along)<.54&&dir.z>.14&&dir.x>0.){
 if(along<.024&&y<edge&&y> -980.){
 vec3 bluff=mix(vec3(.34,.266,.206),vec3(.13,.195,.162),smoothstep(edge-6.,edge-3.,y));
 color=mix(color,mix(bluff,land,.57+.43*night),.86*smoothstep(-.56,-.11,along));
 }
 float x=abs(along)*d;
 if(y>26.&&y<43.&&x<2.4+(y-26.)*.17)color=mix(color,vec3(.54),.38);
 float beacon=length(vec2(x,y-43.));
 color+=vec3(.71,.81,1.)*night*pulse*exp(-beacon*.11);
 }
 if(dir.z<-.38&&dir.x<-.09&&dir.y>-.25&&dir.y<.09){
 float a=atan(dir.x,dir.z)*34.;
 float h=.008+.047*pow(fract(sin(floor(a)*47.74)*4343.12),3.);
 if(dir.y<.008||(dir.y<h&&fract(a)<.74))color=mix(color,land,.57);
 }
 return color;
}
`;
