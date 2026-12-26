"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  INDONESIA_COASTLINES,
  INDONESIA_STIPPLE_DOTS,
} from "@/components/landing/indonesia-geo";
import {
  HUB_COORD,
  INDONESIA_REGIONS,
  type IndonesiaRegionNode,
} from "@/components/landing/indonesia-regions";

export interface DonationJourneyCanvasProps {
  progressRef: MutableRefObject<number>;
  onWebGLFallback?: () => void;
}

const GEO_SCALE = 0.21;
const CENTER_LON = 117.6;
const CENTER_LAT = -2.2;

function geoToXZ(lon: number, lat: number): [number, number] {
  return [(lon - CENTER_LON) * GEO_SCALE, -(lat - CENTER_LAT) * GEO_SCALE];
}

// Five fluid camera angles gliding organically over the real Indonesian archipelago
const CAMERA_KEYFRAMES = [
  // 01: Wide sunlit editorial view of all of Indonesia
  { pos: new THREE.Vector3(-0.35, 6.2, 6.8), look: new THREE.Vector3(0.0, 0.0, -0.15) },
  // 02: Smooth glide toward Jawa & Hub Yayasan as verification ripples lock in
  { pos: new THREE.Vector3(-2.15, 3.6, 4.35), look: new THREE.Vector3(-1.85, 0.0, 0.65) },
  // 03: Elevated diagonal sweep as regional stipple terrain lifts softly per RAB
  { pos: new THREE.Vector3(-2.6, 4.9, 5.95), look: new THREE.Vector3(-0.25, 0.1, 0.0) },
  // 04: Sweeping West → East flight watching golden funding arcs reach 8 regions
  { pos: new THREE.Vector3(1.65, 4.5, 5.75), look: new THREE.Vector3(0.35, 0.2, 0.0) },
  // 05: Serene panoramic archipelago overview — all 8 regions illuminated & audited
  { pos: new THREE.Vector3(0.1, 5.85, 6.65), look: new THREE.Vector3(0.0, 0.1, -0.05) },
];

