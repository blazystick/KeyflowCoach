let STORE="keyflow_3d_v4";
const defaults=()=>({
 xp:0,sessions:[],days:{},aimGames:[],
 keyErrors:{W:0,A:0,S:0,D:0},
 settings:{color:"#38d9ff",sound:true,theme:"valorant",language:"en",aimTargetColor:"#ff405f",profiles:{},
 crosshair:{enabled:true,color:"#ffffff",size:24,thickness:2,dot:3}}
});
let data;
try{
 const old=JSON.parse(localStorage.getItem(STORE)||"{}");
 data={...defaults(),...old,settings:{...defaults().settings,...(old.settings||{})}};
}catch{data=defaults()}
data.keyErrors={...defaults().keyErrors,...(data.keyErrors||{})};
if(!localStorage.getItem("keyflow_language_initialized")){data.settings.language="en";localStorage.setItem("keyflow_language_initialized","1");}
const $=id=>document.getElementById(id);
let lang=data.settings.language||"en";
const translations={
 tr:{
  wrong:"Yanlış tuş!",correct:"Doğru tuş!",pressed:"Yanlış tuşa bastın.",
  next:"Şu anda",focus:"Bir sonraki denemende",
  completed:"Görev tamamlandı!",start:"Başladı! Sıradaki parlak tuşa bas.",
  reset:"Antrenman sıfırlandı.",ready:"Hazırsan başlayalım.",
  home:"Genel Bakış",training:"WASD Antrenman",reflex:"Refleks Testi",
  aim:"3D Aim Trainer",coach:"Antrenör",scenarios:"Senaryo Sınavı",stats:"Performans",settings:"Ayarlar",
  reflexReady:"Hazır olduğunda testi başlat.",reflexDone:"Test tamamlandı. Sonuçların aşağıda.",
  coachEmpty:"Henüz WASD verisi yok. Antrenman yapmaya başla.",
  correctAdvice:"Güzel! Doğru tuşa bastın. Sıradaki hareketi de kontrollü yap.",
  wrongAdvice:"Yanlış tuşa bastın. Doğru tuşa odaklan."
 },
 en:{
  wrong:"Wrong key!",correct:"Correct key!",pressed:"You pressed the wrong key.",
  next:"You should press",focus:"Focus on",
  completed:"Training completed!",start:"Started! Press the highlighted key.",
  reset:"Training reset.",ready:"Ready when you are.",
  home:"Dashboard",training:"WASD Training",reflex:"Reflex Test",
  aim:"3D Aim Trainer",coach:"Coach",scenarios:"Scenario Exam",stats:"Performance",settings:"Settings",
  reflexReady:"Start the test when you are ready.",reflexDone:"Test completed. Your results are below.",
  coachEmpty:"No WASD data yet. Start training.",
  correctAdvice:"Nice! Correct key. Keep your next movement controlled.",
  wrongAdvice:"Wrong key. Focus on the expected key."
 }
};
function tr(key){return translations[lang][key]||key}
let saveTimer=null;
const save=()=>{
 localStorage.setItem(STORE,JSON.stringify(data));renderAll();
 if(!currentUser)return;
 clearTimeout(saveTimer);
 saveTimer=setTimeout(async()=>{
  const {error}=await supabaseClient.from("user_data").upsert({user_id:currentUser.id,data,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  if(error)toast("Buluta kaydedilemedi: "+error.message);
 },650);
};
function toast(s){$("toast").textContent=typeof translated==="function"?translated(s):s;$("toast").style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").style.display="none",2200)}

const SUPABASE_URL="https://nrjosyplpfpxvruyrszo.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_lUzjwpDZF5TYE8zUAybvaw_xXFIiiez";
if(!window.supabase?.createClient)throw new Error("Supabase kütüphanesi yüklenemedi.");
const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
let authMode="login",activeUsername="",currentUser=null,currentProfile=null;
function usernameToAuthEmail(username){
 return username.trim().toLowerCase()+"@keyflowcoach.invalid";
}
function toggleAuthMode(){
 authMode=authMode==="login"?"register":"login";
 $("authTitle").textContent=authMode==="login"?"Hesabına giriş yap":"Yeni hesap oluştur";
 $("authSubmit").textContent=authMode==="login"?"Giriş yap":"Kayıt ol";
 $("authToggle").textContent=authMode==="login"?"Hesap oluştur":"Giriş ekranına dön";
 $("authPassword").value="";$("authMessage").textContent="";
}
async function loadUserData(username){
 currentUser=(await supabaseClient.auth.getUser()).data.user;
 if(!currentUser)throw new Error("Oturum bulunamadı. Lütfen tekrar giriş yap.");
 const p=await supabaseClient.from("profiles").select("username,role").eq("id",currentUser.id).single();
 if(p.error)throw new Error("Profil yüklenemedi: "+p.error.message);
 currentProfile=p.data;activeUsername=currentProfile.username||username||currentUser.email;
 rememberBrowserAccount(currentUser,currentProfile);
 STORE="keyflow_user_"+currentUser.id;
 const r=await supabaseClient.from("user_data").select("data").eq("user_id",currentUser.id).single();
 if(r.error)throw new Error("Antrenman verileri yüklenemedi: "+r.error.message);
 const remoteData=r.data?.data||{};
 data={...defaults(),...remoteData,settings:{...defaults().settings,...(remoteData.settings||{})}};
 data.keyErrors={...defaults().keyErrors,...(data.keyErrors||{})};
 localStorage.setItem(STORE,JSON.stringify(data));
 $("authGate").style.display="none";loadSettings();renderAll();refreshCoach();refreshAimProfiles();updateAimLabels();
}
const BROWSER_ACCOUNTS_KEY="keyflow_browser_accounts_v1";
function getBrowserAccountHistory(){
 try{return JSON.parse(localStorage.getItem(BROWSER_ACCOUNTS_KEY)||"[]").filter(x=>x&&x.id)}catch(e){return []}
}
function rememberBrowserAccount(user,profile){
 if(!user?.id)return;
 const history=getBrowserAccountHistory();
 const item={id:user.id,username:profile?.username||user.user_metadata?.username||"User",role:profile?.role||"user",lastSeen:new Date().toISOString()};
 const index=history.findIndex(x=>x.id===user.id);
 if(index>=0)history[index]=item;else history.push(item);
 localStorage.setItem(BROWSER_ACCOUNTS_KEY,JSON.stringify(history.slice(-100)));
}
async function refreshAccountIndicator(){
 const nameEl=$("accountName"),roleEl=$("accountRole"),adminBtn=$("adminNavButton"),avatar=$("accountAvatar");
 if(!currentUser){
  if(nameEl)nameEl.textContent="Guest";
  if(roleEl)roleEl.textContent="Not signed in";
  if(avatar)avatar.textContent="?";
  if(adminBtn)adminBtn.style.display="none";
  return;
 }
 const username=currentProfile?.username||currentUser.user_metadata?.username||currentUser.email?.split("@")[0]||"User";
 let role=currentProfile?.role||"user";
 try{
  const {data:profile}=await supabaseClient.from("profiles").select("username,role").eq("id",currentUser.id).maybeSingle();
  if(profile?.username)currentUser.user_metadata={...currentUser.user_metadata,username:profile.username};
  if(profile?.role)role=profile.role;
  if(profile)currentProfile=profile;
 }catch(e){console.warn("Could not load account role",e)}
 const displayName=currentProfile?.username||username;
 if(nameEl)nameEl.textContent=displayName;
 if(roleEl)roleEl.textContent=role==="admin"?"ADMIN":"USER";
 if(avatar)avatar.textContent=displayName.trim().charAt(0).toUpperCase()||"?";
 if(adminBtn)adminBtn.style.display=role==="admin"?"block":"none";
 rememberBrowserAccount(currentUser,{username:displayName,role});
}

async function submitAuth(){
 const usernameInput=$("authUsername"),passwordInput=$("authPassword"),msg=$("authMessage");
 if(!usernameInput||!passwordInput||!msg){
  console.error("Keyflow Coach giriş alanları bulunamadı.",{authUsername:!!usernameInput,authPassword:!!passwordInput,authMessage:!!msg});
  alert("Giriş alanları yüklenemedi. Sayfayı Ctrl + F5 ile yenile.");
  return;
 }
 const username=usernameInput.value.trim(),password=passwordInput.value;
 if(!/^[a-zA-Z0-9_]{3,20}$/.test(username)){msg.textContent="Kullanıcı adı 3-20 karakter olmalı; harf, sayı ve _ kullan.";return}
 if(password.length<10){msg.textContent="Şifre en az 10 karakter olmalı.";return}
 const email=usernameToAuthEmail(username);
 $("authSubmit").disabled=true;msg.textContent="Bağlanılıyor...";
 try{
  if(authMode==="register"){
   const {data:result,error}=await supabaseClient.auth.signUp({email,password,options:{data:{username}}});
   if(error){
    if(/already registered|already exists|duplicate key/i.test(error.message))throw new Error("Bu kullanıcı adı zaten alınmış.");
    throw error;
   }
   if(!result.session)throw new Error("Kayıt tamamlanamadı. Supabase'de e-posta doğrulamasını kapatman gerekiyor.");
   currentUser=result.user;
  }else{
   const {data:result,error}=await supabaseClient.auth.signInWithPassword({email,password});
   if(error)throw new Error("Kullanıcı adı veya şifre hatalı.");
   currentUser=result.user;
  }
  await loadUserData(currentUser.user_metadata?.username||username);
  await refreshAccountIndicator();
  $("authPassword").value="";msg.textContent="";
 }catch(err){msg.textContent=err.message||"Giriş işlemi başarısız oldu."}
 finally{$("authSubmit").disabled=false}
}
async function logoutUser(){
 if(saveTimer&&currentUser){
  clearTimeout(saveTimer);saveTimer=null;
  const {error}=await supabaseClient.from("user_data").upsert({user_id:currentUser.id,data,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  if(error)toast("Son veriler kaydedilemedi: "+error.message);
 }
 await supabaseClient.auth.signOut();
 currentUser=null;currentProfile=null;activeUsername="";
 await refreshAccountIndicator();
 $("authPassword").value="";$("authGate").style.display="grid";toast("Oturum kapatıldı.");
}
let adminUnlocked=false;
async function unlockAdmin(){
 if(!currentUser){$("adminLoginMessage").textContent="Önce hesabına giriş yap.";return}
 const {data:profile,error}=await supabaseClient.from("profiles").select("role").eq("id",currentUser.id).single();
 if(error||profile?.role!=="admin"){$("adminLoginMessage").textContent="Bu hesapta yönetici yetkisi bulunmuyor.";return}
 adminUnlocked=true;$("adminLock").style.display="none";$("adminContent").style.display="block";renderAdminUsers();
}
async function lockAdmin(){adminUnlocked=false;$("adminLock").style.display="block";$("adminContent").style.display="none";}
function banLocalUser(id,duration){const accounts=readAccounts(),a=accounts[id];if(!a)return;if(duration==="permanent"){a.banPermanent=true;a.banUntil=null}else{a.banPermanent=false;a.banUntil=Date.now()+Number(duration)*1000}writeAccounts(accounts);renderAdminUsers();toast("Ban işlemi uygulandı.")}
function unbanLocalUser(id){const accounts=readAccounts();if(!accounts[id])return;accounts[id].banPermanent=false;accounts[id].banUntil=null;writeAccounts(accounts);renderAdminUsers();toast("Ban kaldırıldı.")}
function removeLocalUser(id){
 const accounts=readAccounts(),a=accounts[id];
 if(!a)return;
 if(!confirm('"'+a.username+'" hesabını ve bu tarayıcıdaki verilerini silmek istiyor musun?'))return;
 delete accounts[id];
 writeAccounts(accounts);
 localStorage.removeItem("keyflow_user_"+id);
 if(activeUsername.toLowerCase()===id){
  activeUsername="";
  $("authGate").style.display="grid";
 }
 renderAdminUsers();
 toast("Kullanıcı hesabı silindi.");
}
function renameLocalUser(id){const accounts=readAccounts(),a=accounts[id];if(!a)return;const next=prompt("Yeni kullanıcı adı:",a.username);if(next===null)return;const name=next.trim(),newId=name.toLowerCase();if(!/^[a-zA-Z0-9_]{3,20}$/.test(name)){alert("Kullanıcı adı 3-20 karakter olmalı.");return}if(newId!==id&&accounts[newId]){alert("Bu kullanıcı adı zaten kullanılıyor.");return}if(newId!==id){const oldKey="keyflow_user_"+id,newKey="keyflow_user_"+newId,stored=localStorage.getItem(oldKey);if(stored!==null)localStorage.setItem(newKey,stored);localStorage.removeItem(oldKey);delete accounts[id]}a.username=name;accounts[newId]=a;writeAccounts(accounts);if(activeUsername.toLowerCase()===id){activeUsername=name;STORE="keyflow_user_"+newId}renderAdminUsers();toast("Kullanıcı adı değiştirildi.")}
function linkMultiAccount(id,otherId){
 const accounts=readAccounts();if(!accounts[id]||!accounts[otherId]||id===otherId)return;
 accounts[id].multiAccounts=Array.isArray(accounts[id].multiAccounts)?accounts[id].multiAccounts:[];
 accounts[otherId].multiAccounts=Array.isArray(accounts[otherId].multiAccounts)?accounts[otherId].multiAccounts:[];
 if(!accounts[id].multiAccounts.includes(otherId))accounts[id].multiAccounts.push(otherId);
 if(!accounts[otherId].multiAccounts.includes(id))accounts[otherId].multiAccounts.push(id);
 writeAccounts(accounts);renderAdminUsers();toast("Multi-account bağlantısı eklendi.");
}
function unlinkMultiAccount(id,otherId){
 const accounts=readAccounts();if(!accounts[id]||!accounts[otherId])return;
 accounts[id].multiAccounts=(accounts[id].multiAccounts||[]).filter(x=>x!==otherId);
 accounts[otherId].multiAccounts=(accounts[otherId].multiAccounts||[]).filter(x=>x!==id);
 writeAccounts(accounts);renderAdminUsers();toast("Multi-account bağlantısı kaldırıldı.");
}
let adminUsersCache=[];
let adminUsersEventsBound=false;
async function adminUsersRequest(action="list",extra={}){
 const {data:sessionData}=await supabaseClient.auth.getSession();
 const token=sessionData.session?.access_token;
 if(!token)throw new Error("Oturum bulunamadı. Tekrar giriş yap.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/admin-users",{
  method:"POST",
  headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token},
  body:JSON.stringify({action,...extra})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||"Admin işlemi başarısız oldu.");
 return result;
}
function escapeAdminText(value){
 return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
async function renderAdminUsers(force=false){
 const root=$("adminUsers");
 if(!adminUsersEventsBound){
  adminUsersEventsBound=true;
  root.addEventListener("click",async e=>{
   const button=e.target.closest("[data-admin-action]");
   if(!button)return;
   const action=button.dataset.adminAction,id=button.dataset.userId;
   const user=adminUsersCache.find(x=>x.id===id);
   if(!user)return;
   if(action==="delete"&&!confirm('"'+user.username+'" hesabını kalıcı olarak silmek istiyor musun?'))return;
   button.disabled=true;
   try{
    await adminUsersRequest(action,{userId:id,duration:button.dataset.duration});
    toast(action==="delete"?"User deleted.":action==="ban"?"User banned.":"Ban removed.");
    await renderAdminUsers(true);
   }catch(err){toast(err.message);button.disabled=false}
  });
 }
 if(!adminUsersCache.length||force){
  root.textContent=lang==="tr"?"Kullanıcılar yükleniyor...":"Loading users...";
  try{
   const result=await adminUsersRequest("list");
   adminUsersCache=Array.isArray(result.users)?result.users:[];
  }catch(err){
   root.textContent=(lang==="tr"?"Kullanıcılar yüklenemedi: ":"Could not load users: ")+err.message;
   $("adminUserCount").textContent="—";
   return;
  }
 }
 const browserAccounts=getBrowserAccountHistory();
 const browserAccountIds=new Set(browserAccounts.map(x=>x.id));
 const multiAccountCount=browserAccounts.length;
 const query=($("adminUserSearch")?.value||"").trim().toLowerCase();
 const users=adminUsersCache.filter(u=>String(u.username).toLowerCase().includes(query));
 $("adminUserCount").textContent=adminUsersCache.length;
 const multiInfo=$("adminMultiAccountInfo");if(multiInfo)multiInfo.textContent=(lang==="tr"?"Bu tarayıcıda görülen hesap: ":"Accounts seen in this browser: ")+multiAccountCount+(multiAccountCount>1?(lang==="tr"?" · olası çoklu hesap":" · possible multi-account"):"");
 if(!users.length){
  root.textContent=lang==="tr"?"Kullanıcı bulunamadı.":"No users found.";
  return;
 }
 root.innerHTML=users.map(u=>{
  const banned=!!u.banned_until&&new Date(u.banned_until)>new Date();
  const created=u.created_at?new Date(u.created_at).toLocaleDateString(lang==="tr"?"tr-TR":"en-US"):"—";
  const multiTag=multiAccountCount>1&&browserAccountIds.has(u.id)?(lang==="tr"?" · BU TARAYICIDA ÇOKLU HESAP":" · MULTI-ACCOUNT ON THIS BROWSER"):"";
  return '<div class="stat admin-user-row" style="margin:8px 0;gap:10px"><div><b>'+escapeAdminText(u.username)+'</b><div class="small">'+(u.role==="admin"?"ADMIN":"USER")+' · '+created+(banned?' · BANNED':'')+multiTag+'</div></div><div class="row" style="flex-wrap:wrap"><button data-admin-action="ban" data-duration="1d" data-user-id="'+escapeAdminText(u.id)+'">1 day</button><button data-admin-action="ban" data-duration="7d" data-user-id="'+escapeAdminText(u.id)+'">7 days</button><button data-admin-action="ban" data-duration="permanent" data-user-id="'+escapeAdminText(u.id)+'">Permanent</button><button data-admin-action="unban" data-user-id="'+escapeAdminText(u.id)+'">Unban</button><button class="danger" data-admin-action="delete" data-user-id="'+escapeAdminText(u.id)+'">Delete</button></div></div>';
 }).join("");
}

/* VALORANT SCENARIO TRAINER */
const scenarioDifficultyNames={
 tr:["Çok Kolay","Kolay","Orta","Zor","Çok Zor","İmkânsız"],
 en:["Very Easy","Easy","Medium","Hard","Very Hard","Impossible"]
};
const scenarioBank=[
 {map:"Ascent",agent:"Sova",role:"Initiator",abilities:["Recon Bolt"],site:"A",round:"4v4 · 35s · Spike down A Main",title:{tr:"A Main kontrolünü geri al",en:"Retake A Main control"},desc:{tr:"Savunmadasın. Spike A Main girişinde düştü. Takımından iki kişi hayatta; Sova'nın Recon Bolt'u hazır. Rakiplerin biri Generator arkasında, diğeri A Main yakınında olabilir.",en:"You are defending. The spike is down at A Main. Two teammates are alive and your Recon Bolt is ready. One enemy may be behind Generator and another near A Main."},opts:[{tr:"Tek başına A Main'e koşup düelloya gir.",en:"Run into A Main alone and take the duel.",why:{tr:"Bilgi almadan dar açıya giriyorsun. Rakip crossfire kurmuş olabilir.",en:"You enter a tight angle without information and may walk into a crossfire."}},{tr:"Takımla birleş, Recon Bolt ile Generator/A Main açılarını tara ve birlikte retake yap.",en:"Regroup, scan Generator and A Main with Recon Bolt, then retake together.",why:{tr:"Doğru karar. Bilgi toplar, sayısal gücünü birleştirir ve açıları sırayla temizlersin.",en:"Correct. You gather information, combine numbers and clear angles together."}},{tr:"Spawn'da bekleyip takımın ölmesini izle.",en:"Stay in spawn and wait for your team to die.",why:{tr:"Zamanı boşa harcarsın; spike baskısı devam eder.",en:"You waste time while the spike pressure continues."}},{tr:"Recon Bolt'u rastgele atıp tek başına site'a dal.",en:"Fire Recon Bolt randomly and push site alone.",why:{tr:"Tarama değerli bilgi sağlamazsa tek başına giriş çok riskli olur.",en:"A random scan may reveal little, leaving your solo entry very risky."}}],correct:1},
 {map:"Haven",agent:"Jett",role:"Duelist",abilities:["Tailwind"],site:"C",round:"5v4 · 50s · Attack · C Long",title:{tr:"İlk temastan sonra avantajı koru",en:"Keep your advantage after first contact"},desc:{tr:"Saldırıdasın ve takımın 5v4 önde. C Long'da bir rakip gördün ama dash'in hazır. Takımın henüz site'a girmedi.",en:"You are attacking and your team has a 5v4 advantage. You spotted one defender in C Long and your dash is ready. Your team has not entered site yet."},opts:[{tr:"Dash ile tek başına site'ın derinine dal.",en:"Dash deep into site alone.",why:{tr:"Takımın senden uzaktayken trade edilemezsin; avantajı verebilirsin.",en:"Your team is too far to trade you, so you may throw away the advantage."}},{tr:"Aynı açıda bekleyip tekrar tekrar peek at.",en:"Keep repeeking the same angle.",why:{tr:"Rakip artık konumunu biliyor; aynı açıdan tekrar çıkmak tahmin edilebilir.",en:"The enemy knows your position; repeating the same peek is predictable."}},{tr:"Bilgiyi takıma aktar, takım yaklaşınca dash'i giriş veya güvenli kaçış için kullan.",en:"Communicate the info and use dash for entry or escape when your team is close.",why:{tr:"Doğru. Takımın trade mesafesinde kalır ve Jett hareketliliğini doğru zamanda kullanırsın.",en:"Correct. Your team can trade you and you use Jett's mobility at the right moment."}},{tr:"Spike'ı bırakıp haritanın diğer ucuna dön.",en:"Leave the spike and rotate to the other side of the map.",why:{tr:"Takımın planını bozarsın ve mevcut alan kontrolünü kaybedersin.",en:"You disrupt your team's plan and give up the control you already gained."}}],correct:2},
 {map:"Bind",agent:"Brimstone",role:"Controller",abilities:["Sky Smoke"],site:"B",round:"3v3 · 28s · Defuse attempt B",title:{tr:"Retake için dumanları zamanla",en:"Time your smokes for the retake"},desc:{tr:"B site savunmasındasın. Spike kurulmuş. İki takım arkadaşın Hookah tarafında, sen Long girişindesin. Brimstone dumanların hazır.",en:"You are defending B. The spike is planted. Two teammates are near Hookah and you are at Long. Brimstone's smokes are ready."},opts:[{tr:"Üç dumanı da hemen rastgele at.",en:"Drop all three smokes immediately.",why:{tr:"Dumanların bitebilir ve takımın giriş zamanlamasıyla uyumsuz kalabilir.",en:"You may waste your smokes before your team is ready to move."}},{tr:"Takımla zamanlamayı konuş, kritik görüş hatlarını kapat ve birlikte retake yap.",en:"Coordinate timing, block key sightlines and retake together.",why:{tr:"Doğru. Dumanlar takımın ilerleyişini destekler ve rakibin açılarını sınırlar.",en:"Correct. Smokes support your team's movement and limit enemy sightlines."}},{tr:"Tek başına teleport sesine doğru koş.",en:"Run alone toward the teleport sound.",why:{tr:"Ses tuzağı olabilir; takım desteği olmadan pozisyonunu kaybedersin.",en:"It may be a sound bait; you risk losing your position without support."}},{tr:"Spike'ı unutup rakip spawn'ında kill ara.",en:"Ignore the spike and hunt kills in enemy spawn.",why:{tr:"Round hedefini unutursun. Öncelik spike ve birlikte retake.",en:"You ignore the round objective. The spike and coordinated retake come first."}}],correct:1},
 {map:"Lotus",agent:"Killjoy",role:"Sentinel",abilities:["Alarmbot","Nanoswarm"],site:"A",round:"2v3 · 18s · Defending · A site",title:{tr:"Azınlıktayken alanı akıllıca savun",en:"Defend smart while outnumbered"},desc:{tr:"2v3 durumundasın. Killjoy olarak Alarmbot ve Nanoswarm'ın hazır. Rakipler A Main'den ilerliyor; takım arkadaşın Rotasyon kapısına yakın.",en:"You are in a 2v3. Your Alarmbot and Nanoswarm are ready. Enemies are advancing from A Main and your teammate is near the rotating door."},opts:[{tr:"Tüm yetenekleri hemen kullanıp açık alanda bekle.",en:"Use every ability immediately and stand in the open.",why:{tr:"Yeteneklerini aynı anda harcarsın ve güvenli pozisyonun kalmaz.",en:"You spend all utility at once and leave yourself exposed."}},{tr:"Takım arkadaşından ayrılıp tek tek düello ara.",en:"Split from your teammate and seek isolated duels.",why:{tr:"2v3'te birbirinizi trade edebilmek çok önemli.",en:"In a 2v3, staying close enough to trade is crucial."}},{tr:"Alarmbot ile giriş bilgisini al, Nanoswarm'ı geçişe sakla ve takım arkadaşınla çapraz ateş kur.",en:"Use Alarmbot for entry info, save Nanoswarm for the push and crossfire with your teammate.",why:{tr:"Doğru. Bilgi, geciktirme ve çapraz ateş azınlıkta şansını artırır.",en:"Correct. Information, delay and a crossfire improve your odds while outnumbered."}},{tr:"Site'ı tamamen bırakıp rakiplerin spike kurmasını bekle.",en:"Abandon site completely and wait for the plant.",why:{tr:"Bedava alan verirsin; savunma araçlarını kullanmadan geri çekilmek doğru değil.",en:"You give up space for free instead of using your defensive utility."}}],correct:2},
 {map:"Corrode",agent:"Omen",role:"Controller",abilities:["Dark Cover","Shrouded Step"],site:"B",round:"1v2 · 22s · Attack · Spike planted",title:{tr:"Clutch durumunda görüşü böl",en:"Split enemy vision in a clutch"},desc:{tr:"1v2 clutch durumundasın. Spike B site'ta kurulu. Omen dumanın ve teleport yeteneğin hazır; son iki rakibin konumu kesin değil.",en:"You are in a 1v2 clutch. The spike is planted at B. Omen's smoke and teleport are ready; the last two enemies' positions are uncertain."},opts:[{tr:"İki rakibe aynı anda açık alanda savaş aç.",en:"Fight both enemies in the open at once.",why:{tr:"İki açıdan vurulma ihtimalini artırırsın.",en:"You expose yourself to two angles at once."}},{tr:"Dumanla bir görüş hattını kapat, ses/bilgi topla ve rakipleri tek tek karşılamaya çalış.",en:"Block one sightline with smoke, gather info and isolate the fights.",why:{tr:"Doğru. 1v2'yi mümkün olduğunca iki ayrı 1v1'e dönüştürürsün.",en:"Correct. You try to turn the 1v2 into two separate 1v1s."}},{tr:"Spike'tan uzaklaşıp haritanın diğer ucunda saklan.",en:"Leave the spike and hide on the other side of the map.",why:{tr:"Spike zamanını ve konum avantajını rakibe bırakırsın.",en:"You give the enemy the advantage of time and position."}},{tr:"Teleport'u rakiplerin tam ortasına kullan.",en:"Teleport directly between both enemies.",why:{tr:"Bilgi olmadan tehlikeli bir noktaya ışınlanırsın.",en:"You teleport into danger without knowing their positions."}}],correct:1},
 {map:"Pearl",agent:"Gekko",role:"Initiator",abilities:["Dizzy","Wingman"],site:"B",round:"4v4 · 40s · Attack · Mid control",title:{tr:"Takım girişini yeteneklerle destekle",en:"Support your team's execute with utility"},desc:{tr:"Mid kontrolü aldınız ve B'ye dönmeyi düşünüyorsunuz. Gekko'nun Dizzy ve Wingman yetenekleri hazır. Takım arkadaşların B Main'de bekliyor.",en:"Your team has mid control and is considering a B hit. Gekko's Dizzy and Wingman are ready. Teammates are waiting at B Main."},opts:[{tr:"Wingman'ı tek başına erkenden gönder.",en:"Send Wingman alone too early.",why:{tr:"Takım hazır değilken bilgi ve destek olmadan kolayca durdurulabilir.",en:"Without team pressure, Wingman can be stopped easily."}},{tr:"Dizzy'yi güvenli açıdan kullan, takımınla eş zamanlı ilerle ve Wingman'ı plant/alan almak için değerlendir.",en:"Use Dizzy from a safe angle, push with your team and use Wingman for plant or space.",why:{tr:"Doğru. Yetenekleri takım zamanlamasıyla birleştirerek giriş güvenliğini artırırsın.",en:"Correct. Combining utility with team timing makes the entry safer."}},{tr:"Mid kontrolünü bırakıp tek başına spawn'a git.",en:"Give up mid control and walk to spawn alone.",why:{tr:"Takımın kazandığı alanı gereksiz yere bırakırsın.",en:"You unnecessarily give up the space your team earned."}},{tr:"Dizzy'yi duvara bakarak kullan.",en:"Use Dizzy while facing a wall.",why:{tr:"Rakipleri tarayamaz ve yeteneğin değerini kaybedersin.",en:"You reveal no enemies and waste the ability."}}],correct:1}

 ,{map:"Abyss",agent:"Cypher",role:"Sentinel",abilities:["Cyber Cage","Spycam","Trapwire"],site:"A",round:"3v3 · 42s · Defending · A Main",title:{tr:"Abyss'te bilgiyle rotasyonu yönet",en:"Control the rotation with information on Abyss"},desc:{tr:"Savunmadasın. A Main'den baskı sesi geliyor; Spycam ve Trapwire hazır. B tarafındaki takım arkadaşın Mid geçişini tutuyor.",en:"You are defending. Pressure is heard at A Main; Spycam and Trapwire are ready. Your teammate on B is holding the Mid transition."},opts:[{tr:"Spycam'i güvenli bilgi için kullan, Trapwire ile geçişi kontrol et ve takımına baskının gerçek olup olmadığını bildir.",en:"Use Spycam for safe information, cover the route with Trapwire and tell your team whether the pressure is real.",why:{tr:"Bilgiyle rotasyon kararını destekler, tek başına erken dönmezsin.",en:"You base the rotation on information instead of over-rotating alone."}},{tr:"B tarafını tamamen bırakıp A Main'e koş.",en:"Abandon B and sprint to A Main.",why:{tr:"Baskının gerçek olduğunu doğrulamadan alanı terk edersin.",en:"You give up space before confirming the hit."}},{tr:"Tüm tuzakları aynı noktaya koy ve başka açıları boş bırak.",en:"Stack every trap in one spot and leave other routes open.",why:{tr:"Rakipler diğer geçişten rahatça ilerleyebilir.",en:"The opponents can freely use the uncovered route."}},{tr:"Kamerayı düşmanın önüne açıkça yerleştirip hemen çatışmaya gir.",en:"Place the camera openly in front of the enemy and fight immediately.",why:{tr:"Kamera kolayca yok edilir ve bilgi avantajını kaybedersin.",en:"The camera is easily destroyed and you lose your information edge."}}],correct:0},
 {map:"Breeze",agent:"Viper",role:"Controller",abilities:["Toxic Screen","Poison Cloud"],site:"B",round:"4v4 · 38s · Attack · B Main",title:{tr:"Açık alanlarda görüşü böl",en:"Divide sightlines across open space"},desc:{tr:"Breeze'te B tarafına ilerliyorsunuz. Takımın B Main yakınında; Viper duvarı ve orb'u hazır. Uzun görüş hatları savunmacılara avantaj sağlıyor.",en:"Your team is moving toward B on Breeze. Teammates are near B Main; Viper's wall and orb are ready. Long sightlines favor the defenders."},opts:[{tr:"Duvarı takımın giriş rotasını kesecek şekilde aç, orb'u ikinci açıyı kapatmak için zamanla ve birlikte ilerleyin.",en:"Deploy the wall to cut the entry sightline, time the orb for the second angle and move together.",why:{tr:"Açık görüş hatlarını azaltır, takımın güvenli alan kazanmasını sağlarsın.",en:"You reduce long sightlines and help the team take space safely."}},{tr:"Duvarı hemen açıp takım gelmeden tek başına site'a koş.",en:"Raise the wall immediately and rush site alone.",why:{tr:"Takımın duvarın sağladığı alanı kullanamaz ve trade edemez.",en:"Your team cannot use the space or trade you."}},{tr:"İki yeteneği de aynı noktaya atıp uzun açıları açık bırak.",en:"Use both abilities on the same spot and leave long angles open.",why:{tr:"Asıl tehlike olan uzun görüş hatlarını kapatmazsın.",en:"You fail to block the long sightlines that matter."}},{tr:"Takımın B'ye yaklaşmışken rotayı tek başına A'ya çevir.",en:"Rotate alone to A while your team is approaching B.",why:{tr:"Takım planını ve mevcut baskıyı bozarsın.",en:"You break the team's plan and current pressure."}}],correct:0},
 {map:"Fracture",agent:"Breach",role:"Initiator",abilities:["Fault Line","Flashpoint"],site:"A",round:"4v4 · 30s · Attack · A Dish",title:{tr:"İki taraftan baskıyı senkronize et",en:"Synchronize pressure from both sides"},desc:{tr:"Fracture'te A tarafına saldırıyorsunuz. Takım arkadaşların A Main tarafında, sen A Dish rotasındasın. Breach'in sersemletmesi ve flaşı hazır.",en:"Your team is attacking A. Teammates are on the A Main side while you are on the A Dish route. Breach's stun and flash are ready."},opts:[{tr:"Takımla giriş zamanını eşleştir; Fault Line'ı savunmacıların tutabileceği hattı kapsayacak şekilde gönder, ardından flaşla eş zamanlı çıkın.",en:"Sync the hit with your team; send Fault Line through the defenders' likely hold, then swing together off the flash.",why:{tr:"Fracture'ün iki yönlü saldırı avantajını zamanlamayla kullanırsın.",en:"You use Fracture's split pressure with coordinated timing."}},{tr:"İki yeteneği de erkenden kullanıp takımından önce tek başına çık.",en:"Use both abilities early and swing alone ahead of your team.",why:{tr:"Yeteneklerin etkisi bitmeden takımın takip edemez.",en:"Your team cannot follow before the utility value expires."}},{tr:"Takımınla aynı tarafta bekle ve Dish rotasını tamamen boş bırak.",en:"Wait with your team and leave the Dish route unused.",why:{tr:"Haritanın iki taraftan baskı kurma fırsatını kaybedersin.",en:"You waste the map's opportunity to pressure from two sides."}},{tr:"Flaşı takım arkadaşlarının görüşüne doğru at.",en:"Flash directly into your teammates' line of sight.",why:{tr:"Kendi takımını kör ederek girişini bozarsın.",en:"You blind your own team and ruin the entry."}}],correct:0},
 {map:"Icebox",agent:"Sage",role:"Sentinel",abilities:["Barrier Orb","Slow Orb"],site:"B",playerCallout:"B Green",enemyAgent:"Waylay",enemyCallout:"B Yellow",round:"2v3 · 24s · Defending · B Green",title:{tr:"Dikey açıları ve geçişi kontrol et",en:"Control vertical angles and the approach"},desc:{tr:"Icebox B savunmasındasın. 2v3 durumundasınız; takım arkadaşın Yellow yakınında. Sage duvarı ve slow orb hazır, rakipler B Green tarafından ilerliyor.",en:"You are defending B on Icebox in a 2v3. Your teammate is near Yellow. Sage's wall and slow orb are ready; enemies are advancing from B Green."},opts:[{tr:"Takım arkadaşınla çapraz ateş kur; duvarı tehdidin rotasını kesmek veya güvenli yeniden konumlanmak için, slow'u giriş zamanına sakla.",en:"Set a crossfire with your teammate; use the wall to cut the route or reposition safely and save slow for the push.",why:{tr:"Dikey ve uzun açılarda tek başına kalmaz, rakibin ilerleyişini geciktirirsin.",en:"You avoid isolated fights and delay the push through long angles."}},{tr:"Duvarı kendi görüşünü kapatacak şekilde koyup tek başına bekle.",en:"Place the wall to block your own view and wait alone.",why:{tr:"Takım desteğini ve bilgi alabileceğin açıları kaybedersin.",en:"You lose teammate support and useful sightlines."}},{tr:"Slow orb'u rakip görünmeden uzak bir noktaya at.",en:"Throw the slow orb far away before seeing the push.",why:{tr:"Yavaşlatma etkisini gerçek giriş zamanında kullanamazsın.",en:"The slow field will not affect the actual push timing."}},{tr:"B Green'e tek başına koşup üç rakibi karşıla.",en:"Run alone into B Green and challenge all three enemies.",why:{tr:"Sayı dezavantajında trade desteği olmadan düello ararsın.",en:"You take an unsupported fight while outnumbered."}}],correct:0},
 {map:"Split",agent:"Raze",role:"Duelist",abilities:["Paint Shells","Blast Pack"],site:"A",round:"5v4 · 32s · Attack · A Main",title:{tr:"Dar geçişte alan aç ve trade mesafesinde kal",en:"Create space through the choke and stay tradeable"},desc:{tr:"Split'te A Main'den saldırıyorsunuz. Takımın arkanda; Raze'in Paint Shells ve Blast Pack yetenekleri hazır. Heaven ve site içi açıları temizlenmedi.",en:"You are attacking through A Main on Split. Your team is behind you; Raze's Paint Shells and Blast Packs are ready. Heaven and site angles are not cleared."},opts:[{tr:"Takımın flaş/bilgi zamanlamasını bekle; Paint Shells ile savunmacının tutunduğu alanı zorla, Blast Pack'i kontrollü giriş ve kaçış için kullan.",en:"Wait for your team's flash or info timing; use Paint Shells to displace defenders and Blast Pack for a controlled entry or escape.",why:{tr:"Dar geçişte alan açarken takımının seni takip edip trade etmesini sağlarsın.",en:"You make space through the choke while keeping teammates close enough to trade."}},{tr:"Blast Pack ile tek başına Heaven'a uç ve site'ın arkasına in.",en:"Blast Pack alone into Heaven and land behind site.",why:{tr:"Temizlenmemiş açılara desteksiz girersin.",en:"You enter uncleared angles without support."}},{tr:"Paint Shells'i takımın bulunduğu A Main'e at.",en:"Throw Paint Shells into A Main where your team is standing.",why:{tr:"Kendi takımına hasar verip giriş düzenini bozabilirsin.",en:"You can damage your own team and disrupt the hit."}},{tr:"Takımınla birlikte ilerlemek yerine Mid'e geri dönüp bekle.",en:"Fall back to Mid and wait instead of moving with your team.",why:{tr:"Kazandığınız sayısal ve alan avantajını kullanmazsın.",en:"You fail to use your numbers and map-control advantage."}}],correct:0},
 {map:"Sunset",agent:"Fade",role:"Initiator",abilities:["Haunt","Prowler"],site:"B",round:"4v4 · 36s · Attack · Mid",title:{tr:"Mid bilgisini B girişine dönüştür",en:"Convert Mid information into a B hit"},desc:{tr:"Sunset'te takımın Mid kontrolünü aldı ve B'ye dönmeyi düşünüyor. Fade'in Haunt ve Prowler yetenekleri hazır; B Main girişinde savunmacı olabileceğine dair ses aldınız.",en:"Your team has Mid control on Sunset and is considering B. Fade's Haunt and Prowler are ready; you heard possible defender presence near B Main."},opts:[{tr:"Haunt'u savunmacıların olası görüş alanını tarayacak şekilde kullan; bilgi gelirse Prowler ile B Main açısını temizleyip takımla ilerle.",en:"Send Haunt to reveal likely defender positions; if it finds anyone, clear the B Main angle with Prowler and move with your team.",why:{tr:"Mid kontrolünü bilgiye, bilgiyi de koordineli girişe çevirirsin.",en:"You convert Mid control into information and a coordinated hit."}},{tr:"Prowler'ı tek başına gönderip takım hazır olmadan B'ye koş.",en:"Send Prowler alone and rush B before your team is ready.",why:{tr:"Yetenek baskısı takımın girişine eşlik etmez.",en:"Your utility pressure is disconnected from the team's entry."}},{tr:"Mid'i tamamen bırakıp spawn'da bekle.",en:"Abandon Mid and wait in spawn.",why:{tr:"Kazandığınız kontrolü rakibe geri verirsin.",en:"You give the control you earned back to the defenders."}},{tr:"Haunt'u kapalı bir duvara atıp bilgi gelmeden site'a gir.",en:"Throw Haunt into a solid wall and enter site without information.",why:{tr:"Tarama değerini kullanmadan tehlikeli alana girersin.",en:"You enter danger without getting value from your reveal."}}],correct:0},
 {map:"Summit",agent:"Sage",role:"Sentinel",abilities:["Barrier Orb","Slow Orb"],site:"A",round:"3v3 · 34s · Attack · Mid",title:{tr:"Değişen duvarları hesaba kat",en:"Account for the shifting walls"},desc:{tr:"Summit'te A tarafına yöneliyorsunuz. Mid'deki düşürülebilir duvar hâlâ ayakta; takım arkadaşların Mid girişinde. Sage duvarın ve slow orb'un hazır.",en:"You are moving toward A on Summit. The droppable Mid wall is still standing; teammates are at the Mid entrance. Sage's wall and slow orb are ready."},opts:[{tr:"Önce duvarın durumunu ve güvenli rotayı takımınla doğrula; Sage duvarını geçişi güvenceye almak veya rakibin rotasını kesmek için kullan.",en:"Confirm the wall state and safe route with your team; use Sage's wall to secure the crossing or cut off a route.",why:{tr:"Summit'in değişen rotasını hesaba katar ve takımını kontrolsüz geçişe zorlamazsın.",en:"You account for Summit's changing routes instead of forcing an unsafe crossing."}},{tr:"Duvarın arkasını kontrol etmeden tek başına geçiş yap.",en:"Cross alone without checking the other side of the wall.",why:{tr:"Duvarın açtığı yeni açıya hazırlıksız yakalanabilirsin.",en:"You may be caught by a new angle created by the wall change."}},{tr:"Slow Orb'u takımının önüne atıp ilerlemelerini engelle.",en:"Throw Slow Orb in front of your team and block their advance.",why:{tr:"Kendi takımının rotasını yavaşlatırsın.",en:"You slow your own team's route."}},{tr:"Duvar mekaniğini yok sayıp aynı rotada ısrar et.",en:"Ignore the wall mechanic and insist on the same route.",why:{tr:"Haritanın temel mekanik avantajını hesaba katmazsın.",en:"You ignore a defining map mechanic."}}],correct:0}
];
const scenarioOption=(tr,en,whyTr,whyEn)=>({tr,en,why:{tr:whyTr,en:whyEn}});
const scenarioChoiceSets={
 Ascent:{correct:2,opts:[
  scenarioOption("Recon Bolt'u hemen atıp tarama bitmeden A Main'e çık.","Fire Recon Bolt and swing A Main before the scan resolves.","Tarama bilgisi gelmeden açıya çıkmak, rakibin tuttuğu hatta bedava düello verir.","Swinging before the scan resolves gives the defender a free duel."),
  scenarioOption("Önce takımınla aynı hatta toplan, dartı Generator arkasını kontrol edecek şekilde kullan ve tarama sonucuna göre iki açıdan ilerle.","Regroup on one lane, scan behind Generator and split the clear based on the reveal.","Bu plan bilgi toplar ama aynı hatta yığılmak ikinci savunmacının alan hasarına açık kalabilir.","It gathers info, but stacking one lane can expose you to the second defender's utility."),
  scenarioOption("Takımla trade mesafesinde kal; dartı Generator/Tree kesişimini tarayacak şekilde kullan, sonuç gelince bir oyuncu Main baskısını sürdürürken diğeri çapraz açıyı temizlesin.","Stay in trade range; scan the Generator/Tree junction, then have one player pressure Main while the other clears the cross-angle.","Bilgiyi aldıktan sonra iki tehdidi aynı anda değil sırayla temizlersin; takımın birbirini trade edebilir.","You use the reveal to clear threats in sequence while keeping trade potential."),
  scenarioOption("Dartı sakla, spike'ı geri almak için tek başına Generator'a sessizce yaklaş.","Save the dart and silently creep toward Generator alone to recover the spike.","Spike'a yaklaşmak için bilgi yeteneğini hiç kullanmamak, savunmacıya pozisyonunu seçme fırsatı verir.","Saving all info utility lets the defender choose the engagement.")
 ]},
 Haven:{correct:1,opts:[
  scenarioOption("Rakibi gördüğün an dash atıp site içine gir; takımın yetişince trade eder.","Dash onto site as soon as you see the defender and let your team trade later.","Takım henüz mesafedeyken derine girmek, trade edilemeden düşmene neden olabilir.","Dashing deep while your team is far away can leave you untradeable."),
  scenarioOption("Konumunu bildir, takımın C Long mesafesine gelene kadar teması koru; dash'i ilk temas sonrası güvenli açı değiştirmek veya giriş için takım zamanlamasında kullan.","Call the position, hold pressure until your team is in C Long trade range, then use dash to reposition or enter on their timing.","Avantajlı 5v4'ü korur ve Jett'in hareketliliğini takımın takip edebileceği anda kullanırsın.","You preserve the 5v4 and use Jett's mobility when teammates can follow."),
  scenarioOption("Rakibi kovalamayı bırakıp tamamen geri çekil; C alanını rakibe ver.","Stop pressuring and fully fall back, giving up C control.","Gereğinden fazla geri çekilmek takımın kazandığı alanı ve bilgiyi kaybettirir.","Over-retreating gives up the space and information your team earned."),
  scenarioOption("Aynı açıyı tekrar peekleyerek ikinci rakibi de bulmaya çalış.","Re-peek the same angle to try to find a second defender.","Rakip ilk konumunu gördü; aynı açıdan tekrar çıkmak kolay cezalandırılır.","The defender has seen your position, making the repeat peek predictable.")
 ]},
 Bind:{correct:3,opts:[
  scenarioOption("Hookah ve Long dumanlarını aynı anda atıp takımın hazır olmasını bekle.","Smoke Hookah and Long at the same time, then wait for your team.","Dumanlar erken biterse takımın giriş/defuse zamanlamasında görüş hattı tekrar açılır.","If the smokes expire early, sightlines reopen during the retake."),
  scenarioOption("Önce Hookah'a tek başına girip rakibin yerini kesinleştir; sonra duman at.","Enter Hookah alone to confirm the enemy position, then smoke.","Bilgi almak için kendini tek başına dar bir açıya sokmak gereksiz risk yaratır.","You take an unnecessary solo risk to get information."),
  scenarioOption("Dumanları yalnızca kendi bulunduğun Long tarafına at ve Hookah'ı takımına bırak.","Smoke only your own Long side and leave Hookah to your teammates.","Takımın Hookah tarafından ilerleyecekse kritik görüş hattı açık kalır.","The key sightline remains open if your team is retaking from Hookah."),
  scenarioOption("Takımla aynı anda çıkış zamanını belirle; defuse/retake rotasına göre Hookah veya Long görüşünü kapat, ikinci dumanı spike etrafındaki tehdide sakla.","Set a shared swing timing; smoke the Hookah or Long sightline that blocks your retake route and reserve another smoke for the spike threat.","Dumanları tek seferde harcamaz, takımının gerçek giriş rotasına ve spike baskısına göre kullanırsın.","You avoid dumping all utility and match each smoke to the retake route and spike pressure.")
 ]},
 Lotus:{correct:0,opts:[
  scenarioOption("Alarmbot'u A Main girişini haber verecek noktaya koy; Nanoswarm'ı geçiş anına sakla ve takım arkadaşınla farklı açılardan trade kur.","Place Alarmbot to detect A Main pressure, save Nanoswarm for the commit and set a crossfire with your teammate.","Bilgi ve geciktirmeyi ayrı zamanlarda kullanarak 2v3'te rakibin birlikte girmesini zorlaştırırsın.","You separate information from delay and make a coordinated 2v3 push harder."),
  scenarioOption("Alarmbot'u hemen tetikletip Nanoswarm'ı da aynı anda patlat; ardından aynı pozisyonda kal.","Trigger Alarmbot and Nanoswarm immediately, then stay in the same position.","Rakip ilk savunma noktanı öğrenir ve yeteneklerin bittikten sonra kolayca yeniden girer.","The enemy learns your first position and can re-hit after your utility is spent."),
  scenarioOption("Takım arkadaşınla aynı köşeye yığıl ve ikiniz de aynı açıyı tutun.","Stack the same corner with your teammate and hold one angle.","Tek bir yetenek veya flash ikinizi birden etkisiz bırakabilir; çapraz ateş kuramazsınız.","One piece of utility can displace both of you, and you lose crossfire coverage."),
  scenarioOption("Site'ı tamamen bırakıp retake için kapı arkasında bekle; savunma yeteneklerini kullanma.","Give up the site and wait behind the door for a retake without using your utility.","Rakibe alanı bedelsiz verip mevcut geciktirme araçlarını boşa çıkarırsın.","You concede space for free and waste your available delay tools.")
 ]},
 Corrode:{correct:2,opts:[
  scenarioOption("Spike sesine göre hemen teleport atıp ilk gördüğün rakibe saldır.","Teleport toward the spike sound and fight the first enemy you see.","Sesin kaynağı rakiplerin ikisini de göstermeyebilir; teleport çıkışı kontrol ediliyor olabilir.","The sound does not reveal both enemies, and your teleport exit may be watched."),
  scenarioOption("Dumanı spike'ın üstüne atıp tamamen uzaklaş; rakiplerin defuse etmesini bekle.","Smoke directly on the spike, leave the area and wait for the defuse.","Spike etrafındaki alanı rakibe bırakmak, duman bittiğinde retake fırsatını kaybettirir.","Giving up the spike area can leave you with no retake window when the smoke fades."),
  scenarioOption("Dumanla rakiplerden birinin görüşünü kes; spike'a temas edebileceğin mesafede kal, ses ve zamanlamayla tek tek düello yarat.","Cut one enemy's sightline with smoke, stay close enough to contest the spike and isolate fights using sound and timing.","1v2'yi iki ayrı karşılaşmaya bölmeye çalışırken spike baskısını da korursun.","You try to split the 1v2 into separate fights while maintaining pressure on the spike."),
  scenarioOption("İki rakibin yerini öğrenmeden Shrouded Step ile açık alana çık.","Use Shrouded Step into open ground before locating both enemies.","Bilinmeyen iki açıya karşı teleport çıkışı seni savunmasız bırakır.","Teleporting without locating both enemies exposes you to unknown angles.")
 ]},
 Pearl:{correct:1,opts:[
  scenarioOption("Dizzy'yi ilk gördüğün anda kullan, ardından takımın beklemeden Wingman'ı gönder.","Use Dizzy as soon as you see anyone, then send Wingman before your team moves.","Yeteneklerin takım baskısıyla eşleşmezse rakipler onları kolayca karşılayabilir.","Without team pressure, defenders can deal with the utility more easily."),
  scenarioOption("Önce takımın giriş zamanını eşleştir; Dizzy'yi savunmacıların görüş hattına gönder, alan açılınca Wingman'ı spike kurma veya öndeki alanı alma için kullan.","Sync with your team's hit; send Dizzy through the defenders' sightline, then use Wingman to plant or take space once the site opens.","Flash/bilgi baskısı ve Wingman aynı giriş penceresinde birleşir; takımın da trade mesafesinde kalır.","Dizzy's pressure and Wingman's value line up with the team's entry window."),
  scenarioOption("Mid kontrolünü bırakıp herkesin B Main'de toplanmasını bekle; yetenekleri kullanma.","Give up mid control, wait for everyone at B Main and hold your utility.","Kazandığınız alanı terk eder ve rakibe rotasyon/pozisyon alma zamanı verirsin.","You surrender map control and give defenders time to reposition."),
  scenarioOption("Wingman'ı tek başına site'a gönder; sen farklı rotadan lurk yap.","Send Wingman into site alone while you lurk on another route.","Wingman kolayca durdurulabilir ve takımın giriş baskısı ikiye bölünür.","Wingman can be stopped and your team's pressure becomes split.")
 ]}
};
const scenarioState={current:null,total:0,correct:0,streak:0,locked:false};
function scenarioText(item){return item[lang]||item.en}
const scenarioGameData={maps:[],agents:[],ready:false,error:false,language:null};
const scenarioMapNames=["Abyss","Ascent","Bind","Breeze","Corrode","Fracture","Haven","Icebox","Lotus","Pearl","Split","Summit","Sunset"];
async function loadScenarioGameData(){
 scenarioGameData.ready=false;scenarioGameData.error=false;scenarioGameData.maps=[];scenarioGameData.agents=[];
 try{
  const [mr,ar,cr]=await Promise.all([fetch("https://valorant-api.com/v1/maps?language=en-US",{cache:"no-store"}),fetch("https://valorant-api.com/v1/agents?isPlayableCharacter=true&language="+(lang==="tr"?"tr-TR":"en-US"),{cache:"no-store"}),fetch("https://raw.githubusercontent.com/Shafin-A/ValoMapper/main/valo-mapper/src/lib/consts/data/map-callouts.json",{cache:"no-store"})]);
  if(!mr.ok||!ar.ok||!cr.ok)throw new Error("VALORANT map/agent data request failed");
  const [md,ad,cd]=await Promise.all([mr.json(),ar.json(),cr.json()]);
  const slug=name=>String(name||"").toLowerCase().replace(/[^a-z0-9]+/g,"");
  scenarioGameData.maps=(md.data||[]).filter(m=>m.uuid&&m.mapUrl).map(m=>{
   const key=slug(m.displayName),layout=cd[key]||{};
   const callouts=(layout.callouts||m.callouts||[]).filter(c=>c.location).map(c=>{
    const region=c.superRegionName?c.superRegionName+" "+c.regionName:c.regionName;
    return {...c,regionName:region};
   });
   return {...m,...layout,callouts};
  }).filter(m=>m.callouts.length).sort((x,y)=>x.displayName.localeCompare(y.displayName));
  scenarioGameData.agents=(ad.data||[]).filter(a=>a.isPlayableCharacter);
  if(!scenarioGameData.maps.length||!scenarioGameData.agents.length)throw new Error("Incomplete game data");
  scenarioGameData.language=lang==="tr"?"tr-TR":"en-US";scenarioGameData.ready=true;
 }catch(error){scenarioGameData.error=true;console.warn("Scenario Exam game data:",error);}
}
loadScenarioGameData();
function scenarioMapImage(mapData){return mapData?.uuid?"valorant-callout-board":"";}
function localizeScenarioCallout(name){
 if(!name||lang!=="tr")return name||"";
 const labels={"Attacker Side Spawn":"Saldıran Taraf Başlangıcı","Defender Side Spawn":"Savunan Taraf Başlangıcı","A Lobby":"A Lobi","B Lobby":"B Lobi","C Lobby":"C Lobi","A Site":"A Bölgesi","B Site":"B Bölgesi","C Site":"C Bölgesi","Mid":"Orta","Mid Courtyard":"Orta Avlu","Mid Top":"Orta Üst","Mid Bottom":"Orta Alt","A Main":"A Ana Giriş","B Main":"B Ana Giriş","C Main":"C Ana Giriş","A Long":"A Uzun","B Long":"B Uzun","C Long":"C Uzun","A Short":"A Kısa","B Short":"B Kısa","C Short":"C Kısa","Defender Spawn":"Savunan Başlangıcı","Attacker Spawn":"Saldıran Başlangıcı"};
 return labels[name]||name.replace(/Attacker Side Spawn/gi,"Saldıran Taraf Başlangıcı").replace(/Defender Side Spawn/gi,"Savunan Taraf Başlangıcı").replace(/\\bMid\\b/gi,"Orta").replace(/\\bSite\\b/gi,"Bölge").replace(/\\bMain\\b/gi,"Ana Giriş").replace(/\\bSpawn\\b/gi,"Başlangıç").replace(/\\bLobby\\b/gi,"Lobi");
}
const scenarioQuestionHistoryKey="keyflow_scenario_question_history_v3";
const scenarioQuestionVariants=[
 {tr:"Rakiplerden biri son görüldü; diğerlerinin yeri kesin değil. Önce doğrulanmış bilgiyi kullan.",en:"One enemy was last seen; the others are not confirmed. Base your call on verified information.",mode:0},
 {tr:"Takım arkadaşın senden kısa bir mesafede ve trade edebilir. Tek başına açılma.",en:"Your teammate is close enough to trade you. Do not take an isolated fight.",mode:1},
 {tr:"Savunmacıların alan yeteneği hâlâ hazır. Aynı dar geçide birlikte yığılmayın.",en:"The defenders still have area utility. Do not stack together in the same choke.",mode:2},
 {tr:"Round süresi azalıyor. Bilgi için uzun süre beklemek yerine güvenli bir karar penceresi oluştur.",en:"The round timer is low. Create a safe decision window instead of waiting too long for info.",mode:3},
 {tr:"Bir yeteneğini önceki temasta kullandın. Kalan yetenekleri tek hamlede tüketme.",en:"You spent one ability in the last contact. Do not dump all remaining utility at once.",mode:4},
 {tr:"Rakip rotasyon yapabilir; mevcut alanı tamamen bırakmadan ikinci rotayı kontrol et.",en:"The enemy may rotate. Check the second route without giving up all current map control.",mode:5},
 {tr:"Takımında oyuncu sayısı dezavantajı var. Düelloları mümkün olduğunca tek tek karşıla.",en:"Your team is outnumbered. Try to isolate fights instead of taking simultaneous duels.",mode:6},
 {tr:"Spike ve round hedefi öncelikli. Skor kovalamak için hedef alanından uzaklaşma.",en:"The spike and round objective come first. Do not leave the objective just to chase a kill.",mode:7},
 {tr:"Rakip aynı rotayı tekrar deneyebilir ama bu kesin değil. Tek bir tahmine göre pozisyon bozma.",en:"The enemy may repeat the route, but it is not certain. Do not rotate on a single guess.",mode:8},
 {tr:"Takım arkadaşının görüş hattını kapatma. Yetenek kullanımını onun çıkış zamanına eşleştir.",en:"Do not block your teammate's sightline. Time your utility with their swing.",mode:9},
 {tr:"İlk temas sonrası konumun açığa çıktı. Aynı açıdan tekrar çıkmak yerine pozisyon değiştir.",en:"Your position was revealed after first contact. Reposition instead of repeating the same peek.",mode:10},
 {tr:"Rakiplerin bir alan yeteneği daha var. İlk temasta bütün savunma araçlarını harcama.",en:"The enemy still has area utility. Do not spend every defensive tool on first contact.",mode:11}
];
function readScenarioQuestionHistory(){try{return JSON.parse(localStorage.getItem(scenarioQuestionHistoryKey)||"[]")}catch{return[]}}
function buildScenarioOptions(base,mode){
 const trAbility=(base.abilities||[]).join(" ve ")||"hazır yeteneğini";
 const enAbility=(base.abilities||[]).join(" and ")||"available utility";
 const site=base.site||"A",agent=base.agent||"ajan";
 const pool=[
  [
   ["Bilgi gelmeden tek başına dar açıya çık; rakiplerin tuttuğu hattı kontrol etmeye çalış.","Swing a tight angle alone before info arrives; try to clear the line the enemies are holding.","Doğrulanmamış bilgiyle yalnız çıkmak, rakibe kolay bir ilk düello verir.","Taking a solo fight without confirmed info gives the enemy an easy opening duel.",false],
   ["Tüm yeteneklerini aynı anda kullan; rakiplerin yerini bilmeden alanı zorla.","Spend every ability at once; force the area before confirming enemy positions.","Yeteneklerin aynı anda biter ve sonraki temasta cevabın kalmaz.","Your utility is gone together, leaving no answer for the next contact.",false],
   ["Takıma son görülen konumu bildir; bir yeteneği bilgi için kullanıp sonucu görmeden ilerleme.","Call the last known position; use one ability for info and wait for its result before moving.","Bilgiyi doğrular, takımınla trade mesafesinde kalır ve sonraki hamle için kaynak saklarsın.","You verify info, stay tradeable and preserve utility for the next move.",true],
   ["Rakibin olduğu düşünülen alanı tamamen bırak; takımınla bağlantıyı kopar.","Abandon the suspected enemy area completely and break contact with your team.","Kontrol ettiğin alanı bedelsiz verip takımınla birlikte hareket etme fırsatını kaybedersin.","You concede space for free and lose the chance to play with your team.",false]
  ],
  [
   ["Takım arkadaşın yaklaşmadan öne çık; düşersen sonradan trade etmesini bekle.","Swing before your teammate arrives and expect them to trade you afterward.","Trade mesafesi oluşmadan çıkarsan takım arkadaşın karşılık veremeden düşebilirsin.","If you swing before trade range, you may die before your teammate can respond.",false],
   ["İki oyuncu aynı açıyı tutsun; tek bir yetenekle ikinizin de görüşü kapanabilir.","Have both players hold the same angle; one utility can block both of your views.","Aynı hatta yığılmak çapraz ateşi kaldırır ve ikinizi aynı yeteneğe açık bırakır.","Stacking one lane removes crossfire and exposes both players to the same utility.",false],
   ["Konumunu bildir; takım arkadaşınla farklı açılardan çıkıp birbirinizi trade edebileceğiniz mesafeyi koru.","Call your position; swing from separate angles while staying close enough to trade each other.","Farklı açılar rakibin nişanını böler ve trade ihtimalini korur.","Separate angles split enemy attention while preserving the trade.",true],
   ["Takım arkadaşından uzaklaşıp rakibi tek başına kovala; alanı kendi başına temizle.","Move away from your teammate and chase the enemy alone to clear the area yourself.","Takım desteğini kaybedersin ve rakip seni izole edebilir.","You lose team support and let the enemy isolate you.",false]
  ],
  [
   ["Dar geçide arka arkaya gir; rakibin alan yeteneği ikinizi de durdurabilir.","Enter the choke one after another; enemy area utility can stop both of you.","Aynı geçide yığılmak rakibin alan yeteneğine kolay değer kazandırır.","Stacking the choke gives enemy area utility easy value.",false],
   ["Önce alan yeteneğini tetiklet; etki bittikten sonra takımınla ikinci hamleyi yap.","Bait out the area utility first; make the next move with your team after it expires.","Rakibin güçlü alan kontrolünü boşa çıkarmadan aynı rotaya girmek risklidir.","Pushing the same route before drawing out area control is risky.",true],
   ["Tüm yetenekleri girişten önce kullan; rakip geri çekilirse yeniden kaynak kalmaz.","Use all utility before entry; if enemies fall back, you have nothing left.","Rakip geri çekilirse alanı tutmak veya tekrar girmek için kaynağın kalmaz.","If enemies fall back, you have no utility left to hold or re-enter.",false],
   ["Takımınla bağlantıyı kesip başka rotaya tek başına dön; baskıyı tamamen bırak.","Break from your team and rotate alone; abandon the pressure entirely.","Tek başına rotasyon takımının baskısını azaltır ve trade desteğini yok eder.","A solo rotation weakens team pressure and removes trade support.",false]
  ],
  [
   ["Bilgi yeteneğini rastgele kullanıp uzun süre bekle; süreyi hesaba katma.","Use info utility randomly and wait too long; ignore the timer.","Rastgele bilgi ve gecikme, kalan süreyi tüketirken karar kalitesini artırmaz.","Random info and delay consume time without improving the decision.",false],
   ["Güvenli bir açıdan kısa bilgi al; hemen ardından takımınla aynı zamanlamada alanı ilerlet.","Take quick info from a safe angle, then move into the area on your team's timing.","Kısa bilgi penceresi oluşturur ve süreyi kaybetmeden birlikte hareket etmeni sağlar.","A short info window lets you move together without wasting the timer.",true],
   ["Süre az diye tek başına koş; takımın yetişemese de ilk teması zorla.","Rush alone because time is low; force contact even if your team cannot follow.","Zaman baskısı desteksiz düelloyu doğru yapmaz; takımın trade edemez.","Time pressure does not make an unsupported duel correct; your team cannot trade.",false],
   ["Hedef alanından uzaklaş ve rakipleri aramaya başla; süreyi düelloya harca.","Leave the objective and hunt enemies; spend the remaining time looking for duels.","Round hedefinden uzaklaşmak süreyi ve kazanma koşulunu riske atar.","Leaving the objective risks both the timer and the win condition.",false]
  ],
  [
   ["Kalan yeteneklerinin hepsini ilk gördüğün rakibe at; sonraki teması düşünme.","Use every remaining ability on the first enemy you see; ignore the next contact.","İlk temastan sonra kaynak kalmaz ve rakip yeniden baskı kurabilir.","You have no resources after first contact and the enemy can pressure again.",false],
   ["Kalan yeteneklerden birini gerçek girişe sakla; diğerini takımın bilgi veya alan ihtiyacına göre kullan.","Save one remaining ability for the actual hit; use the other for your team's info or space need.","Yetenekleri farklı zamanlarda kullanmak hem bilgi hem de sonraki temas için seçenek bırakır.","Staggering utility preserves both information and an answer for the next contact.",true],
   ["Yeteneklerini kullanmadan geri çekil; kontrol ettiğin alanı tamamen rakibe bırak.","Retreat without using utility; give the enemy all the space you control.","Hiç kaynak kullanmadan alanı bırakmak rakibe bedava ilerleme sağlar.","Giving up space without using any utility grants the enemy free progress.",false],
   ["Takımın hazır değilken yetenekleri kullanıp tek başına öne çık; eş zamanlılığı önemseme.","Use utility and swing alone before your team is ready; ignore timing.","Takımın takip edemezse yetenek baskısı boşa gider ve trade alamazsın.","If your team cannot follow, the utility is wasted and you cannot be traded.",false]
  ],
  [
   ["Mevcut alanı tamamen bırakıp rotasyon yap; ikinci rotayı kontrol etmeden varsayımda bulun.","Give up all current space and rotate; make the call without checking the second route.","Doğrulanmamış rotasyon takımın kontrolünü ve pozisyonunu kaybettirir.","An unverified rotation costs your team its control and position.",false],
   ["Bir oyuncu mevcut hattı tutsun; sen güvenli bilgiyle rotasyonu doğrula ve sonra birlikte karar verin.","Keep one player on the current lane; verify the rotation safely, then decide together.","Mevcut alanı korurken rotasyonu kontrol eder, yanlış rotasyona düşmezsiniz.","You check the rotation without surrendering current control or over-rotating.",true],
   ["Herkes aynı anda rotasyona çıksın; savunulan alanı boş bırakın.","Rotate everyone at once and leave the defended area empty.","Rakip fake yapıyorsa boş alanı bedelsiz alır.","If the enemy is faking, they take the empty area for free.",false],
   ["Hiç bilgi almadan aynı pozisyonda kal; olası ikinci rotayı yok say.","Stay in the same position without gathering info; ignore the possible second route.","İkinci rotayı tamamen yok saymak takımını geç tepkiye zorlar.","Ignoring the second route entirely forces a late team response.",false]
  ],
  [
   ["Rakipleri aynı anda karşılayacak açık bir açıya çık; 2v3'te hepsini tek başına durdur.","Take an open angle against all enemies at once; try to stop them alone in a 2v3.","Birden fazla açıya aynı anda maruz kalırsın ve trade şansını kaybedersin.","You expose yourself to multiple angles and lose the chance to trade.",false],
   ["Güvenli geri çekilme hattı bırak; takım arkadaşınla çapraz ateş kurup rakipleri tek tek karşıla.","Keep an escape route; set a crossfire with your teammate and face enemies one at a time.","Sayı dezavantajını daraltır, trade ve yeniden pozisyon alma şansı sağlar.","It narrows the numbers disadvantage and preserves trades and repositioning.",true],
   ["Takım arkadaşından ayrıl ve rakip spawn'ına ilerle; savunma alanını boşalt.","Split from your teammate and push toward enemy spawn; abandon the defensive area.","Takım arkadaşını yalnız bırakıp round hedefinden uzaklaşırsın.","You leave your teammate isolated and move away from the round objective.",false],
   ["Tüm yetenekleri aynı anda harca ve ilk pozisyonda kal; geri çekilme planı yapma.","Spend all utility at once and stay in the first position; make no fallback plan.","Yetenekler bittikten sonra aynı pozisyonda tahmin edilebilir kalırsın.","After utility is spent, you remain predictable in the same position.",false]
  ],
  [
   ["Spike'dan uzaklaş ve skor kovala; takımın hedefi tek başına tamamlasın.","Leave the spike and chase kills; let your team finish the objective alone.","Hedef alanından uzaklaşmak takımın spike kontrolünü ve zamanlamasını bozar.","Leaving the objective disrupts your team's spike control and timing.",false],
   ["Spike rotasını ve takım konumunu koru; rakibin görüşünü bir yetenekle bölüp birlikte ilerle.","Keep the spike route and team positions; split enemy vision with one ability and move together.","Round hedefini korurken rakibin görüşünü sınırlarsın ve takımınla trade edebilirsin.","You protect the objective, limit enemy vision and stay tradeable.",true],
   ["Spike'ı kontrolsüz bırakıp tek başına uzak rotaya git; rakiplerin yerini tahmin et.","Leave the spike unattended and take a distant solo route; guess enemy positions.","Spike kontrolünü bırakıp tahmine dayalı rota seçmek gereksiz risk yaratır.","Abandoning spike control for a guessed solo route adds unnecessary risk.",false],
   ["Bütün yetenekleri erkenden kullan; spike çevresindeki son temasa kaynak bırakma.","Spend all utility early; keep no resources for the final fight around spike.","Son temas için kaynak bırakmadığında rakip spike çevresinde rahat oynar.","Without utility for the final contact, the enemy can play around the spike freely.",false]
  ],
  [
   ["Tek bir ses duyduğun için bütün takımı rotasyona gönder; başka ihtimali değerlendirme.","Rotate the whole team based on one sound cue; ignore other possibilities.","Tek ses kesin bilgi değildir; toplu rotasyon diğer alanı boş bırakabilir.","One sound is not confirmation; a full rotation may leave the other area open.",false],
   ["Sesi takımına aktar; bir oyuncu mevcut alanı tutarken güvenli bilgiyle rotayı doğrula.","Share the sound; keep one player holding space while you verify the route safely.","Bilgiyi kullanır ama doğrulamadan tüm takımı yerinden oynatmazsın.","You use the cue without moving the whole team before confirmation.",true],
   ["Sesi yok say ve aynı açıya tekrar çık; rakibin rotasını kontrol etme.","Ignore the sound and repeek the same angle; do not check the enemy route.","Bilgiyi yok saymak ve aynı açıyı tekrarlamak rakibe kolay karşılık verir.","Ignoring info and repeating the same peek gives the enemy an easy response.",false],
   ["Takım arkadaşlarından ayrılıp tek başına sesin geldiği noktaya koş.","Split from your teammates and run alone toward the sound.","Tek başına ses kaynağına gitmek rakibin kurduğu tuzağa düşürebilir.","Running alone toward the sound can walk into an enemy trap.",false]
  ],
  [
   ["Takım arkadaşının önüne yetenek at; onun görüşünü kapatıp tek başına çık.","Use utility in front of your teammate, blocking their view before swinging alone.","Takımının görüşünü kapatmak eş zamanlı çıkışı ve trade'i bozar.","Blocking your teammate's view ruins the coordinated swing and trade.",false],
   ["Yetenek yönünü ve zamanını önceden bildir; takım arkadaşın görüşü açıldığında birlikte çıkın.","Call the utility direction and timing; swing together when your teammate's view opens.","Yetenek ve çıkış aynı ana denk gelir; takımın görüşü kapanmadan baskı kurar.","Utility and swing are synchronized, creating pressure without blinding your teammate.",true],
   ["Yetenekleri takımın hazır olmadan kullan; etki geçince tek başına ilerle.","Use utility before your team is ready; move alone after it fades.","Etki penceresi takımın girişine denk gelmez ve takip desteği kaybolur.","The utility window misses your team's entry and follow-up support is lost.",false],
   ["Takım arkadaşının bulunduğu hattı bırak; iletişim kurmadan diğer tarafa dön.","Leave your teammate's lane and rotate elsewhere without communicating.","İletişimsiz ayrılmak takımın savunma ve trade düzenini bozar.","Leaving without a call breaks your team's defensive and trade structure.",false]
  ],
  [
   ["Aynı açıdan tekrar peek at; rakibin seni beklediğini hesaba katma.","Repeek the same angle; ignore that the enemy is already waiting for you.","Rakip ilk temas sonrası açını biliyor ve tekrar çıkışını cezalandırabilir.","The enemy knows your angle after first contact and can punish the repeek.",false],
   ["Kısa süre pozisyon değiştir; takımına bilgi verip farklı açıdan trade edilebilir şekilde dön.","Reposition briefly; update your team and return from a different tradeable angle.","Pozisyonunu tahmin edilmez kılar ve takım desteğini korursun.","You become less predictable while keeping team support.",true],
   ["Geri çekilirken takımından tamamen kop; rakipleri tek başına kovala.","Disengage away from your team and chase the enemies alone.","Takımdan kopmak trade desteğini kaldırır ve gereksiz düello yaratır.","Leaving your team removes trade support and creates an unnecessary duel.",false],
   ["Yeteneklerin hazır olsa da hiçbirini kullanma; aynı noktada bekle.","Keep holding the same spot without using utility, even when it is ready.","Aynı noktada kalmak rakibe konumunu ve zamanlamanı tekrar verir.","Staying still gives the enemy your position and timing again.",false]
  ],
  [
   ["İlk temasta bütün savunma yeteneklerini kullan; sonraki girişe hiçbir şey bırakma.","Spend every defensive ability on first contact; save nothing for the next hit.","Rakip geri çekilip tekrar girdiğinde savunma aracın kalmaz.","If the enemy resets and hits again, you have no defensive utility left.",false],
   ["İlk teması takımınla karşıla; bir yeteneği geciktirmeye, diğerini ikinci girişe saklamaya çalış.","Handle first contact with your team; use one tool to delay and save another for the re-hit.","Rakibin ilk baskısını yavaşlatırken ikinci hamleye de cevap bırakır.","You slow the first pressure while preserving an answer for the second hit.",true],
   ["Alanı hemen terk et ve takım arkadaşına haber vermeden rotasyon yap.","Abandon the area immediately and rotate without telling your teammate.","Takım arkadaşını bilgisiz bırakıp rakibe alanı bedelsiz verirsin.","You leave your teammate uninformed and concede space for free.",false],
   ["Rakibin alan yeteneği hazırken aynı dar noktada bekle; çıkış planı yapma.","Hold the same choke while enemy area utility is ready; make no exit plan.","Rakibin alan yeteneği seni tek noktada kolayca cezalandırabilir.","Enemy area utility can punish you easily while you hold one fixed choke.",false]
  ]
 ];
 const rows=pool[mode%pool.length].map((x,i)=>({tr:x[0],en:x[1],why:{tr:x[2],en:x[3]},correct:x[4]}));
 const correctIndex=rows.findIndex(x=>x.correct);
 // Keep agent/ability context in the scenario itself, never append it only to the correct option.
 const rotation=(mode*3+base.map.length)%4;
 const ordered=rows.map((x,i)=>({option:{tr:x.tr,en:x.en,why:x.why},isCorrect:x.correct})).sort((x,y)=>0);
 const rotated=ordered.slice(rotation).concat(ordered.slice(0,rotation));
 return {opts:rotated.map(x=>x.option),correct:rotated.findIndex(x=>x.isCorrect)};
}
function balanceScenarioOptionLengths(options){
 const tails={
  tr:[" Takımınla iletişimi koru."," Süreyi ve spike'ı izle."," Güvenli çıkışı açık tut."," Rakibin cevabını bekle."," Bilgiyi takımına aktar."," Pozisyonunu tekrar değerlendir."],
  en:[" Keep team comms active."," Track the timer and spike."," Keep a safe exit open."," Watch for the enemy response."," Share the info with your team."," Reassess your position."]
 };
 for(const language of ["tr","en"]){
  const values=options.map(option=>String(option[language]||option.en||""));
  const target=Math.max(...values.map(value=>value.length))+18;
  options.forEach((option,index)=>{
   let value=String(option[language]||option.en||"");
   let attempt=0;
   while(value.length<target-5&&attempt<8){
    const tail=tails[language][(index+attempt*2)%tails[language].length];
    if(value.length+tail.length>target+5){attempt++;continue;}
    value+=tail;attempt++;
   }
   option[language]=value;
  });
 }
 return options;
}
function makeScenarioQuestion(base,variantIndex){
 const item={...base,opts:base.opts.map(o=>({...o})),variantIndex,questionId:base.map+"::"+variantIndex};
 const twist=scenarioQuestionVariants[variantIndex%scenarioQuestionVariants.length];
 if(variantIndex>0){
  item.desc={...base.desc,tr:base.desc.tr+" "+twist.tr,en:base.desc.en+" "+twist.en};
 }
 const generated=buildScenarioOptions(base,twist.mode);
 item.opts=balanceScenarioOptionLengths(generated.opts);item.correct=generated.correct;
 return item;
}
function makeAscentScenario(base){
 // Accept both the authored tuple format and object-shaped choices so one
 // malformed/older scenario cannot crash the entire exam.
 const rawChoices=Array.isArray(base?.choices)?base.choices:[];
 const normalizedChoices=rawChoices.map(choice=>{
  if(Array.isArray(choice)) return choice;
  if(choice&&typeof choice==="object") return [
   choice.tr||choice.textTr||choice.text?.tr||"",
   choice.en||choice.textEn||choice.text?.en||"",
   choice.whyTr||choice.why?.tr||"",
   choice.whyEn||choice.why?.en||""
  ];
  return ["","","",""];
 }).filter(choice=>choice[0]||choice[1]);
 if(normalizedChoices.length!==4||!Number.isInteger(base.correct)||base.correct<0||base.correct>=normalizedChoices.length){
  console.warn("Skipping invalid Ascent scenario:",base?.id||"unknown");
  return null;
 }
 base={...base,choices:normalizedChoices};
 const order=base.choices.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 const opts=order.map(i=>({
  tr:base.choices[i][0],en:base.choices[i][1],
  why:{
   tr:base.choices[i][2]||"Bu kararın sonucu, takımın konumu ve round hedefiyle birlikte değerlendirilmelidir.",
   en:base.choices[i][3]||"Evaluate this decision against your team's positions and the round objective."
  }
 }));
 const correct=order.indexOf(base.correct);
 const description=base.desc[lang==="tr"?0:1]||base.desc[1];
 const planted=/spike.{0,30}(planted|plant(ed)?|kurulu|kuruldu)|(?:planted|kurulu|kuruldu).{0,30}spike/i.test(description+" "+base.round);
 const dropped=/spike.{0,35}(down|yerde|dropped)|(?:down|yerde|dropped).{0,35}spike/i.test(description);
 const carrierText=description+" "+base.round;
 const carrierMatch=carrierText.match(/(?:spike (?:is )?(?:with|on) |spike sende|spike taşıyan(?: oyuncu)?[: ]+)([A-Z][a-z]+)/i);
 const selfCarries=/spike sende|you (?:have|carry) the spike|with the spike/i.test(carrierText);
 const teammateCarries=/spike takım arkadaşında|your teammate has the spike|teammate carries the spike/i.test(carrierText);
 return {
  map:"Ascent",agent:base.agent,role:base.role,abilities:base.abilities,site:base.site,round:base.round,
  title:{tr:base.title[0],en:base.title[1]},desc:{tr:base.desc[0],en:base.desc[1]},
  opts,correct,questionId:base.id,scenarioKey:base.id,variantIndex:0,
  mapPoints:base.mapPoints||{},
  spikeState:planted?"planted":dropped?"dropped":"carried",
  spikeSite:planted?base.site:null,
  spikeCarrier:carrierMatch?.[1]||(selfCarries?(lang==="tr"?"Sen":base.agent):teammateCarries?(lang==="tr"?"Takım arkadaşı":"Teammate"):(lang==="tr"?"Belirtilmemiş":"Not specified")),
  spikeLocation:dropped?(String(description).match(/A Main|B Main|Mid|Market|Tree|Heaven|Generator|Boathouse/i)||[])[0]||null:null
 };
}
function nextUniqueScenario(){
 const bank=Array.isArray(window.ASCENT_SCENARIOS)?window.ASCENT_SCENARIOS:[];
 if(bank.length){
  const history=readScenarioQuestionHistory();
  const candidates=bank.filter(q=>!history.includes(q.id));
  if(!candidates.length){localStorage.setItem(scenarioQuestionHistoryKey,"[]");return nextUniqueScenario();}
  const pick=candidates[Math.floor(Math.random()*candidates.length)];
  history.push(pick.id);
  localStorage.setItem(scenarioQuestionHistoryKey,JSON.stringify(history.slice(-1000)));
  return makeAscentScenario(pick);
 }
 const history=readScenarioQuestionHistory();
 const candidates=[];
 for(const base of scenarioBank)for(let v=0;v<scenarioQuestionVariants.length;v++){
  const id=base.map+"::"+v;
  if(!history.includes(id))candidates.push({base,variantIndex:v,id});
 }
 if(!candidates.length){localStorage.setItem(scenarioQuestionHistoryKey,"[]");return nextUniqueScenario();}
 const pick=candidates[Math.floor(Math.random()*candidates.length)];
 history.push(pick.id);
 localStorage.setItem(scenarioQuestionHistoryKey,JSON.stringify(history.slice(-1000)));
 return makeScenarioQuestion(pick.base,pick.variantIndex);
}

function drawAscentHandDrawnMap(item){
 const trMode=lang==="tr";
 const d=String(item.site||"A").toUpperCase()==="B"?{player:[665,575],ally:[590,520],ally2:[735,520],enemy:[815,430],enemy2:[505,300],enemy3:[400,430],spike:[720,490],skill:[580,390]}:String(item.site||"A").toUpperCase()==="MID"?{player:[500,390],ally:[430,450],ally2:[570,440],enemy:[590,260],enemy2:[300,290],enemy3:[770,570],spike:[520,520],skill:[470,310]}:{player:[315,565],ally:[385,520],ally2:[250,470],enemy:[185,360],enemy2:[600,300],enemy3:[750,520],spike:[260,420],skill:[410,380]};
 const p={...d,...(item.mapPoints||{})};
 const marker=(q,type,label)=>'<g class="ascent-marker '+type+'" transform="translate('+q[0]+' '+q[1]+')"><circle r="17"/><text y="4" text-anchor="middle">'+label+'</text></g>';
 const zone=(x,y,w,h,label,sub="")=>'<g><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="13" class="ascent-zone"/><text x="'+(x+w/2)+'" y="'+(y+h/2-2)+'" class="ascent-label" text-anchor="middle">'+label+'</text>'+(sub?'<text x="'+(x+w/2)+'" y="'+(y+h/2+16)+'" class="ascent-sub" text-anchor="middle">'+sub+'</text>':"")+'</g>';
 const svg='<svg class="ascent-hand-map" viewBox="0 0 1000 760" role="img" aria-label="Original Ascent tactical schematic"><defs><pattern id="ascentGrid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#294052" stroke-width="1" opacity=".35"/></pattern></defs><rect width="1000" height="760" rx="20" fill="#0b1724"/><rect width="1000" height="760" rx="20" fill="url(#ascentGrid)"/><g class="ascent-paths"><path d="M110 610L250 610L330 540L430 540L500 450L500 350L420 270L320 270L250 350L160 350L110 420Z"/><path d="M500 450L610 450L700 520L850 520L900 430L850 330L730 330L650 260L560 260L500 350Z"/><path d="M420 270L500 350L560 260L540 160L460 120L380 160Z"/></g>'+zone(70,570,170,105,"ATTACKER SPAWN")+zone(400,75,200,95,"DEFENDER SPAWN")+zone(275,465,150,105,"A MAIN")+zone(180,310,150,95,"A SITE","GENERATOR · DICE")+zone(395,315,205,110,"MID","TOP MID · CATWALK")+zone(650,450,160,105,"B SITE","BOATHOUSE · SWITCH")+zone(755,290,165,95,"B MAIN","MARKET")+zone(365,175,120,72,"TREE")+'<g class="ascent-doors"><path d="M330 355L395 355M600 365L650 365M425 465L500 465M480 270L480 315M740 450L740 420"/></g><g class="ascent-site-badges"><text x="255" y="298">A</text><text x="730" y="438">B</text></g>'+marker(p.player,"self","YOU")+marker(p.ally,"ally","A1")+marker(p.ally2,"ally","A2")+marker(p.enemy,"enemy","E1")+marker(p.enemy2,"enemy","E2")+marker(p.enemy3,"enemy","E3")+'<g class="ascent-spike" transform="translate('+p.spike[0]+' '+p.spike[1]+')"><path d="M0 -15L14 0L0 15L-14 0Z"/><text y="4" text-anchor="middle">S</text></g><g class="ascent-utility" transform="translate('+p.skill[0]+' '+p.skill[1]+')"><circle r="14"/><text y="5" text-anchor="middle">✦</text></g><text x="24" y="32" class="ascent-watermark">KEYFLOW COACH · ASCENT TACTICAL SCHEMATIC</text></svg>';
 const legend='<div class="ascent-legend"><span><i></i>'+(trMode?"Sen":"You")+'</span><span><i class="ally"></i>'+(trMode?"Takım":"Teammate")+'</span><span><i class="enemy"></i>'+(trMode?"Rakip":"Enemy")+'</span><span><i class="spike"></i>Spike</span><span><i class="utility"></i>'+(trMode?"Yetenek":"Utility")+'</span></div>';
 return '<div class="scenario-map-wrap custom-map-wrap ascent-custom-wrap">'+svg+legend+'<div class="scenario-map-caption">'+(trMode?"Özgün taktik şeması · oyun içi minimap değildir":"Original tactical schematic · not an in-game minimap")+'</div></div>';
}
function drawScenarioMap(item,mapData){
 // Use the real top-down VALORANT minimap and map-data callout coordinates for every map.
 if(!mapData?.uuid)return '<div class="scenario-placeholder">'+(lang==="tr"?"Harita yüklenemedi":"Map unavailable")+'</div>';
 const mapId=String(mapData.displayName||item.map).toLowerCase();
 const safeMapId=({abyss:"abyss",ascent:"ascent",bind:"bind",breeze:"breeze",corrode:"corrode",fracture:"fracture",haven:"haven",icebox:"icebox",lotus:"lotus",pearl:"pearl",split:"split",summit:"summit",sunset:"sunset"})[mapId]||"ascent";
 const imageUrl="https://raw.githubusercontent.com/Shafin-A/ValoMapper/main/valo-mapper/public/maps/minimaps/"+safeMapId+".webp";
 const callouts=(mapData.callouts||[]).filter(c=>c.location&&c.regionName);
 const transform=loc=>{
  const nx=Number(loc.y)*Number(mapData.xMultiplier)+Number(mapData.xScalarToAdd);
  const ny=Number(loc.x)*Number(mapData.yMultiplier)+Number(mapData.yScalarToAdd);
  if(!Number.isFinite(nx)||!Number.isFinite(ny))return null;
  let x=(nx-.5)*1000+500,y=(ny-.5)*1000+500;
  const rot=(Number(mapData.rotation)||0)*Math.PI/180,dx=x-500,dy=y-500;
  x=500+dx*Math.cos(rot)-dy*Math.sin(rot);y=500+dx*Math.sin(rot)+dy*Math.cos(rot);
  return {x:Math.max(25,Math.min(975,x)),y:Math.max(25,Math.min(975,y))};
 };
 const site=String(item.site||"A").toUpperCase();
 const siteCalls=callouts.filter(c=>String(c.regionName).toUpperCase().startsWith(site+" ")||String(c.superRegionName||"").toUpperCase()===site);
 const pool=siteCalls.length?siteCalls:callouts;
 const findCallout=name=>callouts.find(c=>String(c.regionName).toLowerCase()===String(name||"").toLowerCase());
 const used=new Set();
 const choose=(preferred,fallbackIndex)=>{
  let c=findCallout(preferred);
  if(c&&!used.has(c.regionName)){used.add(c.regionName);return c}
  c=pool.find(x=>!used.has(x.regionName))||callouts.find(x=>!used.has(x.regionName))||pool[fallbackIndex%Math.max(1,pool.length)];
  if(c)used.add(c.regionName);
  return c;
 };
 const positions=[
  {call:choose(item.playerCallout,0),kind:"player",label:lang==="tr"?"SEN":"YOU"},
  {call:choose(item.teammateCallout,1),kind:"ally",label:lang==="tr"?"TAKIM":"ALLY 1"},
  {call:choose(item.secondTeammateCallout,2),kind:"ally",label:lang==="tr"?"TAKIM":"ALLY 2"},
  {call:choose(item.enemyCallout,3),kind:"enemy",label:lang==="tr"?"RAKİP":"ENEMY 1"},
  {call:choose(item.secondEnemyCallout,4),kind:"enemy",label:lang==="tr"?"RAKİP":"ENEMY 2"},
  {call:choose(item.thirdEnemyCallout,5),kind:"enemy",label:lang==="tr"?"RAKİP":"ENEMY 3"}
 ].filter(x=>x.call);
 const agentByName=name=>scenarioGameData.agents.find(a=>a.displayName.toLowerCase()===String(name||"").toLowerCase());
 const playerAgent=agentByName(item.agent);
 const enemyNames=[item.enemyAgent,item.secondEnemyAgent].filter(Boolean);
 const enemyAgents=enemyNames.map(agentByName).filter(Boolean);
 const fallbackAgents=scenarioGameData.agents.filter(a=>a.uuid!==playerAgent?.uuid);
 let enemyIndex=0,allyIndex=0;
 const esc=v=>String(v||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
 const agentMarker=(entry)=>{
  const p=transform(entry.call.location);if(!p)return "";
  let a=entry.kind==="player"?playerAgent:entry.kind==="enemy"?(enemyAgents[enemyIndex++]||fallbackAgents[(enemyIndex+2)%Math.max(1,fallbackAgents.length)]):(scenarioGameData.agents.find(x=>x.role?.displayName==="Sentinel")||fallbackAgents[(allyIndex++)%Math.max(1,fallbackAgents.length)]);
  const friendly=entry.kind!=="enemy",name=entry.kind==="player"?(playerAgent?.displayName||item.agent):(a?.displayName||(friendly?"Ally":"Enemy"));
  const fill=entry.kind==="enemy"?"hostile":entry.kind==="player"?"self":"friendly";
  return '<g class="map-agent-marker '+fill+'" transform="translate('+p.x+' '+p.y+')"><circle r="'+(entry.kind==="player"?36:29)+'" class="map-agent-ring"/><image href="'+esc(a?.displayIcon||a?.fullPortrait||"")+'" x="-25" y="-25" width="50" height="50" preserveAspectRatio="xMidYMid slice"/><text y="48" text-anchor="middle">'+esc(name)+'</text></g>';
 };
 const spikeCall=choose(item.spikeCallout,6)||pool[0];
 const spikePoint=spikeCall?transform(spikeCall.location):null;
 const ability=playerAgent?.abilities?.find(a=>(item.abilities||[]).some(n=>a.displayName.toLowerCase().includes(String(n).toLowerCase())||String(n).toLowerCase().includes(a.displayName.toLowerCase())));
 const abilityCall=choose(item.abilityCallout,7)||positions[0]?.call;
 const abilityPoint=abilityCall?transform(abilityCall.location):null;
 const agentsSvg=positions.map(agentMarker).join("");
 const spikeSvg=spikePoint?'<g class="map-spike-marker" transform="translate('+spikePoint.x+' '+spikePoint.y+')"><circle r="20"/><text text-anchor="middle" y="7">S</text><text class="map-marker-label" text-anchor="middle" y="34">'+(lang==="tr"?"SPIKE":"SPIKE")+'</text></g>':"";
 const abilitySvg=abilityPoint&&ability?'<g class="map-ability-marker" transform="translate('+abilityPoint.x+' '+abilityPoint.y+')"><circle r="20"/><image href="'+esc(ability.displayIcon||"")+'" x="-16" y="-16" width="32" height="32"/><text text-anchor="middle" y="34">'+esc(ability.displayName)+'</text></g>':"";
 const overlay='<svg class="map-agent-overlay expanded-tactical-overlay" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-label="Tactical map">'+agentsSvg+spikeSvg+abilitySvg+'</svg>';
 const legend='<div class="scenario-map-legend expanded-map-legend"><span><i class="player-dot"></i>'+(lang==="tr"?"Sen":"You")+'</span><span><i class="ally-dot"></i>'+(lang==="tr"?"Takım arkadaşları":"Teammates")+'</span><span><i class="enemy-dot"></i>'+(lang==="tr"?"Rakip takım":"Enemies")+'</span><span><i class="spike-dot">S</i>Spike</span><span><i class="ability-dot">✦</i>'+(lang==="tr"?"Yetenek":"Ability")+'</span></div>';
 return '<div class="scenario-map-wrap custom-map-wrap"><div class="real-map-board valoplant-board"><img class="real-map-image" src="'+imageUrl+'" alt="'+esc(mapData.displayName)+' top-down minimap" loading="eager">'+overlay+'</div>'+legend+'</div>';
}

function renderScenarioAgent(agentName,abilityNames){
 const agent=scenarioGameData.agents.find(a=>a.displayName.toLowerCase()===String(agentName||"").toLowerCase());
 $("scenarioAgentInfo").innerHTML=agent?'<img src="'+(agent.displayIcon||agent.fullPortrait)+'" alt="'+agent.displayName+'"><div><strong>'+agent.displayName+'</strong><span>'+(agent.role?.displayName||"VALORANT AGENT")+'</span></div>':'<strong>'+agentName+'</strong>';
 const wanted=(abilityNames||[]).map(n=>String(n).toLowerCase());
 const abilities=(agent?.abilities||[]).filter(a=>a.displayName&&a.slot!=="Passive"&&wanted.some(n=>a.displayName.toLowerCase()===n||a.displayName.toLowerCase().includes(n)||n.includes(a.displayName.toLowerCase())));
 const statusText=(state)=>lang==="tr"?({ready:"HAZIR",held:"ELİNDE",used:"KULLANILDI"}[state]):({ready:"READY",held:"EQUIPPED",used:"USED"}[state]);
 $("scenarioAbilities").innerHTML=abilities.map((a,i)=>'<div class="scenario-ability replay-ability" data-ability-index="'+i+'">'+(a.displayIcon?'<img src="'+a.displayIcon+'" alt="">':"")+'<div><strong>'+a.displayName+'</strong><span>'+statusText("ready")+'</span></div></div>').join("");
 if(!abilities.length)$("scenarioAbilities").innerHTML='<div class="small">'+(lang==="tr"?"Yetenek bilgisi yüklenemedi.":"Ability data unavailable.")+'</div>';
}

function scenarioCalloutPoint(loc,mapData){
 if(!loc||!mapData)return null;
 const nx=Number(loc.y)*Number(mapData.xMultiplier)+Number(mapData.xScalarToAdd);
 const ny=Number(loc.x)*Number(mapData.yMultiplier)+Number(mapData.yScalarToAdd);
 if(!Number.isFinite(nx)||!Number.isFinite(ny))return null;
 let x=(nx-.5)*1000+500,y=(ny-.5)*1000+500;
 const rot=(Number(mapData.rotation)||0)*Math.PI/180,dx=x-500,dy=y-500;
 x=500+dx*Math.cos(rot)-dy*Math.sin(rot);y=500+dx*Math.sin(rot)+dy*Math.cos(rot);
 return {x:Math.max(20,Math.min(980,x)),y:Math.max(20,Math.min(980,y))};
}
function replayLabelSprite(THREE,text,color){
 const canvas=document.createElement("canvas");canvas.width=512;canvas.height=112;
 const ctx=canvas.getContext("2d");ctx.fillStyle="rgba(5,12,20,.88)";
 ctx.beginPath();ctx.roundRect(5,8,502,96,22);ctx.fill();
 ctx.strokeStyle=color;ctx.lineWidth=6;ctx.stroke();
 ctx.font="bold 38px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff";ctx.fillText(String(text).slice(0,23),256,57);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
 sprite.scale.set(3.2,.7,1);sprite.renderOrder=20;return sprite;
}
async function playScenario3DReplay(item,mapData){
 const host=$("scenarioVisual");
 if(window.__scenarioReplayCleanup){window.__scenarioReplayCleanup();window.__scenarioReplayCleanup=null;}
 if(!mapData?.uuid){
  host.innerHTML=drawScenarioMap(item,mapData);
  return;
 }
 host.innerHTML='<div class="scenario-replay-shell"><div class="scenario-replay-top"><span class="replay-live-dot"></span><strong>'+(lang==="tr"?"3D SENARYO TEKRARI":"3D SCENARIO REPLAY")+'</strong><span id="scenarioReplayClock">00:00</span></div><canvas id="scenario3DCanvas" aria-label="First-person 3D tactical replay"></canvas><div class="scenario-mini-map"><img id="scenarioMiniMapImage" alt=""><canvas id="scenarioMiniMapCanvas" width="220" height="220"></canvas></div><div class="scenario-replay-bottom"><span id="scenarioReplayState">'+(lang==="tr"?"Senaryo oynatılıyor":"Scenario playing")+'</span><div><button type="button" id="scenarioReplayPause">'+(lang==="tr"?"Duraklat":"Pause")+'</button><button type="button" id="scenarioReplaySkip">'+(lang==="tr"?"Soruyu göster":"Show question")+'</button><button type="button" id="scenarioReplayAgain" hidden>'+(lang==="tr"?"Tekrar oynat":"Replay")+'</button></div></div></div>';
 const canvas=$("scenario3DCanvas"),clock=$("scenarioReplayClock"),state=$("scenarioReplayState"),pauseBtn=$("scenarioReplayPause"),skipBtn=$("scenarioReplaySkip"),againBtn=$("scenarioReplayAgain");
 let THREE,renderer,raf=0,paused=false,done=false,elapsed=0,last=0,resolveDone;
 const duration=10;
 const finish=()=>{if(done)return;done=true;cancelAnimationFrame(raf);if(renderer)renderer.dispose();if(state)state.textContent=lang==="tr"?"Karar noktası — ne yapmalısın?":"Decision point — what should you do?";if(pauseBtn)pauseBtn.disabled=true;if(skipBtn)skipBtn.disabled=true;if(againBtn)againBtn.hidden=false;if(resolveDone)resolveDone();};
 const completion=new Promise(resolve=>resolveDone=resolve);
 try{
  THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  renderer.setSize(Math.max(320,host.clientWidth-24),Math.max(300,Math.min(500,host.clientWidth*.54)),false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x0b1420);scene.fog=new THREE.Fog(0x0b1420,24,48);
  const camera=new THREE.PerspectiveCamera(78,canvas.clientWidth/canvas.clientHeight,.05,120);
  camera.position.set(0,1.62,0);camera.lookAt(0,1.62,-8);
  const replayWeapon=new THREE.Group();
  const gunDark=new THREE.MeshStandardMaterial({color:0x171e29,metalness:.72,roughness:.32});
  const gunMetal=new THREE.MeshStandardMaterial({color:0x687b8d,metalness:.82,roughness:.28});
  const gunBody=new THREE.Mesh(new THREE.BoxGeometry(.2,.16,.52),gunDark);replayWeapon.add(gunBody);
  const gunBarrel=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.4,12),gunMetal);gunBarrel.rotation.x=Math.PI/2;gunBarrel.position.set(0,.02,-.39);replayWeapon.add(gunBarrel);
  const gunTop=new THREE.Mesh(new THREE.BoxGeometry(.13,.05,.28),gunMetal);gunTop.position.set(0,.12,-.16);replayWeapon.add(gunTop);
  const gunGrip=new THREE.Mesh(new THREE.BoxGeometry(.13,.27,.17),gunDark);gunGrip.position.set(0,-.18,.08);gunGrip.rotation.x=-.18;replayWeapon.add(gunGrip);
  replayWeapon.position.set(.34,-.3,-.68);camera.add(replayWeapon);scene.add(camera);
  const replayFlash=new THREE.Mesh(new THREE.SphereGeometry(.085,12,8),new THREE.MeshBasicMaterial({color:0xffd98a}));
  replayFlash.position.set(0,.02,-.68);replayFlash.visible=false;replayWeapon.add(replayFlash);
  scene.add(new THREE.HemisphereLight(0xdceeff,0x182333,2.2));
  const keyLight=new THREE.DirectionalLight(0xffffff,2.1);keyLight.position.set(-8,16,7);keyLight.castShadow=true;scene.add(keyLight);
  const mapImage="https://raw.githubusercontent.com/Shafin-A/ValoMapper/main/valo-mapper/public/maps/minimaps/"+String(mapData.displayName||item.map).toLowerCase()+".webp";
  $("scenarioMiniMapImage").src=mapImage;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:0x344354,roughness:1}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const wallMaterial=new THREE.MeshStandardMaterial({color:0x66798b,roughness:.9});
  const coverMaterial=new THREE.MeshStandardMaterial({color:0x394e61,roughness:.86});
  const addWall=(x,z,w,d,h=2.8,material=wallMaterial)=>{
   const wall=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
   wall.position.set(x,h/2,z);wall.castShadow=true;wall.receiveShadow=true;scene.add(wall);
  };
  // Geometric lanes, site pockets and cover blocks. The top-left minimap keeps the real map reference.
  addWall(0,-9.8,20,.4,3.4);addWall(0,9.8,20,.4,3.4);
  addWall(-9.8,0,.4,20,3.4);addWall(9.8,0,.4,20,3.4);
  addWall(-5.4,-5.2,.45,7.2);addWall(5.2,-5.2,.45,7.2);
  addWall(-5.4,5.1,.45,7.4);addWall(5.2,5.1,.45,7.4);
  addWall(0,-2.1,5.4,.38,2.6);addWall(0,2.2,5.4,.38,2.6);
  addWall(-2.8,0,.38,3.8,2.6);addWall(2.8,0,.38,3.8,2.6);
  const siteKey=String(item.site||"A").toUpperCase(),siteZ=siteKey==="B"?5:siteKey==="MID"?0:-5;
  addWall(-7,siteZ,2.2,.5,2.2,coverMaterial);addWall(7,siteZ,2.2,.5,2.2,coverMaterial);
  addWall(-7,siteZ-1.8,.5,2.1,2.2,coverMaterial);addWall(7,siteZ+1.8,.5,2.1,2.2,coverMaterial);
  for(let i=0;i<8;i++){
   const x=-7+(i%4)*4.65,z=-6+Math.floor(i/4)*12;
   const block=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.25,1.05),coverMaterial);
   block.position.set(x,.625,z);block.castShadow=true;block.receiveShadow=true;scene.add(block);
  }
  const gridHelper=new THREE.GridHelper(20,20,0x60758a,0x405467);gridHelper.position.y=.012;scene.add(gridHelper);
  const callouts=(mapData.callouts||[]).filter(c=>c.location&&c.regionName);
  const site=String(item.site||"A").toUpperCase();
  const preferred=callouts.filter(c=>String(c.regionName).toUpperCase().startsWith(site+" ")||String(c.superRegionName||"").toUpperCase()===site);
  const pool=preferred.length?preferred:callouts;
  const findCall=name=>callouts.find(c=>String(c.regionName).toLowerCase()===String(name||"").toLowerCase());
  const used=new Set();
  const choose=(name,i)=>{let c=findCall(name);if(!c||used.has(c.regionName))c=pool.find(x=>!used.has(x.regionName))||callouts.find(x=>!used.has(x.regionName))||pool[i%Math.max(1,pool.length)];if(c)used.add(c.regionName);return c;};
  const specs=[
   {kind:"player",call:choose(item.playerCallout,0),name:item.agent,tag:lang==="tr"?"SEN":"YOU",color:0x38bdf8},
   {kind:"ally",call:choose(item.teammateCallout,1),name:item.teammateAgent||"",tag:lang==="tr"?"TAKIM":"ALLY",color:0x36d399},
   {kind:"ally",call:choose(item.secondTeammateCallout,2),name:item.secondTeammateAgent||"",tag:lang==="tr"?"TAKIM":"ALLY",color:0x36d399},
   {kind:"enemy",call:choose(item.enemyCallout,3),name:item.enemyAgent||"",tag:lang==="tr"?"RAKİP":"ENEMY",color:0xfb536d},
   {kind:"enemy",call:choose(item.secondEnemyCallout,4),name:item.secondEnemyAgent||"",tag:lang==="tr"?"RAKİP":"ENEMY",color:0xfb536d},
   {kind:"enemy",call:choose(item.thirdEnemyCallout,5),name:item.thirdEnemyAgent||"",tag:lang==="tr"?"RAKİP":"ENEMY",color:0xfb536d}
  ].filter(x=>x.call);
  const agentList=scenarioGameData.agents||[];
  const knownNames=new Set([item.agent,item.teammateAgent,item.secondTeammateAgent,item.enemyAgent,item.secondEnemyAgent,item.thirdEnemyAgent].filter(Boolean));
  const unused=agentList.filter(a=>!knownNames.has(a.displayName));
  let fallbackIndex=0;
  const units=[];
  let playerUnit=null;
  for(let i=0;i<specs.length;i++){
   const spec=specs[i],p=scenarioCalloutPoint(spec.call.location,mapData);if(!p)continue;
   const fallback=unused[fallbackIndex++%Math.max(1,unused.length)];
   const agentName=spec.name||fallback?.displayName||(spec.kind==="enemy"?"Enemy":"Teammate");
   const agent=agentList.find(a=>a.displayName===agentName)||fallback;
   spec.name=agentName;
   const group=new THREE.Group();
   const teamMat=new THREE.MeshStandardMaterial({color:spec.color,roughness:.45,metalness:.12});
   const torso=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,1.35,10),teamMat);torso.position.y=.68;torso.castShadow=true;group.add(torso);
   const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:0xe5c6ad,roughness:.75}));head.position.y=1.48;head.castShadow=true;group.add(head);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.36,.035,8,32),new THREE.MeshBasicMaterial({color:spec.color}));ring.rotation.x=Math.PI/2;ring.position.y=.05;group.add(ring);
   const portrait=replayLabelSprite(THREE,(spec.kind==="player"?spec.tag+" · ":"")+agentName,"#"+spec.color.toString(16).padStart(6,"0"));
   portrait.position.set(0,2.05,0);group.add(portrait);
   const start=new THREE.Vector3((p.x/1000-.5)*19,0,(p.y/1000-.5)*19);
   const angle=(i*2.399),distance=1.1+(i%3)*.55;
   const target=start.clone().add(new THREE.Vector3(Math.cos(angle)*distance,0,Math.sin(angle)*distance));
   target.x=THREE.MathUtils.clamp(target.x,-9.2,9.2);target.z=THREE.MathUtils.clamp(target.z,-9.2,9.2);
   group.position.copy(start);scene.add(group);
   const trace=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1,8),new THREE.MeshBasicMaterial({color:spec.color,transparent:true,opacity:.35}));
   trace.rotation.x=Math.PI/2;trace.position.set((start.x+target.x)/2,.025,(start.z+target.z)/2);trace.scale.y=start.distanceTo(target);scene.add(trace);
   const unit={group,start,target,phase:i*.7,spec,agent};
   units.push(unit);if(spec.kind==="player")playerUnit=unit;
  }
  if(!playerUnit&&units.length)playerUnit=units[0];
  const miniCanvas=$("scenarioMiniMapCanvas"),miniCtx=miniCanvas.getContext("2d");
  const drawMiniMap=()=>{
   if(!miniCtx)return;
   miniCtx.clearRect(0,0,220,220);
   const img=$("scenarioMiniMapImage");
   if(img.complete&&img.naturalWidth)miniCtx.drawImage(img,0,0,220,220);
   specs.forEach(spec=>{
    const p=scenarioCalloutPoint(spec.call.location,mapData);if(!p)return;
    miniCtx.beginPath();miniCtx.arc(p.x/1000*220,p.y/1000*220,5,0,Math.PI*2);
    miniCtx.fillStyle=spec.kind==="enemy"?"#fb536d":spec.kind==="player"?"#38bdf8":"#36d399";miniCtx.fill();
    miniCtx.lineWidth=1.5;miniCtx.strokeStyle="#fff";miniCtx.stroke();
   });
   if(playerUnit){miniCtx.beginPath();miniCtx.arc((playerUnit.start.x/19+.5)*220,(playerUnit.start.z/19+.5)*220,7,0,Math.PI*2);miniCtx.strokeStyle="#fff";miniCtx.lineWidth=2;miniCtx.stroke();}
  };
  $("scenarioMiniMapImage").onload=drawMiniMap;
  drawMiniMap();
  const spike=new THREE.Group();
  const spikeBody=new THREE.Mesh(new THREE.BoxGeometry(.28,.38,.22),new THREE.MeshStandardMaterial({color:0xf5bf4b,emissive:0x6b3c05,emissiveIntensity:.45}));spikeBody.position.y=.22;spike.add(spikeBody);
  const spikeLabel=replayLabelSprite(THREE,"SPIKE","#f5bf4b");spikeLabel.position.y=1.05;spike.add(spikeLabel);
  const exactSite=(item.spikeSite||item.site||"").toUpperCase();
  const plantedCall=item.spikeState==="planted"?callouts.find(c=>String(c.regionName||"").toUpperCase()===exactSite+" SITE"||String(c.regionName||"").toUpperCase().startsWith(exactSite+" SITE")):null;
  const droppedCall=item.spikeState==="dropped"&&item.spikeLocation?callouts.find(c=>String(c.regionName||"").toLowerCase().includes(item.spikeLocation.toLowerCase())):null;
  const spikeCall=item.spikeState==="planted"?plantedCall:item.spikeState==="dropped"?droppedCall:null;
  const sp=spikeCall?scenarioCalloutPoint(spikeCall.location,mapData):null;
  if(sp){spike.position.set((sp.x/1000-.5)*19,.03,(sp.y/1000-.5)*19);scene.add(spike);}
  const spikeStatus=document.createElement("div");spikeStatus.className="scenario-spike-status";
  spikeStatus.textContent=item.spikeState==="planted"?(lang==="tr"?"SPIKE KURULU · "+exactSite+" SITE":"SPIKE PLANTED · "+exactSite+" SITE"):item.spikeState==="dropped"?(lang==="tr"?"SPIKE YERDE · "+(item.spikeLocation||"Konum bilinmiyor"):"SPIKE DOWN · "+(item.spikeLocation||"Location unknown")):(lang==="tr"?"SPIKE TAŞIYICISI: "+(item.spikeCarrier||"Belirtilmemiş"):"SPIKE CARRIER: "+(item.spikeCarrier||"Not specified"));
  host.querySelector(".scenario-replay-shell").appendChild(spikeStatus);
  const abilityCards=[...$("scenarioAbilities").querySelectorAll(".replay-ability")];
  const setAbilityState=(index,value)=>{
   const card=abilityCards[index];if(!card)return;
   const span=card.querySelector("span");if(!span)return;
   span.textContent=lang==="tr"?({ready:"HAZIR",held:"ELİNDE",used:"KULLANILDI"}[value]):({ready:"READY",held:"EQUIPPED",used:"USED"}[value]);
   card.dataset.state=value;
  };
  pauseBtn.onclick=()=>{paused=!paused;pauseBtn.textContent=paused?(lang==="tr"?"Devam et":"Resume"):(lang==="tr"?"Duraklat":"Pause");};
  skipBtn.onclick=finish;
  againBtn.onclick=()=>playScenario3DReplay(item,mapData);
  const resize=()=>{if(!renderer||done)return;const w=Math.max(320,host.clientWidth-24),h=Math.max(300,Math.min(500,host.clientWidth*.54));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  window.addEventListener("resize",resize);
  const cleanup=()=>{finish();window.removeEventListener("resize",resize);};
  window.__scenarioReplayCleanup=cleanup;
  const animate=now=>{
   if(done)return;
   raf=requestAnimationFrame(animate);
   if(!last)last=now;
   if(!paused){elapsed+=(now-last)/1000;}
   last=now;
   const t=Math.min(1,elapsed/duration),moveT=Math.max(0,Math.min(1,(t-.12)/.68));
   units.forEach((u,i)=>{
    const eased=moveT*moveT*(3-2*moveT);
    u.group.position.lerpVectors(u.start,u.target,eased);
    u.group.position.y=Math.abs(Math.sin(elapsed*3+u.phase))*.045;
    u.group.rotation.y=Math.atan2(u.target.x-u.start.x,u.target.z-u.start.z);
   });
   replayWeapon.position.y=-.3+Math.sin(elapsed*2.6)*.012;
   replayFlash.visible=elapsed>3.25&&elapsed<3.42;
   if(playerUnit){
    const tps=Math.min(1,Math.max(0,(elapsed-.2)/6.8));
    const eyeX=THREE.MathUtils.lerp(playerUnit.start.x,playerUnit.target.x,tps);
    const eyeZ=THREE.MathUtils.lerp(playerUnit.start.z,playerUnit.target.z,tps);
    camera.position.set(eyeX,1.62,eyeZ);
    const dx=playerUnit.target.x-playerUnit.start.x,dz=playerUnit.target.z-playerUnit.start.z;
    const length=Math.hypot(dx,dz)||1;
    camera.lookAt(eyeX+dx/length*8,1.58,eyeZ+dz/length*8);
   }
   if(spike.visible===false)spike.visible=true;
   if(elapsed>1.8&&abilityCards.length)setAbilityState(0,"held");
   if(elapsed>4.6&&abilityCards.length)setAbilityState(0,"used");
   if(elapsed>5.2&&abilityCards.length>1)setAbilityState(1,"held");
   if(elapsed>7.2&&abilityCards.length>1)setAbilityState(1,"used");
   const seconds=Math.floor(elapsed);clock.textContent="00:"+String(Math.min(59,seconds)).padStart(2,"0");
   renderer.render(scene,camera);
   if(elapsed>=duration)finish();
  };
  raf=requestAnimationFrame(animate);
 }catch(error){
  console.warn("3D scenario replay unavailable:",error);
  host.innerHTML=drawScenarioMap(item,mapData)+'<div class="scenario-replay-fallback">'+(lang==="tr"?"3D sahne yüklenemedi; gerçek harita görünümüne geçildi.":"3D scene could not load; switched to the real map view.")+'</div>';
  finish();
 }
 await completion;
}

