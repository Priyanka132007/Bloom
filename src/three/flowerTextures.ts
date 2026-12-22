import * as THREE from "three";

export interface TexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const cache: {
  lily?: TexturePair;
  rose?: TexturePair;
  tulip?: TexturePair;
  sunflowerDisc?: TexturePair;
  foliage?: TexturePair;
  paper?: Record<string, TexturePair>;
  ribbonBump?: THREE.CanvasTexture;
  contactShadow?: THREE.CanvasTexture;
} = {};

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finalizeColorTex(canvas: HTMLCanvasElement, repeat = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTex(canvas: HTMLCanvasElement, repeat = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  if (repeat > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  tex.needsUpdate = true;
  return tex;
}

export function getLilyTextureSet(): TexturePair {
  if (cache.lily) return cache.lily;
  const rand = seededRandom(101);

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    const grad = cCtx.createLinearGradient(0, 512, 0, 0);
    grad.addColorStop(0.0, "#cbe3bc"); // fresh chartreuse throat
    grad.addColorStop(0.18, "#f0c8d3");
    grad.addColorStop(0.55, "#ffffff");
    grad.addColorStop(1.0, "#fff9fb");
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 512);

    // Subtle longitudinal botanical veins
    for (let v = -8; v <= 8; v++) {
      const xStart = 256 + v * 6;
      const xEnd = 256 + v * 28;
      cCtx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      cCtx.lineWidth = v === 0 ? 5 : 2;
      cCtx.beginPath();
      cCtx.moveTo(xStart, 512);
      cCtx.quadraticCurveTo((xStart + xEnd) * 0.5, 256, xEnd, 16);
      cCtx.stroke();

      bCtx.strokeStyle = v === 0 ? "rgba(240,240,240,0.9)" : "rgba(180,180,180,0.45)";
      bCtx.lineWidth = v === 0 ? 8 : 2.5;
      bCtx.beginPath();
      bCtx.moveTo(xStart, 512);
      bCtx.quadraticCurveTo((xStart + xEnd) * 0.5, 256, xEnd, 16);
      bCtx.stroke();
    }

    // Authentic Oriental lily speckles near lower-mid throat
    for (let i = 0; i < 65; i++) {
      const spread = (rand() - 0.5) * 185;
      const y = 260 + rand() * 190;
      const x = 256 + spread * (1 - (y - 260) / 360);
      const r = 1.6 + rand() * 3.1;

      cCtx.fillStyle = `rgba(132, 34, 66, ${0.24 + rand() * 0.34})`;
      cCtx.beginPath();
      cCtx.ellipse(x, y, r * 0.75, r * 1.25, 0, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = "rgba(235, 235, 235, 0.7)";
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  cache.lily = {
    map: finalizeColorTex(colorCanvas),
    bumpMap: finalizeDataTex(bumpCanvas),
  };
  return cache.lily;
}

export function getRoseTextureSet(): TexturePair {
  if (cache.rose) return cache.rose;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    // Velvet rose radial shading: slightly deeper base, luminous sunlit edge
    const grad = cCtx.createRadialGradient(256, 460, 24, 256, 220, 390);
    grad.addColorStop(0.0, "#d7d2d4");
    grad.addColorStop(0.32, "#efefef");
    grad.addColorStop(0.85, "#ffffff");
    grad.addColorStop(1.0, "#f9f6f7");
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 512);

    // Delicate fan of micro-veins
    for (let i = -14; i <= 14; i++) {
      const startX = 256 + i * 5;
      const endX = 256 + i * 18;
      cCtx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      cCtx.lineWidth = 1.5;
      cCtx.beginPath();
      cCtx.moveTo(startX, 512);
      cCtx.quadraticCurveTo(256 + i * 12, 260, endX, 12);
      cCtx.stroke();

      bCtx.strokeStyle = "rgba(165, 165, 165, 0.35)";
      bCtx.lineWidth = 1.6;
      bCtx.beginPath();
      bCtx.moveTo(startX, 512);
      bCtx.quadraticCurveTo(256 + i * 12, 260, endX, 12);
      bCtx.stroke();
    }
  }

  cache.rose = {
    map: finalizeColorTex(colorCanvas),
    bumpMap: finalizeDataTex(bumpCanvas),
  };
  return cache.rose;
}

export function getTulipTextureSet(): TexturePair {
  if (cache.tulip) return cache.tulip;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    const grad = cCtx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0, "#dfead2");
    grad.addColorStop(0.2, "#f7f5f2");
    grad.addColorStop(1, "#ffffff");
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 256, 256);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 24; i++) {
      const x = (i / 24) * 256;
      cCtx.strokeStyle = "rgba(255,255,255,0.28)";
      cCtx.lineWidth = 1.5;
      cCtx.beginPath();
      cCtx.moveTo(x, 256);
      cCtx.lineTo(x + (x - 128) * 0.12, 0);
      cCtx.stroke();

      bCtx.strokeStyle = "rgba(160,160,160,0.35)";
      bCtx.lineWidth = 1.5;
      bCtx.beginPath();
      bCtx.moveTo(x, 256);
      bCtx.lineTo(x + (x - 128) * 0.12, 0);
      bCtx.stroke();
    }
  }

  cache.tulip = {
    map: finalizeColorTex(colorCanvas),
    bumpMap: finalizeDataTex(bumpCanvas),
  };
  return cache.tulip;
}

