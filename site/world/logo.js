// 会社のロゴの立体。最初の広間と、最後の広場で同じ形を使う
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { LOGO_PATH, LOGO_VIEWBOX } from './logo-path.js';
let G = null; export function logoGeo() { // 幅30、下端が原点
  if (G) return G;
  const shapes = new SVGLoader().parse(`<svg><path fill-rule="evenodd" d="${LOGO_PATH}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p)); const k = 30 / LOGO_VIEWBOX[0];
  const lg = new THREE.ExtrudeGeometry(shapes, { depth: 26, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.5, bevelOffset: -1.5, bevelSegments: 4, curveSegments: 16 }); lg.translate(-LOGO_VIEWBOX[0] / 2, -LOGO_VIEWBOX[1], -13); lg.scale(k, -k, k); { const ix = lg.index, p = lg.attributes; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } else for (const n in p) { const at = p[n], s = at.itemSize, A = at.array; for (let i = 0; i < at.count; i += 3) for (let j = 0; j < s; j++) { const q = A[i * s + j]; A[i * s + j] = A[(i + 1) * s + j]; A[(i + 1) * s + j] = q; } } lg.computeVertexNormals(); }
  return (G = lg);
}
