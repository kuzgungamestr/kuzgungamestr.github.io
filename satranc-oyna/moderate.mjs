/* Local candidate operator tool, ONLY while local server is stopped. No remote access. */
import{DatabaseSync}from'node:sqlite';
import{adjudicate,decideAppeal}from'./feature-core.mjs';import{ratingFor}from'./rules.mjs';
const [dbPath,command,id,decision,...parts]=process.argv.slice(2);
if(!dbPath||!['list','decide','appeal'].includes(command))throw Error('node moderate.mjs <offline-local.sqlite> list|decide|appeal [case id] [decision] [reason]');
const db=new DatabaseSync(dbPath,{readOnly:command==='list'});const setRatingValue=(p,c,value)=>{if(c==='10+0')p.rating=value;else{p.ratings??={};p.ratings[c]={...ratingFor(p,c),rating:value}}};
if(command==='list'){let d=JSON.parse(db.prepare('SELECT data FROM state WHERE id=1').get()?.data||'{}');console.log(JSON.stringify(Object.values(d.reports||{}).map(({id,room,kind,state,at,appeal,reason})=>({id,room,kind,state,at,appeal:appeal?.state,reason})),null,2));}
else{db.exec('BEGIN IMMEDIATE');try{let d=JSON.parse(db.prepare('SELECT data FROM state WHERE id=1').get()?.data||'{}');let fn=command==='decide'?adjudicate:decideAppeal;let r=fn(d,id,decision,parts.join(' '),Date.now(),ratingFor,setRatingValue);db.prepare('UPDATE state SET data=? WHERE id=1').run(JSON.stringify(d));db.exec('COMMIT');console.log(JSON.stringify({id:r.id,state:r.state,appeal:r.appeal?.state}));}catch(e){db.exec('ROLLBACK');throw e}}
db.close();
