"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export interface HeroCursorRevealProps {
  /** Base foreground image (e.g. cutout portrait) */
  mainImage: string;
  /** Image revealed along the cursor hover trail */
  revealImage: string;
  /** Seamless noise texture used to warp the cursor trail & burn edge */
  noiseImage: string;
  /** Aspect ratio of the subject images (width / height) */
  subjectAspect?: number;
  /** Background color */
  backgroundColor?: string;
  /** Animated contour line color */
  lineColor?: string;
  /** Burn/trail glow accent color */
  accentColor?: string;
  /** Optional wrapper className */
  className?: string;
  /** Whether to render the internal WebGL contour backdrop */
  showBackdrop?: boolean;
  /** Optional overlay content (headings, CTAs, etc.) */
  children?: React.ReactNode;
}

const DEG = Math.PI / 180;
const BACKDROP_Z = -3;
const STATIC_POSE = { x: 0.3, y: 0.1 };

const DEFAULT_PARAMS = {
  cameraZ: 6.5,
  subjectScale: 1.0,
  subjectX: 0,
  subjectY: 0.0,
  subjectParallax: 0.012,
  subjectParallaxScale: 0.008,
  subjectTilt: 0.04,
  subjectYaw: 0.08,
  riseDistance: 0,
  riseDuration: 2.0,
  trailRadius: 0.58,
  trailIdleScale: 0.31,
  trailTaper: 1.85,
  trailTaperIdle: 1.6,
  trailTaperFast: 1.25,
  trailLength: 0.68,
  revealThreshold: 0.24,
  revealEdge: 0.16,
  revealWarp: 0.14,
  revealWarpScale: 1.4,
  revealSpeed: 1.25,
  pointerLerp: 0.17,
  pacePeak: 0.028,
  paceAttack: 0.1,
  paceRelease: 0.19,
  paceThreshold: 0.05,
  paceRamp: 0.14,
  sweepWarp: 0.86,
  sweepLength: 0.67,
  sweepRadius: 0.33,
  bgLineScale: 3.8,
  bgLineCount: 2.5,
  bgLineThickness: 1.4,
  bgLineOpacity: 0.85,
  bgWaveAmount: 0.37,
  bgWaveSpeed: 1.66,
  bgRevealLightness: 0.62,
  bgRevealLightnessAlt: 0.44,
  bgRevealOpacity: 1,
  introDuration: 3.6,
  burnStart: 0.12,
  burnSoftness: 0.02,
  burnGlow: 0,
};

const swing = (v: number, ampDeg: number, curve: number) => {
  const amp = ampDeg * DEG;
  if (curve < 1e-3) return amp * v;
  return (amp * Math.tanh(curve * v)) / Math.tanh(curve);
};

const revealTrailFunction = (
  name: string,
  trail: string,
  boundsMin: string,
  boundsMax: string,
  pace: string,
  warp: string,
  length: string,
  radius: string,
  samples: number
) => `
  float ${name}(vec2 ndc) {
    float gate = smoothstep(uGateStart, uGateStart + uGateWidth, ${pace});
    if (gate <= 0.0) return 0.0;
    vec2 bounded = vec2(ndc.x * uAspect, ndc.y);
    if (any(lessThan(bounded, ${boundsMin})) || any(greaterThan(bounded, ${boundsMax}))) {
      return 0.0;
    }
    vec2 point = bounded;
    if (${warp} > 0.001) {
      vec2 noiseUv = ndc * 0.5 + 0.5;
      float nx = texture2D(uNoiseTex, noiseUv * uWarpScale + vec2(uTime * 0.07, uTime * 0.05)).r;
      float ny = texture2D(uNoiseTex, noiseUv * uWarpScale * 1.4 - vec2(uTime * 0.06, uTime * 0.09)).r;
      point += (vec2(nx, ny) - 0.5) * ${warp} * 0.22;
    }
    float radius = ${radius} * mix(uIdleScale, 1.0, ${pace});
    float taper = uTaper * mix(uTaperIdle, uTaperFast, ${pace});
    float span = max(${length} * float(${samples} - 1), 1.0);
    float ceiling = uThreshold + uEdge;
    float trail = 0.0;
    for (int i = 0; i < ${samples} - 1; i++) {
      if (float(i) >= span) break;
      float weight = pow(1.0 - float(i) / span, taper);
      if (weight <= trail) break;
      vec2 a = vec2(${trail}[i].x * uAspect, ${trail}[i].y);
      vec2 b = vec2(${trail}[i + 1].x * uAspect, ${trail}[i + 1].y);
      float r = radius * weight;
      trail = max(trail, weight * smoothstep(r, r * 0.35, revealSegment(point, a, b)));
      if (trail >= ceiling) break;
    }
    return smoothstep(uThreshold - uEdge, uThreshold + uEdge, trail) * gate;
  }
`;

