"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import SpatialHeadset from "./SpatialHeadset";
import AtmosphericStage from "./AtmosphericStage";
import { clamp, lerp, scrollState, smoothstep } from "@/lib/scrollState";

function CameraRig() {
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = scrollState.progress;

    // Smoothly damp scroll progress for buttery reverse/forward scrubbing
    scrollState.progress = lerp(
      scrollState.progress,
      scrollState.targetProgress,
      Math.min(dt * 7.5, 1)
    );

    // Universal aspect-ratio framing so the headset fits cleanly on 21:9, 16:9, 4:3, 1:1, and 9:16
    const aspect = state.size.width / Math.max(state.size.height, 1);
    const fovRad = THREE.MathUtils.degToRad(36);
    const tanHalfFov = Math.tan(fovRad / 2);

    const revealExplode =
      smoothstep(0.16, 0.33, p) * (1 - smoothstep(0.45, 0.60, p));
    const explodeAmount = scrollState.inspectExplode ? 1 : revealExplode;

    // Target safe framing box (leaves luxurious breathing room for typography & edges)
    const targetH = 5.4 + explodeAmount * 1.1;
    const targetW = 5.8 + explodeAmount * 2.6;

    const zForHeight = targetH / 2 / tanHalfFov;
    const zForWidth = targetW / 2 / (tanHalfFov * Math.max(aspect, 0.38));
    const baseZ = clamp(Math.max(zForHeight, zForWidth), 8.2, 20.5);

    // Subtle cinematic camera dolly in/out across sections
    const scrollDolly =
      -smoothstep(0.64, 0.78, p) * 0.75 +
      smoothstep(0.84, 1.0, p) * 0.45;

    const targetZ = Math.max(7.2, baseZ + scrollDolly);
    const wideFactor = clamp((aspect - 0.85) / 0.85, 0.25, 1);
    const targetX =
      Math.sin(p * Math.PI * 1.6) * 0.45 * wideFactor +
      (scrollState.reducedMotion ? 0 : scrollState.mouseX * 0.38);
    const targetY =
      0.28 +
      Math.cos(p * Math.PI * 1.2) * 0.20 +
      (scrollState.reducedMotion ? 0 : scrollState.mouseY * 0.22);

    state.camera.position.x = lerp(state.camera.position.x, targetX, dt * 3.8);
    state.camera.position.y = lerp(state.camera.position.y, targetY, dt * 3.8);
    state.camera.position.z = lerp(state.camera.position.z, targetZ, dt * 3.8);
    state.camera.lookAt(0, -0.05, 0);
  });

  return null;
}

export default function SceneCanvas() {
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    scrollState.reducedMotion = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      scrollState.reducedMotion = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (contextLost) {
    return (
      <div className="fixed inset-0 z-0 flex items-center justify-center bg-[#050507]">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm text-zinc-300 backdrop-blur-xl">
          3D rendering paused due to GPU context reset. Refresh to resume.
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.28, 8.6], fov: 36, near: 0.1, far: 65 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <color attach="background" args={["#050507"]} />
        <fog attach="fog" args={["#050507", 15, 42]} />

        <Suspense fallback={null}>
          {/* Custom Studio Softbox Reflections — zero external HDR download */}
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.2}
              color="#ffffff"
              position={[0, 8, 4]}
              rotation={[Math.PI / 2.2, 0, 0]}
              scale={[14, 5, 1]}
            />
            <Lightformer
              form="rect"
              intensity={4.0}
              color="#00e5ff"
              position={[-9, 3, -2]}
              rotation={[0, Math.PI / 2.4, 0]}
              scale={[8, 12, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.8}
              color="#7a88ff"
              position={[9, 1, -3]}
              rotation={[0, -Math.PI / 2.4, 0]}
              scale={[8, 10, 1]}
            />
            <Lightformer
              form="ring"
              intensity={1.6}
              color="#dce4f2"
              position={[0, -6, 6]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={12}
            />
          </Environment>

          <AtmosphericStage />
          <SpatialHeadset />

          <ContactShadows
            position={[0, -2.55, 0]}
            opacity={0.45}
            scale={11}
            blur={2.8}
            far={6}
            color="#00050c"
          />
          <CameraRig />
        </Suspense>
      </Canvas>
    </div>
  );
}
