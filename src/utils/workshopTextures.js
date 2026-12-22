import * as THREE from 'three';

/**
 * Procedural PBR-style CanvasTexture generators so the 3D workshop loads
 * instantaneously with realistic industrial concrete, epoxy bay floors,
 * asphalt roads, and painted booth grating — zero external network requests.
 */

export function createConcreteTexture(repeatX = 12, repeatY = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#CFD6DF';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle aggregate speckles
  for (let i = 0; i < 6500; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 180 + Math.floor(Math.random() * 45);
    ctx.fillStyle = `rgba(${v},${v + 4},${v + 9},0.28)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Expansion joint grid lines
  ctx.strokeStyle = 'rgba(71,85,105,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createEpoxyTexture(baseHex = '#DCE3EC', lineHex = '#94A3B8', repeatX = 6, repeatY = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = lineHex;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 252, 252);

  ctx.globalAlpha = 0.14;
  for (let i = 0; i < 1000; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#64748B';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createAsphaltTexture(repeatX = 16, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2B3340';
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 8000; i += 1) {
    const shade = 34 + Math.floor(Math.random() * 38);
    ctx.fillStyle = `rgba(${shade},${shade + 4},${shade + 8},0.45)`;
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
  }

  // Center dashed road markings
  ctx.fillStyle = '#F8FAFC';
  for (let x = 20; x < 512; x += 96) {
    ctx.fillRect(x, 123, 52, 10);
  }

  // Curb edge stripes
  ctx.fillStyle = 'rgba(245, 130, 32, 0.85)';
  ctx.fillRect(0, 8, 512, 6);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
  ctx.fillRect(0, 242, 512, 6);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSignboardTexture(title, subtitle = '', bg = '#092D63', accent = '#F58220') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 232, 1024, 24);
  ctx.fillRect(0, 0, 22, 256);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 66px Sora, Montserrat, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), 520, subtitle ? 108 : 124);

  if (subtitle) {
    ctx.fillStyle = accent;
    ctx.font = '700 32px Inter, Arial, sans-serif';
    ctx.fillText(subtitle.toUpperCase(), 520, 176);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
