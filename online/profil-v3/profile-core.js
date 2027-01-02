(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KuzgunProfileCore=api})(typeof window==='object'?window:globalThis,function(){
'use strict';
const KEY='kg.player.profile.v3.draft', THEME=['Kahve','Derbi','Gece','Usta','Kaşif','Tayfa'];
const GAMES=Object.freeze([['kutu','Kutu Kapışması','kutu-yarismasi'],['mac','Mahalle Maçı','iki-kisilik-futbol'],['okey','Okey','okey-oyna'],['tavla','Tavla','tavla-oyna'],['satranc','Satranç','satranc-aksam-masasi'],['mangala','Mangala','mangala-oyna'],['fener','Fener ve Poyraz','fener-ve-poyraz'],['plaka','Plaka Kapışması','plaka-oyunu']]);
function validName(v){if(typeof v!=='string')return false;let t=v.normalize('NFC').trim();return /^[\p{L}\p{N} _-]{2,16}$/u.test(t)&&/[\p{L}\p{N}]/u.test(t)}
function avatar(v){return Number.isInteger(v)&&v>=0&&v<THEME.length?v:0}
function validPhoto(v){return typeof v==='string'&&v.length<=180000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)}
function get(storage,key){try{return storage?.getItem(key)??null}catch{return null}}
function load(storage){const legacyName=get(storage,'ko1.name'),legacyIcon=get(storage,'ko1.icon');const base={name:validName(legacyName)?legacyName.normalize('NFC').trim():'Gezgin',avatar:avatar(legacyIcon===null?0:Number(legacyIcon))};
 try{let raw=JSON.parse(get(storage,KEY));if(raw&&raw.version===1&&validName(raw.name)&&Number.isInteger(raw.avatar)&&raw.avatar===avatar(raw.avatar))return {...base,name:raw.name.normalize('NFC').trim(),avatar:raw.avatar,...(validPhoto(raw.photo)?{photo:raw.photo}:{})}}catch{}return base}
function save(storage,obj){if(!validName(obj?.name)||!Number.isInteger(obj.avatar)||obj.avatar!==avatar(obj.avatar))return {ok:false,error:'Geçerli takma ad ve arma seç.'};if(obj.photo!=null&&!validPhoto(obj.photo))return{ok:false,error:'Geçerli bir kare fotoğraf seç.'};const value={version:1,name:obj.name.normalize('NFC').trim(),avatar:obj.avatar,...(obj.photo?{photo:obj.photo}:{})};try{if(!storage)throw new Error();storage.setItem(KEY,JSON.stringify(value));return{ok:true,value}}catch{return{ok:false,error:'Bu tarayıcıda kayıt yapılamıyor. Mevcut profilin değişmedi.'}}}
return Object.freeze({KEY,THEME,GAMES,validName,validPhoto,load,save})
});