async function nextScenario(languageRefresh=false){
 const difficulty=$("scenarioDifficulty").value;
 const index=["veryeasy","easy","medium","hard","veryhard","impossible"].indexOf(difficulty);
 if(!scenarioGameData.ready&&!scenarioGameData.error){
  $("scenarioTitle").textContent=lang==="tr"?"Resmî VALORANT haritaları ve ajanları yükleniyor...":"Loading official VALORANT maps and agents...";
  $("scenarioVisual").innerHTML='<div class="scenario-placeholder">LOADING GAME DATA...</div>';
  await new Promise(resolve=>{const check=()=>scenarioGameData.ready||scenarioGameData.error?resolve():setTimeout(check,250);check();});
 }
 const ascentBank=Array.isArray(window.ASCENT_SCENARIOS)?window.ASCENT_SCENARIOS:[];
 const sourceItem=languageRefresh&&scenarioState.current?(ascentBank.some(q=>q.id===scenarioState.current.questionId)?makeAscentScenario(ascentBank.find(q=>q.id===scenarioState.current.questionId)):makeScenarioQuestion(scenarioBank.find(x=>x.map===(scenarioState.current.scenarioKey||scenarioState.current.map))||scenarioBank[0],scenarioState.current.variantIndex||0)):nextUniqueScenario();
  const item={...sourceItem,opts:sourceItem.opts.map(option=>({...option}))};
  const randomized=item.opts.map((option,originalIndex)=>({option,isCorrect:originalIndex===item.correct}));
  for(let i=randomized.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[randomized[i],randomized[j]]=[randomized[j],randomized[i]];}
  item.opts=randomized.map(entry=>entry.option);item.correct=randomized.findIndex(entry=>entry.isCorrect);
 const mapData=scenarioGameData.maps.find(m=>m.displayName===item.map)||null;
 scenarioState.current={...item,map:mapData?.displayName||item.map,scenarioKey:item.map,difficulty,index};
 scenarioState.locked=false;
 $("scenarioMap").textContent=scenarioState.current.map.toUpperCase();
 $("scenarioAgent").textContent=item.agent.toUpperCase()+" · "+item.role.toUpperCase();
 $("scenarioRound").textContent=item.round;
 $("scenarioTitle").textContent=scenarioText(item.title);
 const difficultyContext=lang==="tr"?["Temel karar: güvenli pozisyonu ve takımını düşün.","Rakibin olası konumunu ve yetenek zamanlamasını hesaba kat.","Bilgi, alan kontrolü ve takım koordinasyonunu birlikte değerlendir.","Süreyi, oyuncu sayısını ve yetenek ekonomisini aynı anda düşün.","Birden fazla tehdidi tart; takımının trade mesafesini ve round hedefini koru.","En küçük hatanın roundu kaybettirebileceği karmaşık bir durum. Öncelikleri doğru sırala."]:["Basic decision: focus on safe positioning and your team.","Consider likely enemy positions and utility timing.","Evaluate information, map control and team coordination together.","Consider time, player count and utility economy at once.","Balance multiple threats while preserving trade distance and the round objective.","A complex situation where one mistake can lose the round. Prioritize correctly."];
 const mapCallouts=mapData?.callouts||[];
 const siteCallouts=mapCallouts.filter(c=>(c.regionName||"").toLowerCase().startsWith(item.site.toLowerCase())||(c.superRegionName||"").toLowerCase()===item.site.toLowerCase());
 const availableCallouts=siteCallouts.length?siteCallouts:mapCallouts;
 const callout=availableCallouts.find(c=>String(item.desc?.en||"").toLowerCase().includes(String(c.regionName||"").toLowerCase()))||null;
 const calloutText=callout?.regionName?((lang==="tr"?"Haritadaki oyun içi bölge: ":"In-game map callout: ")+localizeScenarioCallout(callout.regionName)+". "):"";
 const pressure=lang==="tr"?[
  "Ek kural: Takım arkadaşının konumunu biliyorsun; temel güvenli hamleyi seç.",
  "Ek kural: Rakipler önceki roundda aynı rotayı kullandı; tekrarını bekleyip pozisyonunu buna göre ayarla.",
  "Ek kural: Rakip takımın bir alan yeteneği hâlâ hazır; yeteneklerini aynı anda harcama.",
  "Ek kural: Süre kısıtlı ve takımında bir oyuncunun silahı zayıf; trade düzenini ve ekonomi riskini birlikte düşün.",
  "Ek kural: Rakibin konum bilgisi eksik, bir yeteneğin de kullanıldı; bilgi toplamadan kesin pozisyon varsayma.",
  "Ek kural: Rakiplerin hem rotasyon hem de fake ihtimali var; spike zamanı, kalan yetenekler ve takım mesafesini birlikte tart. En hızlı görünen hamle doğru olmayabilir."
 ]:[
  "Extra rule: You know your teammate's position; choose the fundamentally safe play.",
  "Extra rule: The enemy used the same route last round; anticipate a repeat and adjust your position.",
  "Extra rule: The enemy still has an area-denial ability; do not spend all your utility at once.",
  "Extra rule: Time is short and one teammate has a weak weapon; weigh trade spacing and economy risk.",
  "Extra rule: Enemy positions are uncertain and one of your abilities is already spent; do not assume a location without info.",
  "Extra rule: The enemy may rotate or fake; weigh spike timing, remaining utility and teammate spacing. The fastest-looking play may be wrong."
 ];
 const roundText=String(item.round||"").toLowerCase();
 const scenarioTextAll=String(item.desc?.en||"")+" "+roundText;
 const competitivePattern=/spike planted|kurulu|retake|defense|savunma/i.test(scenarioTextAll)
  ?(lang==="tr"?"Rekabetçi maç prensibi: retake zamanlaması, çapraz ateş ve yetenekleri katmanlı kullanma.":"Competitive match concept: retake timing, crossfires and layered utility.")
  :/5v4|4v3|3v2|sayı avantaj|numbers advantage/i.test(scenarioTextAll)
  ?(lang==="tr"?"Rekabetçi maç prensibi: sayı avantajını tekli düellolara çevirmeden trade düzenini koruma.":"Competitive match concept: convert the numbers advantage without giving isolated duels.")
  :/0:([0-2][0-9])|20 seconds|24 seconds|low time|son saniye/i.test(scenarioTextAll)
  ?(lang==="tr"?"Rekabetçi maç prensibi: son saniye execute planı ve Spike kurulum süresini yönetme.":"Competitive match concept: late-round execute timing and protecting the plant window.")
  :/fake|rotate|rotasyon|lur[kc]|flank/i.test(scenarioTextAll)
  ?(lang==="tr"?"Rekabetçi maç prensibi: fake, lurk ve rotasyon bilgisini birbirinden ayırma.":"Competitive match concept: distinguish a fake, a lurk and a real rotation.")
  :(lang==="tr"?"Rekabetçi maç prensibi: harita kontrolünü küçük alanlara bölüp takım utility'sini eşzamanlı kullanma.":"Competitive match concept: take map control in layers and synchronize team utility.");
 $("scenarioDescription").textContent=calloutText+scenarioText(item.desc)+" "+difficultyContext[index]+" "+pressure[index]+" "+competitivePattern;
 renderScenarioAgent(item.agent,item.abilities||[]);
 $("scenarioOptions").innerHTML=item.opts.map((o,i)=>'<button data-scenario-answer="'+i+'"><span class="option-letter">'+String.fromCharCode(65+i)+'</span><span>'+scenarioText(o)+'</span></button>').join("");
 $("scenarioOptions").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>answerScenario(+b.dataset.scenarioAnswer)));
 $("scenarioOptions").style.display="none";
 $("scenarioFeedback").className="scenario-feedback";$("scenarioFeedback").innerHTML="";
 $("scenarioNext").style.display="none";
 $("scenarioStart").textContent=lang==="tr"?"Yeni sınav":"New exam";
 await playScenario3DReplay(item,mapData);
 $("scenarioOptions").style.display="grid";
}
function answerScenario(choice){
 const s=scenarioState.current;if(!s||scenarioState.locked)return;
 scenarioState.locked=true;scenarioState.total++;
 const right=choice===s.correct;if(right){scenarioState.correct++;scenarioState.streak++;data.xp+=10+(s.index*2);sound(false)}else{scenarioState.streak=0;sound(true)}
 $("scenarioCorrect").textContent=scenarioState.correct;$("scenarioTotal").textContent=scenarioState.total;
 $("scenarioStreak").textContent=(lang==="tr"?"Seri: ":"Streak: ")+scenarioState.streak;
 const buttons=[...$("scenarioOptions").querySelectorAll("button")];
 buttons.forEach((b,i)=>{b.disabled=true;if(i===s.correct)b.classList.add("correct-answer");if(i===choice&&!right)b.classList.add("wrong-answer")});
 const chosen=s.opts[choice],correct=s.opts[s.correct],feedback=$("scenarioFeedback");
 const title=right?(lang==="tr"?"DOĞRU KARAR!":"GOOD CALL!"):(lang==="tr"?"BU SEÇİM RİSKLİ":"NOT THE BEST PLAY");
 feedback.className="scenario-feedback show "+(right?"good":"bad");
 feedback.innerHTML='<strong>'+title+'</strong><p>'+(right?(lang==="tr"?"Güzel karar. ":"Good decision. "):(lang==="tr"?"Senin seçimin: ":"Your choice: ")+(chosen[lang]||chosen.en))+'</p>'+(right?"":'<p><strong>'+(lang==="tr"?"Neden yanlış? ":"Why it was wrong? ")+'</strong>'+scenarioText(chosen.why)+'</p>')+'<p><strong>'+(lang==="tr"?"En iyi hamle: ":"Best play: ")+'</strong>'+scenarioText(correct)+'</p><p><strong>'+(lang==="tr"?"Neden daha iyi? ":"Why is it better? ")+'</strong>'+scenarioText(correct.why)+'</p><p class="small">'+(lang==="tr"?"Bu senaryo taktik karar pratiğidir; gerçek maçta takım bilgisi ve rakip davranışı sonucu değiştirebilir.":"This is tactical decision practice; team info and enemy behavior can change the best play in a real match.")+'</p>';
 $("scenarioNext").textContent=lang==="tr"?"Sonraki soru":"Next question";$("scenarioNext").style.display="inline-block";save();
}

