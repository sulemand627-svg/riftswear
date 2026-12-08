import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  COMPRESSION_COLORS,
  LIGHTING_PRESETS,
  type CameraPresetId,
  type ColorId,
  type LightingPresetId,
  type SleeveType,
} from '../data/products';
import { buildCompressionShirtRig } from '../three/shirtGeometry';

interface ShirtWebGLCanvasProps {
  colorId: ColorId;
  sleeve: SleeveType;
  lightingPreset: LightingPresetId;
  cameraPreset: CameraPresetId;
  cameraResetNonce?: number;
  autoRotate: boolean;
  compact?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

// Pre-allocated math helpers outside render loop (zero per-frame GC)
const _targetColor = new THREE.Color();
const _targetCollar = new THREE.Color();
const _targetSeam = new THREE.Color();
const _targetSheen = new THREE.Color();
const _targetBg = new THREE.Color();
const _keyColor = new THREE.Color();
const _rimColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGround = new THREE.Color();
const _fillColor = new THREE.Color();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ShirtWebGLCanvas({
  colorId,
  sleeve,
  lightingPreset,
  cameraPreset,
  cameraResetNonce = 0,
  autoRotate,
  compact = false,
  reducedMotion = false,
  className = '',
}: ShirtWebGLCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextFailed, setContextFailed] = useState(false);

  // Sync latest React props into mutable ref so WebGL canvas NEVER tears down on state changes
  const stateRef = useRef({
    colorId,
    sleeve,
    lightingPreset,
    cameraPreset,
    autoRotate,
    reducedMotion,
    cameraLerpActive: false,
  });

