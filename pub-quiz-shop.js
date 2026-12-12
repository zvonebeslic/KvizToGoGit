/* Pub quiz catalogue. Payment is not enabled until the server-side checkout is configured. */
(function(){
"use strict";
const URL_BASE="https://hssfjguysejbosvholqu.supabase.co";
const KEY="sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy";
const ids={1:"aefcb21f-8145-48bd-8eb0-37549924b337",2:"23b121c2-97cb-4a71-a52d-844cb162b7bf"};
const names={1:"Kviz Općeg Znanja Vol. 1",2:"Kviz Općeg Znanja Vol. 2"};
let client;
function api(){return client||=(window.supabase.createClient(URL_BASE,KEY));}
function status(message){const node=document.getElementById("pubShopStatus");if(node)node.textContent=message;}
function login(){
 const next=location.pathname+location.search+location.hash;
 try{sessionStorage.setItem("kviztogo_pending_after_profile",next);localStorage.setItem("kviztogo_pending_after_profile",next);localStorage.setItem("kviztogo_after_login",next);}catch{}
 window.KTGAuthGate?.show("Preusmjeravanje na prijavu…");
 try{const domain=/^(?:www\.)?kviztogo\.com$/i.test(location.hostname)?"; Domain=kviztogo.com":"";document.cookie="ktg_auth_return_v2="+encodeURIComponent(next)+"; Path=/; Max-Age=1800; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")+domain;}catch{}
 location.replace("login.html?reason=pub-quiz&redirect="+encodeURIComponent(next)+"&_fresh="+Date.now());
}
async function checkPlayer(){
 try{
  const {data,error}=await api().auth.getUser();
  if(error&&error.name!=="AuthSessionMissingError"&&error.status!==401&&error.status!==403){window.KTGAuthGate?.fail("Nije moguće provjeriti prijavu. Pokušaj ponovno.");return null;}
  if(error||!data?.user||data.user.is_anonymous){login();return null;}
  return data.user;
 }catch(error){window.KTGAuthGate?.fail("Nije moguće provjeriti prijavu. Pokušaj ponovno.");return null;}
}
async function paidRows(db,user){
 const {data,error}=await db.from("purchases").select("id,product_id,payment_status,purchased_at").eq("user_id",user.id).eq("payment_status","paid").in("product_id",Object.values(ids));
 if(error)throw error;
 return data||[];
}
function successPopup(rows,user){
 const unseen=rows.filter(row=>{
  try{return !localStorage.getItem("ktg-pub-purchase-shown:"+user.id+":"+row.id)}catch{return false}
 });
 if(!unseen.length||document.getElementById("ktgPubPurchaseSuccess"))return;
 const dialog=document.createElement("dialog");dialog.id="ktgPubPurchaseSuccess";
 dialog.style.cssText="box-sizing:border-box;width:min(92vw,440px);max-width:440px;padding:28px 22px;text-align:center;background:linear-gradient(#081a2b,#102e40) padding-box,linear-gradient(110deg,#1674ff,#ffe09a,#14e058) border-box;color:#fff;border:3px solid transparent;border-radius:20px;box-shadow:0 0 50px #e9c97055;z-index:10000";
 const style=document.createElement("style");style.textContent="#ktgPubPurchaseSuccess::backdrop{background:#020916c9;backdrop-filter:blur(3px)}";document.head.append(style);
 const star=document.createElement("div");star.textContent="✦  ★  ✦";star.style.cssText="color:#ffe09a;font-size:34px;text-shadow:0 0 18px #f5bc64";
 const heading=document.createElement("h2");heading.textContent="Kupnja kviza uspješna!";heading.style.cssText="font-size:25px;margin:10px 0;color:#ffe09a";
 const body=document.createElement("p");body.textContent=unseen.map(row=>names[Object.keys(ids).find(vol=>ids[vol]===row.product_id)]).filter(Boolean).join(", ")+" spremljen je na tvoj profil.";
 const close=document.createElement("button");close.type="button";close.textContent="Odlično!";close.style.cssText="border:1px solid #6be7be;border-radius:12px;padding:11px 28px;background:#12674e;color:#fff;font-weight:850;cursor:pointer";
 function acknowledge(){try{for(const row of unseen)localStorage.setItem("ktg-pub-purchase-shown:"+user.id+":"+row.id,"1")}catch{}dialog.remove()}
 close.addEventListener("click",acknowledge);dialog.addEventListener("cancel",acknowledge);
 dialog.append(star,heading,body,close);document.body.append(dialog);if(dialog.showModal)dialog.showModal();else dialog.open=true;
}
async function loadProfile(db,user){
 const root=document.getElementById("owned-pub-quizzes");if(!root||!user)return;
 try{
  const rows=await paidRows(db,user),owned=new Set(rows.map(row=>row.product_id));
  root.replaceChildren();
  for(const vol of [1,2]){
   if(!owned.has(ids[vol]))continue;
   const a=document.createElement("a");a.className="btn btn--blue";a.href="kviz-uzivo.html?vol="+vol;a.textContent=names[vol]+" →";a.style.margin="5px 0";root.append(a);
  }
  if(!owned.size){const p=document.createElement("p");p.className="empty-state";p.textContent="Još nemaš kupljenih pub kvizova.";root.append(p)}
  successPopup(rows,user);
 }catch(error){root.textContent="Kupljene kvizove nije moguće učitati.";}
}
async function open(){
 const panel=document.getElementById("pubShop"),editor=document.getElementById("editorApp");
 const user=await checkPlayer();if(!user)return;
 panel.hidden=false;editor.inert=true;editor.setAttribute("aria-hidden","true");
 document.getElementById("saveStatus").textContent="Odaberi način igranja.";
 const form=document.getElementById("pubShopJoin");form.addEventListener("submit",e=>{
  e.preventDefault();const room=String(new FormData(form).get("room")||"").trim().toUpperCase();
  if(!window.KTGSync?.validRoom(room)){status("Unesi valjani kod ekrana.");return;}
  location.href="kviz-uzivo.html?stage=1&room="+encodeURIComponent(room);
 });
 try{
  const rows=await paidRows(api(),user);
  const owned=new Set((rows||[]).map(x=>x.product_id));
  for(const button of panel.querySelectorAll("[data-pub-volume]")){
   const vol=Number(button.dataset.pubVolume);
   if(owned.has(ids[vol])){
    button.disabled=false;button.querySelector(".pub-shop-price").textContent="Otvori ›";
    button.addEventListener("click",()=>location.href="kviz-uzivo.html?vol="+vol);
   }
  }
  status("Kupnja novih kvizova još nije aktivirana.");
  successPopup(rows,user);
 }catch(e){status("Nije moguće provjeriti kupljene kvizove. Pokušaj ponovno.");}
 window.KTGAuthGate?.release();
}
window.KTGPubShop={checkPlayer,open,loadProfile};
})();