function sound(bad=false){
 if(!data.settings.sound)return;
 try{let c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=bad?160:600;g.gain.value=.04;o.start();o.stop(c.currentTime+.07)}catch{}
}
function showPage(id){
 if(id==="admin"){if(adminUnlocked)renderAdminUsers();else{$("adminLock").style.display="block";$("adminContent").style.display="none";$("adminLoginMessage").textContent="";}}
 else if(adminUnlocked)lockAdmin();
 document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===id));
 document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x.dataset.page===id));
 if(id==="coach")refreshCoach();
 if(id==="stats")renderStats();
 if(id==="aim"&&renderer)setTimeout(resize3D,50);
}
$("nav").addEventListener("click",e=>{let b=e.target.closest("[data-page]");if(b)showPage(b.dataset.page)});
function level(){return Math.floor(data.xp/250)+1}

/* TEMA */
function setThemeMode(name){
 const themes=["valorant","phantom","matrix","ice"];
 if(!themes.includes(name))return;
 document.body.classList.add("theme-transition");
 themes.forEach(t=>document.body.classList.remove("theme-"+t));
 document.body.classList.add("theme-"+name);
 data.settings.theme=name;
 const colors={valorant:"#ff4655",phantom:"#bd8cff",matrix:"#39ff91",ice:"#70eaff"};
 data.settings.color=colors[name];
 document.documentElement.style.setProperty("--accent",colors[name]);
 document.querySelectorAll("[data-theme-choice]").forEach(b=>b.classList.toggle("selected",b.dataset.themeChoice===name));
 localStorage.setItem(STORE,JSON.stringify(data));
 setTimeout(()=>document.body.classList.remove("theme-transition"),500);
}