export function getSunflowerDiscTexture(): TexturePair {
  if (cache.sunflowerDisc) return cache.sunflowerDisc;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    const grad = cCtx.createRadialGradient(256, 256, 20, 256, 256, 250);
    grad.addColorStop(0, "#24160e");
    grad.addColorStop(0.55, "#3d2616");
    grad.addColorStop(0.84, "#5c3b19");
    grad.addColorStop(1, "#8d6219");
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = "#686868";
    bCtx.fillRect(0, 0, 512, 512);

    // Fibonacci phyllotaxis seed florets
    const count = 420;
    const goldenAngle = 2.39996323;
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(i / count) * 238;
      const theta = i * goldenAngle;
      const x = 256 + Math.cos(theta) * r;
      const y = 256 + Math.sin(theta) * r;
      const seedR = 3.2 + (i / count) * 3.4;

      cCtx.fillStyle =
        r > 180 ? "#9d7021" : r > 125 ? "#57371a" : "#2e1c11";
      cCtx.beginPath();
      cCtx.arc(x, y, seedR, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = "#d8d8d8";
      bCtx.beginPath();
      bCtx.arc(x, y, seedR * 0.88, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  cache.sunflowerDisc = {
    map: finalizeColorTex(colorCanvas),
    bumpMap: finalizeDataTex(bumpCanvas),
  };
  return cache.sunflowerDisc;
}

export function getFoliageTextureSet(): TexturePair {
  if (cache.foliage) return cache.foliage;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    const grad = cCtx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0, "#dce4d9");
    grad.addColorStop(1, "#ffffff");
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 256, 256);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);

    // Midrib + pinnate veins
    cCtx.strokeStyle = "rgba(255,255,255,0.45)";
    cCtx.lineWidth = 3;
    cCtx.beginPath();
    cCtx.moveTo(128, 256);
    cCtx.lineTo(128, 8);
    cCtx.stroke();

    bCtx.strokeStyle = "#d0d0d0";
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.moveTo(128, 256);
    bCtx.lineTo(128, 8);
    bCtx.stroke();

    for (let y = 32; y < 230; y += 26) {
      [-1, 1].forEach((side) => {
        cCtx.lineWidth = 1.4;
        cCtx.beginPath();
        cCtx.moveTo(128, y + 12);
        cCtx.quadraticCurveTo(128 + side * 42, y, 128 + side * 88, y - 16);
        cCtx.stroke();

        bCtx.lineWidth = 2;
        bCtx.beginPath();
        bCtx.moveTo(128, y + 12);
        bCtx.quadraticCurveTo(128 + side * 42, y, 128 + side * 88, y - 16);
        bCtx.stroke();
      });
    }
  }

  cache.foliage = {
    map: finalizeColorTex(colorCanvas),
    bumpMap: finalizeDataTex(bumpCanvas),
  };
  return cache.foliage;
}

export function getPaperTextureSet(isKraft = false): TexturePair {
  const key = isKraft ? "kraft" : "linen";
  if (!cache.paper) cache.paper = {};
  if (cache.paper[key]) return cache.paper[key];

  const rand = seededRandom(isKraft ? 303 : 202);
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    cCtx.fillStyle = "#ffffff";
    cCtx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        const noise = Math.floor(rand() * (isKraft ? 26 : 12));
        const c = 255 - noise;
        cCtx.fillStyle = `rgb(${c},${c - 1},${c - 2})`;
        cCtx.fillRect(x, y, 2, 2);

        const b = 120 + Math.floor(rand() * 20);
        bCtx.fillStyle = `rgb(${b},${b},${b})`;
        bCtx.fillRect(x, y, 2, 2);
      }
    }

    // Subtle woven paper grain
    cCtx.strokeStyle = isKraft
      ? "rgba(130, 96, 62, 0.14)"
      : "rgba(205, 194, 184, 0.16)";
    cCtx.lineWidth = 1;
    for (let i = 0; i < 256; i += 6) {
      cCtx.beginPath();
      cCtx.moveTo(0, i);
      cCtx.lineTo(256, i);
      cCtx.stroke();
    }
  }

  cache.paper[key] = {
    map: finalizeColorTex(colorCanvas, 3),
    bumpMap: finalizeDataTex(bumpCanvas, 3),
  };
  return cache.paper[key];
}

export function getSatinRibbonBumpTexture(): THREE.CanvasTexture {
  if (cache.ribbonBump) return cache.ribbonBump;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#989898";
    ctx.lineWidth = 1;
    for (let i = -128; i < 256; i += 3) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();
    }
  }
  cache.ribbonBump = finalizeDataTex(canvas, 6);
  return cache.ribbonBump;
}

export function getContactShadowTexture(): THREE.CanvasTexture {
  if (cache.contactShadow) return cache.contactShadow;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
    grad.addColorStop(0, "rgba(38, 25, 29, 0.36)");
    grad.addColorStop(0.5, "rgba(38, 25, 29, 0.14)");
    grad.addColorStop(0.82, "rgba(38, 25, 29, 0.04)");
    grad.addColorStop(1, "rgba(38, 25, 29, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  cache.contactShadow = finalizeColorTex(canvas);
  return cache.contactShadow;
}
