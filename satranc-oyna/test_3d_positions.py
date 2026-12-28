from playwright.sync_api import sync_playwright
import os
exe=os.environ.get('CHROMIUM_BIN',os.path.abspath('../../chess-candidate/chromium-bin'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':900,'height':800});a.goto('http://127.0.0.1:8938')
 result=a.evaluate('''async()=>{
  const {Chess}=await import('/vendor/chess.mjs'),{createBoard3D}=await import('/chess3d.mjs');
  let stage=document.createElement('div');stage.style.cssText='position:fixed;inset:0;width:550px;height:550px;background:black;z-index:9999';document.body.append(stage);
  let {loadWarriors}=await import('/chess3d-warriors.mjs'),warriors=await loadWarriors();let v=createBoard3D(stage,{warriors,onSquare(){},onFailure(m){throw Error(m)},onAnimation(){}}),tested=[];
  function state(g,key,last=null){return {key,rev:g.history().length,fen:g.fen(),pieces:g.board().flat().filter(Boolean),orientation:'w',last,selected:null,legal:[],animate:true}}
  function check(g,label){const observed=JSON.parse(stage.dataset.position),wanted=g.board().flat().filter(Boolean).map(x=>[x.square,x.color+x.type]).sort();if(JSON.stringify(observed)!==JSON.stringify(wanted))throw Error(label+' position mismatch');tested.push(label)}
  const cases=[
   ['rok','r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1','O-O'],
   ['geçerken alma','4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1','exd6'],
   ['terfi','4k3/P7/8/8/8/8/8/4K3 w - - 0 1','a8=N'],
   ['at alma','4k3/8/4p3/2N5/8/8/8/4K3 w - - 0 1','Nxe6'],
   ['fil alma','4k3/8/4p3/3B4/8/8/8/4K3 w - - 0 1','Bxe6'],
   ['kale alma','4k3/8/4p3/4R3/8/8/8/4K3 w - - 0 1','Rxe6'],
   ['vezir alma','4k3/8/4p3/4Q3/8/8/8/4K3 w - - 0 1','Qxe6'],
   ['şah alma','8/4k3/8/4p3/4K3/8/8/8 w - - 0 1','Kxe5']
  ];
  for(const [name,fen,move] of cases){let g=new Chess(fen);v.sync(state(g,name));check(g,name+' başlangıç');let before=stage.dataset.renderCount;v.sync(state(g,name));if(stage.dataset.renderCount!==before)throw Error(name+' repeated identical state redraw');let m=g.move(move);v.sync(state(g,name,m));if(stage.dataset.animating!=='true')throw Error(name+' animation did not start');v.skip();check(g,name+' bitiş');g.undo();v.sync(state(g,name));check(g,name+' geri inceleme')}
  v.dispose();stage.remove();return tested;
 }''')
 print('PASS',len(result),'renderer position checks:',', '.join(result))
 b.close()
 f=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--no-proxy-server'])
 a=f.new_page();a.goto('http://127.0.0.1:8938');a.locator('#quickView3d').click();a.wait_for_function("document.querySelector('#status3d').textContent.includes('açılamadı')")
 assert a.locator('#board').is_visible() and a.locator('#board3d').is_hidden();a.locator('#practice').click();a.locator('[data-skill="5"]').click();a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();a.wait_for_function("document.querySelector('#moves').textContent.includes('e4')")
 print('PASS WebGL disabled: 2D fallback with real legal move')
 f.close()
