// Kutu acilisi: gercek kayit, kisa sure, yalniz ilk basis, oyunu bekletmez.
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),kok=path.join(__dirname,'../..'),oku=f=>fs.readFileSync(path.join(kok,f),'utf8');
const kod=oku('kutu-yarismasi/acilis.js'),oyun=oku('kutu-yarismasi/oyun.js'),sayfa=oku('kutu-yarismasi/index.html');
A(!/createOscillator|createBuffer\(/.test(kod),'kodla ses uretilmez');
require('../../kutu-yarismasi/acilis.js');const {AN,kur}=globalThis.KutuAcilis;A.equal(typeof kur,'function');
A(AN.son<=4.5&&AN.gec<AN.son&&AN.vur<AN.soz&&AN.soz<AN.gec,'sure ve sira');
for(const u of oyun.match(/\/(?:kutu-yarismasi|img)\/[\w.-]+/g))A(fs.existsSync(path.join(kok,u)),u);
A(fs.statSync(path.join(kok,'kutu-yarismasi/acilis-v1.mp3')).size<60000,'ses kucuk');
A(!sayfa.includes('acilis.js'),'sayfa yuklenirken inmez');A(!/herZaman:/.test(oyun),'her seferinde oynamaz');
A.equal((oyun.match(/acilisla\('/g)||[]).length,2,'yalniz iki basla dugmesi');
console.log('Kutu acilisi PASS');
