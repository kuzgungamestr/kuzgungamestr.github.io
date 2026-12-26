(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.KediDunya=v})(globalThis,function(){
'use strict';
const W=960,H=1100,COURT={x:391,y:920,r:77},DOG={x:334,y:455,r:52},ROOF={x:406,y:292,r:26},BLOCKS=[
{x:156,y:29,w:154,h:186,kind:'roof',color:'#bf7253'},{x:470,y:24,w:170,h:190,kind:'market',color:'#397b78'},
{x:787,y:28,w:152,h:240,kind:'roof',color:'#b88556'},{x:157,y:340,w:145,h:196,kind:'roof',color:'#a26550'},
{x:505,y:340,w:136,h:200,kind:'roof',color:'#cf9460'},{x:792,y:369,w:148,h:206,kind:'roof',color:'#508f8b'},
{x:158,y:668,w:154,h:188,kind:'market',color:'#527e77'},{x:475,y:667,w:159,h:175,kind:'roof',color:'#9a7660'},{x:788,y:672,w:150,h:177,kind:'roof',color:'#bd9362'},{x:58,y:975,w:180,h:113,kind:'roof',color:'#bf7253'},{x:551,y:960,w:180,h:119,kind:'roof',color:'#5e9090'}];
function rng(seed){let n=seed>>>0;return()=>{n=(n+0x6d2b79f5)|0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const ds=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function walk(x,y,r=14){return x>=r&&x<=W-r&&y>=r&&y<=H-r&&Math.hypot(x-ROOF.x,y-ROOF.y)>ROOF.r+r&&!BLOCKS.some(b=>x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)}
return {W,H,COURT,DOG,ROOF,BLOCKS,rng,ds,walk}
});
