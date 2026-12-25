import * as THREE from "three";

export interface ProceduralTextureSet {
  brushedBump: THREE.CanvasTexture;
  brushedRoughness: THREE.CanvasTexture;
  meshMap: THREE.CanvasTexture;
  meshBump: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  carbonMap: THREE.CanvasTexture;
  pcbMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(): ProceduralTextureSet {
  // 1. Brushed titanium bump + roughness
  const [brushC, brushCtx] = makeCanvas(512, 512);
  brushCtx.fillStyle = "#808080";
  brushCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const y = Math.random() * 512;
    const lum = 100 + Math.floor(Math.random() * 65);
    const alpha = 0.08 + Math.random() * 0.22;
    brushCtx.strokeStyle = `rgba(${lum},${lum},${lum},${alpha})`;
    brushCtx.lineWidth = Math.random() < 0.8 ? 1 : 2;
    brushCtx.beginPath();
    brushCtx.moveTo(0, y);
    brushCtx.lineTo(512, y + (Math.random() - 0.5) * 1.5);
    brushCtx.stroke();
  }
  const brushedBump = finalizeTexture(brushC, 2, 2);

  const [roughC, roughCtx] = makeCanvas(512, 512);
  roughCtx.fillStyle = "#555555";
  roughCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const y = Math.random() * 512;
    const lum = 60 + Math.floor(Math.random() * 75);
    roughCtx.strokeStyle = `rgba(${lum},${lum},${lum},0.25)`;
    roughCtx.beginPath();
    roughCtx.moveTo(0, y);
    roughCtx.lineTo(512, y);
    roughCtx.stroke();
  }
  const brushedRoughness = finalizeTexture(roughC, 2, 2);

  // 2. Micro-perforated acoustic grille mesh
  const [meshC, meshCtx] = makeCanvas(512, 512);
  meshCtx.fillStyle = "#181a20";
  meshCtx.fillRect(0, 0, 512, 512);
  const [meshBC, meshBCtx] = makeCanvas(512, 512);
  meshBCtx.fillStyle = "#e0e0e0";
  meshBCtx.fillRect(0, 0, 512, 512);

  const step = 16;
  for (let y = 0; y < 512; y += step) {
    const offset = (y / step) % 2 === 0 ? 0 : step / 2;
    for (let x = 0; x < 512; x += step) {
      meshCtx.fillStyle = "#040507";
      meshCtx.beginPath();
      meshCtx.arc(x + offset, y + step / 2, 4.1, 0, Math.PI * 2);
      meshCtx.fill();

      meshCtx.strokeStyle = "rgba(180,190,210,0.22)";
      meshCtx.lineWidth = 0.8;
      meshCtx.stroke();

      meshBCtx.fillStyle = "#101010";
      meshBCtx.beginPath();
      meshBCtx.arc(x + offset, y + step / 2, 4.3, 0, Math.PI * 2);
      meshBCtx.fill();
    }
  }
  const meshMap = finalizeTexture(meshC, 3, 3, true);
  const meshBump = finalizeTexture(meshBC, 3, 3);

  // 3. Soft acoustic leather grain for ear cushions
  const [lC, lCtx] = makeCanvas(256, 256);
  lCtx.fillStyle = "#7f7f7f";
  lCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.8 + Math.random() * 2.2;
    const lum = 90 + Math.floor(Math.random() * 80);
    lCtx.fillStyle = `rgba(${lum},${lum},${lum},0.16)`;
    lCtx.beginPath();
    lCtx.arc(x, y, r, 0, Math.PI * 2);
    lCtx.fill();
  }
  const leatherBump = finalizeTexture(lC, 4, 2);

  // 4. Carbon weave pattern for internal chassis accents
  const [cC, cCtx] = makeCanvas(256, 256);
  cCtx.fillStyle = "#0d0f13";
  cCtx.fillRect(0, 0, 256, 256);
  const cell = 16;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const diag = ((x + y) / cell) % 2 === 0;
      const g = cCtx.createLinearGradient(x, y, x + cell, y + cell);
      if (diag) {
        g.addColorStop(0, "#14171f");
        g.addColorStop(0.5, "#252934");
        g.addColorStop(1, "#0d0f14");
      } else {
        g.addColorStop(0, "#0b0d11");
        g.addColorStop(0.5, "#1d212b");
        g.addColorStop(1, "#12151c");
      }
      cCtx.fillStyle = g;
      cCtx.fillRect(x, y, cell, cell);
    }
  }
  const carbonMap = finalizeTexture(cC, 4, 4, true);

  // 5. Internal DSP neural board texture
  const [pC, pCtx] = makeCanvas(256, 256);
  pCtx.fillStyle = "#08131a";
  pCtx.fillRect(0, 0, 256, 256);
  pCtx.strokeStyle = "#00e5ff";
  pCtx.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) {
    const startX = (i * 19) % 240 + 8;
    const startY = (i * 31) % 240 + 8;
    pCtx.globalAlpha = 0.28 + (i % 3) * 0.18;
    pCtx.beginPath();
    pCtx.moveTo(startX, startY);
    pCtx.lineTo(startX + (i % 2 === 0 ? 48 : -36), startY);
    pCtx.lineTo(startX + (i % 2 === 0 ? 64 : -52), startY + (i % 2 === 0 ? 22 : -22));
    pCtx.stroke();
    pCtx.fillStyle = "#6e7bff";
    pCtx.beginPath();
    pCtx.arc(startX, startY, 2.2, 0, Math.PI * 2);
    pCtx.fill();
  }
  pCtx.globalAlpha = 1;
  pCtx.fillStyle = "#16202a";
  pCtx.fillRect(92, 92, 72, 72);
  pCtx.strokeStyle = "#00e5ff";
  pCtx.lineWidth = 2;
  pCtx.strokeRect(92, 92, 72, 72);
  const pcbMap = finalizeTexture(pC, 1, 1, true);

  return {
    brushedBump,
    brushedRoughness,
    meshMap,
    meshBump,
    leatherBump,
    carbonMap,
    pcbMap,
    dispose: () => {
      brushedBump.dispose();
      brushedRoughness.dispose();
      meshMap.dispose();
      meshBump.dispose();
      leatherBump.dispose();
      carbonMap.dispose();
      pcbMap.dispose();
    },
  };
}
