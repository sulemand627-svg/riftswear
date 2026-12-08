import * as THREE from 'three';

export interface FabricTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface CompressionShirtRig {
  root: THREE.Group;
  shirtGroup: THREE.Group;
  pedestalGroup: THREE.Group;
  fabricMaterial: THREE.MeshPhysicalMaterial;
  collarMaterial: THREE.MeshPhysicalMaterial;
  seamMaterial: THREE.MeshStandardMaterial;
  goldMaterial: THREE.MeshPhysicalMaterial;
  fullSleeveLeft: THREE.Group;
  fullSleeveRight: THREE.Group;
  halfCuffLeft: THREE.Mesh;
  halfCuffRight: THREE.Mesh;
  dispose: () => void;
}

/**
 * Generates procedural micro-mesh athletic compression interlock textures
 * (albedo weave modulation, fine bump knit, and micro-roughness map).
 */
export function createFabricTextures(maxAnisotropy: number): FabricTextureBundle {
  const size = 256;

  // 1. Subtle albedo weave canvas (SRGBColorSpace)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  aCtx.fillStyle = '#f2f2f2';
  aCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 4) {
      const offset = (y % 4 === 0) ? 0 : 2;
      const v = 232 + Math.sin(x * 0.78) * 9 + Math.cos(y * 1.1) * 7;
      const c = Math.max(208, Math.min(255, Math.round(v)));
      aCtx.fillStyle = `rgb(${c},${c},${c})`;
      aCtx.fillRect((x + offset) % size, y, 2, 2);
    }
  }

  // 2. Micro-knit bump canvas (Linear / NoColorSpace)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const rowTone = y % 4 === 0 ? 158 : 102;
    bCtx.fillStyle = `rgb(${rowTone},${rowTone},${rowTone})`;
    bCtx.fillRect(0, y, size, 1);
    for (let x = 0; x < size; x += 4) {
      const ox = (y % 4 === 0) ? 0 : 2;
      bCtx.fillStyle = 'rgba(225,225,225,0.45)';
      bCtx.fillRect((x + ox) % size, y, 2, 1);
      bCtx.fillStyle = 'rgba(40,40,40,0.35)';
      bCtx.fillRect((x + ox + 2) % size, y + 1, 2, 1);
    }
  }

  // 3. Roughness variation canvas (Linear)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 4) {
    rCtx.fillStyle = y % 8 === 0 ? '#bdbdbd' : '#d6d6d6';
    rCtx.fillRect(0, y, size, 2);
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 11);
    tex.anisotropy = Math.min(maxAnisotropy, 8);
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  const map = configure(albedoCanvas, true);
  const bumpMap = configure(bumpCanvas, false);
  const roughnessMap = configure(roughCanvas, false);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Evaluates a soft radial contact shadow texture for grounding the turntable pedestal.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.30)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Smooth Gaussian helper for anatomical muscle relief sculpting.
 */
function gauss(val: number, center: number, width: number): number {
  const d = (val - center) / width;
  return Math.exp(-d * d);
}

/**
 * Computes an anatomical point on the sculpted compression torso surface.
 * v in [0, 1] maps from bottom hem (-0.72) to top collar/shoulder ridge (+0.80).
 * theta in [0, 2*PI], where theta = PI/2 is Front (+Z), -PI/2 is Back (-Z), 0 is +X, PI is -X.
 */
