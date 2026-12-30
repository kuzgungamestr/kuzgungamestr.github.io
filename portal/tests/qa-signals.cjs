'use strict';
const assert = require('node:assert/strict');

// Observe a parallel branch only. Never replace or mute the game's output.
function observeSound() {
  let peak = 0;
  window.qaPeak = () => peak;
  if (!window.AudioNode) return;
  const connect = AudioNode.prototype.connect;
  const seen = new WeakSet();
  AudioNode.prototype.connect = function (dest, ...args) {
    const result = connect.call(this, dest, ...args);
    if (dest === this.context.destination && !seen.has(this) &&
        !this.context.startRendering && this.context.createAnalyser) {
      seen.add(this);
      const meter = this.context.createAnalyser();
      meter.fftSize = 4096;
      connect.call(this, meter);
      const samples = new Float32Array(meter.fftSize);
      function sample() {
        if (peak > 0.0001 || meter.context.state === 'closed') return;
        meter.getFloatTimeDomainData(samples);
        for (const value of samples) peak = Math.max(peak, Math.abs(value));
        requestAnimationFrame(sample);
      }
      sample();
    }
    return result;
  };
}

async function motion(page, row) {
  row.motion = await page.evaluate(async () => {
    const game = document.querySelector('canvas');
    const small = document.createElement('canvas');
    small.width = 64;
    small.height = 36;
    const ctx = small.getContext('2d', {willReadFrequently:true});
    function frame() {
      ctx.drawImage(game, 0, 0, 64, 36);
      return ctx.getImageData(0, 0, 64, 36).data;
    }
    const first = frame();
    for (let i = 0; i < 8; i++) {
      await new Promise(resolve => setTimeout(resolve, 90));
      const next = frame();
      let changed = 0;
      for (let j = 0; j < next.length; j += 4)
        if (Math.abs(next[j]-first[j])+Math.abs(next[j+1]-first[j+1])+Math.abs(next[j+2]-first[j+2]) > 36) changed++;
      if (changed >= 12) return changed;
    }
    return 0;
  });
  assert(row.motion >= 12, 'Sürüş sırasında görüntü değişmedi');
}

async function toggle(page, hit, selector) {
  const button = page.locator(selector);
  const before = await button.getAttribute('aria-pressed');
  assert.match(before || '', /^(true|false)$/);
  for (const value of [String(before !== 'true'), before]) {
    await hit(selector);
    await page.waitForSelector(selector + '[aria-pressed="' + value + '"]', {timeout:2500});
  }
}
module.exports = {observeSound, motion, toggle};