/* LANGUAGE */
const fullTranslations={
 "Kontrol Merkezi":"Control Center","Antrenmanlarını ve gelişimini takip et.":"Track your training and progress.",
 "Toplam antrenman":"Total sessions","Ortalama doğruluk":"Average accuracy","Toplam XP":"Total XP",
 "Antrenörün":"Your coach","İlk antrenmanını tamamla.":"Complete your first training session.",
 "Son çalışma":"Last session","Henüz kayıt yok.":"No records yet.","Hızlı başlat":"Quick start",
 "Genel Bakış":"Dashboard","WASD Antrenman":"WASD Training","Refleks Testi":"Reflex Test",
 "Antrenör":"Coach","Performans":"Performance","Ayarlar":"Settings","Oturumu kapat":"Log out",
 "Başlat":"Start","Sıfırla":"Reset","Rastgele dizi":"Random sequence","Yükle":"Load","Sil":"Delete",
 "Profili kaydet":"Save profile","Profil seç":"Select profile","Profil adı":"Profile name",
 "Kullanıcı adı":"Username","Şifre":"Password","Giriş yap":"Log in","Hesap oluştur":"Create account",
 "Yönetici Paneli":"Admin Panel","Yönetici doğrulaması":"Admin verification","Yönetici şifresi":"Admin password",
 "Panele gir":"Enter panel","Kullanıcı yönetimi":"User management","Yenile":"Refresh",
 "Ban süresi, kullanıcı adı ve hesap işlemleri.":"Manage bans, usernames and accounts.",
 "Adını değiştir":"Rename","Banla":"Ban","Banı kaldır":"Unban","Hesabı sil":"Delete account",
 "1 gün":"1 day","7 gün":"7 days","30 gün":"30 days","Süresiz":"Permanent",
 "Tüm verileri sıfırla / Reset all data":"Reset all data","Sesleri etkinleştir / Enable sounds":"Enable sounds",
 "Dil / Language":"Language","Tema Seçimi / Theme Selection":"Theme selection",
 "Temalar arayüzün renklerini, ışıklarını ve görünümünü değiştir.":"Themes change the interface colors, lighting and appearance.",
 "Son antrenmanlar":"Recent sessions","Tuş hata dağılımı":"Key error distribution",
 "WASD antrenman":"WASD sessions","En iyi aim skoru":"Best aim score",
 "Kapsam":"Scope","Bu tarayıcı":"This browser","Antrenöre dön":"Back to coach",
 "Kişisel Aim profilleri":"Personal Aim profiles","Aim Trainer ayarlarını kaydet, yükle veya sil. Profiller bu tarayıcıda saklanır.":"Save, load or delete Aim Trainer settings. Profiles are stored in this browser.",
 "SEVİYE":"LEVEL","Antrenman dizisi (yalnızca W, A, S, D)":"Training sequence (W, A, S, D only)",
 "12 tuş":"12 keys","20 tuş":"20 keys","35 tuş":"35 keys","50 tuş":"50 keys",
 "Antrenmanı başlat.":"Start the training session.","⚠ YANLIŞ TUŞ!":"⚠ WRONG KEY!",
 "Bastığın":"Pressed","Basman gereken":"Expected","Süre":"Time","Hata":"Errors","Doğruluk":"Accuracy",
 "Hazırsan başlayalım.":"Ready when you are.","✓ GÖREV TAMAMLANDI!":"✓ TASK COMPLETED!","Tekrar dene":"Try again",
 "Ekranda W, A, S veya D harfi göründüğünde aynı tuşa olabildiğince hızlı bas.":"Press the matching W, A, S or D key as quickly as possible.",
 "10 harf":"10 letters","1 · Kolay":"1 · Easy","18 · Zor":"18 · Hard","35 · Çok zor":"35 · Very hard",
 "Harf ekranda kalır":"Letter display time","Zorluk yükseldikçe daha fazla harf çıkar ve her harfi cevaplamak için daha az zamanın olur.":"Higher difficulty means more letters and less time to react.",
 "Hazır olduğunda testi başlat.":"Start the test when you are ready.","Testi başlat":"Start test",
 "Doğru":"Correct","Hata / Kaçırma":"Errors / Misses","Ortalama tepki":"Average reaction",
 "Silahınla hedefleri vur, hareket et ve atışlarını incele.":"Shoot targets, move around and review your shots.",
 "Hazır antrenmanlar":"Training presets","Çoklu hedefler":"Multiple targets","Küçük hedefler":"Small targets",
 "Ani nişan değişimi":"Fast flicks","Kendi ayarların":"Custom settings",
 "Nişangahı göster / Show crosshair":"Show crosshair","Kalınlık / Thickness":"Thickness",
 "Merkez noktası / Center dot":"Center dot","Büyük":"Large","Varsayılan":"Default",
 "Antrenman ayarları":"Training settings","Hedef sayısı":"Target count","Hedef hareketi":"Target movement",
 "Sabit":"Static","Yavaş":"Slow","Hızlı":"Fast","Oyun süresi":"Game duration","Hedef rengi":"Target color",
 "Yuvarlak hedeflerin rengini seç":"Choose the color of the round targets","Hedef dayanıklılığı":"Target health",
 "Tek vuruş":"One hit","2 vuruş":"2 hits","3 vuruş":"3 hits","İSABET":"ACCURACY","SÜRE":"TIME",
 "Silahın hazır. Başlat düğmesine basarak antrenmana başla. Fare kilitlenecek.":"Your weapon is ready. Press Start to begin training. Your mouse will be locked.",
 "OYUNA BAŞLA":"START GAME","WASD: Hareket · Fare: Nişan · Sol tık: Ateş · F: Tam ekran · ESC: Duraklat":"WASD: Move · Mouse: Aim · Left click: Shoot · F: Fullscreen · ESC: Pause",
 "A: Sola · D: Sağa · W: İleri · S: Geri. Sol tık ile ateş et. Iska atışlarında duvarda kırmızı X izi kalır.":"A: Left · D: Right · W: Forward · S: Backward. Left-click to shoot. Missed shots leave a red X mark on the wall.",
 "Aim Trainer önerisi":"Aim Trainer tips","Antrenmanı tamamladığında öneri hazırlanacak.":"Your recommendation will appear after you finish a session.",
 "Akıllı Antrenör":"Smart Coach","WASD antrenmanlarındaki hata eğilimlerini analiz eder.":"Analyzes error patterns in your WASD training.",
 "Genel analiz":"Overview","Henüz yeterli veri yok.":"Not enough data yet.","Tuş performansı":"Key performance","Henüz veri yok.":"No data yet.",
 "Yönetici Paneli":"Admin Panel","Supabase yönetici araçları":"Supabase admin tools","Yönetici erişimi Supabase hesabındaki rol üzerinden doğrulanır.":"Admin access is verified through your Supabase account role.",
 "Yetkimi doğrula":"Verify access","Kayıtlı kullanıcı":"Registered users","Supabase projesi":"Supabase project",
 "Kullanıcı hesapları Supabase üzerinden yönetilir.":"User accounts are managed through Supabase.",
 "Kullanıcı adı ara...":"Search username...","Yönetici kilidini kapat":"Lock admin panel",
 "Son antrenmanlar":"Recent sessions","Tuş hata dağılımı":"Key error distribution",
 "Aim Trainer ayarlarını kaydet, yükle veya sil. Profiller bu tarayıcıda saklanır.":"Save, load or delete Aim Trainer settings. Profiles are stored in this browser.",
 "Türkçe":"Turkish","🇹🇷 Türkçe":"🇹🇷 Turkish","Kırmızı · Competitive":"Red · Competitive",
 "Yeşil · Terminal":"Green · Terminal","Tüm verileri sıfırla / Reset all data":"Reset all data",
 "Giriş ekranına dön":"Back to login","Kayıt ol":"Sign up","Yeni hesap oluştur":"Create a new account",
 "Hesabına giriş yap":"Log in to your account","Hesabın güvenli şekilde çevrimiçi saklanır; farklı cihazlardan giriş yapabilirsin.":"Your account is securely stored online, so you can sign in from different devices.",
 "Kullanıcı adın":"Your username","En az 10 karakter":"At least 10 characters",
 "Yanlış tuş!":"Wrong key!","Doğru tuş!":"Correct key!","Yanlış tuşa bastın.":"You pressed the wrong key.",
 "Şu anda":"Right now","Bir sonraki denemende":"On your next attempt","Görev tamamlandı!":"Task completed!",
 "Başladı! Sıradaki parlak tuşa bas.":"Started! Press the next highlighted key.","Antrenman sıfırlandı.":"Training reset.",
 "Refleks Testi":"Reflex Test","Henüz WASD verisi yok. Antrenman yapmaya başla.":"No WASD data yet. Start training.",
 "Güzel! Doğru tuşa bastın. Sıradaki hareketi de kontrollü yap.":"Nice! Correct key. Keep your next movement controlled.",
 "Yanlış tuşa bastın. Doğru tuşa odaklan.":"Wrong key. Focus on the expected key.",
 "Supabase kütüphanesi yüklenemedi.":"Supabase library failed to load.",
 "Oturum bulunamadı. Lütfen tekrar giriş yap.":"Session not found. Please log in again.",
 "Profil yüklenemedi: ":"Could not load profile: ","Antrenman verileri yüklenemedi: ":"Could not load training data: ",
 "Giriş alanları yüklenemedi. Sayfayı Ctrl + F5 ile yenile.":"Login fields could not be loaded. Refresh the page with Ctrl + F5.",
 "Kullanıcı adı 3-20 karakter olmalı; harf, sayı ve _ kullan.":"Username must be 3–20 characters and can contain letters, numbers, and underscores.",
 "Şifre en az 10 karakter olmalı.":"Password must be at least 10 characters.",
 "Bağlanılıyor...":"Connecting...","Bu kullanıcı adı zaten alınmış.":"That username is already taken.",
 "Kayıt tamamlanamadı. Supabase'de e-posta doğrulamasını kapatman gerekiyor.":"Sign-up failed. Email confirmation must be disabled in Supabase.",
 "Kullanıcı adı veya şifre hatalı.":"Incorrect username or password.",
 "Giriş işlemi başarısız oldu.":"Sign-in failed.","Oturum kapatıldı.":"You have been signed out.",
 "Önce hesabına giriş yap.":"Please log in first.","Bu hesapta yönetici yetkisi bulunmuyor.":"This account does not have admin privileges.",
 "Ban işlemi uygulandı.":"Ban applied.","Ban kaldırıldı.":"Ban removed.",
 "Yeni kullanıcı adı:":"New username:","Kullanıcı adı 3-20 karakter olmalı.":"Username must be 3–20 characters.",
 "Bu kullanıcı adı zaten kullanılıyor.":"That username is already in use.","Kullanıcı hesabı silindi.":"User account deleted.",
 "Multi-account bağlantısı eklendi.":"Multi-account link added.","Multi-account bağlantısı kaldırıldı.":"Multi-account link removed.",
 "Supabase kullanıcı yönetimi için güvenli yönetici fonksiyonları sonraki adımda eklenecek.":"Secure admin functions for Supabase user management will be added in a later step.",
 "Antrenmanı başlat.":"Start training.","Önce bir WASD dizisi gir.":"Enter a WASD sequence first.",
 "İLERİ HAREKET / POSITIONING":"FORWARD MOVEMENT / POSITIONING","GERİ ÇEKİLME / POSITIONING":"BACKWARD MOVEMENT / POSITIONING",
 "SAĞA HAREKET / STRAFE":"RIGHT MOVEMENT / STRAFE","VALORANT MAÇ SENARYOSU":"VALORANT MATCH SCENARIO",
 "Senin yaptığın:":"What you did:","Yapman gereken:":"What you should do:","Düzeltme:":"Correction:",
 "diğer hata":"more errors","harf":"letters","Tahmini test süresi: ":"Estimated test time: ",
 "Hazırlan!":"Get ready!","Çok küçük":"Very small","Küçük":"Small","Normal":"Normal","Büyük":"Large",
 "3D YÜKLENEMEDİ":"3D FAILED TO LOAD","DURAKLATILDI":"PAUSED",
 "Oyun duraklatıldı. Devam etmek veya skorları ve atış izlerini temizlemek için seçim yap.":"Game paused. Choose whether to resume or clear the score and shot marks.",
 "Skor, hedefler ve bütün kırmızı atış izleri silindi.":"Score, targets, and all red shot marks have been cleared.",
 "YENİDEN BAŞLAT":"RESTART","ANTRENMAN TAMAMLANDI":"TRAINING COMPLETED",
 "Sonuçların kaydedildi. Yeni oyun başlatırsan atış izleri temizlenir.":"Your results have been saved. Starting a new game clears the shot marks.",
 "TEKRAR OYNA":"PLAY AGAIN","Çok iyi isabet oranı. Daha küçük hedeflerle çalışmayı deneyebilirsin.":"Great accuracy. Try practicing with smaller targets.",
 "Güzel gidiyorsun. Hedefi takip ederken crosshair'i sakin tut.":"Good work. Keep your crosshair steady while tracking targets.",
 "Önce hedefe nişan al, sonra ateş et.":"Aim at the target before shooting.",
 "Tam ekran açılamadı. F tuşunu deneyebilirsin.":"Could not enter fullscreen. Try pressing F.",
 "TAM EKRANDAN ÇIK":"EXIT FULLSCREEN","TAM EKRAN":"FULLSCREEN",
 "Fare kilidi açıldı. Devam etmek veya sıfırlamak için aşağıdaki düğmeleri kullan.":"Mouse lock released. Use the buttons below to resume or reset.",
 "Yönetici paneli açıldı.":"Admin panel opened.","antrenmanı yaptın. Ortalama doğruluğun":"sessions completed. Average accuracy",
 "Çok iyi gidiyorsun.":"Excellent work.","Gelişimin iyi.":"You're improving.","Bir süre doğruluğa odaklan.":"Focus on accuracy for a while.",
 "tuşu: ":"key: ","hata":"errors","Şu an belirgin bir tuş sorunu yok.":"No clear key issues right now.",
 " doğruluk":" accuracy"," saniye":" seconds"," hata":" errors","Profil adı":"Profile name",
 "Önce profil adı yaz.":"Enter a profile name first.","Bir profil seç.":"Select a profile.",
 "Profil yüklendi.":"Profile loaded.","Silmek için profil seç.":"Select a profile to delete.",
 "Bütün antrenman kayıtları silinsin mi?":"Delete all training records?","Veriler sıfırlandı":"Data reset.",
 "Supabase bağlantısı kurulamadı.":"Could not connect to Supabase."
,
 "ANTRENMAN":"SESSIONS",
 "Oturumu kapat":"Log out",
 "Antrenmanı başlat.":"Start training.",
 "Süre":"Time",
 "Hata":"Errors",
 "Doğruluk":"Accuracy",
 "0.00 sn":"0.00 sec",
 "%100":"100%",
 "%0":"0%",
 "sn":"sec",
 "harf":"letters",
 "Başlat":"Start",
 "Sıfırla":"Reset",
 "Tekrar dene":"Try again",
 "TEST TAMAMLANDI":"TEST COMPLETED",
 "Doğru":"Correct",
 "Hata / Kaçırma":"Errors / Misses",
 "Ortalama tepki":"Average reaction",
 "Toplam harf":"Total letters",
 "Harf ekranda kalır":"Letter display time",
 "Hazırlan!":"Get ready!",
 "Antrenman ayarları":"Training settings",
 "Dengeli hedefler":"Balanced targets",
 "Hareketli hedefler":"Moving targets",
 "Renk / Color":"Color",
 "Boyut / Size":"Size",
 "Nişangah Ayarları / Crosshair Settings":"Crosshair Settings",
 "Hedef boyutu":"Target size",
 "Fare hassasiyeti":"Mouse sensitivity",
 "VURULAN":"HITS",
 "ISKA":"MISSES",
 "İSABET":"ACCURACY",
 "SÜRE":"TIME",
 "SKOR":"SCORE",
 "ESC — DURAKLAT · F — TAM EKRAN":"ESC — PAUSE · F — FULLSCREEN",
 "TAM EKRAN":"FULLSCREEN",
 "Silahın hazır. Başlat düğmesine basarak antrenmana başla. Fare kilitlenecek.":"Your weapon is ready. Press Start to begin training. Your mouse will be locked.",
 "Silahın hazır.":"Your weapon is ready.",
 "OYUNA BAŞLA":"START GAME",
 "SIFIRLA":"RESET",
 "ANTRENMAN TAMAMLANDI":"TRAINING COMPLETED",
 "TEKRAR OYNA":"PLAY AGAIN",
 "Akıllı Antrenör":"Smart Coach",
 "Genel analiz":"Overview",
 "Tuş performansı":"Key performance",
 "Henüz yeterli veri yok.":"Not enough data yet.",
 "Henüz veri yok.":"No data yet.",
 "İlk antrenmanını tamamla.":"Complete your first training session.",
 "Henüz kayıt yok.":"No records yet.",
 "Profil adı":"Profile name",
 "Profil seç":"Select profile",
 "🌐 Dil / Language":"English",
 "Dil / Language":"Language",
 "Temalar arayüzün renklerini, ışıklarını ve görünümünü değiştirir.":"Themes change the interface colors, lighting and appearance.",
 "Sesleri etkinleştir / Enable sounds":"Enable sounds",
 "Tüm verileri sıfırla / Reset all data":"Reset all data",
 "Yönetici Paneli":"Admin Panel",
 "Yönetici doğrulaması":"Admin verification",
 "Yetkimi doğrula":"Verify access",
 "Önce hesabına giriş yap.":"Please log in first.",
 "Bu hesapta yönetici yetkisi bulunmuyor.":"This account does not have admin privileges.",
 "Supabase yönetici araçları":"Supabase admin tools",
 "Kullanıcı yönetimi":"User management",
 "Supabase projesi":"Supabase project",
 "Kayıtlı kullanıcı":"Registered users",
 "Yönetici kilidini kapat":"Lock admin panel",
 "Antrenöre dön":"Back to coach",
 "Ban işlemi uygulandı.":"Ban applied.",
 "Ban kaldırıldı.":"Ban removed.",
 "Yeni kullanıcı adı:":"New username:",
 "Kullanıcı adı 3-20 karakter olmalı.":"Username must be 3–20 characters.",
 "Bu kullanıcı adı zaten kullanılıyor.":"That username is already in use.",
 "Kullanıcı hesabı silindi.":"User account deleted.",
 "Multi-account bağlantısı eklendi.":"Multi-account link added.",
 "Multi-account bağlantısı kaldırıldı.":"Multi-account link removed.",
 "Antrenmanlarını ve gelişimini takip et.":"Track your training and progress.",
 "Son antrenmanlar":"Recent sessions",
 "Tuş hata dağılımı":"Key error distribution",
 "Önce bir WASD dizisi gir.":"Enter a WASD sequence first.",
 "Çok iyi gidiyorsun.":"Excellent work.",
 "Gelişimin iyi.":"You're improving.",
 "Bir süre doğruluğa odaklan.":"Focus on accuracy for a while.",
 "Şu an belirgin bir tuş sorunu yok.":"No clear key issues right now.",
 "tuşu: ":"key: ",
 " hata":" errors",
 " doğruluk":" accuracy",
 " saniye":" seconds",
 "Antrenman sıfırlandı.":"Training reset.",
 "Yanlış tuşa bastın.":"You pressed the wrong key.",
 "Doğru tuş!":"Correct key!",
 "Yanlış tuş!":"Wrong key!",
 "Antrenörün":"Your coach",
 "Antrenör":"Coach",
 "Performans":"Performance",
 "Yardım":"Help",
 "Kullanıcı adı ara...":"Search username..."
,
 "Nişangah Ayarları / Crosshair Settings":"Crosshair Settings",
 "🎯 Nişangah Ayarları / Crosshair Settings":"🎯 Crosshair Settings",
 "👤 Kişisel Aim profilleri":"👤 Personal Aim Profiles",
 "🎨 Tema Seçimi / Theme Selection":"🎨 Theme Selection",
 "🔐 Yönetici Paneli":"🔐 Admin Panel",
 "👥 Kullanıcı yönetimi":"👥 User Management",
 "⌂ Genel Bakış":"⌂ Dashboard",
 "🤖 Antrenör":"🤖 Coach"
,
 "Renk":"Color",
 "Boyut":"Size",
 "Kalınlık":"Thickness",
 "Merkez noktası":"Center dot",
 "Nişangahı göster":"Show crosshair",
 "Tema Seçimi":"Theme selection",
 "Ayarlar":"Settings",
 "Tüm verileri sıfırla":"Reset all data",
 "Sesleri etkinleştir":"Enable sounds",
 "Doğru":"Correct",
 "Hata / Kaçırma":"Errors / Misses",
 "Ortalama tepki":"Average reaction",
 "Tuş performansı":"Key performance",
 "Genel analiz":"Overview",
 "Henüz veri yok.":"No data yet.",
 "Henüz kayıt yok.":"No records yet.",
 "doğruluk":"accuracy",
 "hata":"errors",
 "sn":"sec",
 "Antrenman ayarları":"Training settings",
 "Hedef sayısı":"Target count",
 "Hedef boyutu":"Target size",
 "Hedef hareketi":"Target movement",
 "Oyun süresi":"Game duration",
 "Hedef rengi":"Target color",
 "Hedef dayanıklılığı":"Target health",
 "Fare hassasiyeti":"Mouse sensitivity",
 "Dengeli hedefler":"Balanced targets",
 "Çoklu hedefler":"Multiple targets",
 "Küçük hedefler":"Small targets",
 "Ani nişan değişimi":"Fast flicks",
 "Hareketli hedefler":"Moving targets",
 "Kendi ayarların":"Custom settings",
 "Büyük":"Large",
 "Varsayılan":"Default",
 "Sabit":"Static",
 "Yavaş":"Slow",
 "Hızlı":"Fast",
 "Tek vuruş":"One hit",
 "Kırmızı · Competitive":"Red · Competitive",
 "Mor · Neon":"Purple · Neon",
 "Yeşil · Terminal":"Green · Terminal",
 "Mavi · Cold":"Blue · Cold"
};
const originalTextNodes=new WeakMap(),originalPlaceholders=new WeakMap(),originalOptions=new WeakMap();
function translated(value){
 const input=String(value);
 if(lang==="en")return fullTranslations[input]||input;
 const reverse=Object.fromEntries(Object.entries(fullTranslations).map(([tr,en])=>[en,tr]));
 return reverse[input]||input;
}
function translateWholeSite(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(node=>{
  if(!originalTextNodes.has(node))originalTextNodes.set(node,node.nodeValue);
  const original=originalTextNodes.get(node),trim=original.trim();
  if(!trim)return;
  const translatedText=translated(trim);
  node.nodeValue=original.replace(trim,translatedText);
 });
 document.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(el=>{
  if(!originalPlaceholders.has(el))originalPlaceholders.set(el,el.placeholder);
  el.placeholder=translated(originalPlaceholders.get(el));
 });
 document.querySelectorAll("option").forEach(el=>{
  if(!originalOptions.has(el))originalOptions.set(el,el.textContent);
  el.textContent=translated(originalOptions.get(el).trim());
 });
 document.querySelectorAll("[data-tr][data-en]").forEach(el=>{el.textContent=el.dataset[lang]});
}
let translationObserverBusy=false;
const liveTranslationObserver=new MutationObserver(records=>{
 if(translationObserverBusy)return;
 translationObserverBusy=true;
 for(const record of records){
  const candidates=record.type==="characterData"?[record.target]:Array.from(record.addedNodes||[]).flatMap(node=>{
   if(node.nodeType===Node.TEXT_NODE)return [node];
   if(node.nodeType===Node.ELEMENT_NODE){const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),found=[];while(walker.nextNode())found.push(walker.currentNode);return found;}
   return [];
  });
  for(const node of candidates){
   if(!originalTextNodes.has(node))originalTextNodes.set(node,node.nodeValue);
   const original=originalTextNodes.get(node),trim=original.trim();
   if(trim){const next=translated(trim),nextValue=original.replace(trim,next);if(node.nodeValue!==nextValue)node.nodeValue=nextValue;}
  }
 }
 translationObserverBusy=false;
});
liveTranslationObserver.observe(document.body,{subtree:true,childList:true,characterData:true});
function setLanguage(language){
 const previousLanguage=lang;lang=language==="en"?"en":"tr";data.settings.language=lang;document.documentElement.lang=lang;
  if(previousLanguage!==lang&&typeof scenarioGameData!=="undefined"){loadScenarioGameData().then(()=>{if(scenarioState.current)nextScenario(true);});}
 if(typeof scenarioDifficultyNames!=="undefined"){const options=$("scenarioDifficulty")?.options; if(options)Array.from(options).forEach((option,i)=>option.textContent=scenarioDifficultyNames[lang][i]);}
 document.querySelectorAll("nav [data-page]").forEach(b=>{const label=b.querySelector("span");if(label)label.textContent=tr(b.dataset.page)});
 translateWholeSite();
 if(typeof scenarioDifficultyNames!=="undefined"){const options=$("scenarioDifficulty")?.options;if(options)Array.from(options).forEach((option,i)=>option.textContent=scenarioDifficultyNames[lang][i]);}
 $("languageSelect").value=lang;$("languageHeading").textContent=lang==="en"?"English":"Türkçe";
 $("trainingCoach").textContent=tr("ready");$("reflexStatus").textContent=tr("reflexReady");updateReflexSettings();updateAimLabels();refreshCoach();
 localStorage.setItem(STORE,JSON.stringify(data));
}
$("languageSelect").addEventListener("change",e=>setLanguage(e.target.value));

