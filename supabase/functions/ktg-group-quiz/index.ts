import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import templates from "./templates.json" with {type:"json"};
const ROUNDS=[
 {name:"1. KRUG",stated:24,sections:[
  {code:"povezano",name:"POVEZANO (NE)ZNANJE",desc:"Svaki odgovor je povezan s ostalima na neki način / 1 bod za svaki točan odgovor.",count:4,points:1},
  {code:"abc",name:"A, B ili C",desc:"Jednostavna pitalica sa ponuđenim odgovorima / 1 bod za svaki točan odgovor.",count:4,points:1},
  {code:"kvizoznalac",name:"KVIZOZNALAC",desc:"Pitanje za pitanjem / 1 bod za svaki točan odgovor.",count:6,points:1},
  {code:"kaladont",name:"KA - LA - DONT",desc:"Zadnja dva slova prvog odgovora su prva dva slova idućeg odgovora / 1 bod za svaki točan odgovor.",count:5,points:1},
  {code:"jucer",name:"JUČER, DANAS, SUTRA",desc:"Pitanja o aktualnostima / 1 bod za svaki točan odgovor.",count:3,points:1},
  {code:"pjevaj",name:"PJEVAJ MI PJEVAJ",desc:"Prepoznaj ime izvođača i ime pjesme / 1 bod za svaki točan odgovor.",count:1,points:2}
 ]},
 {name:"2. KRUG",stated:29,sections:[
  {code:"slovo",name:"SVE NA SLOVO",desc:"Svaki točan odgovor počinje istim slovom / 1 bod za svaki točan odgovor.",count:6,points:1},
  {code:"bodolovac",name:"BODOLOVAC",desc:"Pitanje za pitanjem / 2 boda za svaki točan odgovor.",count:6,points:2},
  {code:"premetaljka",name:"PREMETALJKA",desc:"U premetaljci se krije ime i prezime poznate osobe / 2 boda za točan odgovor.",count:1,points:2},
  {code:"asocijacija",name:"ASOCIJACIJA",desc:"Četiri odgovora daju asocijaciju na konačno rješenje / 1 bod za svaki točan odgovor i 2 boda za konačno rješenje.",count:5,points:1},
  {code:"vjerovali",name:"VJEROVALI ILI NE",desc:"Pitanja s ponuđenim točno ili netočno odgovorima / 0,5 boda za svaki točan odgovor.",count:4,points:.5},
  {code:"stihovi",name:"NE ZABORAVI STIHOVE",desc:"Nadopuni stihove poznate pjesme / 1 bod za točan odgovor.",count:1,points:1}
 ]},
 {name:"3. KRUG",stated:35,sections:[
  {code:"kocka",name:"KOCKA JE BAČENA",desc:"Točno +1; točno i zaokruženo +2; netočno i zaokruženo −1; bez odgovora ili netočno bez zaokruživanja 0.",count:5,points:2},
  {code:"procjena",name:"PITANJE PROCJENE",desc:"Broj procjene mora biti unutar zadanih granica / 2 boda za pogodak unutar procjene.",count:1,points:2},
  {code:"vizualni",name:"VIZUALNI DIO",desc:"Pitanja uz slike ili video / 1 bod za svaki točan odgovor.",count:4,points:1},
  {code:"abecedalica",name:"ABECEDALICA",desc:"Od prvog do zadnjeg pitanja odgovori idu abecednim redom / 1 bod za svaki točan odgovor.",count:5,points:1},
  {code:"gameover",name:"GAME OVER TIME",desc:"Dva pitanja koja se međusobno nadopunjuju: zadnji dio prvog pitanja je prvi dio drugog / 1 bod za svaku točnu kombinaciju.",count:2,points:1},
  {code:"nabroji",name:"NABROJI IH SVE...",desc:"Jedno pitanje s pet mogućih točnih odgovora / 1 bod za svaki točan odgovor.",count:1,points:5},
  {code:"gameset",name:"GAME, SET, MATCH",desc:"Dvije serije po tri pitanja: lako 0,5 boda, srednje 1 bod, teško 2 boda.",count:6,points:2}
 ]}
];

const pointsFor=(r,s,i)=>{
 const c=ROUNDS[r].sections[s];
 if(c.code==="asocijacija"&&i===4)return 2;
 if(c.code==="gameset")return [.5,1,2,.5,1,2][i];
 return c.points;
};

