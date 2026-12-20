"use strict";
(()=>{
 const project="https://hssfjguysejbosvholqu.supabase.co",key="sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy",guestKey="ktg-private-pub-guest-v1";
 const script=document.currentScript,roomUrl=new URL("grupni-kviz.html",script.src);
 // The current two templates, even at maximum allowed durations and pauses, finish in under 24 hours.
 const MAX_DURATION=24*60*60*1000;
 let db,rooms=[],busy=false,lastLoad=0,clockOffset=0,identityKey="";
 const validCode=c=>/^[A-HJ-NP-Z2-9]{12}$/.test(c);
 const countdown=ms=>{let sec=Math.max(0,Math.ceil(ms/1000));const d=Math.floor(sec/86400),h=Math.floor(sec/3600)%24,m=Math.floor(sec/60)%60,s=sec%60;return (d?d+" d ":"")+[h,m,s].map(n=>String(n).padStart(2,"0")).join(":");};
 const status=(room,now)=>room.kind==="finished"?"finished":room.start>now?"upcoming":room.kind&&room.kind!=="lobby"?"active":"checking";
 const format=ms=>new Date(ms).toLocaleString("hr-HR",{dateStyle:"medium",timeStyle:"short"});
 const linkTo=code=>{const url=new URL(roomUrl);url.searchParams.set("code",code);return url.href;};
 async function identity(){
  let guest="";try{guest=localStorage.getItem(guestKey)||"";}catch{}
  if(window.supabase?.createClient){
   db??=window.supabase.createClient(project,key);
   const {data,error}=await db.auth.getSession();if(error)throw error;
   const session=data?.session;if(session?.user&&!session.user.is_anonymous)return {id:session.user.id,token:session.access_token};
  }
  return /^[a-f0-9]{64}$/.test(guest)?{id:"guest:"+guest,guest}:null;
 }
 async function api(id,action,payload={}){
  const headers={"Content-Type":"application/json",apikey:key};if(id.token)headers.Authorization="Bearer "+id.token;
  const res=await fetch(project+"/functions/v1/ktg-group-quiz",{method:"POST",headers,body:JSON.stringify({action,...payload,...(id.guest?{guest:id.guest}:{})})});
  const data=await res.json();if(!res.ok||data.error)throw Error(data.error||"Povijest trenutačno nije dostupna.");return data;
 }
 async function readRooms(id,previous=new Map(),now=Date.now()){
  const h=await api(id,"history"),seen=new Set(),list=[];
  for(const item of h.rooms||[]){
   const room=item.ktg_group_rooms,code=item.code,volume=Number(room?.volume),start=Date.parse(room?.starts_at);
   if(!validCode(code)||seen.has(code)||![1,2].includes(volume)||!Number.isFinite(start))continue;
   seen.add(code);
   const known=previous.get(code);
   list.push({code,volume,start,kind:start<=now-MAX_DURATION?"finished":known?.kind,players:known?.players});
  }
  return list;
 }
 async function checkRooms(list,id,learnClock=()=>{}){
  for(let i=0;i<list.length;i+=4)await Promise.all(list.slice(i,i+4).map(async room=>{
   try{
    const sent=Date.now(),s=await api(id,"state",{code:room.code});
    if(Number.isFinite(s.serverNow))learnClock(s.serverNow-(sent+Date.now())/2);
    room.kind=s.kind;if(Array.isArray(s.players))room.players=s.players.length;
   }catch{}
  }));
 }
 window.KTGGroupHistory=Object.freeze({
  async listFinished(accessToken){
   if(!accessToken)return [];
   const id={token:accessToken},now=Date.now(),list=await readRooms(id,new Map(),now);
   await checkRooms(list.filter(room=>room.kind!=="finished"&&room.start<=now),id);
   return list.filter(room=>room.kind==="finished").sort((a,b)=>b.start-a.start);
  }
 });

 const mount=document.getElementById("ktgUpcomingGroupQuizzes"),archive=document.getElementById("ktgPastGroupQuizzes");
 if(!mount||new URLSearchParams(location.search).has("code"))return;
 const pastList=archive?.querySelector("[data-ktg-room-history]");
 const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;};
 function textStatus(room,now){
  switch(status(room,now)){
   case "upcoming":return "Početak za "+countdown(room.start-now);
   case "active":return "Kviz je u tijeku";
   default:return "Provjera statusa…";
  }
 }
 function row(room,past,now){
  const card=el("div",past?"ktg-room-past":"ktg-room-active");
  const info=el("div","ktg-room-info");
  info.append(el("strong","","Kviz općeg znanja Vol. "+room.volume),el("small","",format(room.start)+(Number.isInteger(room.players)?" · "+room.players+" prijavljenih":"")));
  if(!past){const clock=el("span","ktg-room-clock",textStatus(room,now));clock.dataset.ktgRoomClock=room.code;info.append(clock);}
  const action=el("a",past?"ktg-room-result":"ktg-room-enter",past?"Pogledaj rezultat":"Uđi u sobu");
  action.href=linkTo(room.code);card.append(info,action);return card;
 }
 function render(){
  const now=Date.now()+clockOffset;
  const visible=rooms.filter(r=>["active","upcoming"].includes(status(r,now))).sort((a,b)=>{const aa=a.start<=now,bb=b.start<=now;return aa!==bb?(aa?-1:1):aa?b.start-a.start:a.start-b.start;});
  const past=rooms.filter(r=>status(r,now)==="finished").sort((a,b)=>b.start-a.start);
  mount.hidden=!visible.length;
  mount.replaceChildren(...(visible.length?[el("div","ktg-room-heading","MOJI GRUPNI KVIZOVI"),...visible.map(r=>row(r,false,now))]:[]));
  if(!pastList)return;
  archive.hidden=!past.length;
  if(past.length)pastList.replaceChildren(...past.map(r=>row(r,true,now)));
  else {archive.open=false;pastList.replaceChildren();}
 }
 function tick(){
  const now=Date.now()+clockOffset;
  for(const node of mount.querySelectorAll("[data-ktg-room-clock]")){
   const room=rooms.find(r=>r.code===node.dataset.ktgRoomClock);if(room)node.textContent=textStatus(room,now);
  }
  if(Date.now()-lastLoad>5000&&rooms.some(r=>r.start<=now&&status(r,now)==="checking"))void refresh();
 }
 async function refresh(){
  if(busy||document.hidden)return;busy=true;lastLoad=Date.now();
  try{
   const id=await identity();if(!id){rooms=[];identityKey="";render();return;}
   if(identityKey!==id.id){rooms=[];identityKey=id.id;render();}
   const now=Date.now()+clockOffset,next=await readRooms(id,new Map(rooms.map(r=>[r.code,r])),now);
   rooms=next;render();
   await checkRooms(next.filter(r=>r.kind!=="finished"&&r.start<=now+MAX_DURATION),id,n=>{clockOffset=n;});
   render();
  }catch(e){console.warn("Moji grupni kvizovi:",e.message);}
  finally{busy=false;}
 }
 void refresh();setInterval(tick,1000);setInterval(refresh,30000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)void refresh();});
 window.addEventListener("pageshow",()=>void refresh());window.addEventListener("online",()=>void refresh());
})();