/* NİŞANGAH */
function updateCrosshair(){
 const enabled=$("crosshairEnabled").checked;
 const color=$("crosshairColor").value;
 const size=$("crosshairSize").value+"px";
 const thickness=$("crosshairThickness").value+"px";
 const dot=$("crosshairDot").value+"px";
 $("crosshair").classList.toggle("disabled",!enabled);
 document.documentElement.style.setProperty("--cross-color",color);
 document.documentElement.style.setProperty("--cross-size",size);
 document.documentElement.style.setProperty("--cross-thickness",thickness);
 document.documentElement.style.setProperty("--cross-dot",dot);
 $("crosshairPreview").style.setProperty("--cross-color",color);
 $("crosshairPreview").style.setProperty("--cross-size",size);
 $("crosshairPreview").style.setProperty("--cross-thickness",thickness);
 $("crosshairPreview").style.setProperty("--cross-dot",dot);
 data.settings.crosshair={enabled,color,size:+$("crosshairSize").value,thickness:+$("crosshairThickness").value,dot:+$("crosshairDot").value};
 localStorage.setItem(STORE,JSON.stringify(data));
}
function crosshairPreset(type){
 const presets={
  valorant:{color:"#ffffff",size:24,thickness:2,dot:3},
  small:{color:"#39ff91",size:12,thickness:2,dot:0},
  large:{color:"#ff4655",size:42,thickness:3,dot:5},
  reset:{color:"#ffffff",size:24,thickness:2,dot:3}
 };
 const p=presets[type];
 $("crosshairColor").value=p.color;$("crosshairSize").value=p.size;
 $("crosshairThickness").value=p.thickness;$("crosshairDot").value=p.dot;
 $("crosshairEnabled").checked=true;updateCrosshair();
}
["crosshairEnabled","crosshairColor","crosshairSize","crosshairThickness","crosshairDot"].forEach(id=>$(id).addEventListener("input",updateCrosshair));