const soloNorm=value=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/đ/g,"dj").replace(/ı/g,"i").replace(/[^\p{L}\p{N}]+/gu," ").trim();
function soloWordsMatch(value,expected){
 const input=soloNorm(value).replace(/\s+/g,"");
 return !!input&&input===soloNorm(expected).replace(/\s+/g,"");
}
function soloTypoMatch(value,expected){
 const input=soloNorm(value),target=soloNorm(expected);
 if(!input||!target||/\d/.test(input+target)||input.split(/\s+/).length>target.split(/\s+/).length+1)return false;
 const x=input.replace(/\s+/g,""),y=target.replace(/\s+/g,"");
 // Same Levenshtein limits as the online quiz (numbers are never fuzzy).
 const len=Math.max(x.length,y.length),limit=len<=4?0:len<=7?1:len<=11?2:3;
 if(!limit||Math.abs(x.length-y.length)>limit)return false;
 let prev=Array.from({length:y.length+1},(_,i)=>i);
 for(let i=1;i<=x.length;i++){
  const row=[i];
  for(let j=1;j<=y.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+Number(x[i-1]!==y[j-1]));
  prev=row;
 }
 return prev[y.length]<=limit;
}

function soloLiteralMatch(value,expected){
 const norm=x=>{
  const s=String(x??"").trim().toLowerCase();
  if(!/\d/.test(s))return soloNorm(s);
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s*\.\s*(?=\d)/g,".").replace(/\.(?=\s|$)/g,"").replace(/\s+/g," ");
 };
 const input=norm(value);
 return !!input&&input===norm(expected);
}
function soloMatches(value,expected,ignoreParenthesis=false,accepted?:string[],strict=false){
 const v=soloNorm(value);if(!v)return false;
 const e=String(expected??""),base=e.replace(/\s*\([^)]*\)/g,"").trim();
 const parens=ignoreParenthesis?[]:[...e.matchAll(/\(([^)]+)\)/g)].map(m=>m[1]);
 if(!Array.isArray(accepted))return [e,base,...parens].some(a=>soloNorm(a)===v);
 if(strict)return [e,base,...parens,...accepted].some(a=>soloLiteralMatch(value,a));
 const exact=soloNumber(base);
 if(Number.isFinite(exact)){
  const raw=String(value??"").trim();
  const n=/^[+-]?\d+(?:[.,]\d+)?$/.test(raw)?Number(raw.replace(",",".")):NaN;
  return Number.isFinite(n)?n===exact:!/[0-9]/.test(String(value))&&accepted.some(a=>soloWordsMatch(value,a));
 }
 const targets=[base,...parens,...accepted];
 return [e,...targets].some(a=>soloWordsMatch(value,a))||targets.some(a=>soloTypoMatch(value,a));
}
function soloListMatch(value,remaining,accepted?:string[]){
 const exact=remaining.findIndex(x=>soloMatches(value,x));
 return exact>=0||!Array.isArray(accepted)?exact:remaining.findIndex(x=>soloMatches(value,x,false,[]));
}
function soloNumber(v){const s=String(v??"").trim().replace(/\s/g,"").replace(/\.(?=\d{3}(?:\D|$))/g,"").replace(",",".");return /^-?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN;}
function soloAutoGrade(r,s,i,q,a:{values?:string[],risk?:boolean}={}){
 const code=ROUNDS[r].sections[s].code,max=pointsFor(r,s,i),v=a.values||[],accepted=q.acceptedAnswers;
 let points=0;
 if(code==="abc")points=v[0]===q.correct?max:0;
 else if(code==="vjerovali")points=soloMatches(v[0],q.truth)?max:0;
 else if(code==="pjevaj")points=Number(soloMatches(v[0],q.answer,false,accepted))+Number(soloMatches(v[1],q.answer2,false,Array.isArray(accepted)?q.acceptedAnswers2||[]:undefined));
 else if(code==="nabroji"){
  const remaining=(q.five||[]).filter(Boolean).slice();
  const seen=new Set();
  for(const input of v){
   const key=soloNorm(input).replace(/\s+/g,"");
   if(Array.isArray(accepted)&&seen.has(key))continue;
   seen.add(key);
   const idx=soloListMatch(input,remaining,accepted);
   if(idx>=0){points++;remaining.splice(idx,1);}
  }
 }else if(code==="procjena"){
  const input=Array.isArray(accepted)?String(v[0]??"").replace(/\s+godin[aeu]\s*$/i,""):v[0];
  const n=soloNumber(input),min=soloNumber(q.min),maxN=soloNumber(q.max);
  const written=Array.isArray(accepted)&&!/[0-9]/.test(String(v[0]??""))&&accepted.some(a=>soloWordsMatch(v[0],a));
  const exact=soloNumber(String(q.answer||"").replace(/\s+godina$/i,""));
  points=(written||Number.isFinite(n)&&((Number.isFinite(min)&&Number.isFinite(maxN))?(n>=min&&n<=maxN):n===exact))?max:0;
 }else if(code==="kocka"){
  if(String(v[0]||"").trim())points=soloMatches(v[0],q.answer,false,accepted)?(a.risk?2:1):(a.risk?-1:0);
 }else points=soloMatches(v[0],q.answer,code==="povezano",accepted,q.strictAnswer===true)?max:0;
 return points;
}

