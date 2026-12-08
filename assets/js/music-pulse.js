export function createMusicPulse(audio, draw) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let context;
  let analyser;
  let spectrum;
  let previousSpectrum;
  let bands;
  let frame = 0;
  let playing = false;
  let lastSample = -Infinity;
  let baseline = 0;
  let pulse = 0;

  function sample(now) {
    frame = requestAnimationFrame(sample);
    if (now - lastSample < 15) return;
    lastSample = now;

    analyser.getByteFrequencyData(spectrum);
    let flux = 0;
    let strongestBand = 0;
    let level = 0;
    for (const { first, end } of bands) {
      let rise = 0;
      let power = 0;
      for (let bin = first; bin < end; bin++) {
        const amplitude = spectrum[bin] / 255;
        const increase = Math.max(0, amplitude - previousSpectrum[bin] / 255 - .015);
        rise += increase ** 2;
        power += amplitude ** 2;
      }
      const bandFlux = Math.sqrt(rise / (end - first));
      flux += bandFlux;
      strongestBand = Math.max(strongestBand, bandFlux);
      level += Math.sqrt(power / (end - first));
    }
    previousSpectrum.set(spectrum);

    // Detect rising spectral energy so a plucked or struck note can trigger a
    // pulse in any band. Sustained notes contribute only a faint glow.
    const onset = .65 * strongestBand + .35 * flux / bands.length;
    baseline += (onset - baseline) * .05;
    const attack = Math.max(0, onset - baseline * .8);
    const target = Math.min(1, level / bands.length * .2 + attack * 5);
    pulse += (target - pulse) * (target > pulse ? .64 : .16);
    draw(Math.round(pulse * 100) / 100);
  }

  function updateAnimation() {
    if (playing && analyser && context.state === "running" && !reducedMotion.matches) {
      if (!frame) frame = requestAnimationFrame(sample);
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousSpectrum.fill(0);
      lastSample = -Infinity;
      baseline = 0;
      pulse = 0;
      draw(0);
    }
  }

  audio.addEventListener("playing", () => {
    playing = true;
    updateAnimation();
  });
  for (const event of ["pause", "waiting", "ended", "error", "emptied"]) {
    audio.addEventListener(event, () => {
      playing = false;
      updateAnimation();
    });
  }
  reducedMotion.addEventListener("change", updateAnimation);

  return function preparePulse() {
    if (!AudioContext) return;

    if (!context) {
      try {
        context = new AudioContext();
        const meter = context.createAnalyser();
        meter.fftSize = 2048;
        meter.minDecibels = -90;
        meter.maxDecibels = -20;
        meter.smoothingTimeConstant = .24;
        const binWidth = context.sampleRate / meter.fftSize;
        spectrum = new Uint8Array(meter.frequencyBinCount);
        previousSpectrum = new Uint8Array(spectrum.length);
        const bandEdges = [80, 250, 750, 2000, 5200];
        bands = bandEdges.slice(0, -1).map((frequency, index) => ({
          first: Math.ceil(frequency / binWidth),
          end: Math.min(spectrum.length, Math.ceil(bandEdges[index + 1] / binWidth)),
        })).filter(({ first, end }) => end > first);
        const source = context.createMediaElementSource(audio);
        source.connect(context.destination);
        source.connect(meter);
        analyser = meter;
        context.addEventListener("statechange", updateAnimation);
      } catch {
        return;
      }
    }

    if (analyser && context.state !== "running") {
      context.resume().catch(() => {});
    }
  };
}
