// Keep the authoritative snapshot intact. Only trim the frame sent to the renderer.
export function frameForScreen(state){
 if(state.players){
  const {room,by,devices,...view}=state;
  if(devices)view.devices=devices.map(d=>({...d,from:d.from?.id,to:d.to?.id,other:d.other?.id}));
  return view
 }
 if(state.p){
  const {p,b,phase,score,time,wait,street,bird,age,extra,events,scorer,winner,target,goals}=state;
  return {p,b,phase,score,time,wait,street,bird,age,extra,events,scorer,winner,target,duo:true,goals:goals.slice(-1)}
 }
 return state
}