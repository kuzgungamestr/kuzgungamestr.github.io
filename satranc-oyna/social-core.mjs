import{randomBytes}from'node:crypto';
const code=()=>randomBytes(5).toString('hex'),day=86400000;
export function weekPeriod(now=Date.now()){
 const offset=3*3600000,local=new Date(now+offset),date=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate()),weekday=local.getUTCDay(),start=date-((weekday+6)%7)*day-offset;
 return{id:new Date(start+offset).toISOString().slice(0,10),start,end:start+7*day,control:'10+0'};
}
function findPlayer(data,c){return Object.values(data.players).find(p=>p.friendCode===c)}
function summary(data,p){return {code:p.friendCode,alias:p.alias}}
export function socialView(data,p,now=Date.now()){
 p.friendCode??=code();data.friendRequests??={};data.clubs??={};data.friendInvites??={};data.tournaments??={};let w=weekPeriod(now),tour=data.tournaments[w.id],members=tour?.members||{};
 let results=Object.keys(members).map(id=>{let q=data.players[id];if(!q)return null;let history=(q.history||[]).filter(h=>h.tournament===w.id&&h.rated&&!Object.values(data.reports||{}).some(r=>r.room===h.id&&r.state==='confirmed'));return{alias:q.alias,score:history.reduce((n,h)=>n+(h.result==='win'?1:h.result==='draw'?.5:0),0),games:history.length}}).filter(Boolean).sort((a,b)=>b.score-a.score||a.games-b.games||a.alias.localeCompare(b.alias));
 return{self:summary(data,p),friends:(p.friends||[]).map(id=>data.players[id]).filter(Boolean).map(x=>summary(data,x)),requests:Object.entries(data.friendRequests).filter(([id,r])=>r.to===p.id&&data.players[r.from]).map(([id,r])=>({id,from:data.players[r.from].alias})),
 invites:Object.entries(data.friendInvites).filter(([id,r])=>r.to===p.id&&r.expires>now&&data.rooms[r.room]&&!data.rooms[r.room].ready&&!data.rooms[r.room].result).map(([id,r])=>({id,from:data.players[r.from]?.alias||'Arkadaş',code:data.rooms[r.room].code,control:data.rooms[r.room].control||'10+0'})),
 clubs:Object.entries(data.clubs).filter(([id,c])=>c.members.includes(p.id)).map(([id,c])=>({id,code:c.code,title:c.title,members:c.members.map(id=>data.players[id]?.alias).filter(Boolean),owner:c.owner===p.id})),
 lobby:Object.values(data.rooms).filter(r=>r.openLobby&&!r.ready&&!r.result&&r.players.w!==p.id).slice(0,30).map(r=>({owner:data.players[r.players.w]?.alias||'Misafir',code:r.code,control:r.control||'10+0'})),
 tournament:{...w,joined:!!members[p.id],standings:results,players:Object.keys(members).length}};
}
function e(status,error){return{status,error}}
export function socialAct(data,p,j,now=Date.now()){
 socialView(data,p,now);
 if(j.action==='social')return{status:200,result:socialView(data,p,now)};
 if(j.action==='friend-request'){let q=findPlayer(data,j.code);if(!q||q.id===p.id)return e(404,'Arkadaş kodu bulunamadı');if((p.friends||[]).includes(q.id))return{status:200,result:{ok:true}};if(Object.values(data.friendRequests).filter(x=>x.from===p.id).length>=20)return e(429,'Bekleyen istek sınırı');let pair=Object.keys(data.friendRequests).find(k=>data.friendRequests[k].from===p.id&&data.friendRequests[k].to===q.id)||code();data.friendRequests[pair]??={from:p.id,to:q.id,at:now};return{status:200,result:{ok:true}}}
 if(j.action==='friend-answer'){let r=data.friendRequests[j.id];if(!r||r.to!==p.id)return e(403,'Bu istek sana ait değil');let q=data.players[r.from];if(!q)return e(404,'Profil yok');if(j.accept===true){p.friends??=[];q.friends??=[];if(p.friends.length>=40||q.friends.length>=40)return e(429,'Arkadaş sınırı');if(!p.friends.includes(q.id))p.friends.push(q.id);if(!q.friends.includes(p.id))q.friends.push(p.id)}delete data.friendRequests[j.id];return{status:200,result:{ok:true}}}
 if(j.action==='friend-remove'){let q=findPlayer(data,j.code);if(!q)return e(404,'Profil yok');p.friends=(p.friends||[]).filter(x=>x!==q.id);q.friends=(q.friends||[]).filter(x=>x!==p.id);for(let [id,r]of Object.entries(data.friendInvites))if(r.from===p.id&&r.to===q.id||r.from===q.id&&r.to===p.id)delete data.friendInvites[id];return{status:200,result:{ok:true}}}
 if(j.action==='friend-invite'){let q=findPlayer(data,j.code),room=data.rooms[j.room];if(!q||!(p.friends||[]).includes(q.id)||!room||room.players.w!==p.id||room.ready||room.result||room.ranked)return e(403,'Arkadaş ve açık kişisel masa gerekli');let pair=Object.keys(data.friendInvites).find(k=>data.friendInvites[k].from===p.id&&data.friendInvites[k].to===q.id)||code();data.friendInvites[pair]={from:p.id,to:q.id,room:room.id,expires:now+120000};return{status:200,result:{ok:true}}}
 if(j.action==='club-create'){let title=typeof j.title==='string'?j.title.trim():'';if(!/^[\p{L}\p{N} ._-]{3,32}$/u.test(title))return e(400,'Kulüp adı 3–32 harf/sayı');if(Object.values(data.clubs).filter(c=>c.members.includes(p.id)).length>=3)return e(429,'Kulüp sınırı');let id=code();data.clubs[id]={title,code:code(),owner:p.id,members:[p.id]};return{status:200,result:{ok:true,club:id}}}
 if(j.action==='club-join'){let c=Object.values(data.clubs).find(c=>c.code===j.code);if(!c)return e(404,'Kulüp kodu bulunamadı');if(!c.members.includes(p.id)){if(c.members.length>=40||Object.values(data.clubs).filter(c=>c.members.includes(p.id)).length>=3)return e(429,'Kulüp sınırı');c.members.push(p.id)}return{status:200,result:{ok:true}}}
 if(j.action==='club-leave'){let c=data.clubs[j.id];if(!c||!c.members.includes(p.id))return e(404,'Üyelik yok');c.members=c.members.filter(id=>id!==p.id);if(c.owner===p.id)c.owner=c.members[0]||null;if(!c.members.length)delete data.clubs[j.id];return{status:200,result:{ok:true}}}
 if(j.action==='tournament-join'){let w=weekPeriod(now);if(p.rankRestricted)return e(403,'Puanlı lige erişim kısıtlı');data.tournaments[w.id]??={members:{}};data.tournaments[w.id].members[p.id]=true;return{status:200,result:{ok:true,tournament:w.id}}}
 if(j.action==='tournament-leave'){let w=weekPeriod(now);let active=Object.values(data.rooms).some(r=>r.tournamentId===w.id&&!r.result&&[r.players.w,r.players.b].includes(p.id));if(active)return e(409,'Önce turnuva maçını tamamla');delete data.tournaments[w.id]?.members[p.id];delete data.queue[p.id];return{status:200,result:{ok:true}}}
 return null;
}
export const tournamentAllowed=(data,p,id,now=Date.now())=>!id||id===weekPeriod(now).id&&!!data.tournaments?.[id]?.members?.[p.id];