/* WASD */
let trn={active:false,seq:"",pos:0,errors:0,presses:0,start:0,timer:null,errorList:[]};
function clean(s){return s.toUpperCase().replace(/[^WASD]/g,"")}
function randomSequence(){let s="",n=+$("trainingLength").value;for(let i=0;i<n;i++)s+="WASD"[Math.random()*4|0];$("sequenceInput").value=s}
$("sequenceInput").addEventListener("input",e=>{let p=e.target.selectionStart;e.target.value=clean(e.target.value);try{e.target.setSelectionRange(p,p)}catch{}});
function resetTraining(){
 clearInterval(trn.timer);
 trn={active:false,seq:"",pos:0,errors:0,presses:0,start:0,timer:null,errorList:[]};
 $("sequenceDisplay").textContent=lang==="tr"?"Antrenmanı başlat.":"Start training.";$("trainingProgress").style.width="0%";
 $("trainTime").textContent="0.00 sn";$("trainErrors").textContent="0";$("trainAccuracy").textContent="%100";
 $("trainingCoach").textContent=tr("reset");$("trainingResult").classList.remove("show");
 $("trainingError").classList.remove("show");
 ["W","A","S","D"].forEach(k=>$("key"+k).className="kkey "+k.toLowerCase());
}
function startTraining(){
 let seq=clean($("sequenceInput").value);if(!seq)return toast(lang==="tr"?"Önce bir WASD dizisi gir.":"Enter a WASD sequence first.");
 clearInterval(trn.timer);
 trn={active:true,seq,pos:0,errors:0,presses:0,start:Date.now(),timer:null,errorList:[]};
 $("trainingResult").classList.remove("show");$("trainingError").classList.remove("show");$("errorHistory").replaceChildren();
 $("trainingCoach").textContent=tr("start");
 $("trainErrors").textContent="0";$("trainAccuracy").textContent="%100";
 renderSequence();
 trn.timer=setInterval(()=>$("trainTime").textContent=((Date.now()-trn.start)/1000).toFixed(2)+(lang==="tr"?" sn":" sec"),50);
}
function renderSequence(){
 $("sequenceDisplay").innerHTML=[...trn.seq].map((k,i)=>`<span class="${i<trn.pos?"passed":i===trn.pos?"current":""}">${k}</span>`).join("");
 $("trainingProgress").style.width=(trn.pos/trn.seq.length*100)+"%";
 ["W","A","S","D"].forEach(k=>$("key"+k).className="kkey "+k.toLowerCase()+(trn.seq[trn.pos]===k?" active":""));
}

