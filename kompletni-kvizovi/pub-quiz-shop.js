/* Free pub quizzes: existing account sign-in and legacy catalogue redirect. */
(function(){
"use strict";
const URL_BASE="https://hssfjguysejbosvholqu.supabase.co";
const KEY="sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy";
let client;
function api(){return client||=(window.supabase.createClient(URL_BASE,KEY));}
function login(){
 const next=location.pathname+location.search+location.hash;
 try{sessionStorage.setItem("kviztogo_pending_after_profile",next);localStorage.setItem("kviztogo_pending_after_profile",next);localStorage.setItem("kviztogo_after_login",next);}catch{}
 window.KTGAuthGate?.show("Preusmjeravanje na prijavu…");
 try{const domain=/^(?:www\.)?kviztogo\.com$/i.test(location.hostname)?"; Domain=kviztogo.com":"";document.cookie="ktg_auth_return_v2="+encodeURIComponent(next)+"; Path=/; Max-Age=1800; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")+domain;}catch{}
 location.replace("../login.html?reason=pub-quiz&redirect="+encodeURIComponent(next)+"&_fresh="+Date.now());
}
const REQUIRE_PUB_LOGIN=false; // Temporary guest access for complete pub quizzes only.
async function checkPlayer(){
 if(!REQUIRE_PUB_LOGIN)return {guest:true};
 try{
  const {data,error}=await api().auth.getUser();
  if(error&&error.name!=="AuthSessionMissingError"&&error.status!==401&&error.status!==403){window.KTGAuthGate?.fail("Nije moguće provjeriti prijavu. Pokušaj ponovno.");return null;}
  if(error||!data?.user||data.user.is_anonymous){login();return null;}
  return data.user;
 }catch(error){window.KTGAuthGate?.fail("Nije moguće provjeriti prijavu. Pokušaj ponovno.");return null;}
}
function open(){location.replace("pub-kvizovi.html");}
window.KTGPubShop={checkPlayer,open};
})();