function sampleTorsoPoint(v: number, theta: number, out: THREE.Vector3): THREE.Vector3 {
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const absCos = Math.abs(cosT);

  // Subtle curved bottom hem + realistic front crew-neck scoop
  const bottomCurve = -0.022 * Math.max(0, sinT);
  const frontScoop = v > 0.82 ? -0.14 * Math.pow((v - 0.82) / 0.18, 1.45) * Math.pow(Math.max(0, sinT), 2.1) : 0;
  const backScoop = v > 0.86 ? -0.045 * Math.pow((v - 0.86) / 0.14, 1.4) * Math.pow(Math.max(0, -sinT), 2.0) : 0;
  const shoulderSlope = v > 0.78 ? -0.085 * ((v - 0.78) / 0.22) * Math.pow(absCos, 1.55) : 0;

  const y = -0.72 + v * 1.52 + bottomCurve * (1 - v) + frontScoop + backScoop + shoulderSlope;

  // Classic athletic V-taper width (X radius)
  let rx = 0.405;
  rx -= 0.052 * gauss(v, 0.24, 0.22); // Tapered waist
  rx += 0.024 * gauss(v, 0.0, 0.11); // Subtle hip seat at hem
  rx += 0.165 * gauss(v, 0.69, 0.23); // Broad lat & chest flare
  rx += 0.045 * gauss(v, 0.82, 0.10); // Shoulder girdle width

  // Smooth closure toward neck collar at the very top (v > 0.86)
  if (v > 0.84) {
    const t = THREE.MathUtils.smoothstep(v, 0.84, 1.0);
    rx = THREE.MathUtils.lerp(rx, 0.215, t);
  }

  // Front-to-back chest/torso depth (Z radius)
  let rz = 0.255;
  rz -= 0.032 * gauss(v, 0.24, 0.21); // Tight midsection
  rz += 0.088 * gauss(v, 0.68, 0.20); // Deep ribcage & chest
  if (v > 0.84) {
    const t = THREE.MathUtils.smoothstep(v, 0.84, 1.0);
    rz = THREE.MathUtils.lerp(rz, 0.195, t);
  }

  // Squircle-blended cross section for natural athletic chest breadth
  const boxiness = 0.12 * gauss(v, 0.62, 0.28);
  const superCos = Math.sign(cosT) * Math.pow(Math.abs(cosT), 1 - boxiness);
  const superSin = Math.sign(sinT) * Math.pow(Math.abs(sinT), 1 - boxiness);

  let x = rx * superCos;
  let z = rz * superSin;

  // --- Front anatomical relief (sinT > 0) ---
  if (sinT > 0.05) {
    const frontMask = Math.pow(sinT, 1.4);

    // Sculpted bilateral pectorals
    const pecLeft = gauss(cosT, 0.42, 0.28) * gauss(v, 0.70, 0.105);
    const pecRight = gauss(cosT, -0.42, 0.28) * gauss(v, 0.70, 0.105);
    const sternumValley = gauss(cosT, 0, 0.12) * gauss(v, 0.69, 0.12);
    z += (0.046 * (pecLeft + pecRight) - 0.022 * sternumValley) * frontMask;

    // Subtle six-pack abdominal relief
    const abCols = gauss(cosT, 0.16, 0.11) + gauss(cosT, -0.16, 0.11);
    const abRow1 = gauss(v, 0.48, 0.055);
    const abRow2 = gauss(v, 0.35, 0.055);
    const abRow3 = gauss(v, 0.22, 0.058);
    const lineaAlba = gauss(cosT, 0, 0.055) * gauss(v, 0.36, 0.22);
    z += (0.015 * abCols * (abRow1 + abRow2 + 0.85 * abRow3) - 0.008 * lineaAlba) * frontMask;

    // Subtle oblique taper on flanks
    const oblique = (gauss(cosT, 0.68, 0.16) + gauss(cosT, -0.68, 0.16)) * gauss(v, 0.32, 0.16);
    x += Math.sign(cosT) * 0.01 * oblique;
  }

  // --- Back anatomical relief (sinT < 0) ---
  if (sinT < -0.05) {
    const backMask = Math.pow(-sinT, 1.35);
    // Scapulae / upper back traps
    const trapL = gauss(cosT, 0.36, 0.26) * gauss(v, 0.74, 0.13);
    const trapR = gauss(cosT, -0.36, 0.26) * gauss(v, 0.74, 0.13);
    // Dorsal spine furrow
    const spine = gauss(cosT, 0, 0.10) * gauss(v, 0.50, 0.34);
    // Lower back erectors
    const erectors = (gauss(cosT, 0.22, 0.15) + gauss(cosT, -0.22, 0.15)) * gauss(v, 0.26, 0.15);
    z -= (0.036 * (trapL + trapR) + 0.016 * erectors - 0.022 * spine) * backMask;
  }

  // Subtle realistic vertical tension micro-folds near waist/armpit
  const sideFold = Math.sin(theta * 14 + v * 8) * 0.0022 * gauss(absCos, 0.9, 0.22);
  x += Math.sign(cosT) * sideFold;

  return out.set(x, y, z);
}

