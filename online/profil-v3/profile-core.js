(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KuzgunProfileCore=api})(typeof window==='object'?window:globalThis,function(){
'use strict';
const KEY='kg.player.profile.v3.draft', THEME=['Kahve','Derbi','Gece','Usta','Kaşif','Tayfa'];
const AVATARS=Object.freeze(['kahve','derbi','gece','usta','kasif','tayfa'].map(n=>'avatars/'+n+'.svg?v=1'));
const GAMES=Object.freeze([['kutu','Kutu Kapışması','kutu-yarismasi'],['mac','Mahalle Maçı','iki-kisilik-futbol'],['okey','Okey','okey-oyna'],['tavla','Tavla','tavla-oyna'],['satranc','Satranç','satranc-aksam-masasi'],['mangala','Mangala','mangala-oyna'],['fener','Fener ve Poyraz','fener-ve-poyraz'],['plaka','Plaka Kapışması','plaka-oyunu']]);
function validName(v){if(typeof v!=='string')return false;let t=v.normalize('NFC').trim();return /^[\p{L}\p{N} _-]{2,16}$/u.test(t)&&/[\p{L}\p{N}]/u.test(t)}
function avatar(v){return Number.isInteger(v)&&v>=0&&v<THEME.length?v:0}
function validPhoto(v){return typeof v==='string'&&v.length<=180000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)}
// Inspect bounded compressed headers before asking the browser to allocate a bitmap.
function inspectPhotoHeader(bytes,type){if(!(bytes instanceof Uint8Array)||bytes.length>5*1024*1024)return null;const b=bytes,n=b.length;
 const sig=(i,a)=>i>=0&&i+a.length<=n&&a.every((v,j)=>b[i+j]===v);
 const ascii=(i,t)=>sig(i,[...t].map(c=>c.charCodeAt(0)));
 const le16=i=>b[i]+b[i+1]*256,be16=i=>b[i]*256+b[i+1],le24=i=>le16(i)+b[i+2]*65536;
 const le32=i=>le24(i)+b[i+3]*16777216,be32=i=>b[i]*16777216+b[i+1]*65536+b[i+2]*256+b[i+3];
 const result=(width,height)=>Number.isSafeInteger(width)&&Number.isSafeInteger(height)&&width>0&&height>0?{width,height,withinLimit:width<=16384&&height<=16384&&width*height<=36e6}:null;
 if(type==='image/png'){if(n<33||!sig(0,[137,80,78,71,13,10,26,10])||be32(8)!==13||!ascii(12,'IHDR'))return null;return result(be32(16),be32(20))}
 if(type==='image/jpeg'){if(n<4||!sig(0,[255,216]))return null;let i=2;while(i<n){if(b[i++]!==255)return null;while(i<n&&b[i]===255)i++;if(i>=n)return null;const m=b[i++];if(m===0xd9||m===0xda||m===0)return null;if(m===1||(m>=0xd0&&m<=0xd7))continue;if(i+2>n)return null;const len=be16(i);if(len<2||i+len>n)return null;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)){if(len<8)return null;return result(be16(i+5),be16(i+3))}i+=len}return null}
 if(type==='image/webp'){if(n<20||!ascii(0,'RIFF')||!ascii(8,'WEBP'))return null;const end=le32(4)+8;if(end>n||end<20)return null;let canvas=null,frame=null;
  for(let i=12;i+8<=end;){const len=le32(i+4),data=i+8;if(data+len>end)return null;if(ascii(i,'VP8X')){if(len!==10||b[data]&2||canvas)return null;canvas=result(1+le24(data+4),1+le24(data+7));if(!canvas||!canvas.withinLimit)return canvas}
   else if(ascii(i,'VP8 ')){if(len<10||(b[data]&1)||!sig(data+3,[157,1,42])||frame)return null;frame=result(le16(data+6)&16383,le16(data+8)&16383)}
   else if(ascii(i,'VP8L')){if(len<5||b[data]!==47||frame)return null;const bits=le32(data+1);frame=result(1+(bits&16383),1+((bits>>>14)&16383))}
   else if(ascii(i,'ANIM')||ascii(i,'ANMF'))return null;
   i=data+len+(len&1);
  }
  if(!frame||!frame.withinLimit)return frame;if(canvas&&(canvas.width!==frame.width||canvas.height!==frame.height))return null;return canvas||frame}
 return null}
function get(storage,key){try{return storage?.getItem(key)??null}catch{return null}}
function load(storage){const legacyName=get(storage,'ko1.name'),legacyIcon=get(storage,'ko1.icon');const base={name:validName(legacyName)?legacyName.normalize('NFC').trim():'Gezgin',avatar:avatar(legacyIcon===null?0:Number(legacyIcon))};
 try{let raw=JSON.parse(get(storage,KEY));if(raw&&raw.version===1&&validName(raw.name)&&Number.isInteger(raw.avatar)&&raw.avatar===avatar(raw.avatar))return {...base,name:raw.name.normalize('NFC').trim(),avatar:raw.avatar,...(validPhoto(raw.photo)?{photo:raw.photo}:{})}}catch{}return base}
function save(storage,obj){if(!validName(obj?.name)||!Number.isInteger(obj.avatar)||obj.avatar!==avatar(obj.avatar))return {ok:false,error:'Geçerli takma ad ve arma seç.'};if(obj.photo!=null&&!validPhoto(obj.photo))return{ok:false,error:'Geçerli bir kare fotoğraf seç.'};const value={version:1,name:obj.name.normalize('NFC').trim(),avatar:obj.avatar,...(obj.photo?{photo:obj.photo}:{})};try{if(!storage)throw new Error();storage.setItem(KEY,JSON.stringify(value));return{ok:true,value}}catch{return{ok:false,error:'Bu tarayıcıda kayıt yapılamıyor. Mevcut profilin değişmedi.'}}}
return Object.freeze({KEY,THEME,AVATARS,GAMES,validName,validPhoto,inspectPhotoHeader,load,save})
});