const buildRevealDeclarations = (samples: number) => `
  uniform vec2 uTrail[${samples}];
  uniform vec2 uTrailMin;
  uniform vec2 uTrailMax;
  uniform float uPace;
  uniform vec2 uSweep[${samples}];
  uniform vec2 uSweepMin;
  uniform vec2 uSweepMax;
  uniform float uSweepPace;
  uniform float uSweepWarp;
  uniform float uSweepLength;
  uniform float uSweepRadius;
  uniform float uAspect;
  uniform float uRadius;
  uniform float uIdleScale;
  uniform float uTaper;
  uniform float uTaperIdle;
  uniform float uTaperFast;
  uniform float uLength;
  uniform float uGateStart;
  uniform float uGateWidth;
  uniform float uWarpScale;
  uniform float uTime;
  uniform float uEdge;
  uniform float uThreshold;
  uniform float uWarp;
  uniform float uRevealMix;
  uniform sampler2D uNoiseTex;

  float revealSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  ${revealTrailFunction("revealCursorTrail", "uTrail", "uTrailMin", "uTrailMax", "uPace", "uWarp", "uLength", "uRadius", samples)}
  ${revealTrailFunction("revealSweepTrail", "uSweep", "uSweepMin", "uSweepMax", "uSweepPace", "uSweepWarp", "uSweepLength", "uSweepRadius", samples)}

  float revealTrail(vec2 ndc) {
    float cursor = revealCursorTrail(ndc);
    if (cursor >= 1.0) return 1.0;
    return max(cursor, revealSweepTrail(ndc));
  }
`;

const backdropVertex = `
  varying vec4 vBackdropClip;
  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vBackdropClip = clip;
    gl_Position = clip;
  }
`;

const buildBackdropFragment = (samples: number) => `
  varying vec4 vBackdropClip;
  uniform vec3 uBackground;
  uniform vec3 uLineColor;
  uniform vec3 uRevealColor;
  uniform vec3 uRevealColorAlt;
  uniform float uLineScale;
  uniform float uLineCount;
  uniform float uLineThickness;
  uniform float uLineOpacity;
  uniform float uWaveAmount;
  uniform float uWaveSpeed;
  uniform float uRevealOpacity;
  ${buildRevealDeclarations(samples)}

  float backdropField(vec2 p, float t) {
    float f = sin(p.x * 1.00 + t * 0.60) * 0.50;
    f += sin(p.y * 0.85 - t * 0.45) * 0.45;
    f += sin((p.x + p.y) * 0.65 + t * 0.35) * 0.35;
    f += sin((p.x - p.y) * 0.95 - t * 0.55) * 0.25;
    return f * 0.5 + 0.5;
  }

  void main() {
    vec2 ndc = vBackdropClip.xy / vBackdropClip.w;
    vec2 p = vec2(ndc.x * uAspect, ndc.y) * uLineScale;
    float t = uTime * uWaveSpeed;
    vec2 q = p;
    q.x += sin(p.y * 0.8 + t * 0.7) * uWaveAmount;
    q.y += cos(p.x * 0.7 - t * 0.6) * uWaveAmount;
    float scaled = backdropField(q, t) * uLineCount;
    float w = max(fwidth(scaled) * uLineThickness, 1e-5);
    float line = 1.0 - smoothstep(0.0, w, abs(fract(scaled) - 0.5));
    float centerDist = length(vec2(ndc.x * uAspect * 0.6, ndc.y * 0.8 + 0.1));
    vec3 studioGlow = mix(uBackground * 1.35 + vec3(0.005, 0.025, 0.06), uBackground, smoothstep(0.0, 1.25, centerDist));
    vec3 color = mix(studioGlow, uLineColor, line * uLineOpacity * uRevealMix);
    float parity = mod(floor(scaled + 0.5), 2.0);
    vec3 revealShade = mix(uRevealColor, uRevealColorAlt, parity);
    if (uRevealOpacity > 0.001) {
      color = mix(color, revealShade, revealTrail(ndc) * uRevealMix * uRevealOpacity);
    }
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const subjectVertex = `
  varying vec2 vUv;
  varying vec4 vRevealClip;
  void main() {
    vUv = uv;
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vRevealClip = clip;
    gl_Position = clip;
  }
