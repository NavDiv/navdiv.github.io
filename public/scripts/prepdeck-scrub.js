// Play decoded track samples at the position and speed of the drag.
class WaveformScrub extends AudioWorkletProcessor {
  constructor() {
    super();
    this.target = this.follower = this.position = 0;
    this.level = this.lastInput = this.lastOutput = 0;
    this.dragging = false;
    this.follow = 1 - Math.exp(-1 / (sampleRate * .018));
    this.fade = 1 - Math.exp(-1 / (sampleRate * .025));
    this.port.onmessage = ({ data: { samples, command, seconds } }) => {
      if (samples) this.samples = samples;
      if (command === 'start') {
        this.target = this.follower = this.position = seconds * sampleRate;
        this.level = this.lastInput = this.lastOutput = 0;
        this.dragging = true;
      }
      if (command === 'move') this.target = seconds * sampleRate;
      if (command === 'stop') this.dragging = false;
    };
  }

  interpolate(position) {
    const index = Math.floor(position);
    if (index < 1 || index + 2 >= this.samples.length) return 0;
    const fraction = position - index;
    const a = this.samples[index - 1], b = this.samples[index];
    const c = this.samples[index + 1], d = this.samples[index + 2];
    const slope = .5 * (c - a);
    const quadratic = a - 2.5 * b + 2 * c - .5 * d;
    const cubic = .5 * (d - a) + 1.5 * (b - c);
    return ((cubic * fraction + quadratic) * fraction + slope) * fraction + b;
  }

  process(_inputs, [[output]]) {
    if (!output || !this.samples || (!this.dragging && this.level < .00001)) return true;
    for (let index = 0; index < output.length; index++) {
      const previous = this.position;
      this.follower += (this.target - this.follower) * this.follow;
      this.position += (this.follower - this.position) * this.follow;
      const speed = Math.abs(this.position - previous);
      const volume = this.dragging ? Math.min(1, speed * 8) : 0;
      this.level += (volume - this.level) * this.fade;
      const sample = this.interpolate(this.position);
      const filtered = sample - this.lastInput + .997 * this.lastOutput;
      this.lastInput = sample;
      this.lastOutput = filtered;
      output[index] = filtered * this.level;
    }
    return true;
  }
}
registerProcessor('prepdeck-waveform-scrub', WaveformScrub);
