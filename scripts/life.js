/* ============================================================
  life.js — Runtime animations that add a sense of life to static 3D models
1. Gentle swaying of leaves and tree canopies (matched by node names, skipping nodes that already have animations).
2. Subtle character breathing (scaling effect).
3. Horizontal drifting of clouds across the sky.
4. Rising dust and falling leaf particles.
5. Slow breathing light effect (controlled by the caller).
   ============================================================ */
window.NRLife = (function () {
  const FOLIAGE = /canopy|leaf|leaves|frond|bush|grass|sapling|tree|vine|fern|shrub/i;
  const BIRD = /rooster|chicken|hen|bird|coq/i;
  const CLOUD = /cloud|sky/i;
  const CHAR = /boy|girl|mum|mom|dad|man|woman|child|kid|aki|old|human|person|figure|farmer|hunter|villager/i;

  function makeSprite(THREE, color) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,.95)");
    grd.addColorStop(.45, "rgba(255,255,255,.45)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = tex.colorSpace || THREE.sRGBEncoding;
    return tex;
  }

  function attach(THREE, parent, opts) {
    opts = opts || {};
    const radius = opts.radius || 0.45;   // Horizontal radius (model scale).
    const height = opts.height || 0.55;
    const count = opts.count || 70;
    const animated = opts.animatedNames || new Set();

    // ---- Subtle per-node movement. ----
    const items = [];
    const whole = new THREE.Box3().setFromObject(parent);
    const wholeDiag = whole.getSize(new THREE.Vector3()).length() || 1;
    parent.traverse(o => {
      if (!o.name || animated.has(o.name)) return;
      const n = o.name;
      let kind = null, amp = 0;
      if (FOLIAGE.test(n)) { kind = "sway"; amp = 0.028 + Math.random() * 0.012; }
      else if (BIRD.test(n)) { kind = "bob"; amp = 0.035; }
      else if (CLOUD.test(n)) { kind = "drift"; amp = radius * 0.25; }
      else if (CHAR.test(n)) { kind = "breath"; amp = 0.006; }
      if (!kind) return;
     
      try {
        const nb = new THREE.Box3().setFromObject(o);
        if (!nb.isEmpty() && nb.getSize(new THREE.Vector3()).length() > wholeDiag * 0.45) return;
      } catch (_) {}
      items.push({
        o, kind, amp,
        base: { rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, px: o.position.x, sy: o.scale.y },
        phase: Math.random() * Math.PI * 2,
        rate: 0.45 + Math.random() * 0.35
      });
    });

    // ---- Floating dust particles. ----
    const tex = makeSprite(THREE);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * radius;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * height;
      pos[i * 3 + 2] = Math.sin(a) * r;
      seeds.push({ speed: 0.012 + Math.random() * 0.02, sway: 0.3 + Math.random() * 0.8, phase: Math.random() * Math.PI * 2 });
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: radius * 0.06,
      map: tex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: opts.color || 0xffe9b8
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    parent.add(points);

    let t = 0;
    return {
      points,
      nodeCount: items.length,
      update(dt, elapsed) {
        t = elapsed !== undefined ? elapsed : (t + dt);
        for (const it of items) {
          const o = it.o, b = it.base, s = Math.sin(t * it.rate * 1.6 + it.phase);
          if (it.kind === "sway") {
            o.rotation.z = b.rz + s * it.amp;
            o.rotation.x = b.rx + Math.sin(t * it.rate * 1.1 + it.phase * 1.7) * it.amp * 0.55;
          } else if (it.kind === "bob") {
            o.rotation.x = b.rx + Math.sin(t * it.rate * 2.4 + it.phase) * it.amp;
            o.rotation.y = b.ry + Math.sin(t * it.rate * 1.3 + it.phase) * it.amp * 0.4;
          } else if (it.kind === "drift") {
            o.position.x = b.px + Math.sin(t * it.rate * 0.35 + it.phase) * it.amp;
          } else if (it.kind === "breath") {
            const k = 1 + Math.sin(t * it.rate * 2.0 + it.phase) * it.amp;
            o.scale.y = b.sy * k;
          }
        }
        // Particles rising with a subtle swirling motion.
        const arr = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          const sd = seeds[i];
          let y = arr[i * 3 + 1] + sd.speed * dt;
          if (y > height) y = 0;
          arr[i * 3 + 1] = y;
          const sway = Math.sin(t * 0.6 + sd.phase) * sd.sway * dt * 0.02;
          arr[i * 3] += sway;
          arr[i * 3 + 2] += sway * 0.6;
        }
        geo.attributes.position.needsUpdate = true;
        points.rotation.y = t * 0.04;
      }
    };
  }

  // Collect the names of nodes already controlled by AnimationClips (to avoid overlapping animation conflicts).
  function animatedNamesOf(clips) {
    const s = new Set();
    (clips || []).forEach(c => (c.tracks || []).forEach(tr => {
      const n = tr.name.split(".")[0];
      s.add(n);
      // Also extend the matching to the final segment of the parent hierarchy.
      const parts = n.split("/");
      s.add(parts[parts.length - 1]);
    }));
    return s;
  }

  return { attach, animatedNamesOf };
})();