`;

const buildSubjectFragment = (samples: number) => `
  varying vec2 vUv;
  varying vec4 vRevealClip;

  uniform sampler2D uMainTex;
  uniform sampler2D uRevealTex;
  uniform vec2 uParallax;
  uniform float uParallaxScale;
  uniform float uIntro;
  uniform float uBurnStart;
  uniform float uBurnSoft;
  uniform float uBurnGlow;
  uniform vec3 uBurnColor;

  ${buildRevealDeclarations(samples)}

  void main() {
    vec2 uv = clamp(vUv + uParallax * uParallaxScale, 0.0, 1.0);

    vec4 mainCol = texture2D(uMainTex, uv);
    vec4 revealCol = texture2D(uRevealTex, uv);

    vec2 revealNdc = vRevealClip.xy / vRevealClip.w;
    float cursorTrail = revealTrail(revealNdc);

    float burnFront = smoothstep(uBurnStart, 1.0, uIntro);
    float burnNoise = texture2D(uNoiseTex, revealNdc * 0.5 + 0.5).r;
    float burnHeight = 1.0 - (revealNdc.y * 0.5 + 0.5);
    float burnAt = mix(burnHeight, burnNoise, 0.45);
    float intact = smoothstep(burnFront - uBurnSoft, burnFront + uBurnSoft, burnAt);

    float revealFactor = clamp(max(cursorTrail, intact), 0.0, 1.0);

    float burnEdge = 4.0 * intact * (1.0 - intact);
    float trailEdge = smoothstep(0.02, 0.20, cursorTrail) * (1.0 - smoothstep(0.70, 0.96, cursorTrail));
    float totalEdge = max(burnEdge, trailEdge * 0.65);

    vec4 blended = mix(mainCol, revealCol, revealFactor);
    blended.rgb += uBurnColor * totalEdge * (uBurnGlow * 0.35) * uRevealMix;

    float alpha = mix(mainCol.a, revealCol.a, revealFactor);
    if (alpha < 0.01) {
      discard;
    }

    gl_FragColor = vec4(clamp(blended.rgb, 0.0, 1.0), alpha);
    #include <colorspace_fragment>
  }
