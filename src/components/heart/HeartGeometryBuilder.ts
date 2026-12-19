import * as THREE from 'three';

export interface ChamberShapeParams {
  rx: number;
  ry: number;
  rz: number;
  /** Thickness of myocardial wall for solid cutaway view */
  wallThickness: number;
  /** Taper toward lower pole (apex) 0..1 */
  apexTaper?: number;
  /** Horizontal X shift toward apex */
  apexShiftX?: number;
  /** Forward Z shift toward apex */
  apexShiftZ?: number;
  /** Flatten septal side: -1 flattens -X side (LV), +1 flattens +X side (RV) */
  septalFlattenSide?: -1 | 1 | 0;
  /** Bulge outflow upward/forward (useful for RV conus arteriosus) */
  outflowShiftX?: number;
  outflowShiftZ?: number;
  /** Angular arc to keep in cutaway mode (radians, 0 = +X, PI/2 = +Z front) */
  cutStart?: number;
  cutEnd?: number;
  uSegs?: number;
  vSegs?: number;
}

function evalChamberPoint(
  u: number,
  v: number, // 0 (top) .. PI (bottom)
  scale: number,
  p: ChamberShapeParams,
  target: THREE.Vector3
): THREE.Vector3 {
  const sinV = Math.sin(v);
  const cosV = Math.cos(v); // +1 top, -1 bottom
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);

  const rx = Math.max(0.06, p.rx * scale);
  const ry = Math.max(0.08, p.ry * scale);
  const rz = Math.max(0.06, p.rz * scale);

  let x = cosU * sinV * rx;
  let z = sinU * sinV * rz;
  const y = cosV * ry;

  // Organic asymmetric tapering toward cardiac apex (lower half)
  if (cosV < 0 && p.apexTaper) {
    const t = Math.abs(cosV);
    const taper = 1 - p.apexTaper * Math.pow(t, 1.3);
    x *= taper;
    z *= taper;
    if (p.apexShiftX) x += p.apexShiftX * Math.pow(t, 1.35);
    if (p.apexShiftZ) z += p.apexShiftZ * Math.pow(t, 1.35);
  }

  // Subtle outflow shift on upper pole (e.g. RV conus)
  if (cosV > 0.25) {
    const tTop = (cosV - 0.25) / 0.75;
    if (p.outflowShiftX) x += p.outflowShiftX * tTop * tTop;
    if (p.outflowShiftZ) z += p.outflowShiftZ * tTop * tTop;
  }

  // Flatten septal face so RV and LV nestle cleanly together
  if (p.septalFlattenSide === -1 && x < 0) {
    x *= 0.62;
  } else if (p.septalFlattenSide === 1 && x > 0) {
    x *= 0.68;
  }

  // Slight organic surface undulation so it reads as living muscle
  const organic =
    1 + 0.03 * Math.sin(u * 3 + v * 2) + 0.02 * Math.cos(u * 2 - v * 3);
  x *= organic;
  z *= organic;

  return target.set(x, y, z);
}

/**
 * Builds a closed solid 3D chamber geometry (external view).
 */
export function createExternalChamberGeometry(
  params: ChamberShapeParams
): THREE.BufferGeometry {
  const uSegs = params.uSegs ?? 44;
  const vSegs = params.vSegs ?? 32;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const tmp = new THREE.Vector3();

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = (iv / vSegs) * Math.PI;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = (iu / uSegs) * Math.PI * 2;
      evalChamberPoint(u, v, 1.0, params, tmp);
      positions.push(tmp.x, tmp.y, tmp.z);
      uvs.push(iu / uSegs, iv / vSegs);
    }
  }

  const row = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = (iv + 1) * row + iu;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a watertight, thick-walled 3D cutaway chamber geometry (internal view),
 * with outer epicardial wall, inner endocardial cavity, and solid stitched cut rims.
 */
