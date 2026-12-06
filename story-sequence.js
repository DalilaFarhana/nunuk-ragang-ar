// Page 8 has a one-time walk-in and a separate, looping angry gesture.
// The other actors run independently. All clips use the original scene's rigs.
export function startStorySequence(THREE, mixer, clips, speed, inAR = false) {
  const walk = clips.find(clip => clip.name === "P8 | Approach");
  const angry = clips.find(clip => clip.name === "P8 | Angry loop");
  const others = clips.find(clip => clip.name === "P8 | Other characters");
  if (!walk || !angry || !others) return false;

  const ambient = mixer.clipAction(others);
  ambient.setEffectiveTimeScale(speed).play();
  if (inAR) {
    // Keep the other standalone actions that the AR view already plays.
    for (const clip of clips) {
      if (/^(TreeCanopyAction|Hunter_StaffAction|Kid_Arm-?1_ShoulderAction|PickaxeAction|Bercerita dengan tongkat|Ayam menoleh kiri dan kanan)$/.test(clip.name)) {
        mixer.clipAction(clip).setEffectiveTimeScale(speed).play();
      }
    }
  }
  const intro = mixer.clipAction(walk);
  intro.setLoop(THREE.LoopOnce, 1);
  intro.setEffectiveTimeScale(1);
  intro.clampWhenFinished = true;
  const complaint = mixer.clipAction(angry);
  complaint.setEffectiveTimeScale(speed);
  const finish = event => {
    if (event.action !== intro) return;
    mixer.removeEventListener("finished", finish);
    // Complete the action change after the mixer finishes evaluating the frame.
    queueMicrotask(() => {
      intro.stop();
      complaint.reset().play();
      mixer.update(0);
    });
  };
  mixer.addEventListener("finished", finish);
  intro.play();
  mixer.update(0);
  return true;
}
