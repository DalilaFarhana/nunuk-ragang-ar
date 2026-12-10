// Page 11's original scene and other animated objects stay in the source GLB.
// Bake only the two mourners' motion into the existing story clip when it loads.
export function page11StoryClip(THREE, scene, source) {
  if (!source) return source;
  const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const q = () => new THREE.Quaternion();
  const X = v(1, 0, 0), Y = v(0, 1, 0), Z = v(0, 0, 1);
  const fix = THREE.PropertyBinding.sanitizeNodeName;
  const baseName = node => node.name.replace(/_\d+$/, '');
  const find = (root, name) => {
    let found;
    const id = fix(name);
    root.traverse(n => { if (!found && (n.name === id || baseName(n) === id)) found = n; });
    return found;
  };
  const names = ['Pinggul', 'Dada', 'Kepala', 'Lengan.L', 'Siku.L', 'Tangan.L', 'Tengah.1.L',
    'Lengan.R', 'Siku.R', 'Tangan.R', 'Tengah.1.R', 'Paha.L', 'Betis.L', 'Tapak Kaki.L', 'Paha.R', 'Betis.R', 'Tapak Kaki.R'];
  const man = find(scene, 'Man');
  const aki = man && find(man, 'mixamorig:LeftHand');
  const actors = ['Watak kanan | rambut panjang', 'Watak kiri | rambut pendek'].map(name => {
    const root = find(scene, name);
    if (!root) return null;
    const b = Object.fromEntries(names.map(name => [name, find(root, name)]));
    if (Object.values(b).some(n => !n)) return null;
    return { root, b, nodes: [root, ...Object.values(b)] };
  });
  if (!aki || actors.some(a => !a)) {
    console.warn('Page 11: character rig not found; using original animation.');
    return source;
  }
  const smooth = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b);
  const pos = n => n.getWorldPosition(v());
  const rot = n => n.getWorldQuaternion(q());
  const worldRotate = (n, change) => {
    const p = rot(n.parent);
    n.quaternion.premultiply(p.clone().invert().multiply(change).multiply(p)).normalize();
  };
  const orient = (n, world) => n.quaternion.copy(rot(n.parent).invert().multiply(world)).normalize();
  const aim = (n, child, target) => {
    const origin = pos(n), from = pos(child).sub(origin), to = target.clone().sub(origin);
    if (from.lengthSq() > 1e-10 && to.lengthSq() > 1e-10)
      worldRotate(n, q().setFromUnitVectors(from.normalize(), to.normalize()));
  };
  const twoBone = (upper, lower, end, wanted, bend) => {
    const a = pos(upper), b = pos(lower), c = pos(end);
    const l1 = a.distanceTo(b), l2 = b.distanceTo(c);
    const along = wanted.clone().sub(a), len = along.length();
    if (l1 < 1e-6 || l2 < 1e-6 || len < 1e-6) return;
    along.multiplyScalar(1 / len);
    const d = THREE.MathUtils.clamp(len, Math.abs(l1 - l2) + 1e-5, l1 + l2 - 1e-5);
    const pole = bend.clone().addScaledVector(along, -bend.dot(along));
    if (pole.lengthSq() < 1e-8) pole.copy(b).sub(a).addScaledVector(along, -b.clone().sub(a).dot(along));
    pole.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const knee = a.clone().addScaledVector(along, x).addScaledVector(pole, Math.sqrt(Math.max(0, l1 * l1 - x * x)));
    aim(upper, lower, knee);
    aim(lower, end, a.clone().addScaledVector(along, d));
  };
  // The original timeline supplies the standing pose and Aki's moving hand.
  const oldTracks = source.tracks;
  const actorNames = new Set(actors.flatMap(a => { const all = []; a.root.traverse(n => all.push(n.name)); return all; }));
  const actorTrack = t => actorNames.has(t.name.slice(0, t.name.lastIndexOf('.')));
  const onlyActor = oldTracks.filter(actorTrack);
  const frameZero = new THREE.AnimationMixer(scene);
  const baseAction = frameZero.clipAction(new THREE.AnimationClip('P11 standing pose', source.duration, onlyActor));
  baseAction.play();
  frameZero.update(0);
  for (const a of actors) {
    a.start = a.root.position.clone();
    a.yaw = Math.atan2(Z.clone().applyQuaternion(a.root.quaternion).x, Z.clone().applyQuaternion(a.root.quaternion).z);
    a.base = a.nodes.map(n => [n.position.clone(), n.quaternion.clone(), n.scale.clone()]);
    a.shoes = ['L', 'R'].map(s => a.root.worldToLocal(pos(a.b['Tapak Kaki.' + s])));
    a.shoeRot = ['L', 'R'].map(s => rot(a.root).invert().multiply(rot(a.b['Tapak Kaki.' + s])));
  }
  // Preserve the first pose on non-authored bones and channels, including
  // garment, finger and skin scale tracks; only replace the gestures below.
  const authored = new Set(actors.flatMap(a => [
    ...a.nodes.filter(n => !n.name.startsWith('Tengah')).map(n => `${n.name}.quaternion`),
    `${a.root.name}.position`, `${a.b.Pinggul.name}.position`
  ]));
  const others = oldTracks.filter(t => !actorTrack(t) || t.name.endsWith('.morphTargetInfluences'));
  for (const track of onlyActor) if (!authored.has(track.name) && !track.name.endsWith('.morphTargetInfluences')) {
    others.push(track.clone().trim(0, 0));
  }
  const referenceMixer = new THREE.AnimationMixer(scene);
  const guide = referenceMixer.clipAction(new THREE.AnimationClip('P11 Aki reference', source.duration,
    others.filter(t => t.name.split('.')[0] === man.name || t.name.includes('mixamorig'))));
  guide.setLoop(THREE.LoopOnce, 1).play();
  guide.clampWhenFinished = true;
  const duration = source.duration;
  const fps = 24, count = Math.ceil(duration * fps), times = [], baked = new Map();
  for (const a of actors) for (const n of a.nodes) baked.set(n, { p: [], r: [], last: null });
  const route = [
    { at: 0.35, end: 2.95, to: v(0.15, 0, -0.125), face: -0.035, steps: 6 },
    { at: 3.25, end: 5.43, to: v(0.66, 0, -0.27), face: -0.43, steps: 6 }
  ];
  function walk(a, r, t) {
    const { at, end, to, face, steps } = r;
    const w = THREE.MathUtils.clamp((t - at) / (end - at), 0, 1);
    const moving = Math.sin(Math.PI * Math.min(1, w * 3)) * (w < 1/6 ? 1 : 0);
    const envelope = smooth(0, 0.14, w) * (1 - smooth(0.81, 1, w));
    const phase = w * steps;
    const progress = w * w * (3 - 2 * w) * 0.40 + w * 0.60;
    const toward = Math.atan2(to.x - a.start.x, to.z - a.start.z);
    const yaw = u => THREE.MathUtils.lerp(THREE.MathUtils.lerp(a.yaw, toward, smooth(0, 0.22, u)), face, smooth(0.62, 1, u));
    const origin = a.start.clone().lerp(v(to.x, a.start.y, to.z), progress);
    a.root.position.copy(origin);
    a.root.quaternion.setFromAxisAngle(Y, yaw(w));
    const direction = Z.clone().applyQuaternion(a.root.quaternion);
    const right = X.clone().applyQuaternion(a.root.quaternion);
    a.b.Pinggul.position.y -= envelope * (0.020 + 0.014 * Math.cos(phase * 2 * Math.PI)) + moving * 0.005;
    for (const [i, side] of ['L', 'R'].entries()) {
      let u = 0, lift = 0;
      for (let k = i; k < steps; k += 2) {
        if (phase < k) break;
        const dest = k >= steps - 2 ? 1 : (k + 1.45) / steps;
        const f = THREE.MathUtils.clamp(phase - k, 0, 1);
        if (f === 1) { u = dest; continue; }
        u = THREE.MathUtils.lerp(u, dest, smooth(0, 1, f));
        lift = Math.sin(Math.PI * f) * 0.047;
        break;
      }
      const stepOrigin = a.start.clone().lerp(v(to.x, a.start.y, to.z), u);
      const stepRot = q().setFromAxisAngle(Y, yaw(u));
      const foot = a.shoes[i].clone().applyQuaternion(stepRot).add(stepOrigin);
      foot.y += lift;
      const sole = a.b['Tapak Kaki.' + side];
      twoBone(a.b['Paha.' + side], a.b['Betis.' + side], sole, scene.localToWorld(foot), direction);
      orient(sole, stepRot.multiply(a.shoeRot[i]));
    }
    return { w, phase, direction, right };
  }
  function arm(a, side, target, bend, fingersToward) {
    const hand = a.b['Tangan.' + side];
    twoBone(a.b['Lengan.' + side], a.b['Siku.' + side], hand, target, bend);
    if (fingersToward) aim(hand, a.b['Tengah.1.' + side], fingersToward);
  }
  for (let frame = 0; frame <= count; frame++) {
    const t = Math.min(duration, frame / fps);
    times.push(t);
    referenceMixer.setTime(t);
    for (const [i, a] of actors.entries()) {
      a.nodes.forEach((n, k) => { n.position.copy(a.base[k][0]); n.quaternion.copy(a.base[k][1]); n.scale.copy(a.base[k][2]); });
      const r = route[i], s = walk(a, r, t);
      const beat = t - r.end, sorrow = smooth(0, 0.62, beat);
      const bow = i === 0 ? sorrow * 0.68 : sorrow * (0.24 + 0.28 * smooth(0.65, 1.85, beat));
      const sob = sorrow * Math.sin(beat * 11.8) * (0.45 + 0.55 * Math.sin(beat * 2.0) ** 2);
      const chest = a.b.Dada, head = a.b.Kepala;
      worldRotate(chest, q().setFromAxisAngle(s.right, bow + sob * 0.031));
      worldRotate(head, q().setFromAxisAngle(s.right, i === 0 ? -sorrow * 0.15 + sob * 0.07 : sorrow * (-0.32 + 0.68 * smooth(0.72, 2.1, beat)) + sob * 0.055));
      for (const [j, side] of ['L', 'R'].entries()) {
        const sideSign = j ? -1 : 1;
        const grip = pos(a.b['Tangan.' + side]);
        const swing = Math.sin(s.phase * Math.PI + j * Math.PI) * 0.081;
        const dropped = pos(a.root).addScaledVector(s.right, 0.148 * sideSign).addScaledVector(s.direction, 0.018 + swing).add(v(0, 0.44, 0));
        const released = smooth(0, 0.37, t - r.at) * (1 - sorrow);
        grip.lerp(dropped, released);
        let fingerGoal;
        if (i === 0 && side === 'R') {
          // Palm approaches Aki's near hand from the aisle; keep it there as he moves.
          const contact = pos(aki).add(v(0.006, 0.005, 0));
          grip.lerp(contact.clone().addScaledVector(s.direction, -0.043).add(v(0, 0.007, 0)), sorrow);
          if (sorrow > 0.66) fingerGoal = contact;
        } else if (i === 0) {
          const wipe = 0.033 * Math.sin(beat * 2.8) + 0.010 * sob;
          const eye = pos(head).addScaledVector(s.direction, 0.074).addScaledVector(s.right, 0.062).add(v(0, 0.013 + wipe, 0));
          grip.lerp(eye.clone().addScaledVector(s.right, 0.039).add(v(0, -0.035, 0)), sorrow);
          if (sorrow > 0.66) fingerGoal = eye;
        } else {
          const lift = (1 - smooth(0.85, 2.15, beat)) * (j ? 0.5 : 1);
          const palms = pos(chest).addScaledVector(s.right, (0.083 + lift * 0.077) * sideSign).addScaledVector(s.direction, 0.11 + lift * 0.06).add(v(0, 0.025 + lift * 0.19 + sob * 0.009, 0));
          grip.lerp(palms, sorrow);
          if (sorrow > 0.66) fingerGoal = palms.clone().add(v(0, 0.065, 0)).addScaledVector(s.direction, 0.036);
        }
        arm(a, side, grip, s.right.clone().multiplyScalar(sideSign * 0.65).add(v(0, -1, 0)), fingerGoal);
      }
      for (const n of a.nodes) {
        const track = baked.get(n), r = n.quaternion.clone();
        if (track.last && r.dot(track.last) < 0) r.set(-r.x, -r.y, -r.z, -r.w);
        track.last = r;
        track.r.push(...r.toArray());
        if (n === a.root || n === a.b.Pinggul) track.p.push(...n.position.toArray());
      }
    }
  }
  referenceMixer.stopAllAction();
  referenceMixer.uncacheRoot(scene);
  frameZero.stopAllAction();
  frameZero.uncacheRoot(scene);
  for (const a of actors) a.nodes.forEach((n, k) => {
    n.position.copy(a.base[k][0]); n.quaternion.copy(a.base[k][1]); n.scale.copy(a.base[k][2]);
  });
  for (const [n, vals] of baked) {
    // The middle fingers are positional references, not separate gestures.
    if (n.name.startsWith('Tengah')) continue;
    others.push(new THREE.QuaternionKeyframeTrack(`${n.name}.quaternion`, times, vals.r));
    if (vals.p.length) others.push(new THREE.VectorKeyframeTrack(`${n.name}.position`, times, vals.p));
  }
  return new THREE.AnimationClip('Halaman 11 — Ziarah Aki Ragang', duration, others);
}
