from pathlib import Path
root=Path('portal/online')
text=lambda p:(root/p).read_text()
def emit(p,t):Path('online',p).write_text(t)
emit('index.html',text('lobby.html').replace('href="/style.css"','href="./style.css?v=1"').replace('src="/app.js"','src="./app.js?v=1"').replace('Misafir anahtarın','Takma adını kişisel bilgi içermeyecek şekilde seç. Bağlantı ve oyun verileri Supabase üzerinden işlenir. Misafir anahtarın'))
emit('style.css',text('style.css'))
app=text('app.js').replace("location.origin.replace(/^http/,'ws')+'/play'","'wss://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-online-v1'").replace("location.origin+'/#'","location.origin+'/online/#'").replace("null,'','/'","null,'','/online/'").replace("'/stage?seat='","'./stage.html?seat='").replace("e.code===1008","e.code===1008||e.code===4002")
app=app.replace("setup();\nfunction readInvite", """const selected=new URLSearchParams(location.search).get('oyun');
if(selected==='fener')game='fener';
setup();
function readInvite""")
app=app.replace("if(stage&&room){room.data=m.data;","if(stage&&room){room.data=m.data;")
app=app.replace("if(room)modal('Yeniden", "if(!room)say('Bağlanılıyor…');if(room)modal('Yeniden")
app=app.replace("online=true;delay=500;", "online=true;delay=500;if($('notice').textContent==='Bağlanılıyor…')say('');")
app=app.replace("if(!m.resume&&room)home", "if(!m.resume&&room)home")
emit('app.js',app)
emit('bridge.js',text('bridge.js'))
