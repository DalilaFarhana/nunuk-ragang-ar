// Measure rendered mesh geometry, not particles or raw bind-pose coordinates.
// Three.js r132 Box3.setFromObject does not apply skinning to mesh positions.
export function getStoryBounds(THREE, root) {
  root.updateWorldMatrix(true, true);
  // SkinnedMesh refreshes its bind inverse in updateMatrixWorld (r132).
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  const meshBox = new THREE.Box3();
  const vertex = new THREE.Vector3();
  root.traverseVisible(node => {
    if (!node.isMesh) return;
    const geometry = node.geometry;
    const positions = geometry?.attributes.position;
    if (!positions) return;
    if (node.isSkinnedMesh && node.skeleton) {
      const step = Math.max(1, Math.floor(positions.count / 2500));
      for (let i = 0; i < positions.count; i += step) {
        node.boneTransform(i, vertex);
        bounds.expandByPoint(vertex.applyMatrix4(node.matrixWorld));
      }
    } else {
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      bounds.union(meshBox.copy(geometry.boundingBox).applyMatrix4(node.matrixWorld));
    }
  });
  return bounds;
}
