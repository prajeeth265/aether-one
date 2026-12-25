"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createProceduralTextures } from "@/lib/textures";
import { clamp, lerp, scrollState, smoothstep } from "@/lib/scrollState";

interface EarCupRefs {
  assembly: THREE.Group | null;
  cushion: THREE.Group | null;
  baffle: THREE.Group | null;
  driver: THREE.Group | null;
  pcb: THREE.Group | null;
  shell: THREE.Group | null;
  grille: THREE.Group | null;
  halo: THREE.Mesh | null;
  sapphire: THREE.Mesh | null;
  yoke: THREE.Group | null;
}

function createEmptyCupRefs(): EarCupRefs {
  return {
    assembly: null,
    cushion: null,
    baffle: null,
    driver: null,
    pcb: null,
    shell: null,
    grille: null,
    halo: null,
    sapphire: null,
    yoke: null,
  };
}

export default function SpatialHeadset() {
  const rootRef = useRef<THREE.Group>(null);
  const headbandGroupRef = useRef<THREE.Group>(null);
  const innerSlingRef = useRef<THREE.Mesh>(null);
  const leftCup = useRef<EarCupRefs>(createEmptyCupRefs());
  const rightCup = useRef<EarCupRefs>(createEmptyCupRefs());
  const glowMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const textures = useMemo(() => createProceduralTextures(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  // Shared custom geometries built once
  const geometries = useMemo(() => {
    // 1. Sculpted CNC titanium outer ear shell via LatheGeometry (axis Y -> rotated to X)
    const shellPts = [
      new THREE.Vector2(0.01, -0.26),
      new THREE.Vector2(0.56, -0.26),
      new THREE.Vector2(0.74, -0.22),
      new THREE.Vector2(0.86, -0.10),
      new THREE.Vector2(0.90, 0.08),
      new THREE.Vector2(0.88, 0.24),
      new THREE.Vector2(0.78, 0.30),
      new THREE.Vector2(0.72, 0.30),
      new THREE.Vector2(0.70, 0.24),
      new THREE.Vector2(0.78, 0.06),
      new THREE.Vector2(0.68, -0.16),
      new THREE.Vector2(0.01, -0.18),
    ];
    const shellGeo = new THREE.LatheGeometry(shellPts, 72);
    shellGeo.rotateZ(-Math.PI / 2);
    shellGeo.scale(1, 1.14, 0.94);

    // 2. Sculpted memory-foam ear cushion (oval)
    const cushionGeo = new THREE.TorusGeometry(0.66, 0.22, 32, 72);
    cushionGeo.rotateY(Math.PI / 2);
    cushionGeo.scale(0.92, 1.16, 0.95);

    // 3. Outer sapphire domed touch plate
    const sapphirePts = [
      new THREE.Vector2(0.001, 0.065),
      new THREE.Vector2(0.18, 0.062),
      new THREE.Vector2(0.36, 0.050),
      new THREE.Vector2(0.52, 0.025),
      new THREE.Vector2(0.58, 0.0),
      new THREE.Vector2(0.58, -0.025),
      new THREE.Vector2(0.001, -0.025),
    ];
    const sapphireGeo = new THREE.LatheGeometry(sapphirePts, 64);
    sapphireGeo.rotateZ(-Math.PI / 2);
    sapphireGeo.scale(1, 1.12, 0.92);

    // 4. Swept parabolic headband outer arc
    const bandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.38, 0.78, 0),
      new THREE.Vector3(-1.28, 1.48, 0),
      new THREE.Vector3(-0.78, 2.02, 0),
      new THREE.Vector3(0, 2.18, 0),
      new THREE.Vector3(0.78, 2.02, 0),
      new THREE.Vector3(1.28, 1.48, 0),
      new THREE.Vector3(1.38, 0.78, 0),
    ]);
    const bandGeo = new THREE.TubeGeometry(bandCurve, 84, 0.145, 24, false);
    bandGeo.scale(1, 1, 1.85);

    // 5. Thin brushed silver crown rail on top of headband
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.30, 1.05, 0),
      new THREE.Vector3(-1.14, 1.62, 0),
      new THREE.Vector3(-0.68, 2.12, 0),
      new THREE.Vector3(0, 2.29, 0),
      new THREE.Vector3(0.68, 2.12, 0),
      new THREE.Vector3(1.14, 1.62, 0),
      new THREE.Vector3(1.30, 1.05, 0),
    ]);
    const railGeo = new THREE.TubeGeometry(railCurve, 64, 0.024, 12, false);

    // 6. Soft woven inner headband cushion sling
    const slingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.24, 0.94, 0),
      new THREE.Vector3(-1.05, 1.46, 0),
      new THREE.Vector3(-0.58, 1.83, 0),
      new THREE.Vector3(0, 1.94, 0),
      new THREE.Vector3(0.58, 1.83, 0),
      new THREE.Vector3(1.05, 1.46, 0),
      new THREE.Vector3(1.24, 0.94, 0),
    ]);
    const slingGeo = new THREE.TubeGeometry(slingCurve, 64, 0.088, 18, false);
    slingGeo.scale(1, 1, 1.65);

    // 7. Curved articulated gimbal yoke fork
    const yokeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.98, 0),
      new THREE.Vector3(0.18, 0.88, -0.35),
      new THREE.Vector3(0.18, 0.56, -0.82),
      new THREE.Vector3(0.08, 0.14, -0.94),
      new THREE.Vector3(0.0, 0.0, -0.92),
    ]);
    const yokeBackGeo = new THREE.TubeGeometry(yokeCurve, 40, 0.045, 14, false);

    const yokeFrontCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.98, 0),
      new THREE.Vector3(0.18, 0.88, 0.35),
      new THREE.Vector3(0.18, 0.56, 0.82),
      new THREE.Vector3(0.08, 0.14, 0.94),
      new THREE.Vector3(0.0, 0.0, 0.92),
    ]);
    const yokeFrontGeo = new THREE.TubeGeometry(yokeFrontCurve, 40, 0.045, 14, false);

    // 8. Pleated speaker diaphragm cone
    const conePts = [
      new THREE.Vector2(0.01, -0.05),
      new THREE.Vector2(0.14, -0.06),
      new THREE.Vector2(0.28, -0.02),
      new THREE.Vector2(0.42, 0.04),
      new THREE.Vector2(0.52, 0.02),
      new THREE.Vector2(0.58, 0.06),
    ];
    const coneGeo = new THREE.LatheGeometry(conePts, 48);
    coneGeo.rotateZ(-Math.PI / 2);
    coneGeo.scale(1, 1.08, 0.94);

    // 9. Acoustic halo glow ring
    const haloGeo = new THREE.TorusGeometry(0.60, 0.021, 16, 72);
    haloGeo.rotateY(Math.PI / 2);
    haloGeo.scale(1, 1.12, 0.92);

    // 10. Precision bezel trim ring
    const bezelGeo = new THREE.TorusGeometry(0.69, 0.028, 18, 72);
    bezelGeo.rotateY(Math.PI / 2);
    bezelGeo.scale(1, 1.12, 0.92);

    // 11. Driver coil ring
    const coilGeo = new THREE.TorusGeometry(0.32, 0.042, 20, 48);
    coilGeo.rotateY(Math.PI / 2);

    // 12. Neodymium magnet ring
    const magnetGeo = new THREE.TorusGeometry(0.46, 0.055, 16, 48);
    magnetGeo.rotateY(Math.PI / 2);

    return {
      shellGeo,
      cushionGeo,
      sapphireGeo,
      bandGeo,
      railGeo,
      slingGeo,
      yokeBackGeo,
      yokeFrontGeo,
      coneGeo,
      haloGeo,
      bezelGeo,
      coilGeo,
      magnetGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  // Materials created once and cleanly updated on frame
  const materials = useMemo(() => {
    const titanium = new THREE.MeshPhysicalMaterial({
      color: "#c8cdd6",
      metalness: 0.92,
      roughness: 0.24,
      bumpMap: textures.brushedBump,
      bumpScale: 0.012,
      roughnessMap: textures.brushedRoughness,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.5,
    });

    const darkTitanium = new THREE.MeshPhysicalMaterial({
      color: "#1b1e25",
      metalness: 0.86,
      roughness: 0.30,
      bumpMap: textures.brushedBump,
      bumpScale: 0.01,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
      envMapIntensity: 1.35,
    });

    const chrome = new THREE.MeshStandardMaterial({
      color: "#e6ebf2",
      metalness: 1.0,
      roughness: 0.08,
      envMapIntensity: 1.8,
    });

    const sapphire = new THREE.MeshPhysicalMaterial({
      color: "#0b111c",
      metalness: 0.15,
      roughness: 0.06,
      transmission: 0.55,
      thickness: 0.35,
      ior: 1.76,
      iridescence: 0.9,
      iridescenceIOR: 1.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.0,
    });

    const leather = new THREE.MeshStandardMaterial({
      color: "#111216",
      metalness: 0.06,
      roughness: 0.82,
      bumpMap: textures.leatherBump,
      bumpScale: 0.025,
      envMapIntensity: 0.55,
    });

    const grille = new THREE.MeshStandardMaterial({
      map: textures.meshMap,
      bumpMap: textures.meshBump,
      bumpScale: 0.04,
      metalness: 0.72,
      roughness: 0.38,
      envMapIntensity: 1.1,
    });

    const carbon = new THREE.MeshStandardMaterial({
      map: textures.carbonMap,
      metalness: 0.45,
      roughness: 0.32,
      envMapIntensity: 1.1,
    });

    const pcb = new THREE.MeshStandardMaterial({
      map: textures.pcbMap,
      metalness: 0.55,
      roughness: 0.34,
      emissive: new THREE.Color("#00a8c7"),
      emissiveMap: textures.pcbMap,
      emissiveIntensity: 0.65,
    });

    const copper = new THREE.MeshStandardMaterial({
      color: "#d48458",
      metalness: 0.96,
      roughness: 0.2,
      envMapIntensity: 1.6,
    });

    const diaphragm = new THREE.MeshPhysicalMaterial({
      color: "#222733",
      metalness: 0.68,
      roughness: 0.32,
      clearcoat: 0.25,
    });

    const innerFabric = new THREE.MeshStandardMaterial({
      color: "#0b0c10",
      roughness: 0.95,
      metalness: 0.05,
    });

    return {
      titanium,
      darkTitanium,
      chrome,
      sapphire,
      leather,
      grille,
      carbon,
      pcb,
      copper,
      diaphragm,
      innerFabric,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Accent colors for dynamic lighting presets
  const accentColorTarget = useMemo(() => new THREE.Color("#00e5ff"), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollState.progress;

    if (!scrollState.sceneReady) {
      scrollState.sceneReady = true;
    }

    // Dynamic accent glow color matching Section 4 interactive preset & scroll
    if (scrollState.lightingPreset === "violet") {
      accentColorTarget.set("#9b7bff");
    } else if (scrollState.lightingPreset === "studio") {
      accentColorTarget.set("#dce8ff");
    } else if (scrollState.lightingPreset === "obsidian") {
      accentColorTarget.set("#42f5ff");
    } else {
      accentColorTarget.set("#00e5ff");
    }
    if (glowMatRef.current) {
      glowMatRef.current.color.lerp(accentColorTarget, dt * 3.5);
      glowMatRef.current.emissive.lerp(accentColorTarget, dt * 3.5);
      const pulse = 1.6 + Math.sin(t * 2.2) * 0.35;
      glowMatRef.current.emissiveIntensity =
        scrollState.reducedMotion ? 1.8 : pulse + smoothstep(0.22, 0.42, p) * 0.6;
    }

    // Compute explosion factor: peaks in Section 2 (The Reveal), semi-open in Section 3 (Innovation), reassembles in Section 4 & 5
    const revealExplode =
      smoothstep(0.16, 0.33, p) * (1 - smoothstep(0.45, 0.60, p));
    const innovationSemi =
      smoothstep(0.43, 0.52, p) * (1 - smoothstep(0.66, 0.76, p)) * 0.42;
    const manualBoost = scrollState.inspectExplode ? 1.0 : 0.0;
    const explode = clamp(Math.max(revealExplode, innovationSemi, manualBoost), 0, 1);

    // Subtle floating idle motion
    const floatY = scrollState.reducedMotion ? 0 : Math.sin(t * 1.15) * 0.065;
    const floatRotZ = scrollState.reducedMotion ? 0 : Math.cos(t * 0.8) * 0.018;

    // Root transform choreographed cleanly across all 5 cinematic sections
    if (rootRef.current) {
      const aspect = state.size.width / Math.max(state.size.height, 1);
      // Smoothly reduce horizontal offsets as viewport narrows so product never clips off-edge
      const wideFactor = clamp((aspect - 0.85) / 0.85, 0, 1);

      const heroX = 0;
      const revealX = 0.28 * smoothstep(0.18, 0.32, p) * (1 - smoothstep(0.44, 0.56, p));
      const innoX = -0.85 * smoothstep(0.44, 0.55, p) * (1 - smoothstep(0.66, 0.76, p));
      const expX = 0.0;
      const ctaX = -1.15 * smoothstep(0.78, 0.94, p);

      const targetX = (heroX + revealX + innoX + expX + ctaX) * wideFactor;
      const targetY =
        -0.22 +
        floatY +
        smoothstep(0.20, 0.36, p) * 0.10 -
        smoothstep(0.78, 0.94, p) * 0.06;

      // Progressive rotation across the whole story
      const baseRotY =
        -0.48 +
        p * Math.PI * 2.15 +
        (scrollState.reducedMotion ? 0 : scrollState.mouseX * 0.28);
      const baseRotX =
        0.12 +
        Math.sin(p * Math.PI * 1.7) * 0.16 +
        (scrollState.reducedMotion ? 0 : -scrollState.mouseY * 0.14);
      const baseRotZ =
        floatRotZ + Math.sin(p * Math.PI * 2) * 0.05;

      // Slightly smaller, sleeker cinematic scale that breathes on every aspect ratio
      const aspectScale = clamp(0.68 + wideFactor * 0.10, 0.66, 0.78);
      const targetScale =
        aspectScale *
        (1.0 +
          smoothstep(0.12, 0.28, p) * 0.06 -
          smoothstep(0.28, 0.44, p) * 0.10 +
          smoothstep(0.68, 0.84, p) * 0.14 -
          smoothstep(0.86, 1.0, p) * 0.08);

      rootRef.current.position.x = lerp(rootRef.current.position.x, targetX, dt * 4.2);
      rootRef.current.position.y = lerp(rootRef.current.position.y, targetY, dt * 4.2);
      rootRef.current.rotation.y = lerp(rootRef.current.rotation.y, baseRotY, dt * 4.2);
      rootRef.current.rotation.x = lerp(rootRef.current.rotation.x, baseRotX, dt * 4.2);
      rootRef.current.rotation.z = lerp(rootRef.current.rotation.z, baseRotZ, dt * 4.2);
      const s = lerp(rootRef.current.scale.x, targetScale, dt * 4.0);
      rootRef.current.scale.setScalar(s);
    }

    // Headband glides up cleanly during exploded view
    if (headbandGroupRef.current) {
      headbandGroupRef.current.position.y = lerp(
        headbandGroupRef.current.position.y,
        explode * 0.88,
        dt * 5.0
      );
      headbandGroupRef.current.rotation.x = lerp(
        headbandGroupRef.current.rotation.x,
        -explode * 0.12,
        dt * 5.0
      );
    }
    if (innerSlingRef.current) {
      innerSlingRef.current.position.y = lerp(
        innerSlingRef.current.position.y,
        -explode * 0.24,
        dt * 5.0
      );
    }

    // Explode each ear cup symmetrically with layered axial vectors
    const animateCup = (cup: EarCupRefs, side: -1 | 1) => {
      if (cup.assembly) {
        cup.assembly.position.x = lerp(
          cup.assembly.position.x,
          side * (1.26 + explode * 0.42),
          dt * 5.0
        );
        cup.assembly.rotation.z = lerp(
          cup.assembly.rotation.z,
          side * (0.14 - explode * 0.14),
          dt * 5.0
        );
      }
      if (cup.yoke) {
        cup.yoke.position.y = lerp(cup.yoke.position.y, explode * 0.36, dt * 5.0);
      }
      if (cup.cushion) {
        cup.cushion.position.x = lerp(
          cup.cushion.position.x,
          -side * (0.28 + explode * 1.15),
          dt * 5.2
        );
      }
      if (cup.baffle) {
        cup.baffle.position.x = lerp(
          cup.baffle.position.x,
          -side * (0.11 + explode * 0.72),
          dt * 5.2
        );
      }
      if (cup.driver) {
        cup.driver.position.x = lerp(
          cup.driver.position.x,
          side * (0.0 + explode * 0.12),
          dt * 5.2
        );
        cup.driver.rotation.x = lerp(
          cup.driver.rotation.x,
          explode * t * 0.45 * side,
          dt * 3.0
        );
      }
      if (cup.pcb) {
        cup.pcb.position.x = lerp(
          cup.pcb.position.x,
          side * (0.14 + explode * 0.54),
          dt * 5.2
        );
        cup.pcb.rotation.x = lerp(
          cup.pcb.rotation.x,
          explode * -0.35 * side,
          dt * 4.0
        );
      }
      if (cup.shell) {
        cup.shell.position.x = lerp(
          cup.shell.position.x,
          side * (0.20 + explode * 0.96),
          dt * 5.2
        );
      }
      if (cup.grille) {
        cup.grille.position.x = lerp(
          cup.grille.position.x,
          side * (0.43 + explode * 1.38),
          dt * 5.2
        );
      }
      if (cup.halo) {
        cup.halo.position.x = lerp(
          cup.halo.position.x,
          side * (0.46 + explode * 1.56),
          dt * 5.2
        );
      }
      if (cup.sapphire) {
        cup.sapphire.position.x = lerp(
          cup.sapphire.position.x,
          side * (0.49 + explode * 1.88),
          dt * 5.2
        );
      }
    };

    animateCup(leftCup.current, -1);
    animateCup(rightCup.current, 1);
  });

  const renderEarCup = (side: -1 | 1, refs: React.MutableRefObject<EarCupRefs>) => {
    const faceRotY = side === 1 ? Math.PI / 2 : -Math.PI / 2;
    const mirror = side === 1 ? 1 : -1;

    return (
      <group
        ref={(el) => {
          refs.current.assembly = el;
        }}
        position={[side * 1.26, -0.05, 0]}
        rotation={[0, 0, side * 0.14]}
      >
        {/* Articulated Gimbal Yoke & Slider */}
        <group
          ref={(el) => {
            refs.current.yoke = el;
          }}
        >
          <mesh
            geometry={geometries.yokeBackGeo}
            material={materials.chrome}
            scale={[mirror, 1, 1]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={geometries.yokeFrontGeo}
            material={materials.chrome}
            scale={[mirror, 1, 1]}
            castShadow
            receiveShadow
          />
          {/* Slider stem */}
          <mesh
            position={[side * 0.02, 1.12, 0]}
            material={materials.chrome}
            castShadow
          >
            <cylinderGeometry args={[0.052, 0.052, 0.36, 20]} />
          </mesh>
          {/* Titanium collar detent */}
          <mesh position={[side * 0.02, 0.96, 0]} material={materials.darkTitanium}>
            <cylinderGeometry args={[0.088, 0.075, 0.10, 24]} />
          </mesh>
          {/* Pivot caps */}
          {[0.92, -0.92].map((zPos) => (
            <mesh
              key={zPos}
              position={[0, 0, zPos]}
              rotation={[Math.PI / 2, 0, 0]}
              material={materials.titanium}
            >
              <cylinderGeometry args={[0.08, 0.08, 0.09, 24]} />
            </mesh>
          ))}
        </group>

        {/* 1. Memory-Foam Ear Cushion */}
        <group
          ref={(el) => {
            refs.current.cushion = el;
          }}
          position={[-side * 0.28, 0, 0]}
        >
          <mesh
            geometry={geometries.cushionGeo}
            material={materials.leather}
            castShadow
            receiveShadow
          />
          {/* Inner acoustic cloth scrim */}
          <mesh
            position={[side * 0.05, 0, 0]}
            rotation={[0, faceRotY, 0]}
            scale={[0.92, 1.12, 1]}
            material={materials.innerFabric}
          >
            <circleGeometry args={[0.56, 48]} />
          </mesh>
        </group>

        {/* 2. Internal Acoustic Baffle Ring */}
        <group
          ref={(el) => {
            refs.current.baffle = el;
          }}
          position={[-side * 0.11, 0, 0]}
        >
          <mesh
            rotation={[0, Math.PI / 2, 0]}
            scale={[0.94, 1.12, 1]}
            material={materials.carbon}
          >
            <torusGeometry args={[0.62, 0.06, 16, 64]} />
          </mesh>
          {/* Precision micro-screws */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[0, Math.sin(ang) * 0.68, Math.cos(ang) * 0.58]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.chrome}
              >
                <cylinderGeometry args={[0.025, 0.025, 0.05, 12]} />
              </mesh>
            );
          })}
        </group>

        {/* 3. Dual Neodymium Driver + Copper Voice Coil */}
        <group
          ref={(el) => {
            refs.current.driver = el;
          }}
          position={[0, 0, 0]}
        >
          <mesh
            geometry={geometries.magnetGeo}
            material={materials.darkTitanium}
            castShadow
          />
          <mesh
            geometry={geometries.coilGeo}
            material={materials.copper}
          />
          <mesh
            geometry={geometries.coneGeo}
            material={materials.diaphragm}
            scale={[mirror, 1, 1]}
          />
          {/* Central titanium phase plug */}
          <mesh
            position={[-side * 0.06, 0, 0]}
            rotation={[0, 0, side * Math.PI / 2]}
            material={materials.chrome}
          >
            <sphereGeometry args={[0.14, 28, 28]} />
          </mesh>
        </group>

        {/* 4. Internal Neural DSP PCB Board */}
        <group
          ref={(el) => {
            refs.current.pcb = el;
          }}
          position={[side * 0.14, 0, 0]}
        >
          <mesh
            rotation={[0, 0, Math.PI / 2]}
            scale={[1, 1, 1]}
            material={materials.pcb}
          >
            <cylinderGeometry args={[0.52, 0.52, 0.036, 48]} />
          </mesh>
          {/* Neural Audio Core chip */}
          <mesh position={[side * 0.03, 0, 0]} material={materials.darkTitanium}>
            <boxGeometry args={[0.05, 0.24, 0.24]} />
          </mesh>
        </group>

        {/* 5. CNC Anodized Titanium Ear Shell */}
        <group
          ref={(el) => {
            refs.current.shell = el;
          }}
          position={[side * 0.20, 0, 0]}
        >
          <mesh
            geometry={geometries.shellGeo}
            material={materials.titanium}
            scale={[mirror, 1, 1]}
            castShadow
            receiveShadow
          />
          <mesh
            position={[side * 0.24, 0, 0]}
            geometry={geometries.bezelGeo}
            material={materials.chrome}
          />
        </group>

        {/* 6. Micro-Perforated Outer Acoustic Grille */}
        <group
          ref={(el) => {
            refs.current.grille = el;
          }}
          position={[side * 0.43, 0, 0]}
        >
          <mesh
            rotation={[0, faceRotY, 0]}
            scale={[0.92, 1.12, 1]}
            material={materials.grille}
          >
            <circleGeometry args={[0.62, 64]} />
          </mesh>
        </group>

        {/* 7. Electric Cyan Acoustic Halo Ring */}
        <mesh
          ref={(el) => {
            refs.current.halo = el;
          }}
          position={[side * 0.46, 0, 0]}
          geometry={geometries.haloGeo}
        >
          <meshStandardMaterial
            ref={side === 1 ? glowMatRef : undefined}
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>

        {/* 8. Domed Sapphire Glass Touch Plate */}
        <mesh
          ref={(el) => {
            refs.current.sapphire = el;
          }}
          position={[side * 0.49, 0, 0]}
          geometry={geometries.sapphireGeo}
          material={materials.sapphire}
          scale={[mirror, 1, 1]}
          castShadow
        />
      </group>
    );
  };

  return (
    <group ref={rootRef} name="aether-one-headset">
      {/* Headband Assembly */}
      <group ref={headbandGroupRef}>
        <mesh
          geometry={geometries.bandGeo}
          material={materials.darkTitanium}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.railGeo}
          material={materials.chrome}
          castShadow
        />
        {/* Inner soft acoustic sling */}
        <mesh
          ref={innerSlingRef}
          geometry={geometries.slingGeo}
          material={materials.leather}
          castShadow
        />
        {/* Left & Right Headband End Caps */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 1.37, 0.80, 0]}>
            <mesh
              rotation={[0, 0, side * 0.16]}
              material={materials.titanium}
              castShadow
            >
              <cylinderGeometry args={[0.16, 0.14, 0.22, 28]} />
            </mesh>
            <mesh
              position={[side * 0.01, -0.10, 0]}
              rotation={[0, 0, side * 0.16]}
              material={materials.chrome}
            >
              <torusGeometry args={[0.135, 0.015, 12, 32]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Left & Right Articulated Ear Cups */}
      {renderEarCup(-1, leftCup)}
      {renderEarCup(1, rightCup)}
    </group>
  );
}
