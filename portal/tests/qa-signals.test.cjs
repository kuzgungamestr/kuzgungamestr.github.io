'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {motion,toggle,observeSound}=require('./qa-signals.cjs');
test('Bozuk düğme, sabit görüntü, sessizlik ve sesli karşı örnek',async()=>{
  const browser=await chromium.launch();
  try {
    const p=await browser.newPage();
    await p.addInitScript(observeSound);
    await p.goto('data:text/html,<button aria-pressed="false">Test</button><canvas></canvas>');
    await assert.rejects(toggle(p,s=>p.click(s),'button'),/Timeout/);
    await assert.rejects(motion(p,{}),/değişmedi/);
    await p.evaluate(()=>{
      const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();
      g.gain.value=0;
      o.connect(g).connect(a.destination);
      o.start();
      window.testGain=g;
      return a.resume();
    });
    await p.waitForTimeout(150);
    assert.equal(await p.evaluate(()=>window.qaPeak()),0);
    await p.evaluate(()=>{window.testGain.gain.value=0.05});
    await p.waitForFunction(()=>window.qaPeak()>0.0001,null,{timeout:3000});
  }finally{await browser.close()}
});