  useEffect(() => {
    stateRef.current.colorId = colorId;
    stateRef.current.sleeve = sleeve;
    stateRef.current.lightingPreset = lightingPreset;
    stateRef.current.autoRotate = autoRotate;
    stateRef.current.reducedMotion = reducedMotion;
  }, [colorId, sleeve, lightingPreset, autoRotate, reducedMotion]);

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.cameraLerpActive = true;
  }, [cameraPreset, cameraResetNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(1, container.clientWidth);
    const initH = Math.max(1, container.clientHeight);
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextFailed(true);
    };
    const onContextRestored = () => {
      setContextFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const initLight =
      LIGHTING_PRESETS.find((l) => l.id === stateRef.current.lightingPreset) ??
      LIGHTING_PRESETS[0];
    scene.background = new THREE.Color(initLight.bgHex);
    scene.fog = new THREE.FogExp2(initLight.bgHex, 0.085);

    // Mandatory procedural studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Camera
    const camera = new THREE.PerspectiveCamera(compact ? 38 : 35, initW / initH, 0.1, 40);
    const startCam =
      CAMERA_PRESETS.find((c) => c.id === stateRef.current.cameraPreset) ??
      CAMERA_PRESETS[0];
    const distScale = compact ? 1.14 : 1.0;
    camera.position.set(
      startCam.position[0] * distScale,
      startCam.position[1],
      startCam.position[2] * distScale
    );

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...startCam.target);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = compact ? 1.9 : 1.35;
    controls.maxDistance = compact ? 4.6 : 5.2;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.autoRotateSpeed = 1.15;

    const onControlStart = () => {
      stateRef.current.cameraLerpActive = false;
    };
    controls.addEventListener('start', onControlStart);

    // Balanced 3-Point Studio Lighting Rig (warm key + cool hemi fill + gold/rim backlight)
    const hemiLight = new THREE.HemisphereLight(
      initLight.hemiSky,
      initLight.hemiGround,
      initLight.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      initLight.keyColor,
      initLight.keyIntensity
    );
    keyLight.position.set(2.8, 4.2, 3.1);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      initLight.rimColor,
      initLight.rimIntensity
    );
    rimLight.position.set(-2.6, 2.8, -3.2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(
      initLight.fillColor,
      initLight.fillIntensity
    );
    fillLight.position.set(-2.9, 1.2, 2.4);
    scene.add(fillLight);

    // Subtle atmospheric floor backdrop ring
    const floorGeo = new THREE.CircleGeometry(7.5, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#09090d'),
      roughness: 0.88,
      metalness: 0.1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.94;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Subtle instanced floating gold/chalk studio dust motes
    const moteCount = isSoftwareGl ? 18 : compact ? 28 : 54;
    const moteGeo = new THREE.SphereGeometry(0.011, 6, 6);
    const moteMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#e6c96e'),
      transparent: true,
      opacity: 0.42,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motes.frustumCulled = false;
    const moteSeeds = Array.from({ length: moteCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 1.15 + Math.random() * 1.9,
      y: -0.6 + Math.random() * 2.2,
      speed: 0.08 + Math.random() * 0.16,
      scale: 0.55 + Math.random() * 0.95,
    }));
    const dummy = new THREE.Object3D();
    moteSeeds.forEach((s, i) => {
      dummy.position.set(Math.cos(s.angle) * s.radius, s.y, Math.sin(s.angle) * s.radius);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      motes.setMatrixAt(i, dummy.matrix);
    });
    motes.instanceMatrix.needsUpdate = true;
    scene.add(motes);

    // Composite Multi-Part Sculpted Compression Shirt Rig
    const initColor =
      COMPRESSION_COLORS.find((c) => c.id === stateRef.current.colorId) ??
      COMPRESSION_COLORS[0];
    const rig = buildCompressionShirtRig(
      renderer.capabilities.getMaxAnisotropy(),
      initColor
    );
    scene.add(rig.root);

    let sleeveFactor = stateRef.current.sleeve === 'full' ? 1 : 0;
    const applySleeveScale = (f: number) => {
      const visible = f > 0.025;
      rig.fullSleeveLeft.visible = visible;
      rig.fullSleeveRight.visible = visible;
      const sx = THREE.MathUtils.lerp(0.86, 1, f);
      const sy = Math.max(0.01, f);
      rig.fullSleeveLeft.scale.set(sx, sy, sx);
      rig.fullSleeveRight.scale.set(sx, sy, sx);
      rig.halfCuffLeft.visible = f < 0.45;
      rig.halfCuffRight.visible = f < 0.45;
    };
    applySleeveScale(sleeveFactor);

    // Pre-warm shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp layout tracking
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // IntersectionObserver so off-screen WebGL stage pauses cleanly
    let inViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!document.hidden && inViewport) {
        const s = stateRef.current;
        if (!s.reducedMotion) {
          elapsed += dt;
        }

        // 1. Smoothly damp garment material to selected colorway
        const cData =
          COMPRESSION_COLORS.find((c) => c.id === s.colorId) ??
          COMPRESSION_COLORS[0];
        const colorLerp = 1 - Math.exp(-7.5 * dt);

        _targetColor.set(cData.pbrHex);
        _targetCollar.set(cData.pbrHex).multiplyScalar(0.9);
        _targetSeam.set(cData.seamHex);
        _targetSheen.set(cData.sheenHex);

        rig.fabricMaterial.color.lerp(_targetColor, colorLerp);
        rig.collarMaterial.color.lerp(_targetCollar, colorLerp);
        rig.seamMaterial.color.lerp(_targetSeam, colorLerp);
        rig.fabricMaterial.sheenColor.lerp(_targetSheen, colorLerp);
        rig.fabricMaterial.roughness = THREE.MathUtils.damp(
          rig.fabricMaterial.roughness,
          cData.roughness,
          6,
          dt
        );
        rig.fabricMaterial.sheen = THREE.MathUtils.damp(
          rig.fabricMaterial.sheen,
          cData.sheen,
          6,
          dt
        );

        // 2. Smoothly animate Half Sleeve <-> Full Sleeve geometry extension
        const sleeveTarget = s.sleeve === 'full' ? 1 : 0;
        sleeveFactor = THREE.MathUtils.damp(sleeveFactor, sleeveTarget, 8.5, dt);
        applySleeveScale(sleeveFactor);

        // 3. Smoothly damp 3-point lighting rig to active preset
        const lData =
          LIGHTING_PRESETS.find((l) => l.id === s.lightingPreset) ??
          LIGHTING_PRESETS[0];
        const lightLerp = 1 - Math.exp(-5.5 * dt);

        _keyColor.set(lData.keyColor);
        _rimColor.set(lData.rimColor);
        _hemiSky.set(lData.hemiSky);
        _hemiGround.set(lData.hemiGround);
        _fillColor.set(lData.fillColor);
        _targetBg.set(lData.bgHex);

        keyLight.color.lerp(_keyColor, lightLerp);
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, lData.keyIntensity, 5.5, dt);
        rimLight.color.lerp(_rimColor, lightLerp);
        rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, lData.rimIntensity, 5.5, dt);
        hemiLight.color.lerp(_hemiSky, lightLerp);
        hemiLight.groundColor.lerp(_hemiGround, lightLerp);
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, lData.hemiIntensity, 5.5, dt);
        fillLight.color.lerp(_fillColor, lightLerp);
        fillLight.intensity = THREE.MathUtils.damp(fillLight.intensity, lData.fillIntensity, 5.5, dt);

        if (scene.background instanceof THREE.Color) {
          scene.background.lerp(_targetBg, lightLerp);
        }
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.lerp(_targetBg, lightLerp);
        }

        // 4. Subtle levitation breathing of sculpted shirt above turntable pedestal
        if (!s.reducedMotion) {
          rig.shirtGroup.position.y = 0.22 + Math.sin(elapsed * 1.45) * 0.022;
          for (let i = 0; i < moteCount; i++) {
            const m = moteSeeds[i];
            const a = m.angle + elapsed * m.speed * 0.45;
            const my = ((m.y + elapsed * m.speed * 0.22 + 0.6) % 2.2) - 0.6;
            dummy.position.set(Math.cos(a) * m.radius, my, Math.sin(a) * m.radius);
            dummy.scale.setScalar(m.scale);
            dummy.updateMatrix();
            motes.setMatrixAt(i, dummy.matrix);
          }
          motes.instanceMatrix.needsUpdate = true;
        }

        // 5. Smooth camera preset transitions (canceled automatically on user drag)
        if (s.cameraLerpActive) {
          const preset =
            CAMERA_PRESETS.find((c) => c.id === s.cameraPreset) ??
            CAMERA_PRESETS[0];
          _camGoalPos.set(
            preset.position[0] * distScale,
            preset.position[1],
            preset.position[2] * distScale
          );
          _camGoalTarget.set(...preset.target);
          const camAlpha = 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(_camGoalPos, camAlpha);
          controls.target.lerp(_camGoalTarget, camAlpha);
          if (
            camera.position.distanceToSquared(_camGoalPos) < 0.0005 &&
            controls.target.distanceToSquared(_camGoalTarget) < 0.0005
          ) {
            s.cameraLerpActive = false;
          }
        }

        controls.autoRotate =
          s.autoRotate && !s.reducedMotion && !isSoftwareGl && !s.cameraLerpActive;
        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    // Immediate first frame draw
    controls.update();
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      io.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      rig.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [compact]);

  const fallbackColor =
    COMPRESSION_COLORS.find((c) => c.id === colorId) ?? COMPRESSION_COLORS[0];

  if (contextFailed) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center bg-[#0B0B0E] ${className}`}
      >
        <img
          src={fallbackColor.image}
          alt={`Rifts Wear ${fallbackColor.displayName} compression shirt`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain p-6"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={`Interactive 3D WebGL model of Rifts Wear ${fallbackColor.displayName} ${
        sleeve === 'full' ? 'Full Sleeve' : 'Half Sleeve'
      } compression shirt. Drag to orbit, scroll to zoom.`}
      className={`h-full w-full cursor-grab active:cursor-grabbing ${className}`}
    />
  );
}
