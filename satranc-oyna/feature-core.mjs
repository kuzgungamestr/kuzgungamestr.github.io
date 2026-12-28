/* Shared V4 candidate domain. No external accounts, no password or real identity required. */
import{createHash}from "node:crypto";
export const HISTORY_LIMIT=300;
export function ratingEligibility(data,r,now=Date.now()){
 if(!r.ranked||!r.players.b)return {ok:false,reason:'Puan dışı masa'};
 if(r.moves.length<3&&r.result?.reason!=='Şah mat')return {ok:false,reason:'Çok erken biten maç puansız'};
 let a=data.players[r.players.w];
 let recent=(a?.history||[]).filter(h=>h.ranked&&h.rated&&h.opponentId===r.players.b&&h.control===(r.control||'10+0')&&now-h.at<86400000);
 return recent.length>=3?{ok:false,reason:'Aynı rakiple günlük puanlı karşılaşma sınırı'}:{ok:true};
}
export function archiveMatch(data,r){
 if(!r.result||!r.ready)return;
 for(let c of ['w','b']){
  let p=data.players[r.players[c]],other=data.players[r.players[c==='w'?'b':'w']];if(!p)continue;
  p.history??=[];if(p.history.some(h=>h.id===r.id))continue;
  p.history.unshift({id:r.id,opponentId:other?.id||null,opponent:other?.alias||'Eski misafir',seat:c,control:r.control||'10+0',ranked:r.ranked,tournament:r.tournamentId||null,rated:!!r.result.rating,at:r.result.at,result:r.result.winner===null?'draw':r.result.winner===c?'win':'loss',reason:r.result.reason,delta:r.result.rating?.[c]??null,ratingReason:r.result.ratingReason||null,moves:r.moves.map(m=>({...m}))});
  p.history=p.history.slice(0,HISTORY_LIMIT);
 }
}
export function publicHistory(p){return (p.history||[]).map(({opponentId,...h})=>h)}
export function eraseProfileReferences(data,id){
 for(const p of Object.values(data.players)){for(const h of p.history||[]){if(h.opponentId===id){h.opponentId=null;h.opponent='Silinmiş misafir'}}if(p.friends) p.friends=p.friends.filter(x=>x!==id)}
 for(const [key,req] of Object.entries(data.friendInvites||{}))if(req.from===id||req.to===id)delete data.friendInvites[key];
 for(const [key,req] of Object.entries(data.friendRequests||{}))if(req.from===id||req.to===id)delete data.friendRequests[key];
 for(const key of Object.keys(data.refunds||{}))if(key.endsWith(':'+id))delete data.refunds[key];
 for(const [key,t] of Object.entries(data.transfers||{}))if(t.player===id)delete data.transfers[key];
 for(const [key,r] of Object.entries(data.reports||{}))if(r.reporter===id||r.subject===id)delete data.reports[key];
 for(const club of Object.values(data.clubs||{})){club.members=club.members.filter(x=>x!==id);if(club.owner===id)club.owner=club.members[0]||null}
 for(const [key,club] of Object.entries(data.clubs||{}))if(!club.members.length)delete data.clubs[key];
 for(const tour of Object.values(data.tournaments||{}))if(tour.members)delete tour.members[id];
}
export function ownReport(data,p,room,kind,now=Date.now()){
 if(!['engine','rating','stall','abuse','other'].includes(kind))return {status:400,error:'Geçersiz bildirim türü'};
 const h=(p.history||[]).find(x=>x.id===room);if(!h||!h.opponentId)return {status:404,error:'Kendi tamamlanmış maçın gerekli'};
 data.reports??={};let key=createHash('sha256').update(p.id+':'+room).digest('hex').slice(0,32);if(data.reports[key])return{status:200,id:key,state:data.reports[key].state,duplicate:true};
 data.reports[key]={id:key,reporter:p.id,subject:h.opponentId,room,kind,at:now,state:'pending'};
 return{status:200,id:key,state:'pending'};
}
export function publicReports(data,p){return Object.values(data.reports||{}).filter(r=>r.reporter===p.id).map(({room,kind,state,at})=>({room,kind,state,at}))}
export function ownAppeal(data,p,id,now=Date.now()){
 const r=Object.values(data.reports||{}).find(x=>x.id===id&&x.subject===p.id&&x.state==='confirmed');if(!r)return{status:404,error:'İtiraz edilebilir karar yok'};
 if(!r.appeal)r.appeal={at:now,state:'pending'};return{status:200,state:r.appeal.state};
}
export function adjudicate(data,id,decision,reason,now=Date.now(),ratingFor,setRatingValue){
 const r=data.reports?.[id];if(!r||r.state!=='pending')throw Error('İnceleme açık değil');
 if(!['confirmed','dismissed'].includes(decision)||typeof reason!=='string'||reason.trim().length<8||reason.length>500)throw Error('Gerekçeli manuel karar gerekli');
 r.state=decision;r.decidedAt=now;r.reason=reason;
 if(decision==='confirmed'){
  if(data.players[r.subject])data.players[r.subject].rankRestricted=true;
  const victim=data.players[r.reporter],subject=data.players[r.subject],h=victim?.history?.find(x=>x.id===r.room),s=subject?.history?.find(x=>x.id===r.room);
  data.refunds??={};const key=r.room+':'+r.reporter;
  if(h?.ranked&&h.delta<0&&!data.refunds[key]){
   let amount=-h.delta;setRatingValue(victim,h.control,ratingFor(victim,h.control).rating+amount);
   if(subject&&s?.delta>0)setRatingValue(subject,s.control,ratingFor(subject,s.control).rating-Math.min(amount,s.delta));
   data.refunds[key]={at:now,amount,deduction:Math.min(amount,s?.delta||0)};h.refund=amount;if(s)s.deduction=Math.min(amount,s.delta||0);
  }
 }
 return r;
}
export function ownDecisions(data,p){return Object.values(data.reports||{}).filter(r=>r.subject===p.id&&r.state==='confirmed').map(({id,room,kind,state,reason,appeal})=>({id,room,kind,state,reason,appeal:appeal?.state||null}))}

export function decideAppeal(data,id,decision,reason,now=Date.now(),ratingFor,setRatingValue){
 const r=data.reports?.[id];if(!r||r.state!=='confirmed'||r.appeal?.state!=='pending')throw Error('Açık itiraz yok');
 if(!['upheld','overturned'].includes(decision)||typeof reason!=='string'||reason.trim().length<8||reason.length>500)throw Error('Gerekçeli manuel karar gerekli');
 r.appeal={...r.appeal,state:decision,reason,decidedAt:now};
 if(decision==='overturned'){
  let victim=data.players[r.reporter],subject=data.players[r.subject],h=victim?.history?.find(x=>x.id===r.room),s=subject?.history?.find(x=>x.id===r.room),key=r.room+':'+r.reporter,refund=data.refunds?.[key];
  if(refund&&!refund.reversed){if(h&&victim){setRatingValue(victim,h.control,ratingFor(victim,h.control).rating-refund.amount);delete h.refund}if(s&&subject){setRatingValue(subject,s.control,ratingFor(subject,s.control).rating+refund.deduction);delete s.deduction}refund.reversed=true;}
  r.state='overturned';if(subject)subject.rankRestricted=Object.values(data.reports||{}).some(x=>x.subject===subject.id&&x.state==='confirmed');
 }
 return r;
}