export default function DonationJourneyCanvas({
  progressRef,
  onWebGLFallback,
}: DonationJourneyCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLFallback?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      (host.clientWidth || 1) / Math.max(host.clientHeight || 1, 1),
      0.1,
      80,
    );
    camera.position.copy(CAMERA_KEYFRAMES[0].pos);
    camera.lookAt(CAMERA_KEYFRAMES[0].look);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Soft daylight lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xdff0fa, 1.35));
    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.15);
    keyLight.position.set(5, 10, 6);
    scene.add(keyLight);

    const mapGroup = new THREE.Group();
    // Slight vertical shift downward so the top-left editorial headline breathes over open sea
    mapGroup.position.set(0.15, -0.32, 0.35);
    scene.add(mapGroup);

    // ------------------------------------------------------------------
    // 1. REAL NATURAL EARTH 50m COASTLINE SILHOUETTES (133 INDONESIAN ISLANDS)
    // ------------------------------------------------------------------
    const landFillMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6f2fb,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      }),
    );

    const coastlineMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x286caf,
        transparent: true,
        opacity: 0.26,
      }),
    );

    INDONESIA_COASTLINES.forEach((ring) => {
      if (ring.length < 4) return;
      const shape = new THREE.Shape();
      const linePts: THREE.Vector3[] = [];
      ring.forEach(([lon, lat], idx) => {
        const [wx, wz] = geoToXZ(lon, lat);
        // Shape uses (x, -z) because ShapeGeometry rotated -PI/2 maps (x, y) -> (x, 0, -y)
        if (idx === 0) shape.moveTo(wx, -wz);
        else shape.lineTo(wx, -wz);
        linePts.push(new THREE.Vector3(wx, 0.008, wz));
      });
      shape.closePath();

      const fillGeo = trackGeo(new THREE.ShapeGeometry(shape));
      const fillMesh = new THREE.Mesh(fillGeo, landFillMat);
      fillMesh.rotation.x = -Math.PI / 2;
      fillMesh.position.y = 0.002;
      mapGroup.add(fillMesh);

      const lineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(linePts));
      mapGroup.add(new THREE.LineLoop(lineGeo, coastlineMat));
    });

    // Subtle open-sea latitude & longitude hairlines (Monocle / editorial atlas feel)
    const gridPts: number[] = [];
    for (let lon = 96; lon <= 140; lon += 6) {
      const [x1, z1] = geoToXZ(lon, 6.5);
      const [x2, z2] = geoToXZ(lon, -11.5);
      gridPts.push(x1, -0.01, z1, x2, -0.01, z2);
    }
    for (let lat = -10; lat <= 6; lat += 4) {
      const [x1, z1] = geoToXZ(94, lat);
      const [x2, z2] = geoToXZ(142, lat);
      gridPts.push(x1, -0.01, z1, x2, -0.01, z2);
    }
    const gridGeo = trackGeo(new THREE.BufferGeometry());
    gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPts, 3));
    mapGroup.add(
      new THREE.LineSegments(
        gridGeo,
        trackMat(
          new THREE.LineBasicMaterial({
            color: 0x104470,
            transparent: true,
            opacity: 0.055,
          }),
        ),
      ),
    );

    // ------------------------------------------------------------------
    // 2. 1,516 LIVING TOPOGRAPHIC STIPPLE DOTS (Organic Relief + Region Bloom)
    // ------------------------------------------------------------------
    const dotCount = INDONESIA_STIPPLE_DOTS.length;
    const dotGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 10));
    const dotMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
      }),
    );
    const dotMesh = new THREE.InstancedMesh(dotGeo, dotMat, dotCount);

    const regionWorldXZ = INDONESIA_REGIONS.map((r) => geoToXZ(r.lon, r.lat));
    const dotXZ = new Float32Array(dotCount * 2);
    const dotNearestRegion = new Int8Array(dotCount);
    const dotRegionWeight = new Float32Array(dotCount);

    const baseDotColor = new THREE.Color("#7cb7df");
    const activeBlueColor = new THREE.Color("#286caf");
    const activeGoldColor = new THREE.Color("#f4bc38");
    const scratchColor = new THREE.Color();

    for (let i = 0; i < dotCount; i++) {
      const [lon, lat] = INDONESIA_STIPPLE_DOTS[i];
      const [wx, wz] = geoToXZ(lon, lat);
      dotXZ[i * 2] = wx;
      dotXZ[i * 2 + 1] = wz;

      // Precompute proximity to nearest beneficiary region for smooth organic terrain bloom
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let r = 0; r < regionWorldXZ.length; r++) {
        const d = Math.hypot(wx - regionWorldXZ[r][0], wz - regionWorldXZ[r][1]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = r;
        }
      }
      dotNearestRegion[i] = bestIdx;
      // Gaussian falloff around each target region
      dotRegionWeight[i] = Math.exp(-(bestDist * bestDist) / 0.22);
      dotMesh.setColorAt(i, baseDotColor);
    }
    if (dotMesh.instanceColor) dotMesh.instanceColor.needsUpdate = true;
    mapGroup.add(dotMesh);

    // ------------------------------------------------------------------
    // 3. HUB YAYASAN (JAKARTA) & PRECISION VERIFICATION RIPPLES
    // ------------------------------------------------------------------
    const [hubX, hubZ] = geoToXZ(HUB_COORD[0], HUB_COORD[1]);

    const hubCore = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.075, 24, 24)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x104470 })),
    );
    hubCore.position.set(hubX, 0.06, hubZ);
    mapGroup.add(hubCore);

    const verifyRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.24, 0.27, 64)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x1e7e4a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        }),
      ),
    );
    verifyRing.rotation.x = -Math.PI / 2;
    verifyRing.position.set(hubX, 0.025, hubZ);
    mapGroup.add(verifyRing);

    const verifyRingOuter = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.42, 0.44, 64)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x1e7e4a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        }),
      ),
    );
    verifyRingOuter.rotation.x = -Math.PI / 2;
    verifyRingOuter.position.set(hubX, 0.024, hubZ);
    mapGroup.add(verifyRingOuter);

    // ------------------------------------------------------------------
    // 4. SILK-LIKE GOLDEN PARABOLIC FUNDING ARCS & LANDING RIPPLES
    // ------------------------------------------------------------------
    interface ArcVisual {
      node: IndonesiaRegionNode;
      tx: number;
      tz: number;
      curve: THREE.QuadraticBezierCurve3;
      arcGeo: THREE.TubeGeometry;
      arcMat: THREE.MeshBasicMaterial;
      totalRings: number;
      indicesPerRing: number;
      dot: THREE.Mesh;
      ripple: THREE.Mesh;
    }

    const arcVisuals: ArcVisual[] = [];
    const nodeDotGeo = trackGeo(new THREE.SphereGeometry(0.052, 20, 20));
    const rippleGeo = trackGeo(new THREE.RingGeometry(0.11, 0.145, 48));

    INDONESIA_REGIONS.forEach((node, idx) => {
      const [tx, tz] = regionWorldXZ[idx];
      const start = new THREE.Vector3(hubX, 0.05, hubZ);
      const end = new THREE.Vector3(tx, 0.05, tz);
      const dist = start.distanceTo(end);
      const mid = start.clone().lerp(end, 0.5);
      // Natural graceful arc height proportional to distance across archipelago
      mid.y += Math.max(0.48, dist * 0.3);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubularSegs = 64;
      const radialSegs = 8;
      const arcGeo = trackGeo(
        new THREE.TubeGeometry(curve, tubularSegs, 0.015, radialSegs, false),
      );
      arcGeo.setDrawRange(0, 0);

      const arcMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf4bc38,
          transparent: true,
          opacity: 0.9,
        }),
      );
      mapGroup.add(new THREE.Mesh(arcGeo, arcMat));

      const dot = new THREE.Mesh(
        nodeDotGeo,
        trackMat(new THREE.MeshBasicMaterial({ color: 0xf4bc38 })),
      );
      dot.position.set(tx, 0.05, tz);
      dot.scale.setScalar(0.001);
      mapGroup.add(dot);

      const ripple = new THREE.Mesh(
        rippleGeo,
        trackMat(
          new THREE.MeshBasicMaterial({
            color: 0x286caf,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
          }),
        ),
      );
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.set(tx, 0.022, tz);
      mapGroup.add(ripple);

      arcVisuals.push({
        node,
        tx,
        tz,
        curve,
        arcGeo,
        arcMat,
        totalRings: tubularSegs,
        indicesPerRing: radialSegs * 6,
        dot,
        ripple,
      });
    });

    // Flowing luminous golden funding beads gliding along all 8 arcs
    const BEADS_PER_ARC = 5;
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.038, 12, 12));
    const beadMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8c040 }));
    const beadMesh = new THREE.InstancedMesh(
      beadGeo,
      beadMat,
      arcVisuals.length * BEADS_PER_ARC,
    );
    mapGroup.add(beadMesh);

    // ------------------------------------------------------------------
    // 5. SMOOTH SCROLL + CURSOR PARALLAX + 3D-TO-2D PIN PROJECTION LOOP
    // ------------------------------------------------------------------
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let smoothProgress = progressRef.current;
    let isVisible = true;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = THREE.MathUtils.clamp(
        ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        -1,
        1,
      );
      pointerY = THREE.MathUtils.clamp(
        ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        -1,
        1,
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const nextVisible = Boolean(entries[0]?.isIntersecting);
        if (nextVisible && !isVisible) {
          isVisible = true;
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        } else {
          isVisible = nextVisible;
        }
      },
      { rootMargin: "140px 0px" },
    );
    intersectionObserver.observe(host);

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const tmpCamPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const tmpPt = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const dummy = new THREE.Object3D();

    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      if (!isVisible) return;
      rafId = requestAnimationFrame(tick);

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!prefersReducedMotion) elapsed += dt;

      const targetProgress = THREE.MathUtils.clamp(progressRef.current, 0, 1);
      smoothProgress = prefersReducedMotion
        ? targetProgress
        : THREE.MathUtils.damp(smoothProgress, targetProgress, 5.0, dt);

      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 3.2, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 3.2, dt);

      // Glide camera smoothly along Indonesia storytelling keyframes
      const stageFloat = smoothProgress * (CAMERA_KEYFRAMES.length - 1);
      const idxA = Math.min(Math.floor(stageFloat), CAMERA_KEYFRAMES.length - 1);
      const idxB = Math.min(idxA + 1, CAMERA_KEYFRAMES.length - 1);
      const frac = smoothstep(0, 1, stageFloat - idxA);

      tmpCamPos
        .copy(CAMERA_KEYFRAMES[idxA].pos)
        .lerp(CAMERA_KEYFRAMES[idxB].pos, frac);
      tmpLook
        .copy(CAMERA_KEYFRAMES[idxA].look)
        .lerp(CAMERA_KEYFRAMES[idxB].look, frac);

      camera.position.set(
        tmpCamPos.x + smoothPointerX * 0.42,
        tmpCamPos.y - smoothPointerY * 0.22,
        tmpCamPos.z,
      );
      camera.lookAt(tmpLook);
      camera.updateMatrixWorld();

      // Stage 2: Bank verification concentric rings at Jakarta hub
      const verifyStrength =
        smoothstep(0.12, 0.26, smoothProgress) *
        (1 - smoothstep(0.45, 0.65, smoothProgress) * 0.5);
      const vMat1 = verifyRing.material as THREE.MeshBasicMaterial;
      const vMat2 = verifyRingOuter.material as THREE.MeshBasicMaterial;
      vMat1.opacity = verifyStrength * 0.55;
      vMat2.opacity = verifyStrength * 0.25;
      const vPulse = prefersReducedMotion ? 1 : 1 + Math.sin(elapsed * 2.1) * 0.08;
      verifyRing.scale.setScalar(Math.max(0.2, verifyStrength * vPulse));
      verifyRingOuter.scale.setScalar(
        Math.max(0.2, verifyStrength * (1 + (vPulse - 1) * 1.4)),
      );

      // Compute per-region RAB & arc arrival strengths
      const regionRab = new Float32Array(arcVisuals.length);
      const regionArc = new Float32Array(arcVisuals.length);

      let beadIdx = 0;
      const spreadGlobal = smoothstep(0.5, 0.85, smoothProgress);
      const hostW = host.clientWidth || 1;
      const hostH = host.clientHeight || 1;

      arcVisuals.forEach((rv, rIndex) => {
        const rab = smoothstep(
          0.32 + rIndex * 0.02,
          0.54 + rIndex * 0.02,
          smoothProgress,
        );
        const arc = smoothstep(
          0.48 + rv.node.launchDelay * 0.55,
          0.74 + rv.node.launchDelay * 0.55,
          smoothProgress,
        );
        regionRab[rIndex] = rab;
        regionArc[rIndex] = arc;

        // Progressive silk-like arc draw
        const drawRings = Math.floor(rv.totalRings * arc);
        rv.arcGeo.setDrawRange(0, drawRings * rv.indicesPerRing);
        rv.arcMat.opacity = 0.25 + arc * 0.65;

        // Node golden dot bloom on island
        const dotScale = Math.max(rab * 0.65 + arc * 0.55, 0.001);
        rv.dot.scale.setScalar(dotScale);
        rv.dot.position.y = 0.04 + rab * 0.14;

        // Soft expanding arrival ripple on each island
        const ripMat = rv.ripple.material as THREE.MeshBasicMaterial;
        if (arc > 0.6) {
          const cycle = prefersReducedMotion
            ? 0.35
            : (elapsed * 0.6 + rIndex * 0.19) % 1;
          rv.ripple.scale.setScalar(0.8 + cycle * 2.4);
          ripMat.opacity = (1 - cycle) * 0.38 * arc;
        } else if (rab > 0.15) {
          rv.ripple.scale.setScalar(1.0);
          ripMat.opacity = rab * 0.22;
        } else {
          ripMat.opacity = 0;
        }

        // Flowing golden funding beads gliding from Hub -> Region
        for (let b = 0; b < BEADS_PER_ARC; b++) {
          if (arc > 0.15 && spreadGlobal > 0.05) {
            const u = prefersReducedMotion
              ? (b + 0.5) / BEADS_PER_ARC
              : ((elapsed * 0.4 + b / BEADS_PER_ARC + rIndex * 0.13) % 1) * arc;
            rv.curve.getPointAt(THREE.MathUtils.clamp(u, 0, 1), tmpPt);
            dummy.position.copy(tmpPt);
            dummy.scale.setScalar((0.55 + Math.sin(u * Math.PI) * 0.6) * arc);
          } else {
            dummy.position.set(0, -10, 0);
            dummy.scale.setScalar(0.0001);
          }
          dummy.updateMatrix();
          beadMesh.setMatrixAt(beadIdx++, dummy.matrix);
        }

        // Project 3D island marker to 2D floating editorial pin label
        const pinEl = pinRefs.current[rIndex];
        if (pinEl) {
          projVec.set(
            rv.tx + mapGroup.position.x,
            0.22 + mapGroup.position.y,
            rv.tz + mapGroup.position.z,
          );
          projVec.project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * hostW;
          const sy = (-projVec.y * 0.5 + 0.5) * hostH;
          const pinOpacity = Math.max(rab * 0.72, arc);
          pinEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -125%)`;
          pinEl.style.opacity = pinOpacity.toFixed(3);
        }
      });
      beadMesh.instanceMatrix.needsUpdate = true;

      // Animate organic stipple terrain relief (gentle breathing + warm lift where aid lands)
      for (let i = 0; i < dotCount; i++) {
        const wx = dotXZ[i * 2];
        const wz = dotXZ[i * 2 + 1];
        const rIdx = dotNearestRegion[i];
        const w = dotRegionWeight[i];
        const rabLift = rIdx >= 0 ? regionRab[rIdx] * w : 0;
        const arcBloom = rIdx >= 0 ? regionArc[rIdx] * w : 0;

        const wave = prefersReducedMotion
          ? 0
          : Math.sin(wx * 0.75 + wz * 0.6 + elapsed * 1.1) * 0.012;
        const y = 0.014 + wave + rabLift * 0.14 + arcBloom * 0.06;
        const sc = 0.92 + rabLift * 0.45 + arcBloom * 0.3;

        dummy.position.set(wx, y, wz);
        dummy.scale.set(sc, 1 + rabLift * 1.6, sc);
        dummy.updateMatrix();
        dotMesh.setMatrixAt(i, dummy.matrix);

        scratchColor.copy(baseDotColor);
        if (rabLift > 0.02) scratchColor.lerp(activeBlueColor, Math.min(1, rabLift * 1.1));
        if (arcBloom > 0.02) scratchColor.lerp(activeGoldColor, Math.min(1, arcBloom * 1.05));
        dotMesh.setColorAt(i, scratchColor);
      }
      dotMesh.instanceMatrix.needsUpdate = true;
      if (dotMesh.instanceColor) dotMesh.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [progressRef, onWebGLFallback]);

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      <div ref={hostRef} aria-hidden="true" className="h-full w-full" />

      {/* 3D-projected floating regional labels (fade in organically on scroll) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden md:block"
      >
        {INDONESIA_REGIONS.map((region, idx) => (
          <div
            key={region.id}
            ref={(el) => {
              pinRefs.current[idx] = el;
            }}
            style={{ opacity: 0, willChange: "transform, opacity" }}
            className="absolute left-0 top-0 whitespace-nowrap rounded-full border border-primary-100/90 bg-neutral-0/92 px-2.5 py-1 shadow-[0_6px_18px_-10px_rgba(16,68,112,0.3)] backdrop-blur-xs"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-900">
              <span className="size-1.5 rounded-full bg-accent-400" />
              <span>{region.name}</span>
              <span className="font-normal tabular-nums text-neutral-600">
                · {region.childrenCount} anak
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
