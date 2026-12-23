// Sunlit volcanic coast scene: textured sky, shimmering ocean, contoured island turf, forested volcano peak & lighting.

import { makeSkyCanvas, makeTurfTex, makeOceanTex } from './textures.js';

const THREE = window.THREE;

function buildIslandTerrain(spline, biome) {
  const geo = new THREE.PlaneGeometry(580, 580, 82, 82);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cGrass = new THREE.Color(biome.grassHex);
  const cDark = new THREE.Color(biome.grassDarkHex);
  const cSand = new THREE.Color(biome.sandHex);
  const cRock = new THREE.Color(biome.rockHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = spline.groundY(x, z);
    pos.setY(i, y);
    if (y < 0.28) tmp.copy(cSand);
    else if (y > 8.5) tmp.copy(cDark).lerp(cRock, Math.min(1, (y - 8.5) / 4.2));
    else tmp.copy(cGrass).lerp(cDark, 0.25 + 0.25 * Math.sin(x * 0.05) * Math.cos(z * 0.05));
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: makeTurfTex(), vertexColors: true }));
}

function buildCoastalVolcano(x, z, r, h, biome) {
  const g = new THREE.Group();
  const geo = new THREE.ConeGeometry(r, h, 16, 6);
  const pos = geo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color(biome.pineHex);
  const cPeak = new THREE.Color(biome.rockHex);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const vy = (pos.getY(i) + h * 0.5) / h;
    tmp.copy(cBase).lerp(cPeak, Math.max(0, Math.min(1, (vy - 0.52) / 0.35)));
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const cone = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  cone.position.y = h * 0.44;
  g.add(cone);
  g.position.set(x, -2.5, z);
  return g;
}

export function buildCoastScene(canvas, spline, biome) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.background = makeSkyCanvas(biome);
  scene.fog = new THREE.Fog(biome.fogHex, 195, 560);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / Math.max(1, window.innerHeight), 0.3, 950);

  scene.add(new THREE.HemisphereLight(0xd9f2ff, 0x2d4a26, 0.90));
  const sun = new THREE.DirectionalLight(0xfff4d6, 1.25);
  sun.position.set(120, 185, 85);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9bd7ff, 0.38);
  rim.position.set(-140, 70, -90);
  scene.add(rim);

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(1900, 1900),
    new THREE.MeshLambertMaterial({ map: makeOceanTex(biome.oceanHex) }),
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.82;
  scene.add(ocean);

  scene.add(buildIslandTerrain(spline, biome));
  scene.add(buildCoastalVolcano(175, 290, 92, 92, biome));
  scene.add(buildCoastalVolcano(-260, 210, 68, 66, biome));
  scene.add(buildCoastalVolcano(270, -200, 76, 70, biome));
  scene.add(buildCoastalVolcano(-220, -250, 58, 56, biome));

  return {
    renderer,
    scene,
    camera,
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    },
  };
}
