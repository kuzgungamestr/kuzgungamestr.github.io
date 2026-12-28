/* Builds the V6 private Edge source bundle for review; never deploys, never reads tokens. */
import{readFileSync,writeFileSync}from'node:fs';import{fileURLToPath}from'node:url';import path from'node:path';
const base=path.dirname(fileURLToPath(import.meta.url)),origin=process.argv[2],out=process.argv[3];
if(!origin||!out)throw Error('Usage: node remote-test/package-v6.mjs https://approved-private-site.example output.json');
const parsed=new URL(origin);if(parsed.protocol!=='https:'||parsed.origin!==origin)throw Error('Exact HTTPS origin required');
const read=(p)=>readFileSync(path.join(base,p),'utf8');
const files=[{name:'index.ts',content:read('index.ts').replace('const origins:string[]=[];', 'const origins:string[]='+JSON.stringify([origin])+';')},{name:'edge.mjs',content:read('edge.mjs')},{name:'core.mjs',content:read('core.mjs').replaceAll("'../feature-core.mjs'","'./feature-core.mjs'").replaceAll("'../social-core.mjs'","'./social-core.mjs'")},{name:'rules.mjs',content:read('rules.mjs').replace("'../public/vendor/chess.mjs'","'./chess.mjs'")},{name:'feature-core.mjs',content:read('../feature-core.mjs')},{name:'social-core.mjs',content:read('../social-core.mjs')},{name:'chess.mjs',content:read('../public/vendor/chess.mjs')}];
writeFileSync(out,JSON.stringify(files));console.log('V6 candidate bundle,',files.length,'files; exact private origin only; no deployment.');
