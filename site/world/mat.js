// 共有ユニフォームと、標準マテリアルへの共通パッチ（世界の点灯の波・機体の押しのけ）
import * as THREE from 'three';

export const COL = {
  dawn: new THREE.Color('#42584a'),
  bg: new THREE.Color('#0b100d'), fog: new THREE.Color('#222e27'),
  green: new THREE.Color('#7fd06f'), greenDeep: new THREE.Color('#5d9a52'), logo: new THREE.Color('#638a5b'),
  white: new THREE.Color('#e4e8e1'), grey: new THREE.Color('#9aa59a'), mid: new THREE.Color('#5a655c'),
  dark: new THREE.Color('#262e28'), ink: new THREE.Color('#141a16'),
};

export const U = {
  uTime: { value: 0 },
  uShip: { value: new THREE.Vector3(0, -99, 0) },
  uCam: { value: new THREE.Vector3(0, -99, 0) },
  uWave: { value: 0 },            // 点灯の波の半径
  uWaveC: { value: new THREE.Vector2() },
  uNight: { value: 0 },           // 0:通常 1:結末（波が来るまで暗い）
  uShipL: { value: 0 },           // 機体が周りを照らす強さ
  uGreen: { value: new THREE.Color('#8fe07d') },
};

export const PUSH = /* glsl */`
uniform vec3 uShip, uCam; uniform float uTime;
mat3 rotA(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.x*a.z-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.x*a.z+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
// 機体とカメラを結ぶ線分から物を押しのける。xyz=変位 w=強さ
vec4 pushOut(vec3 wp,float R,float str){
  vec3 ab=uCam-uShip; float h=clamp(dot(wp-uShip,ab)/max(dot(ab,ab),1e-3),0.,1.);
  vec3 d=wp-(uShip+ab*h); float l=length(d); float f=exp(-(l*l)/(R*R));
  return vec4(d/max(l,.001)*f*str,f);
}`;

// 任意の MeshStandard/Physical に、点灯の波とワールド座標を足す
export function patch(mat, o = {}) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uShipPos: U.uShip }, o.uniforms || {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWp;\n${o.vPars || ''}`)
      .replace('#include <beginnormal_vertex>', `${o.vPre || ''}\n#include <beginnormal_vertex>\n${o.vNormal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vBegin || ''}`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        vec4 _w=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          _w=instanceMatrix*_w;
        #endif
        vWp=(modelMatrix*_w).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWp; uniform vec3 uShipPos; uniform float uShipL,uWave,uNight${/uTime/.test(o.fPars || '') ? '' : ',uTime'}; uniform vec2 uWaveC; uniform vec3 uGreen;\n${o.fPars || ''}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${o.fColor || ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float _wd=distance(vWp.xz,uWaveC);
        float _lit=mix(1.,1.-smoothstep(uWave-16.,uWave,_wd),uNight);
        ${o.fEmis || ''}`)
      .replace('#include <opaque_fragment>', `
        ${o.self ? '' : `{ vec3 sl=(viewMatrix*vec4(uShipPos,1.)).xyz+vViewPosition; float d2=dot(sl,sl); float nl=max(0.,dot(normal,sl/sqrt(d2))*.8+.2); outgoingLight+=diffuseColor.rgb*vec3(.50,1.,.42)*uShipL*nl/(1.6+d2*.16)*exp(-d2*.0035); }`}
        float _k=mix(1.,mix(${o.dim || '.5'},${o.gain || '1.5'},_lit),uNight);
        float _rw=(_wd-uWave+3.)/3.2;
        outgoingLight=outgoingLight*_k+uGreen*exp(-_rw*_rw)*uNight*${o.ring || '.22'}*step(.5,uWave);
        ${o.fEnd || ''}
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'p' + (o.key || '') + (o.dim || '') + (o.gain || '') + (o.ring || '') + (o.self ? 's' : '');
  return mat;
}

export const std = (p, o) => patch(new THREE.MeshStandardMaterial(p), o);
export const phy = (p, o) => patch(new THREE.MeshPhysicalMaterial(p), o);

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const lin = (a, b, x) => clamp((x - a) / (b - a));
export const outCubic = (k) => 1 - Math.pow(1 - k, 3);
export const outBack = (k, s = 1.1) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
