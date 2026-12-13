// Jam animasi ikut masa narasi, bukan masa sejak kamera dibuka.
// Tamat satu kitaran, kembali ke awal; apabila audio dijeda, pose tidak bergerak.
export function createStoryTimeline(mixer, clips, { page, baked, speed }) {
  const s = Number.isFinite(speed) && speed > 0 ? speed : 1;
  const usable = clips.filter(clip => Number.isFinite(clip.duration) && clip.duration > 0);
  const walk = usable.find(clip => clip.name === 'P8 | Approach');
  const angry = usable.find(clip => clip.name === 'P8 | Angry loop');
  const others = usable.find(clip => clip.name === 'P8 | Other characters');
  const special = !!(walk && angry && others);
  const sideAction = /^(TreeCanopyAction|Hunter_StaffAction|Kid_Arm-?1_ShoulderAction|PickaxeAction|Bercerita dengan tongkat|Ayam menoleh kiri dan kanan)$/;
  const selected = special ? [walk, angry, others, ...usable.filter(clip => sideAction.test(clip.name))] : usable;
  const rate = ((page === 2 || page === 11 || baked) && usable.length === 1) ? 1 : s;
  // On Page 4 the stored timeline has a long final hold. The actual movements
  // are complete at about 4.42 s, so don't wait through that hold before a repeat.
  const endOfMotion = page === 4 && baked && usable.length === 1 ? 4.42 : Infinity;
  const duration = special ? walk.duration + angry.duration / s :
    Math.min(endOfMotion, selected.reduce((end, clip) => Math.max(end, clip.duration / rate), 0));

  const actions = selected.map(clip => {
    const action = mixer.clipAction(clip).play();
    // The value is set directly on each frame. Prevent a second internal clock
    // from moving the same action or resetting it at the wrong time.
    action.paused = true;
    return { action, clip };
  });
  function seek(time, ended = false) {
    if (!duration) return;
    const seconds = Math.max(0, Number(time) || 0);
    const local = (ended && seconds > 0 ? Math.max(0, seconds - 1e-6) : seconds) % duration;
    for (const { action, clip } of actions) {
      let t = local * rate;
      let weight = 1;
      if (special) {
        if (clip === walk) { t = local; weight = local < walk.duration ? 1 : 0; }
        else if (clip === angry) { t = (local - walk.duration) * s; weight = local >= walk.duration ? 1 : 0; }
        else t = local * s;
      }
      action.setEffectiveWeight(weight);
      action.time = Math.max(0, t) % clip.duration;
    }
    mixer.update(0);
  }
  seek(0);
  return { duration, seek };
}
