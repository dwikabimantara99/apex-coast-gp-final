// Rich procedural canvas textures for wet-sheen asphalt, coastal turf, ocean ripples, weathered stone,
// pine wood decks, checkered finish, APEX COAST GP gantry, and unclipped SHORTCUT >>> signs.

const THREE = window.THREE;

export function makeSkyCanvas(biome) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, biome.skyTop);
  g.addColorStop(0.58, biome.skyMid);
  g.addColorStop(1.0, biome.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // Soft subtle high-altitude cirrus bands
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < 14; i += 1) {
    const x = (i * 113) % 512;
    const y = 32 + (i * 37) % 165;
    ctx.beginPath();
    ctx.ellipse(x, y, 42 + (i % 3) * 26, 4.5 + (i % 2) * 3, -0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

export function makeAsphaltTex(hex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = new THREE.Color(hex).getStyle();
  ctx.fillRect(0, 0, 256, 256);

  // Subtle tarmac speckle grain
  for (let i = 0; i < 2400; i += 1) {
    const x = (i * 73) % 256;
    const y = (i * 139 + (i >> 3) * 19) % 256;
    const v = 14 + (i % 16);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Darker rubber racing grooves
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(44, 0, 48, 256);
  ctx.fillRect(164, 0, 48, 256);
  // Crisp white edge lines
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(5, 0, 7, 256);
  ctx.fillRect(244, 0, 7, 256);
  // Center dashed lane dividers
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillRect(124, 18, 8, 92);
  ctx.fillRect(124, 148, 8, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 96);
  return tex;
}

export function makeTurfTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3d7d2f';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i += 1) {
    const x = (i * 59) % 256;
    const y = (i * 97 + (i >> 4) * 13) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#2b5e21' : i % 3 === 1 ? '#4d963a' : '#356f28';
    ctx.fillRect(x, y, 3, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

export function makeOceanTex(hex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = new THREE.Color(hex).getStyle();
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let y = 8; y < 256; y += 16) {
    ctx.fillRect((y * 13) % 200, y, 68, 3);
    ctx.fillRect((y * 29 + 90) % 210, y + 7, 46, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  return tex;
}

export function makeStoneTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8c4b8';
  ctx.fillRect(0, 0, 128, 64);
  for (let i = 0; i < 600; i += 1) {
    const v = 155 + (i % 55);
    ctx.fillStyle = `rgb(${v},${v - 2},${v - 8})`;
    ctx.fillRect((i * 37) % 128, (i * 17) % 64, 3, 2);
  }
  ctx.fillStyle = 'rgba(60,55,48,0.35)';
  ctx.fillRect(0, 30, 128, 3);
  ctx.fillRect(62, 0, 3, 64);
  return new THREE.CanvasTexture(c);
}

export function makeCheckerTex(cols = 16, rows = 4) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  const cw = c.width / cols;
  const ch = c.height / rows;
  for (let r = 0; r < rows; r += 1) {
    for (let k = 0; k < cols; k += 1) {
      ctx.fillStyle = (r + k) % 2 === 0 ? '#f8fafc' : '#111827';
      ctx.fillRect(k * cw, r * ch, cw, ch);
    }
  }
  return new THREE.CanvasTexture(c);
}

export function makeGantryBannerTex() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#0c2342');
  g.addColorStop(1, '#103563');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 0, 1024, 8);
  ctx.fillRect(0, 120, 1024, 8);
  ctx.font = '900 italic 76px "Segoe UI", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('APEX COAST GP', 512, 66);
  return new THREE.CanvasTexture(c);
}

export function makeShortcutWoodTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9c6631';
  ctx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 24) {
    ctx.fillStyle = y % 48 === 0 ? '#b47b3f' : '#8d5827';
    ctx.fillRect(0, y, 128, 22);
    ctx.fillStyle = '#5c3615';
    ctx.fillRect(0, y + 22, 128, 2);
  }
  ctx.fillStyle = '#ffd84d';
  for (let y = 26; y < 256; y += 84) {
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(108, y + 36);
    ctx.lineTo(108, y + 54);
    ctx.lineTo(64, y + 18);
    ctx.lineTo(20, y + 54);
    ctx.lineTo(20, y + 36);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  return tex;
}

export function makeShortcutSignTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffd230';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 118);
  ctx.fillStyle = '#0b1628';
  ctx.font = '900 58px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHORTCUT >>>', 256, 66);
  return new THREE.CanvasTexture(c);
}

export function makeChevronSignTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffd230';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = '#0b1628';
  ctx.font = '900 72px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('>>>', 128, 68);
  return new THREE.CanvasTexture(c);
}

export function makeItemCrateTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = '#0b1628';
  ctx.font = '900 76px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 64, 68);
  return new THREE.CanvasTexture(c);
}
