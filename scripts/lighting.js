import { RoomEnvironment } from "../libs/three.js-r132/examples/jsm/environments/RoomEnvironment.js";

// Neutral studio reflection for metallic/textured assets. It does not replace the
// background (in AR, the camera feed must still show through the canvas).
function createReflection(THREE, renderer) {
  const room = new RoomEnvironment();
  const geometries = new Set();
  const materials = new Set();
  room.traverse(node => {
    if (node.isPointLight) node.intensity *= 0.45;
    if (!node.isMesh) return;
    geometries.add(node.geometry);
    materials.add(node.material);
    if (node.material.isMeshBasicMaterial) node.material.color.multiplyScalar(0.45);
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  try {
    return pmrem.fromScene(room, 0.025);
  } finally {
    pmrem.dispose();
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
  }
}

export function setupStoryLighting(THREE, renderer, scene, mode = "viewer") {
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const inAR = mode === "ar";
  const sky = new THREE.HemisphereLight(0xf8fbff, 0xc1ac95, inAR ? 0.58 : 0.53);
  const key = new THREE.DirectionalLight(0xfff3e2, inAR ? 1.0 : 1.05);
  key.position.set(3, 5, 5);
  const bounce = new THREE.DirectionalLight(0xe2edff, 0.29);
  bounce.position.set(-4, 2, 3);
  const rim = new THREE.DirectionalLight(0xffe7c9, inAR ? 0.25 : 0.38);
  rim.position.set(-2, 3, -4);
  scene.add(sky, key, bounce, rim);

  // A single small prefiltered reflection map is shared by every loaded model.
  try {
    let reflection = createReflection(THREE, renderer);
    scene.environment = reflection.texture;
    renderer.domElement.addEventListener("webglcontextrestored", () => {
      try {
        const restored = createReflection(THREE, renderer);
        scene.environment = restored.texture;
        reflection.dispose();
        reflection = restored;
      } catch (error) {
        scene.environment = null;
        console.warn("Story lighting: reflection unavailable", error);
      }
    });
  } catch (error) {
    console.warn("Story lighting: reflection unavailable", error);
  }

  return {
    setPage(page) {
      renderer.toneMappingExposure = (inAR ? 0.89 : 0.92) + (pageExposure[page] || 0);
    }
  };
}

// Small trims for the lighter dioramas; all other pages use the neutral setup.
const pageExposure = { 2: -0.04, 4: -0.04, 5: -0.025 };

export function prepareStoryModel(root) {
  // The source GLBs share very strong, unbounded export lights. The browser
  // uses the controlled rig instead, without modifying the original GLB files.
  root.traverse(node => {
    if (node.isLight) {
      node.intensity = 0;
      node.visible = false;
    }
  });
}