/* VALORANT SENARYO KOÇU */
function valorantScenario(pressed,expected){
 const scenarios={
  W:{
   title:lang==="tr"?"İLERİ HAREKET / POSITIONING":"FORWARD MOVEMENT / POSITIONING",
   text:lang==="tr"?"Rakiple bir açıya yaklaşırken W ile gereğinden fazla ilerlersen kendini aynı anda birden fazla rakibe gösterebilirsin.":"Moving too far forward while approaching an angle can expose you to multiple enemies.",
   correct:lang==="tr"?"Ascent A Main gibi dar bir bölgeye girerken önce köşeyi kontrollü temizlemelisin. Senin hatan, pozisyonunu kontrol etmeden ileri hareket etmek.":"When entering a narrow area such as Ascent A Main, clear the angle carefully first. Your mistake was moving forward without checking your position."
  },
  A:{
   title:lang==="tr"?"SOLA HAREKET / STRAFE":"LEFT MOVEMENT / STRAFE",
   text:lang==="tr"?"Rakibin karşısında sola açılırken hareketini kontrol etmen gerekir.":"You need to control your movement when strafing left against an opponent.",
   correct:lang==="tr"?"Rakiple düelloya girdiğinde A ile sola açılıp ateş edeceksen atıştan önce hareketini durdurmalısın. Senin hatan, hareket tuşunu kontrolsüz kullanmak.":"When strafing left with A during a duel, stop your movement before firing. Your mistake was using movement without control."
  },
  S:{
   title:lang==="tr"?"GERİ ÇEKİLME / POSITIONING":"BACKWARD MOVEMENT / POSITIONING",
   text:lang==="tr"?"S tuşunu gereğinden fazla kullanmak rakibe karşı pozisyonunu kaybettirebilir.":"Overusing S can make you lose your position against an opponent.",
   correct:lang==="tr"?"Bir açıyı tutarken rakip seni fark ettiğinde güvenli bir yere çekilmelisin. Senin hatan, geri hareketi plansız kullanmak.":"When an enemy spots you while holding an angle, retreat to a safe position. Your mistake was moving backward without a plan."
  },
  D:{
   title:lang==="tr"?"SAĞA HAREKET / STRAFE":"RIGHT MOVEMENT / STRAFE",
   text:lang==="tr"?"Sağa açılırken nişangahını rakibin kafasının geleceği seviyede tutmalısın.":"When strafing right, keep your crosshair at likely head level.",
   correct:lang==="tr"?"Bir köşeyi sağa doğru temizlerken crosshair'ini duvarın çok aşağısında tutarsan rakibi gördüğünde nişanını yukarı kaldırman gerekir. Senin hatan, nişangah konumunu korumamak.":"When clearing a corner to the right, keep your crosshair at head height. Your mistake was not maintaining crosshair placement."
  }
 };
 const item=scenarios[expected];
 return `<strong class="red">${item.title}</strong><br>${item.text}<br><br>
 <strong class="green">${lang==="tr"?"VALORANT MAÇ SENARYOSU":"VALORANT MATCH SCENARIO"}</strong><br>
 ${item.correct}<br><br>
 <strong>${lang==="tr"?"Senin yaptığın:":"What you did:"}</strong> ${pressed} ${lang==="tr"?"tuşuna bastın.":"key pressed."}<br>
 <strong>${lang==="tr"?"Yapman gereken:":"What you should do:"}</strong> ${expected} ${lang==="tr"?"tuşuna basmalıydın.":"was the expected key."}`;
}
function difficultyAdvice(expected){
 const previous=trn.seq[trn.pos-1],next=trn.seq[trn.pos+1];
 const opposite={W:"S",S:"W",A:"D",D:"A"};
 if(previous&&opposite[previous]===expected)return lang==="tr"?"Ters yöne geçiş: önce önceki tuşu bırak, ardından bu tuşa kısa ve net bas.":"Opposite-direction switch: release the previous key, then tap this key cleanly.";
 if(previous===expected)return lang==="tr"?"Ardışık aynı tuş: tuşu basılı tutmak yerine kısa dokunuşlar yap.":"Repeated key: use separate short taps instead of holding it down.";
 if(next&&next!==expected)return lang==="tr"?"Sonraki tuşa geçmeden önce bu tuşu tamamen bırak; hareketleri tek tek yap.":"Release this key fully before moving to the next one; separate the inputs.";
 return lang==="tr"?"Tuşun konumuna odaklan ve gereğinden uzun basma.":"Focus on the key position and avoid holding it longer than needed.";
}
function showTrainingError(pressed,expected,good=false){
 const panel=$("trainingError");
 if(good&&trn.errorList.length){
  $("trainingCoach").textContent=tr("correctAdvice");
  return;
 }
 panel.classList.toggle("good",good);panel.classList.add("show");
 $("errorTitle").textContent=good?"✓ "+tr("correct"):"⚠ "+tr("wrong");
 $("wrongKeyBubble").textContent=pressed;$("expectedKeyBubble").textContent=expected;
 $("wrongKeyBubble").style.background=good?"#50e3a4":"#ff405f";
 $("wrongKeyBubble").style.color=good?"#061c15":"white";
 $("errorInfo").innerHTML=good?
 `<strong class="green">${tr("correctAdvice")}</strong>`:
 `${valorantScenario(pressed,expected)}<br><br><strong class="green">${lang==="tr"?"Düzeltme:":"Correction:"}</strong> ${difficultyAdvice(expected)}`;
 if(!good){
  trn.errorList.unshift({pressed,expected});
  if(trn.errorList.length>60)trn.errorList.length=60;
  const counts={};trn.errorList.forEach(item=>{const key=item.pressed+" → "+item.expected;counts[key]=(counts[key]||0)+1});
  const top=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,3);
  $("errorHistory").innerHTML=top.map(([label,count])=>`<span class="errorChip">${label} · ${count}×</span>`).join("")+(trn.errorList.length>3?`<span class="errorChip">+${trn.errorList.length-3} ${lang==="tr"?"diğer hata":"more errors"}</span>`:"");
 }
}
function trainingKey(k){
 if(!trn.active)return;
 trn.presses++;
 if(k===trn.seq[trn.pos]){
  trn.pos++;sound();showTrainingError(k,k,true);
  $("trainingCoach").textContent=tr("correctAdvice");
  $("key"+k).classList.add("correct");
 }else{
  trn.errors++;data.keyErrors[trn.seq[trn.pos]]++;sound(true);
  showTrainingError(k,trn.seq[trn.pos]);
  $("trainingCoach").textContent=tr("wrongAdvice");
 }
 $("trainErrors").textContent=trn.errors;
 $("trainAccuracy").textContent="%"+Math.max(0,Math.round((trn.presses-trn.errors)/trn.presses*100));
 if(trn.pos>=trn.seq.length){finishTraining();return}
 renderSequence();
}
function finishTraining(){
 trn.active=false;clearInterval(trn.timer);
 let time=(Date.now()-trn.start)/1000;
 let acc=Math.max(0,Math.round((trn.presses-trn.errors)/trn.presses*100));
 data.sessions.push({date:new Date().toISOString(),time,accuracy:acc,errors:trn.errors,sequence:trn.seq});
 data.xp+=Math.max(10,Math.round(acc/2));
 let day=new Date().toISOString().slice(0,10);data.days[day]=(data.days[day]||0)+1;save();
 $("trainingProgress").style.width="100%";
 $("trainingCoach").textContent=tr("completed");
 $("trainingResultText").innerHTML=`${time.toFixed(2)} seconds · ${acc}% accuracy · ${trn.errors} errors`;
 $("trainingResult").classList.add("show");
}

/* REFLEKS */
function challenge(v){let per=v<=5?2400:v<=10?1900:v<=15?1500:v<=20?1100:v<=25?800:v<=30?550:350;return{count:v,per,total:v*per}}
function updateReflexSettings(){let v=+$("reflexSlider").value,s=challenge(v);$("reflexDifficultyLabel").textContent=v+" "+(lang==="tr"?"harf":"letters");$("reflexCount").textContent=v;$("reflexDuration").textContent=(s.per/1000).toFixed(2)+(lang==="tr"?" sn":" sec");$("reflexTotal").textContent=(lang==="tr"?"Tahmini test süresi: ":"Estimated test time: ")+(s.total/1000).toFixed(1)+" seconds."}
$("reflexSlider").addEventListener("input",updateReflexSettings);
let rx={active:false,ready:false,index:0,correct:0,wrong:0,seq:[],duration:0,start:0,timer:null,results:[],countdown:null};
function resetReflex(){
 clearTimeout(rx.timer);clearInterval(rx.countdown);rx.active=false;rx.ready=false;
 $("reflexStart").disabled=false;$("reflexLetter").textContent="READY";
 $("reflexStatus").textContent=tr("reflexReady");$("reflexProgress").style.width="0%";
 $("reflexCorrect").textContent="0";$("reflexWrong").textContent="0";
 $("reflexAverage").textContent="-";$("reflexResult").classList.remove("show");
}
function startReflex(){
 clearTimeout(rx.timer);clearInterval(rx.countdown);
 let s=challenge(+$("reflexSlider").value);
 rx={active:true,ready:false,index:0,correct:0,wrong:0,seq:Array.from({length:s.count},()=>"WASD"[Math.random()*4|0]),duration:s.per,start:0,timer:null,results:[],countdown:null};
 $("reflexStart").disabled=true;$("reflexResult").classList.remove("show");
 $("reflexCorrect").textContent="0";$("reflexWrong").textContent="0";$("reflexAverage").textContent="-";
 let n=3;$("reflexLetter").textContent=n;$("reflexStatus").textContent=lang==="tr"?"Hazırlan!":"Get ready!";
 rx.countdown=setInterval(()=>{n--;if(n>0)$("reflexLetter").textContent=n;else{clearInterval(rx.countdown);nextReflex()}},700);
}
function nextReflex(){
 if(!rx.active)return;if(rx.index>=rx.seq.length){finishReflex();return}
 rx.ready=true;$("reflexLetter").textContent=rx.seq[rx.index];
 $("reflexStatus").textContent=`${rx.index+1}/${rx.seq.length} · ${rx.seq[rx.index]}`;
 $("reflexProgress").style.width=(rx.index/rx.seq.length*100)+"%";rx.start=performance.now();
 rx.timer=setTimeout(()=>{if(!rx.active)return;rx.wrong++;$("reflexWrong").textContent=rx.wrong;rx.ready=false;nextReflex()},rx.duration);
}
function reflexKey(k){
 if(!rx.active||!rx.ready||!rx.start)return;
 if(k!==rx.seq[rx.index]){rx.wrong++;$("reflexWrong").textContent=rx.wrong;sound(true);return}
 clearTimeout(rx.timer);let elapsed=performance.now()-rx.start;rx.ready=false;
 rx.correct++;rx.results.push(elapsed);sound();
 $("reflexCorrect").textContent=rx.correct;$("reflexWrong").textContent=rx.wrong;
 rx.index++;nextReflex();
}
function finishReflex(){
 rx.active=false;rx.ready=false;$("reflexStart").disabled=false;$("reflexLetter").textContent="✓";
 $("reflexStatus").textContent=tr("reflexDone");$("reflexProgress").style.width="100%";
 let avg=rx.results.length?Math.round(rx.results.reduce((a,b)=>a+b,0)/rx.results.length):0;
 $("reflexAverage").textContent=avg?avg+" ms":"-";
 $("reflexResultText").innerHTML=`${rx.correct} correct · ${rx.wrong} errors or missed<br>Average reaction: ${avg||"-"} ms`;
 $("reflexResult").classList.add("show");data.xp+=Math.max(5,Math.round(rx.correct/2));save();
}

/* KLAVYE */
document.addEventListener("keydown",e=>{
 const k=e.key.toUpperCase();
 if(!["W","A","S","D"].includes(k)||e.repeat)return;
 const tag=e.target.tagName;
 const editable=e.target.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(tag);
 if(editable)return;
 if(gameActive&&!gamePaused)return;
 if(trn.active&&$("training").classList.contains("active")){e.preventDefault();trainingKey(k);return}
 if(rx.active&&rx.ready&&$("reflex").classList.contains("active")){e.preventDefault();reflexKey(k)}
});

/* 3D AIM TRAINER */
let THREE,renderer,scene,camera,raycaster;
let gameReady=false,gameActive=false,gamePaused=false;
let targets=[],keys={},lastFrame=0,gameTimer=null,raf=0;
let hits=0,misses=0,shots=0,score=0,timeLeft=60;
let preset="classic",playerHeight=1.7,mouseSensitivity=1;
let weapon,muzzleLight,muzzleFlash;
let impactMarks=[],tracers=[],weaponRecoil=0;
const presets={
 classic:{count:10,size:.35,movement:"none",duration:60,health:1},
 grid:{count:15,size:.45,movement:"none",duration:60,health:1},
 micro:{count:12,size:.16,movement:"none",duration:60,health:1},
 flick:{count:10,size:.28,movement:"fast",duration:45,health:1},
 tracking:{count:10,size:.38,movement:"slow",duration:60,health:1},
 custom:{count:10,size:.35,movement:"none",duration:60,health:1}
};
function selectPreset(name){
 preset=name;let p=presets[name];
 $("aimCount").value=p.count;$("aimSize").value=p.size;$("aimMovement").value=p.movement;$("aimDuration").value=p.duration;$("aimHealth").value=p.health;
 document.querySelectorAll(".preset").forEach(b=>b.classList.toggle("selected",b.dataset.preset===name));updateAimLabels();
}
$("presetGrid").addEventListener("click",e=>{let b=e.target.closest("[data-preset]");if(b)selectPreset(b.dataset.preset)});
function updateAimLabels(){
 let size=+$("aimSize").value;$("aimSizeLabel").textContent=lang==="tr"?(size<.22?"Çok küçük":size<.32?"Küçük":size<.45?"Normal":"Büyük"):(size<.22?"Very small":size<.32?"Small":size<.45?"Normal":"Large");
 $("sensitivityLabel").textContent=$("sensitivity").value+"x";
 $("aimCountLabel").textContent=$("aimCount").value;
 $("aimDurationLabel").textContent=$("aimDuration").value+(lang==="tr"?" sn":" sec");
}
["aimSize","sensitivity","aimCount","aimDuration"].forEach(id=>$(id).addEventListener("input",()=>{updateAimLabels();if(id==="aimCount"||id==="aimDuration")preset="custom"}));

