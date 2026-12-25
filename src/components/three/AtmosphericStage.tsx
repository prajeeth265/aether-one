"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState, smoothstep, lerp } from "@/lib/scrollState";

const PARTICLE_COUNT = 260;

export default function AtmosphericStage() {
  const particlesRef = useRef<THREE.Points>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const coneMatRef = useRef<THREE.ShaderMaterial>(null);
  const keyLightRef = useRef<THREE.SpotLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);

  // Deterministic particle positions for clean hydration
  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const scales = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const seed3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      const radius = 3.2 + r1 * 8.5;
      const theta = r2 * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = (r3 - 0.5) * 7.5;
      positions[i * 3 + 2] = Math.sin(theta) * radius - 1.5;
      scales[i] = 0.4 + r1 * 1.1;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    return geo;
  }, []);

  // Volumetric light cone custom shader
  const coneUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#00e5ff") },
      uOpacity: { value: 0.12 },
    }),
    []
  );

  const rimColorTarget = useMemo(() => new THREE.Color("#00e5ff"), []);
  const fillColorTarget = useMemo(() => new THREE.Color("#6e7bff"), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollState.progress;

    // Update lighting colors based on scroll progress + Section 4 interactive preset
    if (scrollState.lightingPreset === "violet") {
      rimColorTarget.set("#9b7bff");
      fillColorTarget.set("#00e5ff");
    } else if (scrollState.lightingPreset === "studio") {
      rimColorTarget.set("#e2ecff");
      fillColorTarget.set("#8ea4d2");
    } else if (scrollState.lightingPreset === "obsidian") {
      rimColorTarget.set("#28f7ff");
      fillColorTarget.set("#1c2b4a");
    } else {
      const shift = smoothstep(0.42, 0.72, p);
      rimColorTarget.set("#00e5ff").lerp(new THREE.Color("#6e7bff"), shift * 0.5);
      fillColorTarget.set("#6e7bff").lerp(new THREE.Color("#00d2ff"), shift * 0.6);
    }

    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(rimColorTarget, dt * 3.0);
      rimLightRef.current.intensity = lerp(
        rimLightRef.current.intensity,
        24 + smoothstep(0.18, 0.4, p) * 14,
        dt * 3.0
      );
    }
    if (fillLightRef.current) {
      fillLightRef.current.color.lerp(fillColorTarget, dt * 3.0);
    }
    if (keyLightRef.current) {
      keyLightRef.current.position.x = lerp(
        keyLightRef.current.position.x,
        4.5 * Math.cos(p * Math.PI * 1.4) + scrollState.mouseX * 1.2,
        dt * 2.5
      );
    }

    if (coneMatRef.current) {
      coneMatRef.current.uniforms.uColor.value.lerp(rimColorTarget, dt * 2.5);
      coneMatRef.current.uniforms.uOpacity.value = lerp(
        coneMatRef.current.uniforms.uOpacity.value,
        0.09 + smoothstep(0.62, 0.85, p) * 0.08,
        dt * 2.5
      );
    }

    if (particlesRef.current && !scrollState.reducedMotion) {
      particlesRef.current.rotation.y = t * 0.025 + p * 0.65;
      particlesRef.current.rotation.x = Math.sin(t * 0.08) * 0.04;
    }

    // Precision acoustic wave rings appear strongest during Innovation & Experience
    const ringPresence = smoothstep(0.38, 0.56, p) * (1 - smoothstep(0.86, 0.98, p));
    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.14 + p * 1.8;
      ringARef.current.rotation.x = Math.PI / 2.2 + Math.sin(t * 0.4) * 0.08;
      const mat = ringARef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.08 + ringPresence * 0.24;
      mat.color.lerp(rimColorTarget, dt * 3.0);
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.1 - p * 1.2;
      ringBRef.current.rotation.y = t * 0.08;
      const mat = ringBRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.05 + ringPresence * 0.16;
      mat.color.lerp(fillColorTarget, dt * 3.0);
    }
  });

  return (
    <group>
      {/* Dramatic Studio Three-Point Lighting */}
      <ambientLight intensity={0.22} color="#dce6f5" />
      <spotLight
        ref={keyLightRef}
        position={[4.5, 6.5, 5.5]}
        angle={0.45}
        penumbra={0.85}
        intensity={95}
        color="#f5f8ff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight
        ref={rimLightRef}
        position={[-4.5, 2.8, -3.5]}
        intensity={26}
        distance={18}
        decay={2}
        color="#00e5ff"
      />
      <pointLight
        ref={fillLightRef}
        position={[4.2, -2.5, -2.5]}
        intensity={18}
        distance={16}
        decay={2}
        color="#6e7bff"
      />
      <pointLight
        position={[0, 4.5, 3.5]}
        intensity={12}
        distance={14}
        decay={2}
        color="#ffffff"
      />

      {/* Volumetric overhead light beam */}
      <mesh position={[0, 2.1, -2.6]} rotation={[0.14, 0, 0]}>
        <coneGeometry args={[5.4, 11.5, 44, 1, true]} />
        <shaderMaterial
          ref={coneMatRef}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          uniforms={coneUniforms}
          vertexShader={`
            varying vec2 vUv;
            varying vec3 vNormal;
            void main() {
              vUv = uv;
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform vec3 uColor;
            uniform float uOpacity;
            varying vec2 vUv;
            varying vec3 vNormal;
            void main() {
              float edge = pow(abs(vNormal.z), 1.6);
              float fade = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
              gl_FragColor = vec4(uColor, edge * fade * uOpacity);
            }
          `}
        />
      </mesh>

      {/* Orbital precision rings */}
      <mesh ref={ringARef} position={[0, 0, -0.8]}>
        <torusGeometry args={[3.45, 0.008, 12, 120]} />
        <meshBasicMaterial
          color="#00e5ff"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ringBRef} position={[0, 0.1, -1.2]}>
        <torusGeometry args={[4.35, 0.006, 12, 120]} />
        <meshBasicMaterial
          color="#6e7bff"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Floating Atmospheric Particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={0.052}
          color="#a8f1ff"
          transparent
          opacity={0.62}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
