// All sound starts inside a click handler. A blocked Web Audio context only
// silences the distant bursts, so the card and its score can still play.
export function createSound(score, button) {
  let enabled = false,
    muted = false,
    context,
    effect,
    queue = [],
    lastBurst;
  const voices = new Set();
  score.volume = 0.6;

  function unlockEffects() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!context) {
        context = new Audio();
        fetch('/new-year/sparks.mp3')
          .then((r) => r.arrayBuffer())
          .then((data) => context.decodeAudioData(data))
          .then((buffer) => {
            effect = buffer;
          })
          .catch(() => {});
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch {}
  }

  function stopEffects(clearQueue = true) {
    if (clearQueue) queue = [];
    for (const voice of voices) voice.stop();
    voices.clear();
  }

  function play(on) {
    enabled = on;
    button.setAttribute('aria-pressed', String(on));
    if (!on || document.hidden) {
      score.pause();
      // A hidden tab pauses the show clock. Keep any future cues for resume.
      stopEffects(false);
      return;
    }
    unlockEffects();
    score.play().catch(() => {
      if (enabled && !document.hidden && score.paused) play(false);
    });
  }

  function start(named = false) {
    stopEffects();
    lastBurst = -1;
    queue = [
      [4.37, 0.28, 0.19, 1],
      [7.28, 0.72, 0.14, 0.92],
    ];
    if (named) queue.push([8.58, 0.32, 0.09, 1.19], [9.64, 0.6, 0.15, 0.97]);
    score.currentTime = 0;
    if (!muted) play(true);
  }

  // Use show time to follow pauses. A manual burst sounds just after its
  // visible flash. Limit overlaps if several fingers tap at the same time.
  function manual(age, x) {
    if (enabled) queue.push([age + 0.93, x, 0.156, 0.95 + 0.18 * x]);
  }
  function tick(age) {
    if (!queue.length || age < 0 || document.hidden) return;
    for (let i = queue.length - 1; i >= 0; i--) {
      const [at, x, level, speed] = queue[i];
      if (age < at) continue;
      queue.splice(i, 1);
      if (!enabled || !effect || context.state !== 'running' || age - at > 0.2 || age - lastBurst < 0.25)
        continue;
      lastBurst = age;
      const voice = context.createBufferSource(),
        volume = context.createGain();
      voice.buffer = effect;
      voice.playbackRate.value = speed;
      volume.gain.value = level;
      voice.connect(volume);
      if (context.createStereoPanner) {
        const pan = context.createStereoPanner();
        pan.pan.value = (x - 0.5) * 0.95;
        volume.connect(pan).connect(context.destination);
      } else volume.connect(context.destination);
      voices.add(voice);
      voice.onended = () => voices.delete(voice);
      voice.start();
    }
  }

  button.onclick = () => {
    muted = enabled;
    play(!enabled);
  };
  document.addEventListener('visibilitychange', () => play(enabled));
  return {
    start,
    stop() {
      queue = [];
      play(false);
    },
    tick,
    manual,
    stopEffects,
  };
}