const url=Deno.env.get("SUPABASE_URL")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,pub=Deno.env.get("SUPABASE_ANON_KEY")!;
const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
const reply=(x:unknown,status=200)=>new Response(JSON.stringify(x),{status,headers:cors});
function ok(res:any){if(res.error)throw Error(res.error.message);return res.data;}
function int(v:any,lo:number,hi:number,def:number){const n=Number(v);return Number.isFinite(n)?Math.min(hi,Math.max(lo,Math.round(n))):def;}
function code(){const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";return Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>chars[x%32]).join("");}
function question(vol:number,st:any){return (templates as any)[vol].quiz.rounds[st.r].sections[st.s].items[st.i];}
function settings(x:any){return {seconds:int(x?.seconds,5,600,30),intro:int(x?.intro,5,120,20),pause:int(x?.pause,0,60,10),review:x?.review==="all"?"all":"single",ranking:x?.ranking==="single"?"single":"all",reviewSeconds:int(x?.reviewSeconds,3,60,8),mode:x?.mode==="teams"?"teams":"individual"};}
function movieDuration(buffer:ArrayBuffer){
 const v=new DataView(buffer),n=v.byteLength;
 function scan(start:number,end:number){
  for(let at=start;at+8<=end;){
   let size=v.getUint32(at),header=8;const type=String.fromCharCode(...new Uint8Array(buffer,at+4,4));
   if(size===1){if(at+16>end)return NaN;size=Number(v.getBigUint64(at+8));header=16;}
   if(size===0)size=end-at;
   if(!Number.isSafeInteger(size)||size<header||at+size>end)return NaN;
   const p=at+header;
   if(type==="moov"){const d=scan(p,at+size);if(Number.isFinite(d))return d;}
   if(type==="mvhd"&&p+20<=at+size){
    const version=v.getUint8(p);if(version===1&&p+32<=at+size){const scale=v.getUint32(p+20),dur=Number(v.getBigUint64(p+24));return scale?dur/scale:NaN;}
    if(version===0){const scale=v.getUint32(p+12),dur=v.getUint32(p+16);return scale?dur/scale:NaN;}
   }
   at+=size;
  }
  return NaN;
 }
 return scan(0,n);
}
const durationCache=new Map<string,number>();
async function mediaDurations(vol:number){
 const durations:Record<string,number>={};
 for(const [id,a] of Object.entries((templates as any)[vol].assets) as [string,any][]){
  if(!/^(audio|video)\//.test(a.type||""))continue;
  const key=a.object_path||vol+":"+id;let d=durationCache.get(key);
  if(d===undefined){
   let buffer:ArrayBuffer;
   if(a.object_path){const blob=ok(await db.storage.from("pub-quiz-media").download(a.object_path));buffer=await blob.arrayBuffer();}
   else if(a.data){buffer=await (await fetch(a.data)).arrayBuffer();}
   else throw Error("Nedostaje medij: "+id);
   d=movieDuration(buffer);
   if(!Number.isFinite(d)||d<=0||d>3600)throw Error("Nije moguće očitati trajanje medija "+(a.name||id)+".");
   durationCache.set(key,d);
  }
  durations[id]=Math.ceil(d);
 }
 return durations;
}
function timeline(vol:number,c:any,durations:Record<string,number>){let t=0;const a:any[]=[];const add=(kind:string,d:number,meta:any={})=>{if(d>0){a.push({kind,from:t,to:t+d,...meta});t+=d;}};
 add("welcome",c.intro);
 ROUNDS.forEach((r,ri)=>{add("round",c.intro,{r:ri});const ids:number[]=[];
 r.sections.forEach((s,si)=>{add("section",c.intro,{r:ri,s:si});
 for(let i=0;i<s.count;i++){const q=question(vol,{r:ri,s:si,i});ids.push(a.length);const duration=durations[q.mediaId];if(/^(audio|video)\//.test(q.mediaType||"")&&!duration)throw Error("Nedostaje trajanje isječka.");add("question",duration?5+duration:c.seconds,{r:ri,s:si,i,...(duration?{mediaLead:5,mediaDuration:duration}:{})});}});
 if(ri===0)add("connectionHint",c.reviewSeconds,{r:ri});
 if(c.review==="all")add("review_all",Math.max(30,c.reviewSeconds*ids.length),{r:ri,ids});
 else for(const index of ids)add("review",c.reviewSeconds,{r:ri,index});
 add("ranking",20,{r:ri});
 if(ri<2)add("break",c.pause*60,{r:ri});});
 return a;}
function expected(vol:number,st:any){const q=question(vol,st),s=ROUNDS[st.r].sections[st.s].code;return s==="abc"?q.correct+") "+q.options[["A","B","C"].indexOf(q.correct)]:s==="vjerovali"?q.truth:s==="pjevaj"?[q.answer,q.answer2].join(" · "):s==="nabroji"?q.five.join(" · "):s==="procjena"&&q.min&&q.max?q.answer+" ("+q.min+" – "+q.max+")":q.answer;}
async function media(vol:number,id:string){if(!id)return null;const a=(templates as any)[vol].assets[id];if(!a)return null;if(a.object_path){const x=await db.storage.from("pub-quiz-media").createSignedUrl(a.object_path,900);return x.error?null:{url:x.data.signedUrl,type:a.type};}return a.data?{url:a.data,type:a.type}:null;}
async function publicQuestion(vol:number,st:any){const q=question(vol,st),s=ROUNDS[st.r].sections[st.s];const images=await Promise.all((q.optionMediaIds||[]).map((id:string)=>media(vol,id)));return {question:q.question||"Koje je konačno rješenje?",code:s.code,rubric:s.name,index:st.i+1,count:s.count,max:pointsFor(st.r,st.s,st.i),options:s.code==="abc"?(images.some(Boolean)?["","",""]:q.options):[],images,questionScale:q.questionScale||1,optionMediaScales:q.optionMediaScales||[100,100,100],media:await media(vol,q.mediaId),mediaUrl:q.mediaUrl||"",lyricLengths:s.code==="stihovi"?String(q.answer||"").trim().split(/\s+/).map((x:string)=>x.replace(/[^\p{L}\p{N}]/gu,"").length):[]};}
function score(vol:number,st:any,a:any){return soloAutoGrade(st.r,st.s,st.i,question(vol,st),a);}
async function standings(room:any,through:number){const m=await db.from("ktg_group_members").select("user_id,display_name").eq("code",room.code).eq("viewer",false);const all:any[]=[];for(let from=0;;from+=500){const batch=ok(await db.from("ktg_group_answers").select("user_id,step,answer").eq("code",room.code).order("step").order("user_id").range(from,from+499));all.push(...batch);if(batch.length<500)break;}const rows=ok(m).map((u:any)=>({user_id:u.user_id,name:u.display_name,rounds:[0,0,0],correct:0,total:0}));const map=new Map(rows.map((r:any)=>[r.user_id,r]));for(const x of all){const st=room.timeline[x.step],r:any=map.get(x.user_id);if(!r||!st||st.kind!=="question"||st.r>through)continue;const p=score(room.volume,st,x.answer);r.rounds[st.r]+=p;r.total+=p;if(p>0)r.correct+=["pjevaj","nabroji"].includes(ROUNDS[st.r].sections[st.s].code)?p:1;}return rows.sort((a:any,b:any)=>b.total-a.total||b.correct-a.correct||a.name.localeCompare(b.name)).map((r:any)=>({name:r.name,rounds:r.rounds,correct:r.correct,total:r.total}));}

const GROUP_ANALYTICS_DEFAULT_FROM="2026-12-20T15:06:00Z";
function groupAnalyticsEligible(room:any){
 const cutoff=Date.parse(Deno.env.get("KTG_PUB_ANALYTICS_FROM")||GROUP_ANALYTICS_DEFAULT_FROM),start=Date.parse(room.starts_at);
 return Number.isFinite(cutoff)&&Number.isFinite(start)&&start>=cutoff;
}
async function groupAnalyticsSession(code:string,memberId:string){
 const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("ktg-pub-group:v1:"+code+":"+memberId)));
 return "pub-group:"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}
async function recordGroupAnswer(room:any,memberId:string,step:number){
 const st=room.timeline[step];if(st?.kind!=="question")return;
 const row=ok(await db.from("ktg_group_answers").select("answer,updated_at").eq("code",room.code).eq("user_id",memberId).eq("step",step).maybeSingle());if(!row)return;
 const values=Array.isArray(row.answer?.values)?row.answer.values.map((v:unknown)=>String(v??"").trim()).filter(Boolean):[];
 const q=question(room.volume,st),points=values.length?score(room.volume,st,row.answer):0;
 const partial=["pjevaj","nabroji"].includes(ROUNDS[st.r].sections[st.s].code)&&points>0&&points<pointsFor(st.r,st.s,st.i);
 const answer={id:"pub:"+room.volume+":"+st.r+":"+st.s+":"+st.i,question:q.question||"Konačno rješenje",given:values.length?values.join(" · "):null,expected:expected(room.volume,st)||null,correct:points>0,skipped:!values.length,reason:!values.length?"skipped":partial?"partial":points>0?"pub_auto":"incorrect",answered_at:row.updated_at};
 ok(await db.rpc("ktg_upsert_pub_group_answer",{p_session:await groupAnalyticsSession(room.code,memberId),p_room:room.code,p_member:memberId,p_step:step,p_updated_at:row.updated_at,p_answer:answer}));
}
async function reconcileFinishedMember(room:any,memberId:string){
 const rows=ok(await db.from("ktg_group_answers").select("step").eq("code",room.code).eq("user_id",memberId).order("step"));
 for(const row of rows) await recordGroupAnswer(room,memberId,row.step);
}
async function backgroundGroupAnalytics(action:()=>Promise<void>){
 const task=action().catch(()=>console.warn("Statistika grupnog kviza nije spremljena."));
 const runtime=(globalThis as any).EdgeRuntime;if(runtime?.waitUntil)runtime.waitUntil(task);else await task;
}

async function roomBy(c:string){const room=ok(await db.from("ktg_group_rooms").select("*").eq("code",c).maybeSingle());if(!room)throw Error("Soba nije pronađena.");return room;}
async function member(c:string,u:string){const m=ok(await db.from("ktg_group_members").select("viewer,display_name").eq("code",c).eq("user_id",u).maybeSingle());if(!m)throw Error("Prvo se pridruži sobi.");return m;}
Deno.serve(async(req)=>{if(req.method==="OPTIONS")return new Response(null,{headers:cors});if(req.method!=="POST")return reply({error:"Method"},405);
try{const x=await req.json();const token=req.headers.get("Authorization")||"";let u:any;
 if(token){if(!token.startsWith("Bearer "))return reply({error:"Neispravna autorizacija."},401);const userClient=createClient(url,pub,{auth:{persistSession:false}});const {data,error}=await userClient.auth.getUser(token.slice(7));if(error||!data?.user||data.user.is_anonymous)return reply({error:"Neispravna sesija."},401);u=data.user;}
 else{const guest=String(x.guest||"");if(!/^[0-9a-f]{64}$/.test(guest))return reply({error:"Nedostaje valjana gostujuća sesija."},401);const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("ktg-group-guest-v1:"+guest)));hash[6]=(hash[6]&15)|128;hash[8]=(hash[8]&63)|128;const h=Array.from(hash.slice(0,16),v=>v.toString(16).padStart(2,"0")).join("");u={id:h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20,32),user_metadata:{}};}
 const action=x.action,c=String(x.code||"").trim().toUpperCase(),name=String(x.name||u.user_metadata?.full_name||u.user_metadata?.name||"Igrač").trim().slice(0,60)||"Igrač";
 if(action==="create"){const v=Number(x.volume),start=new Date(x.starts_at),now=Date.now();if(![1,2].includes(v)||!Number.isFinite(+start)||+start<now+15000||+start>now+90*86400000)throw Error("Odaberi početak barem 15 sekundi unaprijed, unutar 90 dana.");const cfg=settings(x.settings);const durations=await mediaDurations(v),steps=timeline(v,cfg,durations);if(+start<Date.now()+5000)throw Error("Odabrani početak je preblizu. Odaberi kasnije vrijeme.");let room:any;
 for(let i=0;i<5;i++){const result=await db.from("ktg_group_rooms").insert({code:code(),owner_id:u.id,volume:v,starts_at:start.toISOString(),settings:cfg,timeline:steps}).select("code").single();if(!result.error){room=result.data;break;}if(result.error.code!=="23505")throw Error(result.error.message);}
 if(!room)throw Error("Nije moguće generirati kod.");ok(await db.rpc("ktg_group_join",{p_code:room.code,p_user:u.id,p_name:name,p_viewer:false}));return reply({code:room.code});}
 if(action==="history"){const r=ok(await db.from("ktg_group_members").select("code,viewer,ktg_group_rooms(volume,starts_at)").eq("user_id",u.id).eq("viewer",false).order("joined_at",{ascending:false}).limit(50));return reply({rooms:r});}
 if(!/^[A-HJ-NP-Z2-9]{12}$/.test(c))throw Error("Unesi valjani kod sobe.");
 if(action==="join"){ok(await db.rpc("ktg_group_join",{p_code:c,p_user:u.id,p_name:name,p_viewer:x.viewer===true}));return reply({code:c});}
 const room=await roomBy(c), m=await member(c,u.id);
 if(action==="answer"){const step=Number(x.step);if(!Number.isInteger(step))throw Error("Neispravno pitanje.");const values=Array.isArray(x.values)?x.values.slice(0,5).map((v:any)=>String(v??"").slice(0,300)):[];ok(await db.rpc("ktg_group_submit",{p_code:c,p_user:u.id,p_step:step,p_answer:{values,risk:x.risk===true}}));if(!m.viewer&&groupAnalyticsEligible(room))await backgroundGroupAnalytics(()=>recordGroupAnswer(room,u.id,step));return reply({saved:true});}
 if(action==="roundAnswers"){
  if(m.viewer)throw Error("Ekran publike nema odgovore.");
  const elapsed=(Date.now()-Date.parse(room.starts_at))/1000, r=Number(x.round);
  if(!Number.isInteger(r)||r<0||r>2)throw Error("Neispravan krug.");
  const steps=room.timeline.map((st:any,i:number)=>({...st,step:i})).filter((st:any)=>st.kind==="question"&&st.r===r);
  const lockAt=Date.parse(room.starts_at)+Math.max(...steps.map((st:any)=>st.to))*1000;
  const opened=steps.filter((st:any)=>st.from<=elapsed);
  if(!opened.length||Date.now()>=lockAt)throw Error("Krug nije otvoren za izmjene.");
  const own=ok(await db.from("ktg_group_answers").select("step,answer").eq("code",c).eq("user_id",u.id).in("step",opened.map((st:any)=>st.step)));
  return reply({round:r,lockAt,questions:opened.map((st:any)=>{
   const q=question(room.volume,st),section=ROUNDS[r].sections[st.s],imageChoices=(q.optionMediaIds||[]).some(Boolean);
   return {step:st.step,question:q.question||"Koje je konačno rješenje?",rubric:section.name,code:section.code,index:st.i+1,options:section.code==="abc"?(imageChoices?["","",""]:q.options):[],images:imageChoices?[true,true,true]:[],answer:own.find((a:any)=>a.step===st.step)?.answer||null};
  })});
 }
 if(action!=="state")throw Error("Nepoznata radnja.");
 const now=Date.now(),start=Date.parse(room.starts_at),elapsed=(now-start)/1000,index=room.timeline.findIndex((s:any)=>elapsed>=s.from&&elapsed<s.to),st=index>=0?room.timeline[index]:null;
 const base:any={code:c,volume:room.volume,starts_at:room.starts_at,serverNow:now,settings:room.settings,viewer:m.viewer,index,kind:st?.kind||(elapsed<0?"lobby":"finished"),deadline:st?start+st.to*1000:start,phaseStart:st?start+st.from*1000:start,round:st?.r??null,mediaLead:st?.mediaLead??0,mediaDuration:st?.mediaDuration??null};
 if(!m.viewer&&groupAnalyticsEligible(room)){
   if(x.track===true&&["welcome","question"].includes(base.kind)){
     try{base.analyticsStarted=ok(await db.rpc("ktg_upsert_pub_group_answer",{p_session:await groupAnalyticsSession(room.code,u.id),p_room:room.code,p_member:u.id,p_step:-1,p_updated_at:null,p_answer:null}))===true;}
     catch{console.warn("Pokretanje statistike grupnog kviza nije spremljeno.");}
   }
   if(x.analytics===true&&base.kind==="question"&&(x.known!==index||x.viewStep===index)){
     await backgroundGroupAnalytics(async()=>{
       const visitor=!token&&typeof x.visitorId==="string"&&/^[a-zA-Z0-9_-]{8,100}$/.test(x.visitorId)?x.visitorId:null;
       ok(await db.rpc("ktg_mark_pub_group_view",{p_session:await groupAnalyticsSession(room.code,u.id),p_room:room.code,p_member:u.id,p_step:index,p_visitor:visitor}));
     });
   }
   if(x.analytics===true&&base.kind==="finished"&&x.knownKind!=="finished")
     await backgroundGroupAnalytics(()=>reconcileFinishedMember(room,u.id));
 }

 if(st?.r!==undefined){const ends=room.timeline.filter((q:any)=>q.kind==="question"&&q.r===st.r).map((q:any)=>q.to);base.roundLockAt=ends.length?start+Math.max(...ends)*1000:null;}
 if(base.kind==="lobby"){base.players=ok(await db.from("ktg_group_members").select("display_name").eq("code",c).eq("viewer",false)).map((p:any)=>p.display_name);}
 if(st?.kind==="section"){base.section=ROUNDS[st.r].sections[st.s];base.sectionPoints=Array.from({length:base.section.count},(_,i)=>pointsFor(st.r,st.s,i)).reduce((a,b)=>a+b,0);}
 if(st?.kind==="round"){const r=ROUNDS[st.r];base.roundMeta={name:r.name,questionCount:r.sections.reduce((n,s)=>n+s.count,0),sectionsCount:r.sections.length,maxPoints:r.sections.reduce((sum,s,si)=>sum+Array.from({length:s.count},(_,i)=>pointsFor(st.r,si,i)).reduce((a,b)=>a+b,0),0)};}
 if(st?.kind==="connectionHint")base.connectionText=room.volume===1?"Svi odgovori u sebi kriju tipku sa standardne tastature.":'Svaki odgovor počinje sa ista tri slova "Bug".';
 if(st?.kind==="question"){if(x.known!==index)base.question=await publicQuestion(room.volume,st);base.answer=ok(await db.from("ktg_group_answers").select("answer").eq("code",c).eq("user_id",u.id).eq("step",index).maybeSingle())?.answer||null;}
 if((st?.kind==="ranking"||base.kind==="finished"||st?.kind==="break")&&!(x.known===index&&x.knownKind===base.kind))base.ranking=await standings(room,st?.r??2);
 if((st?.kind==="review"||st?.kind==="review_all")&&!(x.known===index&&x.knownKind===base.kind)){const ids=st.kind==="review"?[st.index]:st.ids;const own=ok(await db.from("ktg_group_answers").select("step,answer").eq("code",c).eq("user_id",u.id).in("step",ids));base.review=ids.map((i:number)=>{const p=room.timeline[i],q=question(room.volume,p),a=own.find((x:any)=>x.step===i)?.answer||{};return {question:q.question||"Konačno rješenje",expected:expected(room.volume,p),given:a.values||[],points:score(room.volume,p,a),max:pointsFor(p.r,p.s,p.i)};});
 if(st.kind==="review"){const p=room.timeline[st.index],q=question(room.volume,p),pubQ=await publicQuestion(room.volume,p);base.reviewSlide={...pubQ,options:q.options||[],correct:pubQ.code==="abc"?q.correct:pubQ.code==="vjerovali"?q.truth:"",answer:expected(room.volume,p),truthExplanation:pubQ.code==="vjerovali"?q.note||"":"",associationExplanation:pubQ.code==="asocijacija"?q.explanation||"":"",estimateRange:pubQ.code==="procjena"&&q.min&&q.max?"("+q.min+" – "+q.max+")":""};}
 }
 return reply(base);
}catch(e){return reply({error:e instanceof Error?e.message:"Pogreška"},400);}});