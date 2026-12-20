// Dialogue time is local to a source line, independent of its page breaks.
// Hold the last pose while reading. Laughter gets two beats before settling.
export function dialogueFrame(sheet, scene, line, seconds) {
  const cue = sheet?.sceneCues[scene];
  if (!cue) return null;
  let ms = Math.round(seconds * 1000);
  if (Array.isArray(cue)) {
    if (!cue.includes(line)) return null;
    const duration = sheet.durationsMs.reduce((sum, n) => sum + n, 0);
    if (ms >= duration * 2) return null;
    ms %= duration;
    for (let frame = 0; frame < sheet.frameCount; frame++) {
      ms -= sheet.durationsMs[frame];
      if (ms < 0) return frame;
    }
  }
  const frames = cue[line]?.frames;
  if (!frames) return null;
  for (const frame of frames) {
    ms -= sheet.durationsMs[frame];
    if (ms < 0) return frame;
  }
  return frames.at(-1);
}

export function drinkPose(sheet, line, seconds) {
  // Rest with the same grip through the creak and trapdoor fall.
  const frame = dialogueFrame(sheet, "pint", line, seconds) ?? sheet.frameCount - 1;
  const a = sheet.attachment;
  const [x, y] = a.gripFramePx[frame];
  const [w, h] = a.openingActorDrawSizePx;
  return {
    frame,
    x: (x * w) / sheet.frameSize[0] - w / 2,
    y: 51 + (h * y) / sheet.frameSize[1],
    angle: (a.rotationDegrees[frame] * Math.PI) / 180
  };
}

// The simulation already landed the hit on tick 18.
export function punchFrame(sheet, swing) {
  if (!(swing > 0) || !sheet) return null;
  let elapsed = sheet.sceneCues.partySwing.countdownTicks - swing;
  for (const [frame, ticks] of sheet.frameTicks.entries()) {
    if (elapsed < ticks) return frame;
    elapsed -= ticks;
  }
  return null;
}
