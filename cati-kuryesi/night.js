(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CourierNight=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const fresh=()=>({delivered:0,falls:0,ticks:0});
function finishAttempt(n,s){if(!n||n.delivered>=6||s.level!==n.delivered||(!s.dead&&!s.done)||s.dead&&s.done||!Number.isSafeInteger(s.steps)||s.steps<1)throw Error('Invalid delivery attempt');return {delivered:n.delivered+(s.done?1:0),falls:n.falls+(s.dead?1:0),ticks:n.ticks+s.steps}}
function record(n){return {falls:n.falls,ticks:n.ticks}}
function valid(r){return r&&Number.isSafeInteger(r.falls)&&r.falls>=0&&Number.isSafeInteger(r.ticks)&&r.ticks>0?record(r):null}
function better(n,r){return n.delivered===6&&(!valid(r)||n.falls<r.falls||n.falls===r.falls&&n.ticks<r.ticks)}
return {fresh,finishAttempt,record,valid,better};
});
