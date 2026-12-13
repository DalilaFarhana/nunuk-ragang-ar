const fallbackGzip = new URL('../libs/three.js-r132/examples/jsm/libs/fflate.module.js', import.meta.url);

const siteRoot = new URL('../', import.meta.url);

// Recover a versioned model URL when a tab was opened before the latest deploy.
async function refreshedModelUrl(url, signal) {
  const target = url.pathname.match(/\/assets\/models\/page-(\d{2})-r\d+(?:\.[\da-f]{16})?\.glb(?:\.gz)?$/);
  if (!target || url.origin !== siteRoot.origin) return null;
  const config = new URL('scripts/config.js', siteRoot);
  config.searchParams.set('refresh', String(Date.now()));
  const response = await fetch(config, {signal, cache: 'no-store'});
  if (!response.ok) return null;
  const entries = (await response.text()).matchAll(/\bmodel:\s*"(assets\/models\/page-(\d{2})-r\d+(?:\.[\da-f]{16})?\.glb(?:\.gz)?)"/g);
  for (const entry of entries) {
    if (entry[2] !== target[1]) continue;
    const next = new URL(entry[1], siteRoot);
    return next.pathname === url.pathname ? null : next;
  }
  return null;
}

// Same files and transfer logic on iPad, phone and desktop. Only the selected
// model is fetched. Normal HTTP caching uses versioned immutable filenames.
export async function fetchStoryModel(path, signal, onProgress) {
  let url = new URL(path, document.baseURI);
  let response = await fetch(url, {signal, cache: 'force-cache'});
  if (response.status === 404 || response.status === 410) {
    const next = await refreshedModelUrl(url, signal).catch(error => {
      if (signal?.aborted) throw error;
      return null;
    });
    if (next) {
      url = next;
      response = await fetch(url, {signal, cache: 'force-cache'});
    }
  }
  if (!response.ok) throw new Error('MODEL_HTTP_' + response.status);
  const gzip = url.pathname.endsWith('.gz');
  const encoded = response.headers.get('Content-Encoding');
  const total = encoded ? 0 : Number(response.headers.get('Content-Length')) || 0;
  let body = response.body;
  if (body && onProgress && typeof TransformStream === 'function') {
    let received = 0;
    body = body.pipeThrough(new TransformStream({ transform(chunk, stream) {
      received += chunk.byteLength;
      onProgress(received, total);
      stream.enqueue(chunk);
    }}));
  }
  if (gzip && body && typeof DecompressionStream === 'function') {
    return new Response(body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const bytes = body ? await new Response(body).arrayBuffer() : await response.arrayBuffer();
  if (!gzip) return bytes;
  if (signal?.aborted) throw new DOMException('Page changed', 'AbortError');
  const { gunzipSync } = await import(fallbackGzip.href);
  if (signal?.aborted) throw new DOMException('Page changed', 'AbortError');
  const out = gunzipSync(new Uint8Array(bytes));
  return out.byteOffset === 0 && out.byteLength === out.buffer.byteLength
    ? out.buffer : out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
}
