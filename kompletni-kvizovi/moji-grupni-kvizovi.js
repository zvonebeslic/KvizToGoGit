"use strict";
(()=>{
 const mount=document.getElementById("ktgUpcomingGroupQuizzes");
 if(!mount)return;
 const script=document.currentScript;
 const roomUrl=new URL("grupni-kviz.html",script.src);
 if(location.pathname.endsWith("/grupni-kviz.html")||location.pathname.endsWith("/grupni-kviz")){
  if(new URLSearchParams(location.search).has("code"))return;
 }
 const project="https://hssfjguysejbosvholqu.supabase.co",key="sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy",guestKey="ktg-private-pub-guest-v1";
 let db,rooms=[],busy=false,lastLoad=0,clockOffset=0,identityKey="";
 const escape=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
 const validCode=c=>/^[A-HJ-NP-Z2-9]{12}$/.test(c);
 const countdown=ms=>{let sec=Math.max(0,Math.ceil(ms/1000));const d=Math.floor(sec/86400),h=Math.floor(sec/3600)%24,m=Math.floor(sec/60)%60,s=sec%60;return (d?d+" d ":"")+[h,m,s].map(n=>String(n).padStart(2,"0")).join(":");};
 const status=(room,now)=>room.start>now?"upcoming":room.kind==="finished"?"finished":room.kind&&room.kind!=="lobby"?"active":"checking";
 const format=ms=>new Date(ms).toLocaleString("hr-HR",{dateStyle:"medium",timeStyle:"short"});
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
  const data=await res.json();if(!res.ok||data.error)throw Error(data.error||"Nedostupno");return data;
 }
 function render(){
  const now=Date.now()+clockOffset;
  const visible=rooms.filter(r=>status(r,now)!=="finished").sort((a,b)=>{const aa=a.start<=now,bb=b.start<=now;return aa!==bb?(aa?-1:1):aa?b.start-a.start:a.start-b.start;});
  mount.hidden=!visible.length;if(!visible.length){mount.replaceChildren();return;}
  mount.innerHTML='<div style="font-weight:850;color:#86efac;font-size:.78rem;letter-spacing:.08em;margin-bottom:8px">MOJI GRUPNI KVIZOVI</div>'+visible.map(r=>{
   const url=new URL(roomUrl);url.searchParams.set("code",r.code);const state=status(r,now);
   return '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:10px 0;border-top:1px solid rgba(148,163,184,.2)"><div style="flex:1 1 170px;min-width:0"><strong style="display:block;color:#f5f7fb;font-size:.98rem">Kviz općeg znanja Vol. '+r.volume+'</strong><span style="display:block;color:#a8b3c7;font-size:.8rem">'+escape(format(r.start))+(Number.isInteger(r.players)?" · "+r.players+" prijavljenih":"")+'</span><span data-ktg-room-clock="'+escape(r.code)+'" style="display:block;color:#86efac;font-weight:800;font-variant-numeric:tabular-nums;margin-top:4px">'+(state==="upcoming"?"Početak za "+countdown(r.start-now):state==="active"?"Kviz je u tijeku":"Otvori sobu za trenutačni status")+'</span></div><a href="'+escape(url.href)+'" style="display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:8px 16px;background:#2f80ff;border-radius:999px;color:white;text-decoration:none;font-weight:800;font-size:.85rem">Uđi u sobu</a></div>';
  }).join("");
 }
 function tick(){
  if(mount.hidden)return;const now=Date.now()+clockOffset;
  for(const el of mount.querySelectorAll("[data-ktg-room-clock]")){
   const r=rooms.find(x=>x.code===el.dataset.ktgRoomClock);if(!r)continue;const st=status(r,now);
   el.textContent=st==="upcoming"?"Početak za "+countdown(r.start-now):st==="active"?"Kviz je u tijeku":"Otvori sobu za trenutačni status";
   if(r.start<=now&&r.kind==="lobby"&&Date.now()-lastLoad>5000)void refresh();
  }
 }
 async function refresh(){
  if(busy||document.hidden)return;busy=true;lastLoad=Date.now();
  try{
   const id=await identity();if(!id){rooms=[];identityKey="";render();return;}
   if(identityKey!==id.id){rooms=[];identityKey=id.id;render();}
   const h=await api(id,"history"),now=Date.now()+clockOffset,previous=new Map(rooms.map(r=>[r.code,r]));
   const next=(h.rooms||[]).filter(x=>validCode(x.code)&&x.ktg_group_rooms&&[1,2].includes(Number(x.ktg_group_rooms.volume))).map(x=>({code:x.code,volume:Number(x.ktg_group_rooms.volume),start:Date.parse(x.ktg_group_rooms.starts_at),kind:previous.get(x.code)?.kind,players:previous.get(x.code)?.players})).filter(r=>Number.isFinite(r.start)&&r.start>now-86400000);
   rooms=next;render();
   const candidates=next.filter(r=>r.kind!=="finished"&&r.start<=now+86400000);
   for(let i=0;i<candidates.length;i+=4){
    await Promise.all(candidates.slice(i,i+4).map(async r=>{try{const sent=Date.now(),s=await api(id,"state",{code:r.code});if(Number.isFinite(s.serverNow))clockOffset=s.serverNow-(sent+Date.now())/2;r.kind=s.kind;if(Array.isArray(s.players))r.players=s.players.length;}catch{}}));
   }
   render();
  }catch(e){console.warn("Moji grupni kvizovi:",e.message);}
  finally{busy=false;}
 }
 mount.style.cssText="margin:12px 0 18px;padding:14px 16px;border:1px solid rgba(34,197,94,.4);background:#162235;border-radius:18px;box-shadow:0 8px 25px rgba(0,0,0,.2);text-align:left";
 void refresh();setInterval(tick,1000);setInterval(refresh,30000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)void refresh();});
 window.addEventListener("pageshow",()=>void refresh());window.addEventListener("online",()=>void refresh());
})();
