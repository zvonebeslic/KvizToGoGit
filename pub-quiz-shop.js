/* Pub quiz catalogue. Payment is not enabled until the server-side checkout is configured. */
(function(){
"use strict";
const URL_BASE="https://hssfjguysejbosvholqu.supabase.co";
const KEY="sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy";
const ids={1:"aefcb21f-8145-48bd-8eb0-37549924b337",2:"23b121c2-97cb-4a71-a52d-844cb162b7bf"};
let client;
function api(){return client||=(window.supabase.createClient(URL_BASE,KEY));}
function status(message){const node=document.getElementById("pubShopStatus");if(node)node.textContent=message;}
function login(){
 const next="kviz-uzivo.html?shop=1";
 alert("Za igranje pub kvizova morate biti prijavljeni.");
 location.replace("login.html?redirect="+encodeURIComponent(next));
}
async function checkPlayer(){
 try{
  const {data,error}=await api().auth.getUser();
  if(error||!data.user||data.user.is_anonymous){login();return null;}
  return data.user;
 }catch(error){alert("Nije moguće provjeriti prijavu. Pokušajte ponovno.");return null;}
}
async function open(){
 const panel=document.getElementById("pubShop"),editor=document.getElementById("editorApp");
 panel.hidden=false;editor.inert=true;editor.setAttribute("aria-hidden","true");
 document.getElementById("saveStatus").textContent="Odaberi način igranja.";
 const user=await checkPlayer();if(!user)return;
 const form=document.getElementById("pubShopJoin");form.addEventListener("submit",e=>{
  e.preventDefault();const room=String(new FormData(form).get("room")||"").trim().toUpperCase();
  if(!window.KTGSync?.validRoom(room)){alert("Unesi valjani kod ekrana.");return;}
  location.href="kviz-uzivo.html?stage=1&room="+encodeURIComponent(room);
 });
 try{
  const {data:rows,error}=await api().from("purchases").select("product_id,payment_status").eq("user_id",user.id).eq("payment_status","paid").in("product_id",Object.values(ids));
  if(error)throw error;
  const owned=new Set((rows||[]).map(x=>x.product_id));
  for(const button of panel.querySelectorAll("[data-pub-volume]")){
   const vol=Number(button.dataset.pubVolume);
   if(owned.has(ids[vol])){
    button.disabled=false;button.querySelector(".pub-shop-price").textContent="Otvori ›";
    button.addEventListener("click",()=>location.href="kviz-uzivo.html?vol="+vol);
   }
  }
  status("Kupnja novih kvizova još nije aktivirana.");
 }catch(e){status("Nije moguće provjeriti kupljene kvizove. Pokušaj ponovno.");}
}
window.KTGPubShop={checkPlayer,open};
})();
