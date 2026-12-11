// Three r132 exposes raw integer components on the CPU. Decode normalized
// attributes only for bounds samples; keep the GPU vertex buffers compact.
const getters = ['getX','getY','getZ','getW'];
function component(a,i,k) {
  const v=a[getters[k]](i);
  if(!a.normalized)return v;
  const array=a.array||a.data.array;
  if(array instanceof Uint8Array || array instanceof Uint8ClampedArray)return v/255;
  if(array instanceof Uint16Array)return v/65535;
  if(array instanceof Uint32Array)return v/4294967295;
  if(array instanceof Int8Array)return Math.max(-1,v/127);
  if(array instanceof Int16Array)return Math.max(-1,v/32767);
  if(array instanceof Int32Array)return Math.max(-1,v/2147483647);
  return v;
}
export function getStoryBounds(THREE, root) {
  root.updateWorldMatrix(true,true);
  root.updateMatrixWorld(true);
  const bounds=new THREE.Box3(), meshBox=new THREE.Box3();
  const a=new THREE.Vector3(), v=new THREE.Vector3(), tmp=new THREE.Vector3();
  root.traverseVisible(node=>{
    if(!node.isMesh)return;
    const g=node.geometry, p=g?.attributes.position;
    if(!p)return;
    const joints=g.attributes.skinIndex, weights=g.attributes.skinWeight;
    if(node.isSkinnedMesh && node.skeleton && joints && weights){
      const {bones,boneInverses}=node.skeleton;
      const skinMatrices=bones.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,boneInverses[i]));
      const step=Math.max(1,Math.floor(p.count/2500));
      for(let i=0;i<p.count;i+=step){
        a.set(component(p,i,0),component(p,i,1),component(p,i,2)).applyMatrix4(node.bindMatrix);
        v.set(0,0,0);
        for(let k=0;k<4;k++){
          const w=component(weights,i,k), m=skinMatrices[joints[getters[k]](i)];
          if(w&&m)v.addScaledVector(tmp.copy(a).applyMatrix4(m),w);
        }
        bounds.expandByPoint(v.applyMatrix4(node.bindMatrixInverse).applyMatrix4(node.matrixWorld));
      }
    }else{
      if(!g.boundingBox){
        if(p.normalized){
          g.boundingBox=new THREE.Box3();
          for(let i=0;i<p.count;i++)g.boundingBox.expandByPoint(a.set(component(p,i,0),component(p,i,1),component(p,i,2)));
        }else g.computeBoundingBox();
      }
      bounds.union(meshBox.copy(g.boundingBox).applyMatrix4(node.matrixWorld));
    }
  });
  return bounds;
}
