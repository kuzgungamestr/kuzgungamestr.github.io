// Prove discovery and browser rejection without changing a game or contacting any server.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
async function negative(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hrafel-qa-'));
  let browser;
  try{
    process.env.QA_ROOT=dir;
    const {discover,test}=require('./hrafel-qa.cjs');
    const route='new-game/index.html';
    fs.mkdirSync(path.join(dir,'new-game'));
    fs.writeFileSync(path.join(dir,route),'<meta name="hrafel-game" content="1"><button>Test</button>');
    assert.deepEqual(discover([]),[route]);
    browser=await webkit.launch({executablePath:webkit.executablePath()});
    const result=await test(browser,'webkit',route,dir);
    assert.equal(result.ok,false);
    assert.match(result.error,/touch CSS/);
    assert(fs.statSync(path.join(dir,result.image)).size>0);
    console.log('PASS: new game discovered, missing CSS rejected, screenshot verified');
  }finally{
    await browser?.close();
    fs.rmSync(dir,{force:true,recursive:true});
  }
}
negative().catch(e=>{console.error(e);process.exitCode=1});