function buildTorsoGeometry(): THREE.BufferGeometry {
  const radialSegs = 72;
  const heightSegs = 54;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const tmp = new THREE.Vector3();

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;
      sampleTorsoPoint(v, theta, tmp);
      positions.push(tmp.x, tmp.y, tmp.z);
      uvs.push(u * 2.0, v * 1.45);
    }
  }

  const stride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = (iy + 1) * stride + ix;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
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
 * Builds the contoured crew-neck ribbed collar ring around v = 0.992.
 */
function buildCollarGeometry(): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const segs = 64;
  for (let i = 0; i < segs; i++) {
    const theta = (i / segs) * Math.PI * 2;
    const p = sampleTorsoPoint(0.995, theta, new THREE.Vector3());
    p.y += 0.012;
    points.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(points, true);
  return new THREE.TubeGeometry(curve, 72, 0.029, 14, true);
}

/**
 * Builds the reinforced bottom cover-stitch hem ring at v = 0.004.
 */
function buildBottomHemGeometry(): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const segs = 64;
  for (let i = 0; i < segs; i++) {
    const theta = (i / segs) * Math.PI * 2;
    points.push(sampleTorsoPoint(0.005, theta, new THREE.Vector3()));
  }
  const curve = new THREE.CatmullRomCurve3(points, true);
  return new THREE.TubeGeometry(curve, 72, 0.014, 10, true);
}

/**
 * Builds an anatomical upper sleeve (deltoid cap -> mid bicep) as a sculpted parametric tube.
 * side = 1 for right (+X), -1 for left (-X).
 */