export function createThickCutawayChamberGeometry(
  params: ChamberShapeParams
): THREE.BufferGeometry {
  const uSegs = params.uSegs ?? 34;
  const vSegs = params.vSegs ?? 28;
  // Default cutaway removes front +Z arc (PI*0.12 .. PI*0.88), keeping posterior/lateral solid arc
  const uStart = params.cutStart ?? Math.PI * 0.88;
  const uEnd = params.cutEnd ?? Math.PI * 2.12;
  const vStart = 0.08;
  const vEnd = Math.PI - 0.08;

  const minR = Math.min(params.rx, params.rz);
  const innerScale = Math.max(0.45, 1 - params.wallThickness / minR);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const tmp = new THREE.Vector3();

  const row = uSegs + 1;
  const outerCount = (vSegs + 1) * row;

  // 1. Outer wall vertices
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = vStart + (iv / vSegs) * (vEnd - vStart);
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = uStart + (iu / uSegs) * (uEnd - uStart);
      evalChamberPoint(u, v, 1.0, params, tmp);
      positions.push(tmp.x, tmp.y, tmp.z);
      uvs.push(iu / uSegs, iv / vSegs);
    }
  }

  // 2. Inner cavity vertices
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = vStart + (iv / vSegs) * (vEnd - vStart);
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = uStart + (iu / uSegs) * (uEnd - uStart);
      evalChamberPoint(u, v, innerScale, params, tmp);
      positions.push(tmp.x, tmp.y, tmp.z);
      uvs.push(iu / uSegs, iv / vSegs);
    }
  }

  // Outer surface triangles (outward normals)
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = (iv + 1) * row + iu;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // Inner surface triangles (inward normals facing cavity)
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = outerCount + iv * row + iu;
      const b = a + 1;
      const c = outerCount + (iv + 1) * row + iu;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // Helper to stitch cut rims cleanly as solid thickness faces
  // Winding (a, b, c) produces normal (b - a) x (c - a)
  const addQuad = (a: number, b: number, c: number, d: number) => {
    indices.push(a, b, c);
    indices.push(b, d, c);
  };

  // Left cut rim (iu = 0, outward normal points -u): (+v) x (-r)
  for (let iv = 0; iv < vSegs; iv++) {
    const o0 = iv * row;
    const o1 = (iv + 1) * row;
    const i0 = outerCount + o0;
    const i1 = outerCount + o1;
    addQuad(o0, o1, i0, i1);
  }

  // Right cut rim (iu = uSegs, outward normal points +u): (-v) x (-r)
  for (let iv = 0; iv < vSegs; iv++) {
    const o0 = iv * row + uSegs;
    const o1 = (iv + 1) * row + uSegs;
    const i0 = outerCount + o0;
    const i1 = outerCount + o1;
    addQuad(o1, o0, i1, i0);
  }

  // Top orifice rim (iv = 0, outward normal points -v / +Y): (-r) x (+u)
  for (let iu = 0; iu < uSegs; iu++) {
    const o0 = iu;
    const o1 = iu + 1;
    const i0 = outerCount + o0;
    const i1 = outerCount + o1;
    addQuad(o0, i0, o1, i1);
  }

  // Bottom rim (iv = vSegs, outward normal points +v / -Y): (+u) x (-r)
  for (let iu = 0; iu < uSegs; iu++) {
    const o0 = vSegs * row + iu;
    const o1 = o0 + 1;
    const i0 = outerCount + o0;
    const i1 = outerCount + o1;
    addQuad(o0, o1, i0, i1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an anatomical 3D lung lobe geometry (tapered apex, broader concave base).
 */
export function createLungGeometry(side: 'left' | 'right'): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 28, 24);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const sign = side === 'left' ? 1 : -1;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Narrow top apex, broader base, concave medial cardiac notch
    const yNorm = v.y; // -1..1
    const apexFactor = yNorm > 0 ? 1 - 0.52 * Math.pow(yNorm, 1.4) : 1 + 0.12 * Math.abs(yNorm);

    let x = v.x * 0.42 * apexFactor;
    let y = v.y * 0.72;
    let z = v.z * 0.46 * apexFactor;

    // Slightly flatten bottom diaphragmatic base
    if (y < -0.5) {
      y = -0.5 + (y + 0.5) * 0.35;
    }

    // Cardiac notch indentation on medial side facing heart
    if (x * sign < 0) {
      x *= 0.68;
      if (side === 'left' && y < 0.1) {
        x += 0.08;
      }
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}
