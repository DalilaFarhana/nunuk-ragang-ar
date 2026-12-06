/* ============================================================
   life.js — 给静态模型加“呼吸感”的运行时动画
   1) 树叶/树冠轻摆（按节点名匹配，跳过已有动画的节点）
   2) 角色轻微呼吸（缩放）
   3) 天空云朵横向漂移
   4) 上升的浮尘/落叶粒子
   5) 灯光缓慢呼吸（由调用方驱动）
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
    const radius = opts.radius || 0.45;   // 水平半径（模型尺度）
    const height = opts.height || 0.55;
    const count = opts.count || 70;
    const animated = opts.animatedNames || new Set();

    // ---- 逐节点微动 ----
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
      // 若这个节点本身已经占了整页 45% 以上，说明是"总装"节点，摆动会让整页漂移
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

    // ---- 浮尘粒子 ----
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
        // 粒子上升 + 轻微回旋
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

  // 从 AnimationClip 里收集已被动画驱动的节点名（避免叠加冲突）
  function animatedNamesOf(clips) {
    const s = new Set();
    (clips || []).forEach(c => (c.tracks || []).forEach(tr => {
      const n = tr.name.split(".")[0];
      s.add(n);
      // 也放宽到父级链的最后一段
      const parts = n.split("/");
      s.add(parts[parts.length - 1]);
    }));
    return s;
  }

  return { attach, animatedNamesOf };
})();
