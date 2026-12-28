const assert=require('node:assert/strict'),M=require('./surus-motoru.js');
const tick=(s,cmd,n)=>{for(let i=0;i<n;i++)M.step(s,cmd);return s};
let s=M.create();tick(s,{gas:true},120);assert(s.speed>0&&s.position>0);tick(s,{gas:true,right:true},90);assert(s.lane>.65);assert(s.lane<=.9);
s=M.create();s.position=79;s.lane=.8;s.speed=3;M.step(s,{door:true});assert.equal(s.phase,'drive');s.speed=0;s.accel=0;M.step(s,{door:true});assert.equal(s.phase,'boarding');tick(s,{},120);assert.equal(s.passengers,2);assert.equal(s.served,1);tick(s,{},50);assert.equal(s.phase,'drive');
s.position=188;s.lane=.8;s.speed=0;s.accel=0;M.step(s,{accept:true,door:true});tick(s,{},120);assert.equal(s.delivered,1);assert.equal(s.passengers,4);tick(s,{},50);s.position=280;s.speed=0;s.accel=0;M.step(s,{door:true});tick(s,{},120);assert.equal(s.phase,'done');assert.equal(s.served,3);assert.equal(s.delivered,4);
let fast=M.create();fast.passengers=3;fast.speed=12;tick(fast,{brake:true},140);assert(fast.comfort<100);assert(fast.speed>=0);
let missed=M.create();missed.position=92;M.step(missed,{});assert.equal(missed.missed,1);assert.equal(missed.index,1);
console.log('Mahalle Dolmuşu: sürüş, yön, durak kapısı, yolcular, konfor, isteğe bağlı Kuzgo yolcusu, kaçırma PASS');
