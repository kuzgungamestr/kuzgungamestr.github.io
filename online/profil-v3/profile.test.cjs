'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),C=require('./profile-core.js');
function store(initial={}){const m=new Map(Object.entries(initial));return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),m}}
test('fresh guest does not write',()=>{let s=store();assert.deepEqual(C.load(s),{name:'Gezgin',avatar:0});assert.equal(s.m.size,0)});
test('legacy nickname and avatar preserved',()=>{let s=store({'ko1.name':'Kuzgo 12','ko1.icon':'4','ko1.token':'legacy'});assert.deepEqual(C.load(s),{name:'Kuzgo 12',avatar:4});assert.equal(C.load(s).token,undefined);assert.equal(s.m.get('ko1.token'),'legacy')});
test('independent save, reload, no changes to V2 keys',()=>{let s=store({'ko1.name':'Eski','ko1.icon':'3'});assert.equal(C.save(s,{name:'Yeni Kuzgo',avatar:5}).ok,true);assert.deepEqual(C.load(s),{name:'Yeni Kuzgo',avatar:5});assert.equal(s.m.get('ko1.name'),'Eski');assert.equal(s.m.get('ko1.icon'),'3')});
test('bozuk or invalid draft falls back',()=>{for(const raw of ['{','null','{"version":1,"name":"<script>","avatar":2}','{"version":1,"name":"Kuzgo","avatar":99}','{"version":2,"name":"Kuzgo","avatar":0}']){const s=store({'ko1.name':'Eski','ko1.icon':'2',[C.KEY]:raw});assert.deepEqual(C.load(s),{name:'Eski',avatar:2})}});
test('Turkish names and max length',()=>{for(const n of ['Çağrı','Özge 12','Kuzgo_2','Batuhan-1','e\u0301x'])assert.equal(C.validName(n),true);for(const n of ['', ' ', 'a','__','a@b.net','<img>','🚀','01234567890123456','abc\nxyz'])assert.equal(C.validName(n),false)});
test('invalid save never modifies state',()=>{let s=store();for(const p of [{name:'a',avatar:1},{name:'Adım',avatar:6},{name:'Adım',avatar:-1},{name:'Adım',avatar:'2'}])assert.equal(C.save(s,p).ok,false);assert.equal(s.m.size,0)});
test('storage disabled safe',()=>{let s={getItem(){throw Error()},setItem(){throw Error()}};assert.deepEqual(C.load(s),{name:'Gezgin',avatar:0});assert.equal(C.save(s,{name:'Kuzgo',avatar:2}).ok,false)});
test('eight unique online game ids',()=>{assert.equal(C.GAMES.length,8);assert.equal(new Set(C.GAMES.map(x=>x[0])).size,8);assert.equal(C.THEME.length,6)});