async function init3D(){
 if(gameReady)return;
 THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
 const canvas=$("gameCanvas");
 renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x9db6cc);scene.fog=new THREE.Fog(0x9db6cc,25,85);
 camera=new THREE.PerspectiveCamera(85,canvas.clientWidth/canvas.clientHeight,.05,150);
 camera.position.set(0,playerHeight,8);camera.rotation.order="YXZ";raycaster=new THREE.Raycaster();raycaster.far=100;
 buildRoom();scene.add(new THREE.HemisphereLight(0xd9efff,0x263548,2));
 const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-8,15,10);sun.castShadow=true;scene.add(sun);
 createWeapon();window.addEventListener("resize",resize3D);gameReady=true;draw3D();
}
function buildRoom(){
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x293b4d,roughness:.9}));
 floor.rotation.x=-Math.PI/2;floor.position.y=0;floor.receiveShadow=true;scene.add(floor);
 const wallMat=new THREE.MeshStandardMaterial({color:0x41576c,roughness:.9});
 function wall(x,y,z,w,h,d){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);
  m.receiveShadow=true;m.castShadow=true;m.userData.isWall=true;scene.add(m);
 }
 wall(0,5,-24,50,10,1);wall(-25,5,0,1,10,50);wall(25,5,0,1,10,50);wall(0,5,25,50,10,1);
 const panelMat=new THREE.MeshStandardMaterial({color:0x25394d,roughness:.7});
 for(let x=-20;x<=20;x+=5){const p=new THREE.Mesh(new THREE.BoxGeometry(2.8,4,.2),panelMat);p.position.set(x,3.5,-23.35);scene.add(p)}
 const grid=new THREE.GridHelper(100,50,0x68839a,0x40566d);grid.position.y=.012;scene.add(grid);
 for(let x=-15;x<=15;x+=10){const l=new THREE.PointLight(0x8edfff,35,18);l.position.set(x,7,-4);scene.add(l)}
}
function createWeapon(){
 weapon=new THREE.Group();
 const dark=new THREE.MeshStandardMaterial({color:0x171e29,metalness:.8,roughness:.3});
 const metal=new THREE.MeshStandardMaterial({color:0x586879,metalness:.9,roughness:.25});
 const gripMat=new THREE.MeshStandardMaterial({color:0x10151d,roughness:.8});
 const body=new THREE.Mesh(new THREE.BoxGeometry(.19,.17,.48),dark);weapon.add(body);
 const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.38,12),metal);barrel.rotation.x=Math.PI/2;barrel.position.set(0,.025,-.36);weapon.add(barrel);
 const top=new THREE.Mesh(new THREE.BoxGeometry(.13,.055,.28),metal);top.position.set(0,.105,-.12);weapon.add(top);
 const grip=new THREE.Mesh(new THREE.BoxGeometry(.13,.28,.16),gripMat);grip.position.set(0,-.19,.08);grip.rotation.x=-.18;weapon.add(grip);
 const sight=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,.06),dark);sight.position.set(0,.16,-.2);weapon.add(sight);
 muzzleFlash=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),new THREE.MeshBasicMaterial({color:0xffe18a}));
 muzzleFlash.position.set(0,.025,-.58);muzzleFlash.visible=false;weapon.add(muzzleFlash);
 muzzleLight=new THREE.PointLight(0xffb347,0,3);muzzleLight.position.set(0,.03,-.62);weapon.add(muzzleLight);
 weapon.position.set(.34,-.3,-.62);camera.add(weapon);scene.add(camera);
}
function resize3D(){
 if(!renderer||!camera)return;
 const c=$("gameCanvas"),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
function createTarget(){
 const size=+$("aimSize").value;
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(size,24,18),new THREE.MeshStandardMaterial({color:$("aimTargetColor").value,emissive:new THREE.Color($("aimTargetColor").value).multiplyScalar(.22),emissiveIntensity:.6,roughness:.3,metalness:.1}));
 let x=0,y=0,z=0,valid=false;
 for(let attempt=0;attempt<2500;attempt++){
  x=(Math.random()-.5)*27;y=1.5+Math.random()*5;z=-5-Math.random()*17;
  valid=targets.every(o=>new THREE.Vector3(x,y,z).distanceTo(o.position)>=size+o.geometry.parameters.radius+1.15);
  if(valid)break;
 }
 if(!valid){mesh.geometry.dispose();mesh.material.dispose();return null}
 mesh.position.set(x,y,z);mesh.castShadow=true;
 mesh.userData={health:+$("aimHealth").value,baseX:x,baseY:y,baseZ:z,phase:Math.random()*6.28,speed:.7+Math.random()*1.2};
 scene.add(mesh);targets.push(mesh);
}
function updateAimTargetColor(){
 const color=$("aimTargetColor").value;data.settings.aimTargetColor=color;
 const base=new THREE.Color(color);
 targets.forEach(t=>{t.material.color.copy(base);t.material.emissive.copy(base).multiplyScalar(.22)});
 localStorage.setItem(STORE,JSON.stringify(data));
}
$("aimTargetColor").addEventListener("input",updateAimTargetColor);
function clearTargets(){targets.forEach(t=>{scene.remove(t);t.geometry.dispose();t.material.dispose()});targets=[]}
function clearMarks(){
 impactMarks.forEach(m=>{scene.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})});impactMarks=[];
}
function clearTracers(){tracers.forEach(t=>{scene.remove(t.line);t.line.geometry.dispose();t.line.material.dispose()});tracers=[]}
function spawnTargets(){clearTargets();let n=Math.min(15,Math.max(1,+$("aimCount").value||10));for(let i=0;i<n;i++)createTarget()}
async function beginAim(){
 try{
  await init3D();
  if(gameActive)resetAim(false);
  gameActive=true;gamePaused=false;hits=0;misses=0;shots=0;score=0;
  timeLeft=+$("aimDuration").value;camera.position.set(0,playerHeight,8);camera.rotation.set(0,0,0);
  keys={};mouseSensitivity=+$("sensitivity").value;weaponRecoil=0;
  clearMarks();clearTracers();spawnTargets();updateAimHud();
  $("aimResult").classList.remove("show");$("gameOverlay").classList.add("hidden");
  $("overlayButton").textContent="DEVAM ET";$("overlayReset").style.display="inline-block";
  $("gameCanvas").requestPointerLock();
  clearInterval(gameTimer);
  gameTimer=setInterval(()=>{if(!gameActive||gamePaused)return;timeLeft--;updateAimHud();if(timeLeft<=0)finishAim()},1000);
  lastFrame=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop3D);
 }catch(err){
  $("overlayTitle").textContent="3D YÜKLENEMEDİ";
  $("overlayText").textContent="WebGL desteklenmiyor olabilir. "+err.message;
  $("gameOverlay").classList.remove("hidden");
 }
}
function updateAimHud(){
 $("aimHits").textContent=hits;$("aimMisses").textContent=misses;
 $("aimAccuracy").textContent="%"+(shots?Math.round((shots-misses)/shots*100):0);
 $("aimTime").textContent=timeLeft;$("aimScore").textContent=score;
}
function loop3D(t){
 if(!gameActive||gamePaused)return;
 if(!lastFrame)lastFrame=t;const dt=Math.min((t-lastFrame)/1000,.04);lastFrame=t;
 const move=new THREE.Vector3(),forward=new THREE.Vector3();
 camera.getWorldDirection(forward);forward.y=0;forward.normalize();
 const right=new THREE.Vector3().setFromMatrixColumn(camera.matrix,0);right.y=0;right.normalize();
 if(keys.w)move.add(forward);if(keys.s)move.sub(forward);
 if(keys.d)move.add(right);if(keys.a)move.sub(right);
 if(move.lengthSq()>0){move.normalize().multiplyScalar(8*dt);camera.position.add(move);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-22,22);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-21,20)}
 const movement=$("aimMovement").value;
 if(movement!=="none"){
  const speed=movement==="fast"?2.8:1.1;
  targets.forEach((o,index)=>{
   const next=new THREE.Vector3(o.userData.baseX+Math.sin(t/600*o.userData.speed+o.userData.phase)*speed,o.userData.baseY+Math.sin(t/450+o.userData.phase)*speed*.4,o.userData.baseZ);
   let collision=false;
   for(let j=0;j<targets.length;j++){if(j===index)continue;const other=targets[j];if(next.distanceTo(other.position)<o.geometry.parameters.radius+other.geometry.parameters.radius+1.15){collision=true;break}}
   if(!collision)o.position.copy(next);
  });
 }
 if(weapon){weapon.position.x=.34;weapon.position.y=-.3+weaponRecoil;weapon.position.z=-.62;weaponRecoil=Math.min(0,weaponRecoil+dt*1.5)}
 renderer.render(scene,camera);
 tracers=tracers.filter(tr=>{
  tr.life-=dt;tr.line.material.opacity=Math.max(0,tr.life/.16);
  if(tr.life<=0){scene.remove(tr.line);tr.line.geometry.dispose();tr.line.material.dispose();return false}return true;
 });
 raf=requestAnimationFrame(loop3D);
}
function addTracer(start,end){
 const geo=new THREE.BufferGeometry().setFromPoints([start,end]);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffdf8b,transparent:true,opacity:1}));
 scene.add(line);tracers.push({line,life:.16});
}
function addWallMark(point,normal){
 const group=new THREE.Group(),red=new THREE.LineBasicMaterial({color:0xff263f,depthTest:false});
 const size=.19,up=new THREE.Vector3(0,1,0);
 if(Math.abs(normal.dot(up))>.92)up.set(1,0,0);
 const right=new THREE.Vector3().crossVectors(up,normal).normalize();
 const vertical=new THREE.Vector3().crossVectors(normal,right).normalize();
 const center=point.clone().add(normal.clone().multiplyScalar(.025));
 function slash(a,b){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),red.clone());line.renderOrder=10;group.add(line)}
 slash(center.clone().addScaledVector(right,-size).addScaledVector(vertical,-size),center.clone().addScaledVector(right,size).addScaledVector(vertical,size));
 slash(center.clone().addScaledVector(right,-size).addScaledVector(vertical,size),center.clone().addScaledVector(right,size).addScaledVector(vertical,-size));
 scene.add(group);impactMarks.push(group);
}
function flashWeapon(){
 if(!muzzleFlash)return;muzzleFlash.visible=true;muzzleLight.intensity=5;weaponRecoil=-.055;
 clearTimeout(flashWeapon.timer);
 flashWeapon.timer=setTimeout(()=>{if(muzzleFlash)muzzleFlash.visible=false;if(muzzleLight)muzzleLight.intensity=0},65);
}
function shoot3D(){
 if(!gameActive||gamePaused||document.pointerLockElement!==$("gameCanvas"))return;
 shots++;flashWeapon();raycaster.setFromCamera(new THREE.Vector2(0,0),camera);
 const targetHits=raycaster.intersectObjects(targets,false);
 const walls=scene.children.filter(o=>o.userData&&o.userData.isWall);
 const wallHits=raycaster.intersectObjects(walls,false);
 const origin=new THREE.Vector3();weapon.getWorldPosition(origin);
 let end;
 if(targetHits.length&&(!wallHits.length||targetHits[0].distance<wallHits[0].distance)){
  const target=targetHits[0].object;end=targetHits[0].point.clone();addTracer(origin,end);
  target.userData.health--;target.material.color.set(0xffd166);
  setTimeout(()=>{if(target.parent)target.material.color.set(0xff405f)},90);
  score+=25;
  if(target.userData.health<=0){
   scene.remove(target);targets=targets.filter(x=>x!==target);
   target.geometry.dispose();target.material.dispose();hits++;score+=75;createTarget();
   $("hitmarker").classList.remove("show");void $("hitmarker").offsetWidth;$("hitmarker").classList.add("show");sound();
  }else sound();
 }else if(wallHits.length){
  const hit=wallHits[0];end=hit.point.clone();addTracer(origin,end);
  addWallMark(hit.point,hit.face.normal.clone().transformDirection(hit.object.matrixWorld));
  misses++;sound(true);
 }else{
  end=new THREE.Vector3();camera.getWorldDirection(end);end.multiplyScalar(35).add(camera.position);
  addTracer(origin,end);misses++;sound(true);
 }
 updateAimHud();
}
function showAimOverlay(title,message,buttonText){
 $("overlayTitle").textContent=title;$("overlayText").textContent=message;
 $("overlayButton").textContent=buttonText;$("overlayReset").style.display="inline-block";
 $("gameOverlay").classList.remove("hidden");
}
function pauseAim(){
 if(!gameActive)return;gamePaused=true;keys={};cancelAnimationFrame(raf);
 if(document.pointerLockElement)document.exitPointerLock();
 showAimOverlay("DURAKLATILDI","Oyun duraklatıldı. Devam etmek veya skorları ve atış izlerini temizlemek için seçim yap.","DEVAM ET");
}
function resetAim(release=true){
 gameActive=false;gamePaused=false;clearInterval(gameTimer);cancelAnimationFrame(raf);keys={};
 if(document.pointerLockElement&&release)document.exitPointerLock();
 if(gameReady){clearTargets();clearMarks();clearTracers();if(camera){camera.position.set(0,playerHeight,8);camera.rotation.set(0,0,0)}draw3D()}
 hits=0;misses=0;shots=0;score=0;timeLeft=+$("aimDuration").value;updateAimHud();
 $("aimResult").classList.remove("show");$("overlayTitle").textContent="ANTRENMAN SIFIRLANDI";
 $("overlayText").textContent="Skor, hedefler ve bütün kırmızı atış izleri silindi.";
 $("overlayButton").textContent="YENİDEN BAŞLAT";$("overlayReset").style.display="none";
 $("gameOverlay").classList.remove("hidden");
}
function finishAim(){
 if(!gameActive)return;gameActive=false;gamePaused=false;clearInterval(gameTimer);cancelAnimationFrame(raf);
 if(document.pointerLockElement)document.exitPointerLock();
 const acc=shots?Math.round((shots-misses)/shots*100):0;
 data.aimGames.push({date:new Date().toISOString(),hits,misses,accuracy:acc,score});
 data.xp+=Math.max(5,Math.round(score/25));save();
 $("aimResultText").innerHTML=`<b>${score} puan</b><br>${hits} hedef · ${misses} ıskalama<br>%${acc} isabet`;
 $("aimResult").classList.add("show");
 showAimOverlay("ANTRENMAN TAMAMLANDI","Sonuçların kaydedildi. Yeni oyun başlatırsan atış izleri temizlenir.","TEKRAR OYNA");
 $("aimAdvice").textContent=acc>=85?"Çok iyi isabet oranı. Daha küçük hedeflerle çalışmayı deneyebilirsin.":acc>=60?"Güzel gidiyorsun. Hedefi takip ederken crosshair'i sakin tut.":"Önce hedefe nişan al, sonra ateş et.";
 draw3D();
}
function draw3D(){if(renderer&&scene&&camera)renderer.render(scene,camera)}
async function toggleFullscreen(){
 const frame=$("gameFrame");
 try{
  if(!document.fullscreenElement)await frame.requestFullscreen();
  else await document.exitFullscreen();
 }catch(err){toast("Tam ekran açılamadı. F tuşunu deneyebilirsin.")}
}
document.addEventListener("fullscreenchange",()=>{
 $("fullscreenBtn").textContent=document.fullscreenElement?"⛶ TAM EKRANDAN ÇIK":"⛶ TAM EKRAN";
 setTimeout(resize3D,100);
});
document.addEventListener("pointerlockchange",()=>{
 if(!gameActive)return;
 const locked=document.pointerLockElement===$("gameCanvas");
 if(!locked&&!gamePaused){gamePaused=true;keys={};cancelAnimationFrame(raf);showAimOverlay("DURAKLATILDI","Fare kilidi açıldı. Devam etmek veya sıfırlamak için aşağıdaki düğmeleri kullan.","DEVAM ET")}
 else if(locked){gamePaused=false;lastFrame=0;$("gameOverlay").classList.add("hidden");cancelAnimationFrame(raf);raf=requestAnimationFrame(loop3D)}
});
document.addEventListener("mousemove",e=>{
 if(!gameActive||gamePaused||document.pointerLockElement!==$("gameCanvas"))return;
 camera.rotation.y-=e.movementX*.002*mouseSensitivity;
 camera.rotation.x-=e.movementY*.002*mouseSensitivity;
 camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x,-1.45,1.45);
});
let adminSequence="",adminLastKeyAt=0;
const adminKeyMap={KeyB:"b",KeyL:"l",KeyA:"a",KeyZ:"z",KeyY:"y",Digit1:"1",Digit2:"2",KeyV:"v",KeyU:"u"};
window.addEventListener("keydown",e=>{
 if(!$("coach")?.classList.contains("active")){adminSequence="";return}
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 const ch=(e.key&&e.key.length===1?e.key:adminKeyMap[e.code]||"").toLowerCase();
 if(!ch)return;
 const now=Date.now();
 if(now-adminLastKeyAt>5000)adminSequence="";
 adminLastKeyAt=now;
 adminSequence=(adminSequence+ch).slice(-12);
 if(adminSequence.endsWith("blazy12yavuz")){
  adminSequence="";
  e.preventDefault();
  e.stopImmediatePropagation();
  showPage("admin");
  toast("Yönetici paneli açıldı.");
 }
},true);
document.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 if(k==="f"&&gameActive&&!e.repeat){e.preventDefault();toggleFullscreen();return}
 if(["w","a","s","d"].includes(k)&&gameActive&&!gamePaused){
  if(!["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName)){
   keys[k]=true;if(document.pointerLockElement===$("gameCanvas"))e.preventDefault();
  }
 }
 if(k==="escape"&&gameActive&&!gamePaused){pauseAim()}
});
document.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(k in keys)keys[k]=false});
window.addEventListener("blur",()=>{keys={}});
$("gameCanvas").addEventListener("mousedown",e=>{if(e.button===0)shoot3D()});
$("gameCanvas").addEventListener("click",()=>{
 if(gameActive&&!gamePaused&&document.pointerLockElement!==$("gameCanvas"))$("gameCanvas").requestPointerLock();
});

/* İSTATİSTİK VE ANTRENÖR */
function refreshCoach(){
 const ss=data.sessions;
 if(!ss.length){
  $("coachAnalysis").textContent=tr("coachEmpty");
  $("keyAnalysis").textContent=lang==="tr"?"Henüz veri yok.":"No data yet.";
  return;
 }
 const avg=Math.round(ss.reduce((a,item)=>a+item.accuracy,0)/ss.length);
 const intro=ss.length+" WASD "+(lang==="tr"?"antrenmanı tamamladın. Ortalama doğruluğun %":"sessions completed. Average accuracy: ")+avg+"%. ";
 const praise=avg>=95?(lang==="tr"?"Harika gidiyorsun.":"Excellent work."):avg>=80?(lang==="tr"?"Gelişimin iyi.":"You are improving."):(lang==="tr"?"Bir süre doğruluğa odaklan.":"Focus on accuracy for a while.");
 $("coachAnalysis").textContent=intro+praise;
 const entries=Object.entries(data.keyErrors).sort((a,b)=>b[1]-a[1]);
 const weak=entries.filter(item=>item[1]>=2);
 $("keyAnalysis").innerHTML=weak.length?weak.map(([key,count])=>key+" "+(lang==="tr"?"tuşu":"key")+": "+count+" "+(lang==="tr"?"hata":"errors")).join("<br>"):(lang==="tr"?"Şu an belirgin bir tuş sorunu yok.":"No clear key issues right now.");
}
function renderStats(){
 const ss=data.sessions,avg=ss.length?Math.round(ss.reduce((a,item)=>a+item.accuracy,0)/ss.length):0;
 $("statSessions").textContent=ss.length;$("statAccuracy").textContent="%"+avg;
 $("statAim").textContent=data.aimGames.reduce((m,item)=>Math.max(m,item.score),0);
 $("historyList").innerHTML=ss.slice().reverse().slice(0,15).map(item=>'<div class="stat" style="margin:6px 0"><b>%'+item.accuracy+' '+(lang==="tr"?"doğruluk":"accuracy")+'</b><span class="small">'+new Date(item.date).toLocaleString(lang==="tr"?"tr-TR":"en-US")+' · '+item.time.toFixed(2)+' '+(lang==="tr"?"sn":"sec")+' · '+item.errors+' '+(lang==="tr"?"hata":"errors")+'</span></div>').join("")||(lang==="tr"?"Henüz kayıt yok.":"No records yet.");
 const max=Math.max(1,...Object.values(data.keyErrors));
 $("keyBars").innerHTML=Object.entries(data.keyErrors).map(([key,count])=>'<div class="barrow"><b>'+key+'</b><div class="bar"><div style="width:'+count/max*100+'%"></div></div><span>'+count+'</span></div>').join("");
}
function renderAll(){
 const ss=data.sessions,avg=ss.length?Math.round(ss.reduce((a,s)=>a+s.accuracy,0)/ss.length):0;
 $("level").textContent=level();$("xp").textContent=data.xp;$("sessionCount").textContent=ss.length;
 $("homeSessions").textContent=ss.length;$("homeAccuracy").textContent="%"+avg;$("homeXP").textContent=data.xp;
 $("homeLast").textContent=ss.length?`%${ss[ss.length-1].accuracy} doğruluk · ${ss[ss.length-1].time.toFixed(2)} saniye`:"Henüz kayıt yok.";
 $("homeCoach").textContent=ss.length?avg>=90?"Güzel gidiyorsun. Performansını koru.":"Bir sonraki antrenmanda doğruluğa odaklan.":"İlk antrenmanını tamamla.";
 $("soundEnabled").checked=data.settings.sound;renderStats();translateWholeSite();
}
$("soundEnabled").addEventListener("change",()=>{data.settings.sound=$("soundEnabled").checked;save()});
function getAimProfile(){return {count:+$("aimCount").value,size:+$("aimSize").value,movement:$("aimMovement").value,duration:+$("aimDuration").value,health:+$("aimHealth").value,sensitivity:+$("sensitivity").value,targetColor:$("aimTargetColor").value,crosshair:{enabled:$("crosshairEnabled").checked,color:$("crosshairColor").value,size:+$("crosshairSize").value,thickness:+$("crosshairThickness").value,dot:+$("crosshairDot").value}}}
function refreshAimProfiles(){
 const select=$("profileSelect"),current=select.value;select.replaceChildren(new Option("Profil seç",""));
 const profiles=data.settings.profiles||{};
 Object.keys(profiles).sort((a,b)=>a.localeCompare(b)).forEach(name=>select.add(new Option(name,name)));
 if(profiles[current])select.value=current;
}
function saveAimProfile(){
 const name=$("profileName").value.trim();if(!name)return toast("Önce profil adı yaz.");
 data.settings.profiles=data.settings.profiles||{};data.settings.profiles[name]=getAimProfile();save();refreshAimProfiles();$("profileSelect").value=name;toast("Profil kaydedildi.");
}
function loadAimProfile(){
 const name=$("profileSelect").value,p=data.settings.profiles?.[name];if(!p)return toast("Bir profil seç.");
 $("aimCount").value=Math.min(15,Math.max(1,p.count||10));$("aimSize").value=p.size||.35;$("aimMovement").value=p.movement||"none";$("aimDuration").value=Math.min(120,Math.max(15,p.duration||60));$("aimHealth").value=p.health||1;$("sensitivity").value=p.sensitivity||1;$("aimTargetColor").value=p.targetColor||"#ff405f";updateAimTargetColor();
 if(p.crosshair){$("crosshairEnabled").checked=!!p.crosshair.enabled;$("crosshairColor").value=p.crosshair.color||"#ffffff";$("crosshairSize").value=p.crosshair.size||24;$("crosshairThickness").value=p.crosshair.thickness||2;$("crosshairDot").value=p.crosshair.dot??3;updateCrosshair()}
 preset="custom";updateAimLabels();toast("Profil yüklendi.");
}
function deleteAimProfile(){
 const name=$("profileSelect").value;if(!name||!data.settings.profiles?.[name])return toast("Silmek için profil seç.");
 delete data.settings.profiles[name];save();refreshAimProfiles();toast("Profil silindi.");
}
function clearAllData(){
 if(!confirm("Bütün antrenman kayıtları silinsin mi?"))return;
 const settings={...data.settings};data=defaults();data.settings=settings;save();toast("Veriler sıfırlandı");
}

/* BAŞLANGIÇ */
function loadSettings(){
 setThemeMode(data.settings.theme||"valorant");
 $("languageSelect").value=data.settings.language||"en";
 $("aimTargetColor").value=data.settings.aimTargetColor||"#ff405f";
 setLanguage(data.settings.language||"en");
 const c=data.settings.crosshair||defaults().settings.crosshair;
 $("crosshairEnabled").checked=c.enabled;
 $("crosshairColor").value=c.color;
 $("crosshairSize").value=c.size;
 $("crosshairThickness").value=c.thickness;
 $("crosshairDot").value=c.dot;
 updateCrosshair();
}
selectPreset("classic");
updateAimLabels();refreshAimProfiles();
updateReflexSettings();
renderAll();
refreshCoach();
loadSettings();
$("authGate").style.display="grid";
(async()=>{
 try{
  const {data:sessionData,error}=await supabaseClient.auth.getSession();if(error)throw error;
  if(sessionData.session){currentUser=sessionData.session.user;await loadUserData(currentUser.user_metadata?.username||currentUser.email?.split("@")[0]);await refreshAccountIndicator();}
  else $("authGate").style.display="grid";
 }catch(err){$("authGate").style.display="grid";$("authMessage").textContent=err.message||"Supabase bağlantısı kurulamadı."}
})();


/* Floating navigation: move the glow with the hovered/focused/active icon */
(()=>{
 const dock=document.getElementById("nav");
 if(!dock)return;
 const moveGlow=(button)=>{
  if(!button)return;
  const buttonRect=button.getBoundingClientRect();
  const dockRect=dock.getBoundingClientRect();
  const glowStyle=getComputedStyle(dock,"::before");
  const glowWidth=parseFloat(glowStyle.width)||48;
  /* Align from the dock's inner border edge, not its outer shadow. */
  const x=buttonRect.left-dockRect.left-dock.clientLeft+(buttonRect.width-glowWidth)/2;
  dock.style.setProperty("--dock-x",x+"px");
 };
 dock.addEventListener("pointerover",event=>{
  const button=event.target.closest("button[data-page]");
  if(button&&dock.contains(button))moveGlow(button);
 });
 dock.addEventListener("pointerleave",()=>{
  moveGlow(dock.querySelector("button.active:not([style*='display: none'])")||dock.querySelector("button.active"));
 });
 dock.addEventListener("focusin",event=>{
  const button=event.target.closest("button[data-page]");
  if(button)moveGlow(button);
 });
 dock.addEventListener("click",event=>{
  const button=event.target.closest("button[data-page]");
  if(button)requestAnimationFrame(()=>moveGlow(button));
 });
 const active=dock.querySelector("button.active");
 if(active)moveGlow(active);
})();
