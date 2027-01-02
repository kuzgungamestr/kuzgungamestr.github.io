const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.resolve(__dirname,'../..',file),'utf8');
const guide = read('portal/DOT-OYUN-KURMA-REHBERI.md');
const quality = read('portal/OYUN-KALITE-STANDARDI.md');
assert.equal(guide.split('## 5. Yayın kapısı')[1].split('## 6.')[0].match(/^- \[ \]/gm)?.length,8);
assert.deepEqual([...quality.matchAll(/^### (\d+)\./gm)].map(m=>m[1]).slice(0,7),['1','2','3','4','5','6','7']);
for(const file of ['AGENTS.md','CLAUDE.md','portal/DEVIR.md','portal/DESIGN.md','portal/TALEP-SIRASI.md','portal/FACEBOOK-NOSTALJISI.md','portal/DOT-OYUN-KURMA-REHBERI.md','portal/oyun/KUZGO.md'])
  assert.ok(read(file).includes('OYUN-KALITE-STANDARDI.md'),file);
assert.match(read('portal/DEVIR.md'),/Yayın kapısı 8\/8/);

console.log('Rehber bağlantıları, 7 başlık ve 8 ölçüt doğrulandı.');

require('./deneyim.cjs');
