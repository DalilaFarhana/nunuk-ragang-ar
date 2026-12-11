// The lightweight copies have exactly the same scene and animation data.
const plain = new Set(['P1.glb', 'P2-v2.glb']);
const compressed = new Set(['P3-v2.glb','P4.glb','P5-v2.glb','P6-v2.glb','P7.glb',
  'P8-v2.glb','P9.glb','P10.glb','P11-v4.glb','P12-v2.glb']);

export function preferMobileStory(params) {
  if (params.has('mobile')) return params.get('mobile') === '1';
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function mobileStoryPath(path) {
  const name = path.split('/').pop();
  if (!plain.has(name) && !compressed.has(name)) return null;
  return `assets/models/mobile/${name}${compressed.has(name) ? '.gz' : ''}`;
}

export async function fetchMobileStory(path, signal, progress) {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    const error = new Error(`MODEL_HTTP_${response.status}`);
    error.status = response.status;
    throw error;
  }
  const zipped = path.endsWith('.gz');
  let body = response.body;
  const total = response.headers.has('Content-Encoding') ? 0 : Number(response.headers.get('Content-Length'));
  if (body && progress && typeof TransformStream === 'function') {
    let read = 0;
    body = body.pipeThrough(new TransformStream({transform(chunk, stream) {
      stream.enqueue(chunk);
      read += chunk.byteLength;
      progress(read, total);
    }}));
  }
  if (zipped && body && typeof DecompressionStream === 'function') {
    return new Response(body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const bytes = body ? await new Response(body).arrayBuffer() : await response.arrayBuffer();
  if (!zipped) return bytes;
  const { gunzipSync } = await import('./libs/three.js-r132/examples/jsm/libs/fflate.module.js');
  if (signal?.aborted) throw new DOMException('Page changed', 'AbortError');
  const glb = gunzipSync(new Uint8Array(bytes));
  return glb.byteOffset === 0 && glb.byteLength === glb.buffer.byteLength
    ? glb.buffer : glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength);
}