function buildUpperSleeveGeometry(side: 1 | -1): THREE.BufferGeometry {
  const radialSegs = 38;
  const lenSegs = 26;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lenSegs; i++) {
    const t = i / lenSegs; // 0 = shoulder socket, 1 = mid-bicep cuff
    // Centerline curves smoothly out from shoulder and angles downward like a relaxed athletic arm
    const cx = side * (0.43 + t * 0.36);
    const cy = 0.56 - Math.pow(t, 1.25) * 0.44;
    const cz = -0.01 + Math.sin(t * Math.PI) * 0.025;

    // Local tangent & angle tilt
    const angle = side * (0.62 + t * 0.58);
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);

    // Sculpted deltoid cap fullness transitioning to tight bicep cuff
    let rVert = 0.245 * (1 - t * 0.38) + 0.042 * gauss(t, 0.28, 0.22);
    let rDepth = 0.22 * (1 - t * 0.36) + 0.036 * gauss(t, 0.32, 0.24);
    if (t > 0.72) {
      const bt = (t - 0.72) / 0.28;
      rVert -= 0.016 * bt;
      rDepth -= 0.014 * bt;
    }

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const phi = u * Math.PI * 2;
      const cp = Math.cos(phi); // vertical in arm local frame
      const sp = Math.sin(phi); // front/back (+Z / -Z)

      // Subtle bicep/tricep rounding
      const bicepBump = 0.014 * gauss(t, 0.64, 0.24) * Math.max(0, sp);
      const deltCap = 0.026 * gauss(t, 0.24, 0.18) * Math.max(0, cp);

      const localUp = (rVert + deltCap) * cp;
      const localZ = (rDepth + bicepBump) * sp;

      const x = cx + localUp * sinA;
      const y = cy + localUp * cosA;
      const z = cz + localZ;

      positions.push(x, y, z);
      uvs.push(u * 1.1, t * 0.9);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < lenSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      if (side === 1) {
        indices.push(a, b, c);
        indices.push(b, d, c);
      } else {
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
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
 * Builds the lower forearm compression sleeve extension (for Full Sleeve mode).
 * Anchored cleanly at origin (0,0,0) so scaling from elbow feels natural and seamless.
 */
function buildLowerForearmGeometry(side: 1 | -1): THREE.BufferGeometry {
  const radialSegs = 34;
  const lenSegs = 28;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lenSegs; i++) {
    const t = i / lenSegs; // 0 = mid-bicep overlap, 1 = wrist cuff
    const cx = side * (t * 0.17);
    const cy = -t * 0.78;
    const cz = Math.sin(t * Math.PI * 0.72) * 0.055;

    // Slight forearm muscle flare below elbow, then tight athletic wrist taper
    const rx = THREE.MathUtils.lerp(0.146, 0.084, t) + 0.017 * gauss(t, 0.34, 0.22);
    const rz = THREE.MathUtils.lerp(0.142, 0.078, t) + 0.016 * gauss(t, 0.34, 0.22);

    const tilt = side * THREE.MathUtils.lerp(0.32, 0.14, t);
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const phi = u * Math.PI * 2;
      const lx = rx * Math.cos(phi);
      const lz = rz * Math.sin(phi);

      const x = cx + lx * cosT;
      const y = cy - lx * sinT;
      const z = cz + lz;

      positions.push(x, y, z);
      uvs.push(u * 0.85, t * 1.15);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < lenSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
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
 * Builds raised tonal flatlock raglan seam curves tracing from collar diagonally toward armpit,
 * plus side-rib compression contour seams.
 */
function buildFlatlockSeamGeometries(): THREE.BufferGeometry[] {
  const geos: THREE.BufferGeometry[] = [];
  const createSeam = (samples: [number, number][], radius = 0.0085) => {
    const pts = samples.map(([v, theta]) => {
      const p = sampleTorsoPoint(v, theta, new THREE.Vector3());
      const radial = new THREE.Vector3(p.x, 0, p.z).normalize();
      p.addScaledVector(radial, 0.004);
      return p;
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 28, radius, 6, false);
  };

  // Front right & left raglan diagonal seams
  geos.push(
    createSeam([
      [0.95, 1.04],
      [0.82, 0.72],
      [0.68, 0.44],
      [0.52, 0.24],
    ])
  );
  geos.push(
    createSeam([
      [0.95, Math.PI - 1.04],
      [0.82, Math.PI - 0.72],
      [0.68, Math.PI - 0.44],
      [0.52, Math.PI - 0.24],
    ])
  );

  // Back right & left raglan diagonal seams
  geos.push(
    createSeam([
      [0.96, -1.02],
      [0.83, -0.68],
      [0.68, -0.40],
      [0.52, -0.22],
    ])
  );
  geos.push(
    createSeam([
      [0.96, -Math.PI + 1.02],
      [0.83, -Math.PI + 0.68],
      [0.68, -Math.PI + 0.40],
      [0.52, -Math.PI + 0.22],
    ])
  );

  // Sculpted side-rib compression panel seams (front-flank curves)
  geos.push(
    createSeam(
      [
        [0.54, 0.26],
        [0.38, 0.34],
        [0.20, 0.28],
        [0.02, 0.22],
      ],
      0.007
    )
  );
  geos.push(
    createSeam(
      [
        [0.54, Math.PI - 0.26],
        [0.38, Math.PI - 0.34],
        [0.20, Math.PI - 0.28],
        [0.02, Math.PI - 0.22],
      ],
      0.007
    )
  );

  // Subtle center spine seam on the back
  geos.push(
    createSeam(
      [
        [0.95, -Math.PI / 2],
        [0.72, -Math.PI / 2],
        [0.45, -Math.PI / 2],
        [0.04, -Math.PI / 2],
      ],
      0.0065
    )
  );

  return geos;
}

/**
 * Assembles the complete composite multi-part Rifts Wear Pro Compression Shirt + Studio Pedestal.
 */
export function buildCompressionShirtRig(
  maxAnisotropy: number,
  initialColor: { pbrHex: string; seamHex: string; sheenHex: string; roughness: number; sheen: number }
): CompressionShirtRig {
  const disposables: { dispose: () => void }[] = [];
  const textures = createFabricTextures(maxAnisotropy);
  disposables.push(textures);

  // Main technical compression interlock fabric (MeshPhysicalMaterial with fabric sheen)
  const fabricMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialColor.pbrHex),
    map: textures.map,
    bumpMap: textures.bumpMap,
    bumpScale: 0.008,
    roughnessMap: textures.roughnessMap,
    roughness: initialColor.roughness,
    metalness: 0.04,
    sheen: initialColor.sheen,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(initialColor.sheenHex),
    side: THREE.DoubleSide,
  });
  disposables.push(fabricMaterial);

  // Ribbed collar & cuff material (higher roughness delta for authentic contrast)
  const collarMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialColor.pbrHex).multiplyScalar(0.92),
    bumpMap: textures.bumpMap,
    bumpScale: 0.014,
    roughness: Math.min(0.96, initialColor.roughness + 0.16),
    metalness: 0.02,
    sheen: 0.25,
    sheenRoughness: 0.8,
  });
  disposables.push(collarMaterial);

  // Tonal flatlock seam stitching material
  const seamMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialColor.seamHex),
    roughness: 0.42,
    metalness: 0.14,
  });
  disposables.push(seamMaterial);

  // Darkened inner lining inside neck opening
  const innerNeckMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#09090b'),
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.BackSide,
  });
  disposables.push(innerNeckMat);

  // Brushed metallic gold accent (chest crest bar, rear locker loop, pedestal ring)
  const goldMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d8b448'),
    metalness: 0.94,
    roughness: 0.19,
    anisotropy: 0.78,
    clearcoat: 0.25,
    clearcoatRoughness: 0.22,
  });
  disposables.push(goldMaterial);

  const root = new THREE.Group();
  const shirtGroup = new THREE.Group();
  shirtGroup.position.set(0, 0.22, 0);
  root.add(shirtGroup);

  // 1. Primary Sculpted Torso
  const torsoGeo = buildTorsoGeometry();
  disposables.push(torsoGeo);
  const torsoMesh = new THREE.Mesh(torsoGeo, fabricMaterial);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  shirtGroup.add(torsoMesh);

  // 2. Dark interior neck lining shell
  const innerNeckGeo = new THREE.CylinderGeometry(0.195, 0.28, 0.34, 36, 1, true);
  disposables.push(innerNeckGeo);
  const innerNeckMesh = new THREE.Mesh(innerNeckGeo, innerNeckMat);
  innerNeckMesh.position.set(0, 0.62, -0.01);
  shirtGroup.add(innerNeckMesh);

  // 3. Ribbed Crew-Neck Collar
  const collarGeo = buildCollarGeometry();
  disposables.push(collarGeo);
  const collarMesh = new THREE.Mesh(collarGeo, collarMaterial);
  collarMesh.castShadow = true;
  shirtGroup.add(collarMesh);

  // 4. Reinforced Bottom Hem Ring
  const hemGeo = buildBottomHemGeometry();
  disposables.push(hemGeo);
  const hemMesh = new THREE.Mesh(hemGeo, collarMaterial);
  shirtGroup.add(hemMesh);

  // 5. Left & Right Upper Raglan Sleeves (Half Sleeve silhouette)
  const upperRightGeo = buildUpperSleeveGeometry(1);
  const upperLeftGeo = buildUpperSleeveGeometry(-1);
  disposables.push(upperRightGeo, upperLeftGeo);

  const upperRightMesh = new THREE.Mesh(upperRightGeo, fabricMaterial);
  upperRightMesh.castShadow = true;
  upperRightMesh.receiveShadow = true;
  shirtGroup.add(upperRightMesh);

  const upperLeftMesh = new THREE.Mesh(upperLeftGeo, fabricMaterial);
  upperLeftMesh.castShadow = true;
  upperLeftMesh.receiveShadow = true;
  shirtGroup.add(upperLeftMesh);

  // Half-sleeve bicep hem cuff bands
  const halfCuffGeo = new THREE.TorusGeometry(0.146, 0.014, 10, 36);
  disposables.push(halfCuffGeo);

  const halfCuffRight = new THREE.Mesh(halfCuffGeo, collarMaterial);
  halfCuffRight.position.set(0.77, 0.13, 0.0);
  halfCuffRight.rotation.set(Math.PI / 2, 0.36, 0);
  shirtGroup.add(halfCuffRight);

  const halfCuffLeft = new THREE.Mesh(halfCuffGeo, collarMaterial);
  halfCuffLeft.position.set(-0.77, 0.13, 0.0);
  halfCuffLeft.rotation.set(Math.PI / 2, -0.36, 0);
  shirtGroup.add(halfCuffLeft);

  // 6. Articulated Full-Sleeve Forearm Extensions + Ribbed Wrist Cuffs (with gold stitch ring)
  const fullSleeveRight = new THREE.Group();
  fullSleeveRight.position.set(0.76, 0.15, 0.0);
  const forearmRightGeo = buildLowerForearmGeometry(1);
  disposables.push(forearmRightGeo);
  const forearmRightMesh = new THREE.Mesh(forearmRightGeo, fabricMaterial);
  forearmRightMesh.castShadow = true;
  forearmRightMesh.receiveShadow = true;
  fullSleeveRight.add(forearmRightMesh);

  const wristCuffGeo = new THREE.TorusGeometry(0.084, 0.013, 10, 30);
  const wristGoldGeo = new THREE.TorusGeometry(0.088, 0.004, 8, 30);
  disposables.push(wristCuffGeo, wristGoldGeo);

  const wristRight = new THREE.Mesh(wristCuffGeo, collarMaterial);
  wristRight.position.set(0.17, -0.77, 0.04);
  wristRight.rotation.set(Math.PI / 2, 0.14, 0);
  fullSleeveRight.add(wristRight);

  const wristGoldRight = new THREE.Mesh(wristGoldGeo, goldMaterial);
  wristGoldRight.position.set(0.167, -0.742, 0.042);
  wristGoldRight.rotation.set(Math.PI / 2, 0.14, 0);
  fullSleeveRight.add(wristGoldRight);
  shirtGroup.add(fullSleeveRight);

  const fullSleeveLeft = new THREE.Group();
  fullSleeveLeft.position.set(-0.76, 0.15, 0.0);
  const forearmLeftGeo = buildLowerForearmGeometry(-1);
  disposables.push(forearmLeftGeo);
  const forearmLeftMesh = new THREE.Mesh(forearmLeftGeo, fabricMaterial);
  forearmLeftMesh.castShadow = true;
  forearmLeftMesh.receiveShadow = true;
  fullSleeveLeft.add(forearmLeftMesh);

  const wristLeft = new THREE.Mesh(wristCuffGeo, collarMaterial);
  wristLeft.position.set(-0.17, -0.77, 0.04);
  wristLeft.rotation.set(Math.PI / 2, -0.14, 0);
  fullSleeveLeft.add(wristLeft);

  const wristGoldLeft = new THREE.Mesh(wristGoldGeo, goldMaterial);
  wristGoldLeft.position.set(-0.167, -0.742, 0.042);
  wristGoldLeft.rotation.set(Math.PI / 2, -0.14, 0);
  fullSleeveLeft.add(wristGoldLeft);
  shirtGroup.add(fullSleeveLeft);

  // 7. Flatlock Raglan & Compression Panel Seams
  const seamGeos = buildFlatlockSeamGeometries();
  seamGeos.forEach((geo) => {
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, seamMaterial);
    shirtGroup.add(mesh);
  });

  // 8. Minimalist Brushed Gold Chest Emblem & Rear Neck Tab
  const crestGeo = new THREE.BoxGeometry(0.11, 0.018, 0.012);
  const crestSubGeo = new THREE.BoxGeometry(0.064, 0.011, 0.012);
  const rearTabGeo = new THREE.BoxGeometry(0.085, 0.016, 0.012);
  disposables.push(crestGeo, crestSubGeo, rearTabGeo);

  const chestPos = sampleTorsoPoint(0.73, Math.PI * 0.36, new THREE.Vector3());
  const crestGroup = new THREE.Group();
  crestGroup.position.copy(chestPos).add(new THREE.Vector3(0.008, 0, 0.011));
  crestGroup.rotation.set(-0.08, 0.32, 0);
  const crestBar1 = new THREE.Mesh(crestGeo, goldMaterial);
  const crestBar2 = new THREE.Mesh(crestSubGeo, goldMaterial);
  crestBar2.position.set(-0.022, -0.022, 0);
  crestGroup.add(crestBar1, crestBar2);
  shirtGroup.add(crestGroup);

  const rearPos = sampleTorsoPoint(0.90, -Math.PI / 2, new THREE.Vector3());
  const rearTab = new THREE.Mesh(rearTabGeo, goldMaterial);
  rearTab.position.copy(rearPos).add(new THREE.Vector3(0, 0, -0.008));
  shirtGroup.add(rearTab);

  // 9. Grounded Matte Obsidian & Brushed Gold Turntable Pedestal
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.set(0, -0.82, 0);
  root.add(pedestalGroup);

  const pedBaseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#101015'),
    roughness: 0.62,
    metalness: 0.24,
  });
  const pedTopMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#16161c'),
    roughness: 0.34,
    metalness: 0.42,
  });
  disposables.push(pedBaseMat, pedTopMat);

  const pedBaseGeo = new THREE.CylinderGeometry(0.96, 1.06, 0.11, 64);
  const pedTopGeo = new THREE.CylinderGeometry(0.90, 0.94, 0.028, 64);
  const pedRingGeo = new THREE.TorusGeometry(0.935, 0.011, 12, 72);
  disposables.push(pedBaseGeo, pedTopGeo, pedRingGeo);

  const pedBase = new THREE.Mesh(pedBaseGeo, pedBaseMat);
  pedBase.position.y = -0.055;
  pedBase.receiveShadow = true;
  pedestalGroup.add(pedBase);

  const pedTop = new THREE.Mesh(pedTopGeo, pedTopMat);
  pedTop.position.y = 0.014;
  pedTop.receiveShadow = true;
  pedestalGroup.add(pedTop);

  const pedRing = new THREE.Mesh(pedRingGeo, goldMaterial);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = 0.022;
  pedestalGroup.add(pedRing);

  // Soft radial contact shadow directly beneath shirt on pedestal top
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(1.55, 1.55);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  disposables.push(shadowTex, shadowGeo, shadowMat);

  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.032; // >= 0.02 offset above pedBase to avoid Z-fighting
  pedestalGroup.add(contactShadow);

  return {
    root,
    shirtGroup,
    pedestalGroup,
    fabricMaterial,
    collarMaterial,
    seamMaterial,
    goldMaterial,
    fullSleeveLeft,
    fullSleeveRight,
    halfCuffLeft,
    halfCuffRight,
    dispose: () => {
      disposables.forEach((item) => item.dispose());
    },
  };
}