`;

export default function HeroCursorReveal({
  mainImage,
  revealImage,
  noiseImage,
  subjectAspect = 1024 / 526,
  backgroundColor = "#02152e",
  lineColor = "#0b346d",
  accentColor = "#FF1744",
  className = "",
  showBackdrop = true,
  children,
}: HeroCursorRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const coarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = window.innerWidth;
    const tierName =
      width < 768 || (coarse && width < 1024) ? "mobile" : coarse || width < 1280 ? "tablet" : "desktop";
    const samples = tierName === "mobile" ? 28 : tierName === "tablet" ? 44 : 72;
    const maxDpr = tierName === "mobile" ? 1 : tierName === "tablet" ? 1.25 : 1.5;
    const pointerEnabled = !coarse && !reduced;

    const subjectHeight = 4.0;
    const subjectWidth = subjectHeight * subjectAspect;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: !showBackdrop,
      antialias: tierName === "desktop",
      stencil: false,
      powerPreference: tierName === "mobile" ? "default" : "high-performance",
    });
    renderer.setClearColor(new THREE.Color(backgroundColor), showBackdrop ? 1 : 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, DEFAULT_PARAMS.cameraZ);

    const subjectGroup = new THREE.Group();
    scene.add(subjectGroup);

    const trail = Array.from({ length: samples }, () => new THREE.Vector2(STATIC_POSE.x, -STATIC_POSE.y));
    const sweepTrail = Array.from({ length: samples }, () => new THREE.Vector2(0, 0));

    const pointer = pointerEnabled ? { x: 0, y: 0 } : { ...STATIC_POSE };
    const smoothed = pointerEnabled ? { x: 0, y: 0 } : { ...STATIC_POSE };
    const lastSmoothed = pointerEnabled ? { x: 0, y: 0 } : { ...STATIC_POSE };
    let pointerSeen = false;
    let tilt = pointerEnabled ? 0 : swing(STATIC_POSE.y, 2.5, 0);
    let yaw = pointerEnabled ? 0 : swing(STATIC_POSE.x, 2.1, 0);
    let pace = 0;
    let aspect = 1;
    let responsiveScale = 1.0;
    let responsiveY = 0.0;
    let startTime: number | null = null;
    let readyAt: number | null = null;
    let riseAt: number | null = null;
    let rafId = 0;
    let disposed = false;

    let revealUniforms: Record<string, THREE.IUniform> | null = null;
    let subjectMaterial: THREE.ShaderMaterial | null = null;
    let backdropMaterial: THREE.ShaderMaterial | null = null;
    let backdropMesh: THREE.Mesh | null = null;

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(rect.width, 1);
      const h = Math.max(rect.height, 1);
      renderer.setSize(w, h, false);
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      if (revealUniforms) revealUniforms.uAspect.value = aspect;

      const visibleHeight = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
      const visibleWidth = visibleHeight * aspect;
      const scaleX = visibleWidth / subjectWidth;
      const scaleY = visibleHeight / subjectHeight;

      if (aspect < 1) {
        // Portrait mobile: avoid over-zooming 16:9 subject and anchor cloak to bottom
        responsiveScale = Math.min(scaleY, Math.max(scaleX * 1.95, scaleY * 0.64));
        responsiveY = -visibleHeight * 0.5 + (subjectHeight * responsiveScale) * 0.5 - 0.04;
      } else {
        // Desktop/landscape: fit edge-to-edge with minimal 1.5% buffer
        responsiveScale = Math.max(scaleX, scaleY) * 1.015;
        responsiveY = 0.0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointer.x = nx;
      pointer.y = ny;
      if (!pointerSeen) {
        pointerSeen = true;
        smoothed.x = nx;
        smoothed.y = ny;
        lastSmoothed.x = nx;
        lastSmoothed.y = ny;
        tilt = swing(ny, 2.5, 0);
        yaw = swing(nx, 2.1, 0);
      }
    };

    const writeBounds = (
      arr: THREE.Vector2[],
      length: number,
      warp: number,
      radius: number,
      min: THREE.Vector2,
      max: THREE.Vector2
    ) => {
      const active = Math.min(arr.length, Math.ceil(length * (samples - 1)) + 1);
      const margin = radius + warp * 0.22 + 0.05;
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      for (let i = 0; i < active; i++) {
        const s = arr[i];
        const x = s.x * aspect;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (s.y < minY) minY = s.y;
        if (s.y > maxY) maxY = s.y;
      }
      min.set(minX - margin, minY - margin);
      max.set(maxX + margin, maxY + margin);
    };

    const texLoader = new THREE.TextureLoader();
    const loadTex = (url: string, srgb = false) =>
      new Promise<THREE.Texture | null>((resolve) => {
        texLoader.load(
          url,
          (t) => {
            if (srgb) t.colorSpace = THREE.SRGBColorSpace;
            t.minFilter = THREE.LinearFilter;
            t.magFilter = THREE.LinearFilter;
            t.generateMipmaps = false;
            t.wrapS = THREE.ClampToEdgeWrapping;
            t.wrapT = THREE.ClampToEdgeWrapping;
            resolve(t);
          },
          undefined,
          () => resolve(null)
        );
      });

    const initScene = async () => {
      const [mainTex, revealTex, noise] = await Promise.all([
        loadTex(mainImage, true),
        loadTex(revealImage, true),
        loadTex(noiseImage, false),
      ]);
      if (disposed) return;

      if (noise) {
        noise.wrapS = THREE.RepeatWrapping;
        noise.wrapT = THREE.RepeatWrapping;
      }

      const p = DEFAULT_PARAMS;
      revealUniforms = {
        uTrail: { value: trail },
        uTrailMin: { value: new THREE.Vector2(-1e3, -1e3) },
        uTrailMax: { value: new THREE.Vector2(1e3, 1e3) },
        uSweep: { value: sweepTrail },
        uSweepMin: { value: new THREE.Vector2(-1e3, -1e3) },
        uSweepMax: { value: new THREE.Vector2(1e3, 1e3) },
        uSweepPace: { value: 0 },
        uSweepWarp: { value: p.sweepWarp },
        uSweepLength: { value: p.sweepLength },
        uSweepRadius: { value: p.sweepRadius },
        uAspect: { value: aspect },
        uRadius: { value: p.trailRadius },
        uIdleScale: { value: p.trailIdleScale },
        uTaper: { value: p.trailTaper },
        uTaperIdle: { value: p.trailTaperIdle },
        uTaperFast: { value: p.trailTaperFast },
        uLength: { value: p.trailLength },
        uPace: { value: 0 },
        uGateStart: { value: p.paceThreshold },
        uGateWidth: { value: p.paceRamp },
        uWarpScale: { value: p.revealWarpScale },
        uTime: { value: 0 },
        uThreshold: { value: p.revealThreshold },
        uEdge: { value: p.revealEdge },
        uWarp: { value: p.revealWarp },
        uRevealMix: { value: 1 },
        uNoiseTex: { value: noise },
        uIntro: { value: 0 },
        uBurnStart: { value: p.burnStart },
        uBurnSoft: { value: p.burnSoftness },
        uBurnGlow: { value: p.burnGlow },
        uBurnColor: { value: new THREE.Color(accentColor) },
      };

      subjectMaterial = new THREE.ShaderMaterial({
        vertexShader: subjectVertex,
        fragmentShader: buildSubjectFragment(samples),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          ...revealUniforms,
          uMainTex: { value: mainTex },
          uRevealTex: { value: revealTex },
          uParallax: { value: new THREE.Vector2() },
          uParallaxScale: { value: p.subjectParallaxScale },
        },
      });
      const subjectMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(subjectWidth, subjectHeight),
        subjectMaterial
      );
      subjectMesh.position.set(0, 0, 0);
      subjectMesh.renderOrder = 2;
      subjectGroup.add(subjectMesh);

      if (showBackdrop) {
        backdropMaterial = new THREE.ShaderMaterial({
          vertexShader: backdropVertex,
          fragmentShader: buildBackdropFragment(samples),
          depthWrite: false,
          uniforms: {
            ...revealUniforms,
            uBackground: { value: new THREE.Color(backgroundColor) },
            uLineColor: { value: new THREE.Color(lineColor) },
            uRevealColor: { value: new THREE.Color().setScalar(p.bgRevealLightness) },
            uRevealColorAlt: { value: new THREE.Color().setScalar(p.bgRevealLightnessAlt) },
            uLineScale: { value: p.bgLineScale },
            uLineCount: { value: p.bgLineCount },
            uLineThickness: { value: p.bgLineThickness },
            uLineOpacity: { value: p.bgLineOpacity },
            uWaveAmount: { value: p.bgWaveAmount },
            uWaveSpeed: { value: p.bgWaveSpeed },
            uRevealOpacity: { value: p.bgRevealOpacity },
          },
        });
        backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMaterial);
        backdropMesh.position.z = BACKDROP_Z;
        backdropMesh.renderOrder = -1;
        scene.add(backdropMesh);
      }

      await renderer.compileAsync(scene, camera);

      const animate = (time: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(animate);

        if (startTime === null) startTime = time;
        const t = (time - startTime) / 1000;
        if (readyAt === null) readyAt = t;
        const intro = 1;

        smoothed.x += (pointer.x - smoothed.x) * p.pointerLerp;
        smoothed.y += (pointer.y - smoothed.y) * p.pointerLerp;
        tilt += (swing(smoothed.y, 2.5, 0) - tilt) * p.pointerLerp;
        yaw += (swing(smoothed.x, 2.1, 0) - yaw) * p.pointerLerp;

        subjectGroup.rotation.x = tilt * p.subjectTilt;
        subjectGroup.rotation.y = yaw * p.subjectYaw;
        subjectGroup.scale.setScalar(p.subjectScale * responsiveScale);

        if (riseAt === null) riseAt = t;
        const u = Math.min(1, (t - riseAt) / Math.max(p.riseDuration, 0.001));
        const riseOffset = (1 - (1 - (1 - u) * (1 - u))) * p.riseDistance;

        subjectGroup.position.x = p.subjectX + smoothed.x * p.subjectParallax;
        subjectGroup.position.y =
          p.subjectY + responsiveY - smoothed.y * p.subjectParallax - riseOffset;

        if (subjectMaterial) {
          subjectMaterial.uniforms.uParallax.value.set(smoothed.x, -smoothed.y);
          subjectMaterial.uniforms.uIntro.value = intro;
        }

        const step = Math.hypot(smoothed.x - lastSmoothed.x, smoothed.y - lastSmoothed.y);
        const targetPace = Math.min(1, step / Math.max(p.pacePeak, 1e-5));
        pace += (targetPace - pace) * (targetPace > pace ? p.paceAttack : p.paceRelease);
        lastSmoothed.x = smoothed.x;
        lastSmoothed.y = smoothed.y;

        const oldest = trail.pop();
        if (oldest) {
          oldest.set(smoothed.x, -smoothed.y);
          trail.unshift(oldest);
        }

        if (revealUniforms) {
          revealUniforms.uPace.value = pace;
          revealUniforms.uTime.value = t * p.revealSpeed;
          revealUniforms.uIntro.value = intro;
          writeBounds(
            trail,
            p.trailLength,
            p.revealWarp,
            p.trailRadius,
            revealUniforms.uTrailMin.value,
            revealUniforms.uTrailMax.value
          );
        }

        if (backdropMesh) {
          const distance = camera.position.z - BACKDROP_Z;
          const height = 2 * distance * Math.tan((camera.fov * Math.PI) / 360) * 1.06;
          backdropMesh.scale.set(height * aspect, height, 1);
        }

        renderer.render(scene, camera);
      };

      rafId = requestAnimationFrame(animate);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    if (pointerEnabled) {
      window.addEventListener("pointermove", handlePointerMove);
    }
    initScene();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      renderer.dispose();
    };
  }, [mainImage, revealImage, noiseImage, subjectAspect, backgroundColor, lineColor, accentColor, showBackdrop]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{ backgroundColor: showBackdrop ? backgroundColor : "transparent" }}
    >
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" aria-hidden="true" />
      {children && <div className="absolute inset-0 z-10">{children}</div>}
    </div>
  );
}
