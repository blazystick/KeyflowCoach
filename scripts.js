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
  aim:"3D Aim Trainer",lineups:"Lineup Kütüphanesi",matchAnalyzer:"Maç Analizörü",coach:"Antrenör",stats:"Performans",settings:"Ayarlar",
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
  aim:"3D Aim Trainer",lineups:"Lineup Library",matchAnalyzer:"Match Analyzer",coach:"Coach",stats:"Performance",settings:"Settings",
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
const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}});
let authMode="login",activeUsername="",currentUser=null,currentProfile=null;
function usernameToAuthEmail(username){
 return username.trim().toLowerCase()+"@keyflowcoach.invalid";
}
function toggleAuthMode(){
 authMode=authMode==="login"?"register":"login";
 $("authTitle").textContent=authMode==="login"?(lang==="tr"?"Hesabına giriş yap":"Log in to your account"):(lang==="tr"?"Yeni hesap oluştur":"Create a new account");
 $("authSubmit").textContent=authMode==="login"?(lang==="tr"?"Giriş yap":"Log in"):(lang==="tr"?"Kayıt ol":"Sign up");
 $("authToggle").textContent=authMode==="login"?(lang==="tr"?"Hesap oluştur":"Create account"):(lang==="tr"?"Giriş ekranına dön":"Back to log in");
 $("forgotPasswordOpen").textContent=lang==="tr"?"Şifremi unuttum":"Forgot password?";
 $("authPassword").value="";$("authMessage").textContent="";
 $("forgotPasswordOpen").hidden=authMode!=="login";
}

const APP_RELEASE_VERSION="1.0.0";
const RELEASE_FEATURE_CANDIDATES=[
 {slug:"wasd-training",title:"WASD Training",description:"A dedicated keyboard movement trainer with live key feedback, session tracking and performance history.",category:"feature",checks:()=>!!$("training")},
 {slug:"reflex-test",title:"Reflex Test",description:"A reaction-time challenge with timing results and personal performance tracking.",category:"feature",checks:()=>!!$("reflex")},
 {slug:"3d-aim-trainer",title:"3D Aim Trainer",description:"A 3D aim practice range with moving targets, configurable sensitivity and hit statistics.",category:"feature",checks:()=>!!$("gameCanvas")&&!!$("aim")},
 {slug:"lineup-library",title:"Lineup Library",description:"A searchable Valorant lineup library with map and agent-based browsing.",category:"feature",checks:()=>!!$("lineups")},
 {slug:"match-analyzer",title:"Match Analyzer",description:"A match review workspace for analyzing gameplay recordings and extracting coaching insights.",category:"feature",checks:()=>!!$("matchAnalyzer")},
 {slug:"smart-coach",title:"Smart Coach",description:"A coaching area that turns training performance into practical improvement suggestions.",category:"feature",checks:()=>!!$("coach")},
 {slug:"xp-level-system",title:"XP & Level System",description:"An account progression system with earned XP, levels and administrator controls.",category:"system",checks:()=>!!$("level")&&!!$("xp")&&!!$("adminLevelUsername")},
 {slug:"christmas-theme",title:"Christmas Theme",description:"A seasonal Christmas theme with falling snow, festive navigation details and interactive snow effects.",category:"theme",checks:()=>!!$("christmasEgg")&&!!document.querySelector('[data-default-theme="christmas"]')},
 {slug:"theme-customization",title:"Theme Customization",description:"Multiple visual themes with a saved default theme preference for the next visit.",category:"theme",checks:()=>!!$("defaultThemePickerModal")&&!!document.querySelector('[data-default-theme]')}
];
function detectedReleaseCandidates(){return RELEASE_FEATURE_CANDIDATES.filter(item=>{try{return !!item.checks()}catch{return false}})}
async function scanReleaseFeatures(){
 const status=$("releaseScanStatus");if(status)status.textContent=lang==="tr"?"Taranıyor...":"Scanning...";
 try{const result=await adminUsersRequest("releases-admin-list"),existing=new Set((result.releases||[]).map(x=>x.slug)),found=detectedReleaseCandidates();let added=0;
  for(const item of found){if(existing.has(item.slug))continue;await adminUsersRequest("release-upsert",{slug:item.slug,version:APP_RELEASE_VERSION,title:item.title,description:item.description,category:item.category,detected:true,sort_order:found.indexOf(item)*10});added++}
  if(status)status.textContent=lang==="tr"?(found.length+" özellik bulundu · "+added+" yeni eklendi"):(found.length+" features found · "+added+" new");await renderAdminReleases();
 }catch(err){if(status)status.textContent=err.message}
}
async function renderAdminReleases(){
 const root=$("adminReleaseList");if(!root)return;root.textContent=lang==="tr"?"Yükleniyor...":"Loading...";
 try{const result=await adminUsersRequest("releases-admin-list"),items=result.releases||[];
  if(!items.length){root.textContent=lang==="tr"?"Henüz yenilik yok. Tarama yap.":"No releases yet. Run a scan.";return}
  root.innerHTML=items.map(item=>'<article class="admin-release-item"><div><div class="admin-release-item-meta"><span>'+escapeAdminText(item.version||APP_RELEASE_VERSION)+'</span><small>'+(item.detected?(lang==="tr"?"Otomatik algılandı":"Auto-detected"):(lang==="tr"?"Manuel":"Manual"))+'</small></div><strong>'+escapeAdminText(item.title)+'</strong><p>'+escapeAdminText(item.description)+'</p></div><button type="button" class="danger" data-release-delete="'+escapeAdminText(item.id)+'">×</button></article>').join("");
 }catch(err){root.textContent=(lang==="tr"?"Yenilikler yüklenemedi: ":"Could not load releases: ")+err.message}
}
async function saveReleaseFeature(){
 const title=$("releaseTitleInput").value.trim(),description=$("releaseDescriptionInput").value.trim();if(!title||!description){toast(lang==="tr"?"Başlık ve açıklama gerekli.":"Title and description are required.");return}
 const slug=title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,80);
 try{await adminUsersRequest("release-upsert",{slug,version:$("releaseVersionInput").value.trim()||APP_RELEASE_VERSION,title,description,category:$("releaseCategoryInput").value,detected:false,sort_order:1000});$("releaseTitleInput").value="";$("releaseDescriptionInput").value="";await renderAdminReleases();toast(lang==="tr"?"Yenilik kaydedildi.":"Release note saved.");}catch(err){toast(err.message)}
}
async function deleteReleaseFeature(id){if(!confirm(lang==="tr"?"Bu yeniliği kaldırmak istiyor musun?":"Remove this release note?"))return;try{await adminUsersRequest("release-delete",{releaseId:id});await renderAdminReleases()}catch(err){toast(err.message)}}
async function openReleaseNotes(){
 const modal=$("releaseNotesModal");if(!modal)return;$("releaseNotesVersion").textContent="v"+APP_RELEASE_VERSION;$("releaseNotesList").textContent=lang==="tr"?"Yükleniyor...":"Loading...";modal.hidden=false;modal.setAttribute("aria-hidden","false");modal.classList.add("open");
 try{const result=await adminUsersRequest("releases-list"),items=result.releases||[];$("releaseNotesList").innerHTML=items.map(item=>'<article class="release-note-item"><div class="release-note-item-head"><strong>'+escapeAdminText(item.title)+'</strong><span>v'+escapeAdminText(item.version||APP_RELEASE_VERSION)+'</span></div><p>'+escapeAdminText(item.description)+'</p></article>').join("")||'<p class="small">'+(lang==="tr"?"Bu sürüm için henüz yenilik eklenmedi.":"No release notes yet.")+'</p>'}catch(err){$("releaseNotesList").textContent=err.message}
}
function closeReleaseNotes(){const modal=$("releaseNotesModal");if(modal){modal.classList.remove("open");modal.hidden=true;modal.setAttribute("aria-hidden","true")}}

let announcementsLoaded=false;
function renderAnnouncement(announcement){
 const host=$("siteAnnouncement");if(!host)return;if(!announcement){host.hidden=true;host.innerHTML="";return}
 const kinds={
  info:{icon:"ⓘ",label:lang==="tr"?"BİLGİLENDİRME":"INFORMATION"},
  update:{icon:"↗",label:lang==="tr"?"GÜNCELLEME":"UPDATE"},
  success:{icon:"✦",label:lang==="tr"?"ETKİNLİK / BAŞARI":"EVENT / SUCCESS"},
  warning:{icon:"!",label:lang==="tr"?"ÖNEMLİ UYARI":"IMPORTANT"}
 };
 const kind=["info","success","warning","update"].includes(announcement.type)?announcement.type:"info";
 const visual=kinds[kind],title=escapeAdminText(announcement.title),message=escapeAdminText(announcement.message);
 host.className="site-announcement announcement-"+kind;
 host.innerHTML=(kind==="update"?'<button type="button" class="announcement-mark announcement-release-trigger" id="openReleaseNotes" aria-label="View release notes">'+visual.icon+'</button>':'<div class="announcement-mark">'+visual.icon+'</div>')+'<div class="announcement-copy"><span class="announcement-type-label">'+visual.label+'</span><strong>'+title+'</strong><p>'+message+'</p></div>';
 host.hidden=false;
 const trigger=$("openReleaseNotes");if(trigger)trigger.addEventListener("click",openReleaseNotes);
}
async function loadSiteAnnouncements(){try{const result=await adminUsersRequest("announcements-list");announcementsLoaded=true;renderAnnouncement(result.announcements?.[0]||null)}catch(err){console.warn("Announcements unavailable:",err.message)}}
async function renderAdminAnnouncements(){
 const root=$("adminAnnouncementList");if(!root)return;root.textContent=lang==="tr"?"Duyurular yükleniyor...":"Loading announcements...";
 try{const result=await adminUsersRequest("announcements-admin-list");
  if(!result.announcements?.length){root.textContent=lang==="tr"?"Henüz duyuru yok.":"No announcements yet.";return}
  root.innerHTML=result.announcements.map(a=>{
   const title=escapeAdminText(a.title),message=escapeAdminText(a.message),id=escapeAdminText(a.id);
   const date=new Date(a.created_at).toLocaleString(lang==="tr"?"tr-TR":"en-US");
   const expiry=a.expires_at?(lang==="tr"?"Bitiş: ":"Ends: ")+new Date(a.expires_at).toLocaleString(lang==="tr"?"tr-TR":"en-US"):(lang==="tr"?"Süresiz":"No expiry");
   const types={info:lang==="tr"?"Bilgilendirme":"Information",update:lang==="tr"?"Güncelleme":"Update",success:lang==="tr"?"Başarı / Etkinlik":"Success / Event",warning:lang==="tr"?"Önemli uyarı":"Important"};
   const type=["info","update","success","warning"].includes(a.type)?a.type:"info";
   return '<article class="admin-announcement-row admin-announcement-'+type+'"><div class="admin-announcement-card-head"><span class="admin-announcement-type type-'+type+'">'+types[type]+'</span><small>'+date+'</small></div><strong class="admin-announcement-title">'+title+'</strong><p>'+message+'</p><div class="admin-announcement-card-foot"><small>'+expiry+'</small><button class="danger" data-announcement-delete="'+id+'">'+(lang==="tr"?"Yayından kaldır":"Unpublish")+'</button></div></article>';
  }).join("");
 }catch(err){root.textContent=(lang==="tr"?"Duyurular yüklenemedi: ":"Could not load announcements: ")+err.message}
}
async function createAdminAnnouncement(){
 const title=$("adminAnnouncementTitle").value.trim(),message=$("adminAnnouncementMessage").value.trim(),type=$("adminAnnouncementType").value,days=Number($("adminAnnouncementDuration").value);
 if(!title||!message){toast(lang==="tr"?"Başlık ve mesaj gerekli.":"Title and message are required.");return}
 try{await adminUsersRequest("announcement-create",{title,message,type,durationDays:days});$("adminAnnouncementTitle").value="";$("adminAnnouncementMessage").value="";toast(lang==="tr"?"Duyuru yayınlandı.":"Announcement published.");await renderAdminAnnouncements();await loadSiteAnnouncements()}catch(err){toast(err.message);await renderAdminAnnouncements()}
}
async function deleteAdminAnnouncement(id){
 if(!confirm(lang==="tr"?"Bu duyuruyu silmek istediğine emin misin?":"Delete this announcement?"))return;
 try{await adminUsersRequest("announcement-delete",{announcementId:id});toast(lang==="tr"?"Duyuru silindi.":"Announcement deleted.");await renderAdminAnnouncements();await loadSiteAnnouncements()}catch(err){toast(err.message)}
}
async function loadUserData(username){
 currentUser=(await supabaseClient.auth.getUser()).data.user;
 if(!currentUser)throw new Error("Oturum bulunamadı. Lütfen tekrar giriş yap.");
 window.dispatchEvent(new Event("keyflow:user-ready"));
 const p=await supabaseClient.from("profiles").select("username,role").eq("id",currentUser.id).maybeSingle();
  if(p.error)throw new Error("Profil yüklenemedi: "+p.error.message);
  currentProfile=p.data||{username:username||currentUser.user_metadata?.username||currentUser.email?.split("@")[0]||"User",role:"user"};activeUsername=currentProfile.username||username||currentUser.email;
 rememberBrowserAccount(currentUser,currentProfile);
 STORE="keyflow_user_"+currentUser.id;
 const r=await supabaseClient.from("user_data").select("data").eq("user_id",currentUser.id).maybeSingle();
 if(r.error)throw new Error("Antrenman verileri yüklenemedi: "+r.error.message);
 if(!r.data){const initialData=defaults();const created=await supabaseClient.from("user_data").upsert({user_id:currentUser.id,data:initialData,updated_at:new Date().toISOString()},{onConflict:"user_id"});if(created.error)throw new Error("Hesap verileri başlatılamadı: "+created.error.message);}
 const remoteData=r.data?.data||defaults();
 data={...defaults(),...remoteData,settings:{...defaults().settings,...(remoteData.settings||{})}};
 data.keyErrors={...defaults().keyErrors,...(data.keyErrors||{})};
 localStorage.setItem(STORE,JSON.stringify(data));
 $("authGate").style.display="none";$("authGate").setAttribute("aria-hidden","true");document.body.classList.remove("auth-required");loadSettings();renderAll();refreshCoach();refreshAimProfiles();updateAimLabels();loadSiteAnnouncements();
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
  if(roleEl)roleEl.textContent=lang==="tr"?"Giriş yapılmadı":"Not signed in";
  const logoutButton=document.querySelector(".header-logout");if(logoutButton)logoutButton.hidden=true;
  if(avatar)avatar.textContent="?";
  if(adminBtn)adminBtn.style.display="none";
  syncGuestPageLocks();
  return;
 }
 const logoutButton=document.querySelector(".header-logout");if(logoutButton)logoutButton.hidden=false;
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
 if(avatar){const photo=data.settings?.avatarDataUrl;if(photo){avatar.innerHTML="";const image=document.createElement("img");image.src=photo;image.alt="Profile photo";avatar.appendChild(image);}else avatar.textContent=displayName.trim().charAt(0).toUpperCase()||"?";}
 if(adminBtn)adminBtn.style.display=role==="admin"?"block":"none";
 rememberBrowserAccount(currentUser,{username:displayName,role});
 syncGuestPageLocks();
}


function refreshAccountModalLanguage(){
 const n=lang==="tr"?0:1,words={edit:["Düzenle","Edit"],save:["Kaydet","Save"],cancel:["Vazgeç","Cancel"],change:["Değiştir","Change"],info:["Kullanıcı bilgileri","User information"]};
 $("accountNameEdit").textContent=words.edit[n];$("accountPasswordEdit").textContent=words.edit[n];
 $("accountNameSave").textContent=words.save[n];$("accountNameCancel").textContent=words.cancel[n];
 $("accountInfoEnter").querySelector(".account-info-entry-label").textContent=words.info[n];
 const hover=$("accountPhotoInput")?.previousElementSibling?.querySelector(".account-photo-hover");if(hover)hover.textContent=words.change[n];
}
function updateAccountAvatar(name){const photo=data.settings?.avatarDataUrl;for(const id of ["accountModalAvatar"]){const el=$(id);if(!el)continue;el.innerHTML="";if(photo){const img=document.createElement("img");img.src=photo;img.alt="Profile photo";el.appendChild(img);}else el.textContent=(name||"?").charAt(0).toUpperCase();}}
function openAccountSettings(){
 if(!currentUser){openGuestAuth("login");return;}
 const dropdown=$("accountDropdown");
 if(!dropdown)return;
 const name=currentProfile?.username||currentUser.user_metadata?.username||currentUser.email?.split("@")[0]||"User";
 $("accountModalName").textContent=name;
 $("accountNameValue").textContent=name;
 $("accountNameInput").value=name;
 $("accountModalRole").textContent=(currentProfile?.role||"user").toUpperCase();
 updateAccountAvatar(name);
 $("accountSettingsMessage").textContent="";
 $("accountNameValue").hidden=false;$("accountNameInput").hidden=true;
 $("accountNameEdit").hidden=false;$("accountNameSave").hidden=true;$("accountNameCancel").hidden=true;
 $("accountDetailsView").hidden=true;
 $("accountInfoModal").hidden=true;
 $("accountInfoModal").classList.remove("visible");
 $("accountInfoModal").setAttribute("aria-hidden","true");
 $("accountInfoEnter").setAttribute("aria-expanded","false");
 dropdown.hidden=!dropdown.hidden;
 dropdown.classList.toggle("open",!dropdown.hidden);$("accountIndicator").setAttribute("aria-expanded",String(!dropdown.hidden));
 if(!dropdown.hidden){const anchor=$("accountIndicator").getBoundingClientRect(),width=Math.min(190,innerWidth-28);dropdown.style.width=anchor.width+"px";dropdown.style.top=anchor.bottom+"px";dropdown.style.left=Math.max(8,Math.min(anchor.left,innerWidth-anchor.width-8))+"px";dropdown.style.right="auto";}
}
function closeAccountSettings(){
 const dropdown=$("accountDropdown");
 if(!dropdown)return;
 dropdown.classList.remove("open");
 setTimeout(()=>{dropdown.hidden=true;$("accountDetailsView").hidden=true;$("accountInfoEnter").setAttribute("aria-expanded","false");$("accountIndicator").setAttribute("aria-expanded","false");},180);
}
$("accountIndicator")?.addEventListener("click",event=>{event.stopPropagation();openAccountSettings();});
const closeAccountInfoModal=()=>{
 const modal=$("accountInfoModal");
 if(!modal||modal.hidden)return;
 modal.classList.remove("visible");
 modal.setAttribute("aria-hidden","true");
 $("accountInfoEnter").setAttribute("aria-expanded","false");
 setTimeout(()=>{modal.hidden=true;$("accountDetailsView").hidden=true;},220);
};
$("accountInfoEnter")?.addEventListener("click",()=>{
 const modal=$("accountInfoModal");
 $("accountDetailsView").hidden=false;
 modal.hidden=false;
 modal.setAttribute("aria-hidden","false");
 $("accountInfoEnter").setAttribute("aria-expanded","true");
 requestAnimationFrame(()=>modal.classList.add("visible"));
});
$("accountInfoModal")?.addEventListener("click",event=>{
 if(event.target.id==="accountInfoModal")closeAccountInfoModal();
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape")closeAccountInfoModal();
});
document.addEventListener("click",event=>{if(!$("accountDropdown")?.hidden&&!event.target.closest("#accountDropdown")&&!event.target.closest("#accountIndicator"))closeAccountSettings();});
$("accountNameEdit")?.addEventListener("click",()=>{
 $("accountNameValue").hidden=true;$("accountNameInput").hidden=false;
 $("accountNameInput").value=$("accountNameValue").textContent;
 $("accountNameEdit").hidden=true;$("accountNameSave").hidden=false;$("accountNameCancel").hidden=false;
 $("accountNameInput").focus();$("accountNameInput").select();
});
$("accountNameCancel")?.addEventListener("click",()=>{
 $("accountNameInput").value=$("accountNameValue").textContent;
 $("accountNameInput").hidden=true;$("accountNameValue").hidden=false;
 $("accountNameEdit").hidden=false;$("accountNameSave").hidden=true;$("accountNameCancel").hidden=true;
});
$("accountNameSave")?.addEventListener("click",async()=>{
 const name=$("accountNameInput").value.trim(),message=$("accountSettingsMessage");
 if(!/^[a-zA-Z0-9_]{3,20}$/.test(name)){message.textContent=lang==="tr"?"Kullanıcı adı 3-20 karakter olmalı; harf, sayı ve _ kullan.":"Username must be 3–20 characters and use letters, numbers or _.";return;}
 try{
  const {error}=await supabaseClient.from("profiles").update({username:name}).eq("id",currentUser.id);if(error)throw error;
  const meta=await supabaseClient.auth.updateUser({data:{username:name}});if(meta.error)throw meta.error;
  currentProfile={...currentProfile,username:name};activeUsername=name;await refreshAccountIndicator();
  $("accountModalName").textContent=name;$("accountNameValue").textContent=name;
  $("accountNameInput").hidden=true;$("accountNameValue").hidden=false;$("accountNameEdit").hidden=false;$("accountNameSave").hidden=true;$("accountNameCancel").hidden=true;
  message.textContent=lang==="tr"?"Kullanıcı adı başarıyla güncellendi.":"Username updated successfully.";
 }catch(error){message.textContent=(lang==="tr"?"Güncellenemedi: ":"Could not update: ")+(error.message||"Unknown error");}
});
function openPasswordChange(){
 const modal=$("passwordChangeModal");
 closeAccountSettings();
 $("passwordChangeForm").reset();
 $("passwordOldStep").hidden=false;
 $("passwordNewStep").hidden=true;
 $("passwordStepOne").classList.add("active");
 $("passwordStepTwo").classList.remove("active");
 $("passwordChangeNext").textContent=lang==="tr"?"Devam":"Continue";
 $("passwordChangeMessage").textContent="";
 $("passwordChangeTitle").textContent=lang==="tr"?"Mevcut şifreni doğrula":"Verify your current password";
 $("passwordChangeDescription").textContent=lang==="tr"?"Devam etmek için mevcut şifreni gir.":"Enter your current password to continue.";
 modal.hidden=false;
 modal.setAttribute("aria-hidden","false");
 requestAnimationFrame(()=>modal.classList.add("visible"));
 setTimeout(()=>$("accountOldPassword").focus(),180);
}
function closePasswordChange(){const modal=$("passwordChangeModal");if(!modal||modal.hidden)return;modal.classList.remove("visible");modal.setAttribute("aria-hidden","true");setTimeout(()=>{modal.hidden=true;},240);}
$("accountPasswordEdit")?.addEventListener("click",openPasswordChange);$("passwordChangeClose")?.addEventListener("click",closePasswordChange);$("passwordChangeCancel")?.addEventListener("click",closePasswordChange);$("passwordChangeModal")?.addEventListener("click",event=>{if(event.target.id==="passwordChangeModal")closePasswordChange();});
$("passwordChangeForm")?.addEventListener("submit",async event=>{
 event.preventDefault();const message=$("passwordChangeMessage");if($("passwordNewStep").hidden){try{const check=await supabaseClient.auth.signInWithPassword({email:currentUser.email,password:$("accountOldPassword").value});if(check.error)throw new Error(lang==="tr"?"Eski şifre hatalı.":"Current password is incorrect.");$("passwordOldStep").hidden=true;$("passwordNewStep").hidden=false;$("passwordStepTwo").classList.add("active");$("passwordChangeTitle").textContent=lang==="tr"?"Yeni şifreni belirle":"Choose your new password";$("passwordChangeDescription").textContent=lang==="tr"?"Yeni şifreni iki alana da yaz.":"Enter your new password twice.";$("passwordChangeNext").textContent=lang==="tr"?"Kaydet":"Save";$("accountNewPassword").focus();}catch(error){message.textContent=error.message;}return;}
 const next=$("accountNewPassword").value,repeat=$("accountRepeatPassword").value;if(next.length<10){message.textContent=lang==="tr"?"Yeni şifre en az 10 karakter olmalı.":"New password must be at least 10 characters.";return;}if(next!==repeat){message.textContent=lang==="tr"?"Yeni şifreler eşleşmiyor.":"New passwords do not match.";return;}
 try{const changed=await supabaseClient.auth.updateUser({password:next});if(changed.error)throw changed.error;closePasswordChange();$("accountSettingsMessage").textContent=lang==="tr"?"Şifre başarıyla güncellendi.":"Password updated successfully.";}catch(error){message.textContent=error.message||(lang==="tr"?"Şifre güncellenemedi.":"Password could not be updated.");}
});







$("accountNameForm")?.addEventListener("submit",async event=>{
 event.preventDefault();const name=$("accountNameInput").value.trim(),message=$("accountSettingsMessage");
 if(!/^[a-zA-Z0-9_]{3,20}$/.test(name)){message.textContent=lang==="tr"?"Kullanıcı adı 3-20 karakter olmalı; harf, sayı ve _ kullan.":"Username must be 3–20 characters and use letters, numbers or _.";return;}
 try{
  const {error}=await supabaseClient.from("profiles").update({username:name}).eq("id",currentUser.id);if(error)throw error;
  const meta=await supabaseClient.auth.updateUser({data:{username:name}});if(meta.error)throw meta.error;
  currentProfile={...currentProfile,username:name};activeUsername=name;await refreshAccountIndicator();
  $("accountModalName").textContent=name;$("accountNameValue").textContent=name;$("accountNameForm").hidden=true;
  message.textContent=lang==="tr"?"Kullanıcı adı başarıyla güncellendi.":"Username updated successfully.";
 }catch(error){message.textContent=(lang==="tr"?"Güncellenemedi: ":"Could not update: ")+(error.message||"Unknown error");}
});
$("accountPasswordForm")?.addEventListener("submit",async event=>{
 event.preventDefault();const oldPassword=$("accountOldPassword").value,newPassword=$("accountNewPassword").value,repeat=$("accountRepeatPassword").value,message=$("accountSettingsMessage");
 if(newPassword.length<10){message.textContent=lang==="tr"?"Yeni şifre en az 10 karakter olmalı.":"New password must be at least 10 characters.";return;}
 if(newPassword!==repeat){message.textContent=lang==="tr"?"Yeni şifreler eşleşmiyor.":"New passwords do not match.";return;}
 try{
  const check=await supabaseClient.auth.signInWithPassword({email:currentUser.email,password:oldPassword});
  if(check.error)throw new Error(lang==="tr"?"Eski şifre hatalı.":"Current password is incorrect.");
  const changed=await supabaseClient.auth.updateUser({password:newPassword});if(changed.error)throw changed.error;
  $("accountPasswordForm").reset();$("accountPasswordForm").hidden=true;
  message.textContent=lang==="tr"?"Şifre başarıyla güncellendi.":"Password updated successfully.";
 }catch(error){message.textContent=error.message||(lang==="tr"?"Şifre güncellenemedi.":"Password could not be updated.");}
});
$("accountPhotoInput")?.addEventListener("change",event=>{
 const file=event.target.files?.[0];if(!file)return;const message=$("accountSettingsMessage");
 if(!file.type.startsWith("image/")){message.textContent=lang==="tr"?"Lütfen bir görsel seç.":"Please choose an image.";return;}
 if(file.size>8*1024*1024){message.textContent=lang==="tr"?"Görsel en fazla 8 MB olabilir.":"Image must be 8 MB or smaller.";return;}
 const reader=new FileReader();
 reader.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   const canvas=document.createElement("canvas"),scale=Math.min(1,256/Math.max(img.width,img.height));
   canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
   data.settings.avatarDataUrl=canvas.toDataURL("image/jpeg",.78);save();
   updateAccountAvatar(currentProfile?.username||currentUser.user_metadata?.username||currentUser.email?.split("@")[0]||"User");
   refreshAccountIndicator();message.textContent=lang==="tr"?"Profil fotoğrafı başarıyla güncellendi.":"Profile photo updated successfully.";
  };img.src=reader.result;
 };reader.readAsDataURL(file);event.target.value="";
});

async function checkAccountBan(username){
 const response=await fetch(SUPABASE_URL+"/functions/v1/admin-users",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({action:"check-ban",username})});
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||"Hesap durumu kontrol edilemedi.");
 return result;
}
function showBanScreen(ban){
 const screen=$("accountBanScreen");
 if(!screen)return;
 let categoryNav=$("banCategoryNav");
 if(!categoryNav){
  const source=$("nav");
  if(source){
   categoryNav=source.cloneNode(true);categoryNav.id="banCategoryNav";
   categoryNav.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));
   categoryNav.querySelector('[data-page="admin"]')?.remove();
   categoryNav.querySelectorAll("button").forEach(button=>{button.type="button";button.removeAttribute("style");});
   screen.appendChild(categoryNav);
   categoryNav.addEventListener("click",event=>{
    const button=event.target.closest("[data-page]");
    if(!button)return;
    event.preventDefault();
    showPage(button.dataset.page);
    categoryNav.querySelectorAll("[data-page]").forEach(item=>item.classList.toggle("active",item.dataset.page===button.dataset.page));
   });
  }
 }
 if(categoryNav){
  const current=document.querySelector("#nav button.active")?.dataset.page||"home";
  categoryNav.querySelectorAll("[data-page]").forEach(button=>button.classList.toggle("active",button.dataset.page===current));
 }
 const permanent=ban.permanent===true;
 const until=ban.expiresAt?new Date(ban.expiresAt):null;
 const remaining=until?Math.max(0,until.getTime()-Date.now()):0;
 const totalMinutes=Math.max(1,Math.ceil(remaining/60000));
 const totalHours=Math.floor(totalMinutes/60);
 const totalDays=Math.floor(totalHours/24);
 let duration="";
 if(permanent)duration=lang==="tr"?"Kalıcı":"Permanent";
 else if(totalDays>0)duration=lang==="tr"?totalDays+" gün "+(totalHours%24)+" saat":totalDays+" days "+(totalHours%24)+" hours";
 else if(totalHours>0)duration=lang==="tr"?totalHours+" saat "+(totalMinutes%60)+" dakika":totalHours+" hours "+(totalMinutes%60)+" minutes";
 else duration=lang==="tr"?totalMinutes+" dakika":totalMinutes+" minutes";
 $("banScreenTitle").textContent=lang==="tr"?"HESABIN BANLANDI":"YOUR ACCOUNT IS BANNED";
 $("banScreenReasonLabel").textContent=lang==="tr"?"BAN NEDENİ":"BAN REASON";
 $("banScreenReason").textContent=ban.reason||(lang==="tr"?"Belirtilmedi":"No reason provided.");
 $("banScreenDurationLabel").textContent=lang==="tr"?"BAN SÜRESİ":"BAN DURATION";
 $("banScreenDuration").textContent=duration;
 $("banScreenNote").textContent=lang==="tr"?"Ban süresi bitene kadar bu hesabı kullanamazsın.":"You cannot access this account until the ban expires.";
 screen.hidden=false;const logoutButton=$("banScreenLogout");if(logoutButton){logoutButton.hidden=false;logoutButton.textContent=lang==="tr"?"Çıkış yap":"LOG OUT";}
 screen.setAttribute("aria-hidden","false");
}
let pendingSecurityUsername="";
async function securityQuestionsRequest(action,answers){
 const {data:sessionData}=await supabaseClient.auth.getSession();
 const token=sessionData.session?.access_token;
 if(!token)throw new Error(lang==="tr"?"Oturum bulunamadı. Tekrar giriş yap.":"Session not found. Please sign in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/admin-users",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token},body:JSON.stringify({action,answers})});
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||(lang==="tr"?"Güvenlik işlemi başarısız oldu.":"Security setup failed."));
 return result;
}
function showSecuritySetup(username){
 pendingSecurityUsername=username||currentUser?.user_metadata?.username||"";
 const modal=$("securitySetupModal");if(!modal)return;
 $("authGate").style.display="none";
 $("securitySetupTitle").textContent=lang==="tr"?"Güvenlik sorularını kaydet":"Set up your security questions";
 $("securitySetupDescription").textContent=lang==="tr"?"Aşağıdaki üç sorudan yalnızca birini seç ve cevabını yaz. Kaydettikten sonra soru ve cevabını değiştiremezsin.":"Choose just one of the three questions below and enter your answer. Once saved, neither the question nor its answer can be changed.";
 const choice=$("securityQuestionChoice");choice.innerHTML=lang==="tr"?'<option value="teacher">İlkokul öğretmeninin adı</option><option value="film">En sevdiğin film</option><option value="country">En çok gitmek istediğin ülke</option>':'<option value="teacher">Your primary school teacher\'s name</option><option value="film">Your favorite movie</option><option value="country">The country you want to visit most</option>';
 $("securityQuestionAnswer").value="";updateSecurityQuestionLabel();
 $("securitySetupSubmit").textContent=lang==="tr"?"Uygula":"Apply";
 $("securitySetupLogout").textContent=lang==="tr"?"Çıkış yap":"Log out";
 $("securitySetupMessage").textContent="";modal.hidden=false;modal.setAttribute("aria-hidden","false");
}
function updateSecurityQuestionLabel(){
 const key=$("securityQuestionChoice")?.value||"teacher",label=$("securityQuestionLabel"),answer=$("securityQuestionAnswer");
 if(!label||!answer)return;
 const labels=lang==="tr"?{teacher:"İlkokul öğretmeninin adı",film:"En sevdiğin film",country:"En çok gitmek istediğin ülke"}:{teacher:"Your primary school teacher's name",film:"Your favorite movie",country:"The country you want to visit most"};
 label.textContent=labels[key];answer.placeholder=lang==="tr"?"Cevabını yaz...":"Enter your answer";
}
async function saveSecuritySetup(){
 const questionKey=$("securityQuestionChoice").value,answer=$("securityQuestionAnswer").value.trim();
 const message=$("securitySetupMessage"),button=$("securitySetupSubmit");
 if(answer.length<2||answer.length>120){message.textContent=lang==="tr"?"Cevap en az 2, en fazla 120 karakter olmalı.":"Your answer must contain 2–120 characters.";return}
 button.disabled=true;message.textContent=lang==="tr"?"Güvenlik cevabı kaydediliyor...":"Saving your security answer...";
 try{await securityQuestionsRequest("security-save",{questionKey,answer});$("securitySetupModal").hidden=true;$("securitySetupModal").setAttribute("aria-hidden","true");await loadUserData(pendingSecurityUsername);await refreshAccountIndicator();$("authPassword").value="";pendingSecurityUsername="";}
 catch(error){message.textContent=error.message||(lang==="tr"?"Kaydetme başarısız.":"Could not save your answer.");}finally{button.disabled=false}
}
let forgotStep=1,forgotMaxStep=1,forgotResetToken="",forgotResetUsername="";
function openForgotPassword(){if(authMode!=="login")return;$("forgotPasswordTitle").textContent=lang==="tr"?"Şifreni sıfırla":"Reset your password";$("forgotPasswordDescription").textContent=lang==="tr"?"Üç aşamayı tamamlayarak şifreni yenile.":"Complete the three steps to reset your password.";const labels={forgotUsernameLabel:["Kullanıcı adı","Username"],forgotQuestionLabel:["Hesabına kayıtlı güvenlik sorusu","Security question saved to your account"],forgotAnswerLabel:["Güvenlik sorusunun cevabı","Security answer"],forgotNewPasswordLabel:["Yeni şifre (en az 10 karakter)","New password (at least 10 characters)"],forgotConfirmPasswordLabel:["Yeni şifreyi tekrar yaz","Confirm new password"],forgotContinue1:["Devam et","Continue"],forgotContinue2:["Devam et","Continue"],forgotPasswordApply:["Şifreyi sıfırla","Reset password"],forgotPasswordBack:["Girişe dön","Back to login"]};for(const [id,v] of Object.entries(labels))$(id).textContent=v[lang==="tr"?0:1];$("forgotPasswordMessage").textContent="";["forgotUsername","forgotSecurityAnswer","forgotNewPassword","forgotConfirmPassword"].forEach(id=>$(id).value="");forgotResetToken="";forgotResetUsername="";forgotMaxStep=1;goForgotStep(1);$("forgotPasswordModal").hidden=false;$("forgotPasswordModal").setAttribute("aria-hidden","false");}
function goForgotStep(n){if(!Number.isInteger(n)||n<1||n>forgotMaxStep)return;if(n===1&&forgotStep>1){forgotMaxStep=1;forgotResetToken="";$("forgotSecurityAnswer").value="";$("forgotNewPassword").value="";$("forgotConfirmPassword").value="";}forgotStep=n;for(let i=1;i<=3;i++){$("forgotStage"+i).hidden=i!==n;const x=$("forgotStep"+i);x.classList.toggle("active",i===n);x.classList.toggle("completed",i<forgotMaxStep);x.disabled=i>forgotMaxStep;x.setAttribute("aria-current",i===n?"step":"false");}$("forgotPasswordMessage").textContent="";}
function closeForgotPassword(){const m=$("forgotPasswordModal");m.hidden=true;m.setAttribute("aria-hidden","true");["forgotUsername","forgotSecurityAnswer","forgotNewPassword","forgotConfirmPassword"].forEach(id=>$(id).value="");forgotResetToken="";forgotResetUsername="";forgotStep=1;forgotMaxStep=1;}
async function forgotRequest(data){const r=await fetch(SUPABASE_URL+"/functions/v1/admin-users",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify(data)});const x=await r.json().catch(()=>({}));if(!r.ok)throw Error(x.error||(lang==="tr"?"İşlem başarısız.":"Request failed."));return x;}
async function submitForgotUsername(){const username=$("forgotUsername").value.trim(),m=$("forgotPasswordMessage"),btn=$("forgotContinue1");if(!/^[a-zA-Z0-9_]{3,20}$/.test(username)){m.textContent=lang==="tr"?"3-20 karakterli geçerli kullanıcı adı gir.":"Enter a valid username (3–20 characters).";return;}btn.disabled=true;m.textContent=lang==="tr"?"Hesap kontrol ediliyor...":"Checking account...";try{const x=await forgotRequest({action:"password-reset-question",username});const q=lang==="tr"?{teacher:"İlkokul öğretmeninin adı",film:"En sevdiğin film",country:"En çok gitmek istediğin ülke"}:{teacher:"Your primary school teacher's name",film:"Your favorite movie",country:"The country you want to visit most"};if(!q[x.questionKey])throw Error(lang==="tr"?"Güvenlik sorusu bulunamadı.":"No security question found.");$("forgotSecurityQuestion").textContent=q[x.questionKey];forgotResetUsername=username;forgotMaxStep=2;goForgotStep(2);}catch(e){m.textContent=e.message;}finally{btn.disabled=false;}}
async function submitForgotAnswer(){const answer=$("forgotSecurityAnswer").value.trim(),m=$("forgotPasswordMessage"),btn=$("forgotContinue2");if(answer.length<2||answer.length>120){m.textContent=lang==="tr"?"Cevap 2-120 karakter olmalı.":"Answer must be 2–120 characters.";return;}btn.disabled=true;m.textContent=lang==="tr"?"Cevap doğrulanıyor...":"Verifying answer...";try{const x=await forgotRequest({action:"password-reset-verify",username:forgotResetUsername,answer});if(!x.resetToken)throw Error("Verification failed.");forgotResetToken=x.resetToken;forgotMaxStep=3;goForgotStep(3);}catch(e){m.textContent=e.message;}finally{btn.disabled=false;}}
async function submitForgotPassword(){const p=$("forgotNewPassword").value,c=$("forgotConfirmPassword").value,m=$("forgotPasswordMessage"),btn=$("forgotPasswordApply");if(p.length<10||p.length>100){m.textContent=lang==="tr"?"Şifre 10-100 karakter olmalı.":"Password must be 10–100 characters.";return;}if(p!==c){m.textContent=lang==="tr"?"Şifreler eşleşmiyor.":"Passwords do not match.";return;}if(!forgotResetToken){m.textContent=lang==="tr"?"Önce güvenlik doğrulamasını tamamla.":"Complete security verification first.";return;}btn.disabled=true;m.textContent=lang==="tr"?"Şifre güncelleniyor...":"Updating password...";try{await forgotRequest({action:"password-reset-complete",resetToken:forgotResetToken,newPassword:p});const u=forgotResetUsername;closeForgotPassword();$("authUsername").value=u;$("authPassword").value="";$("authMessage").textContent=lang==="tr"?"Şifren yenilendi. Yeni şifrenle giriş yapabilirsin.":"Password reset. You can now log in with your new password.";}catch(e){m.textContent=e.message;}finally{btn.disabled=false;}}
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
 $("authSubmit").disabled=true;msg.textContent=lang==="tr"?"Hesap kontrol ediliyor...":"Checking account...";
 try{const ban=await checkAccountBan(username);if(ban.banned){showBanScreen(ban);return}}catch(err){$("authSubmit").disabled=false;msg.textContent=err.message;return}
 msg.textContent=lang==="tr"?"Bağlanılıyor...":"Connecting...";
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
  let securityStatus=null;
   try{securityStatus=await securityQuestionsRequest("security-status")}catch(securityError){console.warn("Security status check skipped; continuing sign-in.",securityError)}
   if(securityStatus&&!securityStatus.configured){showSecuritySetup(currentUser.user_metadata?.username||username);msg.textContent="";return}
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
 currentUser=null;currentProfile=null;activeUsername="";pendingSecurityUsername="";
 const securityModal=$("securitySetupModal");if(securityModal){securityModal.hidden=true;securityModal.setAttribute("aria-hidden","true");}
 const banScreen=$("accountBanScreen");if(banScreen){banScreen.hidden=true;banScreen.setAttribute("aria-hidden","true");}
 await refreshAccountIndicator();
 $("authPassword").value="";syncGuestPageLocks();openGuestAuth("login");toast(lang==="tr"?"Oturum kapatıldı.":"Signed out.");
}
let adminUnlocked=false;
async function unlockAdmin(){
 if(!currentUser){$("adminLoginMessage").textContent="Önce hesabına giriş yap.";return}
 const {data:profile,error}=await supabaseClient.from("profiles").select("role").eq("id",currentUser.id).single();
 if(error||profile?.role!=="admin"){$("adminLoginMessage").textContent="Bu hesapta yönetici yetkisi bulunmuyor.";return}
 adminUnlocked=true;$("adminLock").style.display="none";$("adminContent").style.display="block";renderAdminUsers();renderAdminAnnouncements();renderAdminReleases();scanReleaseFeatures();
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
 if(!response.ok)throw new Error(result.error||result.message||"Admin işlemi başarısız oldu.");
 return result;
}
function escapeAdminText(value){
 return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function formatBanRemaining(ms){const total=Math.max(0,Math.ceil(ms/60000)),days=Math.floor(total/1440),hours=Math.floor((total%1440)/60),minutes=total%60;return lang==="tr"?(days?days+" gün "+hours+" sa":hours?hours+" sa "+minutes+" dk":minutes+" dk"):(days?days+"d "+hours+"h":hours?hours+"h "+minutes+"m":minutes+"m")}
let pendingBanUserId=null;
async function runAdminUserAction(action,userId,extra={}){
 const user=adminUsersCache.find(x=>x.id===userId);if(!user)return;
 if(action==="delete"&&!confirm(lang==="tr"?"'"+user.username+"' hesabını kalıcı olarak silmek istiyor musun?":"Permanently delete '"+user.username+"'?"))return;
 if(["delete","ban"].includes(action)&&typeof currentUser!=="undefined"&&currentUser?.id===userId){toast(lang==="tr"?"Kendi hesabına bu işlemi uygulayamazsın.":"You cannot apply this action to your own account.");return}
 try{await adminUsersRequest(action,{userId,...extra});const message=action==="delete"?(lang==="tr"?"Hesap silindi.":"Account deleted."):action==="ban"?(lang==="tr"?"Ban uygulandı.":"User banned."):action==="extend-ban"?(lang==="tr"?"Ban süresi uzatıldı.":"Ban extended."):action==="reduce-ban"?(lang==="tr"?"Ban süresi azaltıldı.":"Ban reduced."):(lang==="tr"?"Ban kaldırıldı.":"Ban removed.");toast(message);await renderAdminUsers(true);return true}catch(err){toast(err.message);return false}
}
function isAdminUserBanned(user){return user?.ban_permanent===true||!!(user?.ban_expires_at&&new Date(user.ban_expires_at).getTime()>Date.now())||!!(user?.banned_until&&new Date(user.banned_until).getTime()>Date.now())}
function openBanModal(userId){const user=adminUsersCache.find(x=>x.id===userId);if(!user)return;pendingBanUserId=userId;renderBanModal(user);const modal=$("adminBanModal");modal.classList.add("open");modal.setAttribute("aria-hidden","false")}
function renderBanModal(user){
 const host=$("adminBanModalBody"),banned=isAdminUserBanned(user),permanent=user.ban_permanent===true;
 if(!host)return;
 if(!banned){
  host.innerHTML='<div class="admin-modal-icon">⛔</div><h3 id="adminBanTitle">'+(lang==="tr"?"Kullanıcıyı banla":"Ban user")+'</h3><p><strong>'+escapeAdminText(user.username)+'</strong> · '+(lang==="tr"?"Ban süresini seç.":"Choose a ban duration.")+'</p><label class="admin-ban-reason-label" for="adminBanReason">'+(lang==="tr"?"Ban sebebi (isteğe bağlı)":"Ban reason (optional)")+'</label><textarea id="adminBanReason" rows="3" maxlength="300" placeholder="'+(lang==="tr"?"Ban sebebini yaz...":"Enter a reason...")+'"></textarea><div class="admin-ban-options"><button class="primary" data-ban-action="ban" data-ban-duration="1d">'+(lang==="tr"?"1 Gün Banla":"Ban for 1 day")+'</button><button class="primary" data-ban-action="ban" data-ban-duration="7d">'+(lang==="tr"?"7 Gün Banla":"Ban for 7 days")+'</button><button class="danger" data-ban-action="ban" data-ban-duration="permanent">'+(lang==="tr"?"Süresiz Ban":"Permanent ban")+'</button></div>';
 }else{
  const remaining=permanent?0:Math.max(0,Math.ceil((new Date(user.ban_expires_at||user.banned_until).getTime()-Date.now())/1000));
  const original=Math.max(3600,Number(user.ban_duration_seconds)||remaining);
  const maxReduce=permanent?0:Math.max(0,Math.min(original-3600,remaining-3600));
  const maxHours=Math.floor(maxReduce/3600);
  host.innerHTML='<div class="admin-modal-icon">🛡️</div><h3>'+(lang==="tr"?"Ban Yönetimi":"Manage ban")+'</h3><p><strong>'+escapeAdminText(user.username)+'</strong> · <span class="ban-status-inline">'+(lang==="tr"?"BANLI":"BANNED")+'</span></p><section class="ban-action-section reduce-section"><h4>'+(lang==="tr"?"Ban süresini azalt":"Reduce ban duration")+'</h4><p>'+(lang==="tr"?"Ne kadar azaltmak istiyorsun? En az 1 saat ban kalır.":"How much time should be removed? At least 1 hour will remain.")+'</p><div class="ban-slider-value"><b id="banReduceValue">0 saat</b><span>'+(lang==="tr"?"En fazla":"Maximum")+': '+maxHours+' '+(lang==="tr"?"saat":"hours")+'</span></div><input id="banReduceSlider" type="range" min="0" max="'+maxHours+'" step="1" value="0" '+(maxHours===0?'disabled':'')+'><button class="primary reduce-apply" data-ban-action="reduce" '+(maxHours===0?'disabled':'')+'>'+(lang==="tr"?"AZALTMAYI UYGULA":"APPLY REDUCTION")+'</button></section><div class="ban-or-divider"><span>'+(lang==="tr"?"VEYA":"OR")+'</span></div><section class="ban-action-section extend-section"><h4>'+(lang==="tr"?"Banı uzat":"Extend ban")+'</h4><p>'+(lang==="tr"?"Eklenecek süreyi seç. Saatlik uzatma en fazla 48 saattir.":"Choose extra time. Hourly extension is capped at 48 hours.")+'</p><div class="ban-slider-value"><b id="banExtendValue">1 saat</b><span>1–48 '+(lang==="tr"?"saat":"hours")+'</span></div><input id="banExtendSlider" type="range" min="1" max="48" step="1" value="1"><button class="primary extend-apply" data-ban-action="extend">'+(lang==="tr"?"UZATMAYI UYGULA":"APPLY EXTENSION")+'</button><div class="ban-presets"><span>'+(lang==="tr"?"VEYA HIZLI UZAT":"OR QUICK EXTENSION")+'</span><button data-ban-action="extend-preset" data-ban-seconds="86400">1 '+(lang==="tr"?"GÜN":"DAY")+'</button><button data-ban-action="extend-preset" data-ban-seconds="604800">7 '+(lang==="tr"?"GÜN":"DAYS")+'</button><button data-ban-action="extend-preset" data-ban-seconds="2592000">1 '+(lang==="tr"?"AY":"MONTH")+'</button></div></section><div class="ban-or-divider full-unban-divider"><span>'+(lang==="tr"?"VEYA":"OR")+'</span></div><button class="danger full-unban-button" data-ban-action="unban">'+(lang==="tr"?"BANı TAMAMEN KALDIR":"REMOVE BAN COMPLETELY")+'</button>';
  if(permanent){host.querySelector(".reduce-section")?.remove();host.querySelector(".ban-or-divider")?.remove();host.querySelector(".extend-section")?.remove();host.querySelector(".full-unban-divider")?.remove()}
  const reduce=host.querySelector("#banReduceSlider"),extend=host.querySelector("#banExtendSlider");
  reduce?.addEventListener("input",()=>{$("banReduceValue").textContent=reduce.value+" "+(lang==="tr"?"saat":"hours")});
  extend?.addEventListener("input",()=>{$("banExtendValue").textContent=extend.value+" "+(lang==="tr"?"saat":"hours")});
 }
}
function closeBanModal(){const modal=$("adminBanModal");if(!modal)return;modal.classList.remove("open");modal.setAttribute("aria-hidden","true");pendingBanUserId=null}
async function applyAdminProgress(kind){
 const username=$(kind==="xp"?"adminXpUsername":"adminLevelUsername")?.value.trim().toLowerCase(),field=$(kind==="xp"?"adminXpValue":"adminLevelValue"),value=Number(field?.value);
 if(!username){toast(lang==="tr"?"Önce kullanıcı adını gir.":"Enter a username first.");return}
 const user=adminUsersCache.find(x=>String(x.username).toLowerCase()===username);if(!user){toast(lang==="tr"?"Bu kullanıcı bulunamadı.":"User not found.");return}
 if(!Number.isInteger(value)||value<(kind==="xp"?0:1)||value>(kind==="xp"?10000000:40001)){toast(lang==="tr"?"Geçerli bir tam sayı gir.":"Enter a valid whole number.");return}
 try{const result=await adminUsersRequest(kind==="xp"?"set-xp":"set-level",{userId:user.id,[kind]:value});if(typeof currentUser!=="undefined"&&currentUser?.id===user.id){data.xp=result.xp;save()}toast((lang==="tr"?"Güncellendi: ":"Updated: ")+user.username+" · "+result.xp+" XP · Level "+result.level);await renderAdminUsers(true)}catch(err){toast(err.message)}
}
async function renderAdminUsers(force=false){
 const root=$("adminUsers");
 if(!adminUsersEventsBound){
  adminUsersEventsBound=true;
  $("adminAnnouncementCreate")?.addEventListener("click",createAdminAnnouncement);
  $("scanReleaseFeatures")?.addEventListener("click",scanReleaseFeatures);$("saveReleaseFeature")?.addEventListener("click",saveReleaseFeature);$("closeReleaseNotes")?.addEventListener("click",closeReleaseNotes);$("releaseNotesModal")?.addEventListener("click",e=>{if(e.target===$("releaseNotesModal"))closeReleaseNotes()});
  $("adminContent").addEventListener("click",async e=>{const r=e.target.closest("[data-release-delete]");if(r){await deleteReleaseFeature(r.dataset.releaseDelete);return}});
  $("adminContent").addEventListener("click",async e=>{
   const announcementDelete=e.target.closest("[data-announcement-delete]");if(announcementDelete){await deleteAdminAnnouncement(announcementDelete.dataset.announcementDelete);return}
   const button=e.target.closest("[data-admin-action],[data-admin-global-action],[data-ban-action]");if(!button)return;
   if(button.dataset.adminAction){const id=button.dataset.userId;if(button.dataset.adminAction==="ban")openBanModal(id);else await runAdminUserAction(button.dataset.adminAction,id);return}
   if(button.dataset.adminGlobalAction){await applyAdminProgress(button.dataset.adminGlobalAction);return}
   if(button.dataset.banAction&&pendingBanUserId){const id=pendingBanUserId,action=button.dataset.banAction,user=adminUsersCache.find(x=>x.id===id);if(action==="ban"){const duration=button.dataset.banDuration,reason=$("adminBanReason")?.value.trim()||"";closeBanModal();await runAdminUserAction("ban",id,{duration,reason});return}if(action==="reduce"){const hours=Number($("banReduceSlider")?.value||0);if(hours<1)return;button.disabled=true;await runAdminUserAction("reduce-ban",id,{reduceSeconds:hours*3600});closeBanModal();return}if(action==="extend"||action==="extend-preset"){const seconds=action==="extend"?Number($("banExtendSlider")?.value||1)*3600:Number(button.dataset.banSeconds);button.disabled=true;await runAdminUserAction("extend-ban",id,{addSeconds:seconds});closeBanModal();return}if(action==="unban"){closeBanModal();await runAdminUserAction("unban",id);return}}
  });
  $("adminBanModal")?.addEventListener("click",e=>{if(e.target===$("adminBanModal")||e.target.closest("[data-ban-close]"))closeBanModal()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeBanModal()});
 }
 if(!adminUsersCache.length||force){root.textContent=lang==="tr"?"Kullanıcılar yükleniyor...":"Loading users...";try{const result=await adminUsersRequest("list");adminUsersCache=Array.isArray(result.users)?result.users:[]}catch(err){root.textContent=(lang==="tr"?"Kullanıcılar yüklenemedi: ":"Could not load users: ")+err.message;$("adminUserCount").textContent="—";return}}
 const browserAccounts=getBrowserAccountHistory(),browserAccountIds=new Set(browserAccounts.map(x=>x.id)),multiAccountCount=browserAccounts.length,query=($("adminUserSearch")?.value||"").trim().toLowerCase(),users=adminUsersCache.filter(u=>String(u.username).toLowerCase().includes(query));
 $("adminUserCount").textContent=adminUsersCache.length;const multiInfo=$("adminMultiAccountInfo");if(multiInfo)multiInfo.textContent=(lang==="tr"?"Bu tarayıcıda görülen hesap: ":"Accounts seen in this browser: ")+multiAccountCount+(multiAccountCount>1?(lang==="tr"?" · olası çoklu hesap":" · possible multi-account"):"");
 if(!users.length){root.textContent=lang==="tr"?"Kullanıcı bulunamadı.":"No users found.";return}
 root.innerHTML=users.map(u=>{
  const banned=isAdminUserBanned(u),permanent=u.ban_permanent===true,expiry=u.ban_expires_at||u.banned_until,remaining=expiry?Math.max(0,new Date(expiry).getTime()-Date.now()):0,created=u.created_at?new Date(u.created_at).toLocaleDateString(lang==="tr"?"tr-TR":"en-US"):"—",multiTag=multiAccountCount>1&&browserAccountIds.has(u.id)?(lang==="tr"?" · BU TARAYICIDA ÇOKLU HESAP":" · MULTI-ACCOUNT ON THIS BROWSER"):"",safeId=escapeAdminText(u.id),xp=Math.max(0,Math.floor(Number(u.xp)||0)),lvl=Math.floor(xp/250)+1,self=typeof currentUser!=="undefined"&&currentUser?.id===u.id,banText=permanent?(lang==="tr"?"SÜRESİZ BAN":"PERMANENT BAN"):banned?(lang==="tr"?"BANLI · ":"BANNED · ")+formatBanRemaining(remaining):u.role==="admin"?"ADMIN":(lang==="tr"?"KULLANICI":"USER");
  const securityTag=u.has_security_question?(lang==="tr"?"🔐 Güvenlik sorusu: Eklendi":"🔐 Security question: Set"):(lang==="tr"?"⚠️ Güvenlik sorusu: Eklenmedi":"⚠️ Security question: Not set");
   return '<article class="stat admin-user-row '+(banned?'is-banned':'')+'"><div class="admin-user-main"><div class="admin-user-heading"><span class="admin-user-avatar" aria-hidden="true">👤</span><b>'+escapeAdminText(u.username)+'</b></div><div class="admin-user-status '+(banned?'banned-status':'role-status')+'">'+banText+'</div><div class="small">'+created+multiTag+'</div><div class="admin-security-status '+(u.has_security_question?'is-configured':'is-missing')+'">'+securityTag+'</div><div class="admin-xp-current"><b>'+xp+' XP</b><span>LEVEL '+lvl+'</span></div></div><div class="admin-user-actions"><button class="admin-ban-button" data-admin-action="ban" data-user-id="'+safeId+'" '+(self?'disabled':'')+'>'+(banned?(lang==="tr"?"Banı Uzat":"Extend Ban"):(lang==="tr"?"Banla":"Ban"))+'</button>'+(banned?'':'')+'<button class="danger" data-admin-action="delete" data-user-id="'+safeId+'" '+(self?'disabled':'')+'>'+(lang==="tr"?"Sil":"Delete")+'</button></div></article>';
 }).join("");
}
function sound(bad=false){
 if(!data.settings.sound)return;
 try{let c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=bad?160:600;g.gain.value=.04;o.start();o.stop(c.currentTime+.07)}catch{}
}

function canStartProtectedActivity(){
 if(currentUser&&!$("accountBanScreen")?.hidden)return false;
 if(currentUser)return true;
 if(typeof openGuestAuth==="function")openGuestAuth("login");
 return false;
}

const GUEST_LOCKED_PAGES=["home","training","reflex","aim","lineups","matchAnalyzer","coach","stats","settings","admin"];
function syncGuestPageLocks(){
 const guest=!currentUser;
 document.querySelectorAll(".page").forEach(page=>{
  const shouldLock=guest&&GUEST_LOCKED_PAGES.includes(page.id);
  page.classList.toggle("guest-locked",shouldLock);
  let overlay=page.querySelector(":scope > .guest-access-overlay");
  if(!shouldLock){overlay?.remove();return;}
  if(!overlay){
   overlay=document.createElement("div");
   overlay.className="guest-access-overlay";
   overlay.setAttribute("role","dialog");
   overlay.setAttribute("aria-modal","false");
   page.appendChild(overlay);
  }
  overlay.innerHTML='<div class="guest-access-card"><div class="guest-access-icon">🔒</div><div class="guest-access-kicker">'+(lang==="tr"?"KEYFLOW COACH HESABI":"KEYFLOW COACH ACCOUNT")+'</div><h2>'+(lang==="tr"?"Devam etmek için hesabın olmalı":"You need an account to continue")+'</h2><p>'+(lang==="tr"?"Antrenman yapmak, maç videosu yüklemek ve lineup kütüphanesini kullanmak için giriş yap veya ücretsiz hesap oluştur.":"Sign in or create a free account to train, upload match videos and use the lineup library.")+'</p><div class="guest-access-actions"><a href="#" data-guest-auth="register">'+(lang==="tr"?"Kayıt ol":"Sign up")+'</a><span>·</span><a href="#" data-guest-auth="login">'+(lang==="tr"?"Giriş yap":"Log in")+'</a></div><div class="guest-access-foot">'+(lang==="tr"?"Hesabın varsa giriş yapman yeterli.":"Already have an account? Just log in.")+'</div></div>';
 });
}
function openGuestAuth(mode){
 authMode=mode==="register"?"register":"login";
 $("authTitle").textContent=authMode==="login"?(lang==="tr"?"Hesabına giriş yap":"Log in to your account"):(lang==="tr"?"Yeni hesap oluştur":"Create a new account");
 $("authSubmit").textContent=authMode==="login"?(lang==="tr"?"Giriş yap":"Log in"):(lang==="tr"?"Kayıt ol":"Sign up");
 $("authToggle").textContent=authMode==="login"?(lang==="tr"?"Hesap oluştur":"Create account"):(lang==="tr"?"Giriş ekranına dön":"Back to log in");
 $("forgotPasswordOpen").textContent=lang==="tr"?"Şifremi unuttum":"Forgot password?";
 $("forgotPasswordOpen").hidden=authMode!=="login";
 $("authMessage").textContent="";
 $("authGate").style.display="grid";
 $("authGate").setAttribute("aria-hidden","false");
 document.body.classList.add("auth-required");
 $("authUsername").focus();
}
document.addEventListener("click",event=>{
 const link=event.target.closest("[data-guest-auth]");
 if(!link)return;
 event.preventDefault();
 openGuestAuth(link.dataset.guestAuth);
});

function showPage(id){
 if(!currentUser){
  syncGuestPageLocks();
  openGuestAuth("login");
  return;
 }
 if(id==="admin"){if(adminUnlocked)renderAdminUsers();else{$("adminLock").style.display="block";$("adminContent").style.display="none";$("adminLoginMessage").textContent="";}}
 else if(adminUnlocked)lockAdmin();
 document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===id));
 document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x.dataset.page===id));
 if(id==="coach")refreshCoach();
 if(id==="stats")renderStats();
 if(id==="aim"&&renderer)setTimeout(resize3D,50);
 syncGuestPageLocks();
}

                                                                      
(()=>{
 const nav=document.getElementById("nav");
 const addTrees=()=>{
  nav?.querySelectorAll('button[data-page]:not([data-page="admin"])').forEach(button=>{
   if(button.querySelector(".xmas-tree-center"))return;
   const tree=document.createElement("span");
   tree.className="xmas-tree-center";
   tree.setAttribute("aria-hidden","true");
   tree.innerHTML='<svg viewBox="0 0 32 38" role="presentation" focusable="false"><path d="M16 1.5 11.8 8h2.1L8.4 16h4L6.2 24h7.1v5.2h5.4V24h7.1l-6.2-8h4l-5.5-8h2.1L16 1.5Z" fill="#16834c" stroke="#b9e7c9" stroke-width=".8" stroke-linejoin="round"/><path d="M13.3 29h5.4v6h-5.4z" fill="#8b552e" stroke="#e3b77b" stroke-width=".7"/><path d="m16 1.5 1.1 2.2 2.4.3-1.8 1.7.4 2.4L16 7l-2.1 1.1.4-2.4-1.8-1.7 2.4-.3L16 1.5Z" fill="#ffd76a"/><circle cx="12.2" cy="17.5" r="1.25" fill="#f3d36a"/><circle cx="19.7" cy="21.8" r="1.25" fill="#e96b70"/><circle cx="16" cy="12.5" r="1.15" fill="#d9efff"/></svg>';
   button.appendChild(tree);
  });
 };
 addTrees();

                                                                               
 let snowSequenceTimers=[];
 let snowflakeCleanups=[];
 let successfulTreeSnowHits=0;
 const clearSnowSequence=()=>{
  snowSequenceTimers.forEach(clearTimeout);
  snowSequenceTimers=[];
  const cleanups=[...snowflakeCleanups];
  snowflakeCleanups=[];
  cleanups.forEach(cleanup=>cleanup());
  nav?.querySelectorAll(".category-real-snowflake").forEach(node=>node.remove());
 };
 const startSnowSequence=()=>{
  clearSnowSequence();
  if(!document.body.classList.contains("theme-christmas")||document.hidden)return;
  const active=nav?.querySelector('button[data-page].active');
  if(!active)return;
  const flakeSvg='<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="M16 2v28M3.9 9.5l24.2 13M3.9 22.5l24.2-13"/><path d="m11.5 5 4.5 4.5L20.5 5M11.5 27 16 22.5 20.5 27M4.2 15l6.1-.8-.8-6.1M27.8 17l-6.1.8.8 6.1M10.3 24.1l-.8-6.1-6.1.8M21.7 7.9l.8 6.1 6.1-.8"/></g><circle cx="16" cy="16" r="1.5" fill="#fff"/></svg>';
  const drop=()=>{
   if(!active.isConnected||!active.classList.contains("active"))return;
   const flake=document.createElement("span");
   flake.className="category-real-snowflake";
   flake.setAttribute("aria-hidden","true");
   const size=6+Math.random()*3;
   const startX=(24+Math.random()*52)/100*active.clientWidth;
   const drift=-2.5+Math.random()*5;
   flake.style.setProperty("--flake-size",size+"px");
   flake.innerHTML=flakeSvg;
   active.appendChild(flake);
   let y=-size, last=performance.now(), raf=0, pauseTimer=0, stopped=false, pauseUsed=false;
   const cleanup=()=>{
    stopped=true;
    if(raf)cancelAnimationFrame(raf);
    if(pauseTimer)clearTimeout(pauseTimer);
    flake.remove();
    snowflakeCleanups=snowflakeCleanups.filter(fn=>fn!==cleanup);
   };
   snowflakeCleanups.push(cleanup);
   flake.style.left=startX+"px";
   flake.style.top="0px";
   const tick=(now)=>{
    if(stopped||!flake.isConnected||!active.isConnected)return cleanup();
    const dt=Math.min((now-last)/1000,.05);last=now;
    if(!pauseUsed&&successfulTreeSnowHits<10){
     const tree=active.querySelector(".xmas-tree-center");
     const treeRect=tree?.getBoundingClientRect();
     const buttonRect=active.getBoundingClientRect();
     const x=startX+drift*((y+size)/58);
     const centerX=x+size/2;
     const centerY=y+size/2;
     let hitTree=false;
     if(treeRect&&treeRect.width>0){
      const treeLeft=treeRect.left-buttonRect.left;
      const treeTop=treeRect.top-buttonRect.top;
      const treeWidth=treeRect.width;
      const treeHeight=treeRect.height;
      const relY=centerY-treeTop;
      if(relY>=0&&relY<=treeHeight){
       const tier=relY/treeHeight;
       const halfWidth=tier<.22?treeWidth*(.10+tier*.8):tier<.56?treeWidth*(.22+(tier-.22)*.78):tier<.82?treeWidth*(.34+(tier-.56)*.9):treeWidth*.48;
       hitTree=centerX>=treeLeft+treeWidth/2-halfWidth&&centerX<=treeLeft+treeWidth/2+halfWidth;
      }
     }
     const snowTop=buttonRect.height-12;
     const hitSnow=centerY>=snowTop&&x>=0&&x+size<=buttonRect.width;
     if(hitTree||hitSnow){
      successfulTreeSnowHits++;
      pauseUsed=true;
      flake.style.transform="translate3d("+drift*((y+size)/58)+"px,"+y+"px,0)";
      pauseTimer=setTimeout(()=>{last=performance.now();raf=requestAnimationFrame(tick);},2600+Math.random()*2600);
      return;
     }
    }
    y+=39*dt;
    const dx=drift*Math.max(0,(y+size)/58);
    flake.style.transform="translate3d("+dx+"px,"+y+"px,0) rotate("+((y+size)*4)+"deg)";
    if(y>active.clientHeight+8)return cleanup();
    raf=requestAnimationFrame(tick);
   };
   raf=requestAnimationFrame(tick);
   const nextDelay=520+Math.random()*520;
   snowSequenceTimers.push(setTimeout(drop,nextDelay));
  };
  snowSequenceTimers.push(setTimeout(drop,180+Math.random()*350));
 };
 startSnowSequence();
 const originalShowPage=showPage;
 showPage=function(id){
  clearSnowSequence();
  originalShowPage(id);
  addTrees();
  startSnowSequence();
 };
 document.addEventListener("visibilitychange",()=>{
  if(document.hidden){
   clearSnowSequence();
  }else{
   startSnowSequence();
  }
 });
})();

$("nav").addEventListener("click",e=>{let b=e.target.closest("[data-page]");if(b)showPage(b.dataset.page)});
function level(){return Math.floor(data.xp/250)+1}

function renderAchievements(){
 const host=$("achievementList"),count=$("achievementCount");if(!host)return;
 const items=Array.isArray(data.achievements)?data.achievements:[];
 if(count)count.textContent=String(items.length);
 host.innerHTML=items.length?items.map(item=>{
  const title=item.id==="holiday-hidden-gift"?(lang==="tr"?"Yılbaşı Sırrı":"Holiday Secret"):(item.title||"Achievement");
  const description=item.id==="holiday-hidden-gift"?(lang==="tr"?"Gizli yılbaşı hediyesini buldun! +5 level":"You found the hidden holiday gift! +5 levels"):(item.description||"");
  return '<article class="achievement-item"><span class="achievement-icon">'+(item.icon||"🏆")+'</span><div><b>'+escapeAdminText(title)+'</b><small>'+escapeAdminText(description)+'</small></div><time>+'+Number(item.xp||0)+' XP</time></article>';
 }).join(""):'<p class="small">'+(lang==="tr"?"Henüz başarım kazanılmadı.":"No achievements earned yet.")+'</p>';
}
function awardChristmasEgg(){
 if(!currentUser){openGuestAuth("login");return;}
 data.achievements=Array.isArray(data.achievements)?data.achievements:[];
 if(data.achievements.some(item=>item.id==="holiday-hidden-gift")){toast(lang==="tr"?"Bu yılbaşı sırrını zaten buldun!":"You already found this holiday secret!");return;}
 data.xp=(Number(data.xp)||0)+1250;
 data.achievements.push({id:"holiday-hidden-gift",icon:"🎁",xp:1250,earnedAt:new Date().toISOString()});
 save();renderAchievements();toast(lang==="tr"?"Gizli başarım açıldı! +5 level kazandın.":"Secret achievement unlocked! You earned 5 levels.");
}
$("christmasEgg")?.addEventListener("click",awardChristmasEgg);

                                                                         
(()=>{
 const egg=$("christmasEgg"),header=egg?.closest("header");
 if(!egg||!header)return;
 const emblems=["✦","❄","🎁","🔔","⭐","🎄","🦌","✨"];
 const positions=[
  {left:"24%",top:"7px"},{left:"36%",top:"auto",bottom:"7px"},
  {left:"48%",top:"7px"},{left:"60%",top:"auto",bottom:"7px"},
  {left:"72%",top:"7px"},{left:"84%",top:"auto",bottom:"7px"},
  {left:"15%",top:"auto",bottom:"7px"},{left:"89%",top:"7px"}
 ];
 const applySpot=spot=>{
  const p=positions[spot]||positions[0];
  egg.style.left=p.left;egg.style.right="auto";
  egg.style.top=p.top||"auto";egg.style.bottom=p.bottom||"auto";
  egg.textContent=emblems[spot]||emblems[0];
  egg.dataset.eggSpot=String(spot);
  egg.title=lang==="tr"?"Gizli yılbaşı sürprizi":"Hidden holiday surprise";
 };
 const relocate=()=>{
  const last=Number(localStorage.getItem("keyflow_egg_last_move")||0);
  const now=Date.now();
  const savedSpot=Number(localStorage.getItem("keyflow_egg_spot")||0);
  applySpot(savedSpot);
  if(now-last<3600000&&last>0){
   setTimeout(relocate,3600000-(now-last));
   return;
  }
  const previous=Number.isInteger(savedSpot)?savedSpot:0;
  const spot=(previous+1+Math.floor(Math.random()*(emblems.length-1)))%emblems.length;
  applySpot(spot);
  localStorage.setItem("keyflow_egg_spot",String(spot));
  localStorage.setItem("keyflow_egg_last_move",String(now));
  setTimeout(relocate,3600000);
 };
 relocate();
})();


          
function setSakuraPetals(enabled){
 let layer=document.getElementById("sakuraPetals");
 if(!enabled){layer?.remove();return}
 if(layer)return;
 layer=document.createElement("div");layer.id="sakuraPetals";layer.setAttribute("aria-hidden","true");
 for(let i=0;i<20;i++){
  const petal=document.createElement("span");
  petal.className="sakura-petal";
  petal.style.left=(Math.random()*100)+"%";
  petal.style.animationDuration=(9+Math.random()*12)+"s";
  petal.style.animationDelay=(-Math.random()*18)+"s";
  petal.style.setProperty("--drift",(Math.random()*150-75)+"px");
  petal.style.setProperty("--sway",(Math.random()*55-27)+"px");
  petal.style.opacity=(.38+Math.random()*.48).toFixed(2);
  petal.style.transform="scale("+(0.55+Math.random()*.65).toFixed(2)+")";
  layer.appendChild(petal);
 }
 document.body.appendChild(layer);
}
function setChristmasSnow(enabled){let layer=document.getElementById("christmasSnow");if(!enabled){layer?.remove();return;}if(layer)return;layer=document.createElement("div");layer.id="christmasSnow";layer.setAttribute("aria-hidden","true");for(let i=0;i<85;i++){const f=document.createElement("span");f.className="christmas-snowflake";f.textContent=i%9===0?"✦":"•";f.style.left=(Math.random()*100)+"%";f.style.animationDuration=(7+Math.random()*13)+"s";f.style.animationDelay=(-Math.random()*18)+"s";f.style.setProperty("--snow-drift",(Math.random()*130-65)+"px");f.style.opacity=(.35+Math.random()*.6).toFixed(2);f.style.fontSize=(4+Math.random()*9)+"px";layer.appendChild(f);}document.body.appendChild(layer);}
let christmasSantaFrame=0,christmasSanta=null,christmasMouse={x:innerWidth*.72,y:innerHeight*.55,last:0},christmasSantaPos={x:80,y:innerHeight-150},christmasHug=null,christmasTrailAt=0,christmasResumeUntil=0;

const CHRISTMAS_DEER_CURSOR="https://cdn.custom-cursor.com/db/21305/32/kawaii-christmas-deer-pointer.png";
let christmasDeerCursorUrl="";
function prepareChristmasDeerCursor(){
 if(christmasDeerCursorUrl)return;
 const img=new Image();img.crossOrigin="anonymous";
 img.onload=()=>{try{const canvas=document.createElement("canvas");canvas.width=40;canvas.height=40;canvas.getContext("2d").drawImage(img,0,0,40,40);christmasDeerCursorUrl='url("'+canvas.toDataURL("image/png")+'") 4 3, auto';}catch(error){christmasDeerCursorUrl='url("'+CHRISTMAS_DEER_CURSOR+'") 3 2, auto';}document.documentElement.style.setProperty("--xmas-deer-cursor",christmasDeerCursorUrl);};
 img.src=CHRISTMAS_DEER_CURSOR;
}
const CHRISTMAS_CAUGHT_CURSOR="https://raw.githubusercontent.com/blazystick/KeyflowCoach/main/Gemini_Generated_Image_9jddy19jddy19jdd.jpeg";
let christmasCaughtCursorUrl="";
function prepareChristmasCaughtCursor(){
 if(christmasCaughtCursorUrl)return;
 const img=new Image();img.crossOrigin="anonymous";
 img.onload=()=>{try{const canvas=document.createElement("canvas"),size=64;canvas.width=size;canvas.height=size;const ctx=canvas.getContext("2d");ctx.clearRect(0,0,size,size);ctx.drawImage(img,0,0,size,size);christmasCaughtCursorUrl='url("'+canvas.toDataURL("image/png")+'") 32 32, grabbing';}catch(error){christmasCaughtCursorUrl='url("'+CHRISTMAS_CAUGHT_CURSOR+'") 32 32, grabbing';}document.documentElement.style.setProperty("--xmas-caught-cursor",christmasCaughtCursorUrl);};
 img.src=CHRISTMAS_CAUGHT_CURSOR;
}
function setChristmasCursor(enabled){
 if(enabled){prepareChristmasDeerCursor();prepareChristmasCaughtCursor();}
 else{document.documentElement.style.removeProperty("--xmas-deer-cursor");document.documentElement.style.removeProperty("--xmas-caught-cursor");}
}

function setChristmasSanta(enabled){
 if(!enabled){
  if(christmasSantaFrame)cancelAnimationFrame(christmasSantaFrame);
  christmasSantaFrame=0;christmasSanta?.remove();christmasSanta=null;christmasHug=null;document.body.classList.remove("xmas-cursor-captured","xmas-cursor-caught");
  document.removeEventListener("pointermove",trackChristmasMouse);
  document.removeEventListener("pointerdown",makeChristmasSpark);
  document.getElementById("christmasDecor")?.remove();
  return;
 }
 if(christmasSanta)return;
 const decor=document.createElement("div");decor.id="christmasDecor";decor.setAttribute("aria-hidden","true");
 decor.innerHTML='<div class="xmas-garland"></div><div class="xmas-corner xmas-left">🎁</div><div class="xmas-corner xmas-right">🔔</div>';
 document.body.appendChild(decor);
 christmasSanta=document.createElement("div");christmasSanta.id="christmasSanta";christmasSanta.setAttribute("aria-hidden","true");
 christmasSanta.innerHTML='<span class="santa-shadow"></span><span class="santa-cursor-target"></span><svg class="santa-runner" viewBox="0 0 140 130" aria-hidden="true"><defs><linearGradient id="coatRed" x2="0" y2="1"><stop stop-color="#f34c5b"/><stop offset="1" stop-color="#8d1025"/></linearGradient><linearGradient id="furWhite" x2="0" y2="1"><stop stop-color="#fffdf3"/><stop offset="1" stop-color="#d8cbb8"/></linearGradient><radialGradient id="skinTone"><stop stop-color="#ffe0bd"/><stop offset="1" stop-color="#d79a72"/></radialGradient></defs><g class="santa-legs"><path d="M58 91Q50 105 39 115L23 116Q18 121 25 124L48 124Q60 117 69 101Z" fill="url(#coatRed)" stroke="#651020" stroke-width="2"/><path d="M79 91Q91 103 101 110L116 106Q125 108 120 115L99 121Q83 117 70 104Z" fill="url(#coatRed)" stroke="#651020" stroke-width="2"/><path d="M21 116q-12 0-13 7 2 5 22 3l13-2q4-5-4-8zM109 108q13-6 18 0 2 5-15 11l-13 2q-6-4 0-9z" fill="#241a20"/></g><path d="M49 49Q70 39 91 49L99 94Q71 108 42 94Z" fill="url(#coatRed)" stroke="#721326" stroke-width="3"/><path d="M49 88Q70 96 95 88L98 97Q72 112 40 98Z" fill="url(#furWhite)"/><path d="M51 70h39v8H51z" fill="#29242a"/><rect x="67" y="69" width="13" height="11" rx="2" fill="#f0ca70"/><circle cx="70" cy="42" r="24" fill="url(#skinTone)" stroke="#a96d52" stroke-width="2"/><path d="M49 45q2 24 21 25 19-1 21-25-8 10-21 9-13 1-21-9" fill="url(#furWhite)"/><path d="M53 36q5-9 12-3m10 0q8-6 13 3" fill="none" stroke="#56362e" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="41" r="2.5" fill="#2d2424"/><circle cx="79" cy="41" r="2.5" fill="#2d2424"/><ellipse cx="70" cy="49" rx="5" ry="4" fill="#9b5c4a"/><path d="M49 26Q47 8 70 8q22-2 23 18l-10-4-8-9-7 11-9-3-8 8z" fill="url(#coatRed)" stroke="#721728" stroke-width="3"/><path d="M48 25q21 8 45-1l-2 9q-22 10-44 0z" fill="url(#furWhite)"/><circle cx="94" cy="17" r="9" fill="#fff8e8"/><g class="santa-arms"><path class="santa-arm santa-arm-left" d="M48 57Q31 51 19 43L9 34" fill="none" stroke="url(#coatRed)" stroke-width="14" stroke-linecap="round"/><path class="santa-mitten santa-mitten-left" d="M10 34q-11-9-8-17 4-7 11-1l7 10q4 9-3 13z" fill="url(#furWhite)" stroke="#a51c30" stroke-width="3"/><path class="santa-arm santa-arm-right" d="M92 57Q109 51 121 43L131 34" fill="none" stroke="url(#coatRed)" stroke-width="14" stroke-linecap="round"/><path class="santa-mitten santa-mitten-right" d="M130 34q11-9 8-17-4-7-11-1l-7 10q-4 9 3 13z" fill="url(#furWhite)" stroke="#a51c30" stroke-width="3"/></g></svg><img class="santa-hug-photo" src="https://raw.githubusercontent.com/blazystick/KeyflowCoach/main/image-Photoroom.png" alt="" draggable="false"><span class="santa-smile" aria-hidden="true">😊</span><span class="santa-caption">HO HO HO!</span>';
 document.body.appendChild(christmasSanta);
 christmasSantaPos={x:Math.max(20,innerWidth*.12),y:Math.max(80,innerHeight*.72)};
 christmasMouse={x:innerWidth*.72,y:innerHeight*.5,last:performance.now()};
 document.addEventListener("pointermove",trackChristmasMouse,{passive:true});
 document.addEventListener("pointerdown",makeChristmasSpark,{passive:true});
 const animate=()=>{
  if(!christmasSanta||!document.body.classList.contains("theme-christmas")){christmasSantaFrame=0;return;}
  const dx=christmasMouse.x-christmasSantaPos.x,dy=christmasMouse.y-christmasSantaPos.y;
  const distance=Math.hypot(dx,dy);
  if(christmasHug){
   const moved=Math.hypot(christmasMouse.x-christmasHug.x,christmasMouse.y-christmasHug.y);
   if(moved>34){christmasHug=null;document.body.classList.remove("xmas-cursor-captured");document.body.classList.remove("xmas-cursor-caught");christmasResumeUntil=performance.now()+700;}
   else{
    christmasSantaPos.x+=(christmasHug.x-34-christmasSantaPos.x)*.48;
    christmasSantaPos.y+=(christmasHug.y-39-christmasSantaPos.y)*.48;
   }
  }
  if(!christmasHug){
   if(distance<75&&performance.now()>christmasResumeUntil){christmasHug={x:christmasMouse.x,y:christmasMouse.y};christmasSanta.classList.add("hugging");document.body.classList.add("xmas-cursor-captured");document.body.classList.add("xmas-cursor-caught");}
   else{
    christmasSanta.classList.remove("hugging");
    const speed=Math.min(8.5,Math.max(2.3,distance*.035));
    christmasSantaPos.x+=dx/distance*speed;
    christmasSantaPos.y+=dy/distance*speed;
   }
  }else christmasSanta.classList.add("hugging");
  christmasSanta.style.transform='translate3d('+Math.max(-70,Math.min(innerWidth-70,christmasSantaPos.x))+'px,'+Math.max(45,Math.min(innerHeight-65,christmasSantaPos.y))+'px,0)';
  christmasSanta.style.setProperty("--santa-turn",dx<0?"1":"-1");
  christmasSantaFrame=requestAnimationFrame(animate);
 };
 christmasSantaFrame=requestAnimationFrame(animate);
}
function trackChristmasMouse(event){
 christmasMouse.x=event.clientX;christmasMouse.y=event.clientY;christmasMouse.last=performance.now();
 const now=christmasMouse.last;
 if(now-christmasTrailAt>105){christmasTrailAt=now;const trail=document.createElement("span");trail.className="christmas-cursor-spark";trail.textContent=Math.random()>.5?"❄":"✨";trail.style.left=event.clientX+"px";trail.style.top=event.clientY+"px";document.body.appendChild(trail);setTimeout(()=>trail.remove(),950);}
}
function makeChristmasSpark(event){
 const spark=document.createElement("span");spark.className="christmas-click-spark";spark.textContent="✦";spark.style.left=event.clientX+"px";spark.style.top=event.clientY+"px";document.body.appendChild(spark);setTimeout(()=>spark.remove(),650);
}

let christmasSantaTrackingEnabled=localStorage.getItem("keyflow_christmas_santa_tracking")!=="false";
function updateChristmasSantaToggle(){
 const toggle=document.getElementById("christmasSantaToggle");
 if(!toggle)return;
 toggle.setAttribute("aria-checked",String(christmasSantaTrackingEnabled));
 toggle.classList.toggle("is-on",christmasSantaTrackingEnabled);
 toggle.querySelector(".santa-toggle-state").textContent=christmasSantaTrackingEnabled?(lang==="tr"?"AÇIK":"ON"):(lang==="tr"?"KAPALI":"OFF");
 toggle.setAttribute("aria-label",lang==="tr"?"Noel Baba takibini aç veya kapat":"Turn Santa tracking on or off");
}
function toggleChristmasSantaTracking(event){
 event?.preventDefault();event?.stopPropagation();
 christmasSantaTrackingEnabled=!christmasSantaTrackingEnabled;
 localStorage.setItem("keyflow_christmas_santa_tracking",String(christmasSantaTrackingEnabled));
 if(document.body.classList.contains("theme-christmas"))setChristmasSanta(christmasSantaTrackingEnabled);
 updateChristmasSantaToggle();
}
function installChristmasSantaToggle(){
 const tile=document.querySelector('.theme-option[data-theme-choice="christmas"]');
 if(!tile||tile.querySelector("#christmasSantaToggle"))return;
 const toggle=document.createElement("span");
 toggle.id="christmasSantaToggle";
 toggle.className="christmas-santa-toggle is-on";
 toggle.setAttribute("role","switch");
 toggle.setAttribute("tabindex","0");
 toggle.innerHTML='<span class="santa-toggle-track"><i></i></span><span class="santa-toggle-copy"><b data-tr="Noel Baba takibi" data-en="Santa tracking">Santa tracking</b><small class="santa-toggle-state">ON</small></span>';
 toggle.addEventListener("click",toggleChristmasSantaTracking);
 toggle.addEventListener("keydown",event=>{if(event.key===" "||event.key==="Enter"){toggleChristmasSantaTracking(event);}});
 tile.appendChild(toggle);
 updateChristmasSantaToggle();
}
function setThemeMode(name){
 const themes=["valorant","phantom","matrix","ice","sunset","crimson","cyberpunk","sakura","christmas"];
 if(!themes.includes(name))return;
 document.body.classList.add("theme-transition");
 themes.forEach(t=>document.body.classList.remove("theme-"+t));
 document.body.classList.add("theme-"+name);
 setSakuraPetals(name==="sakura");
 setChristmasSnow(name==="christmas");
 setChristmasCursor(name==="christmas");
 setChristmasSanta(name==="christmas"&&christmasSantaTrackingEnabled);
 data.settings.theme=name;
 const colors={valorant:"#ff4655",phantom:"#bd8cff",matrix:"#39ff91",ice:"#70eaff",sunset:"#ffad5c",crimson:"#ff526f",cyberpunk:"#61f4ff",sakura:"#ff9fc8",christmas:"#e7c66b"};
 data.settings.color=colors[name];
 document.documentElement.style.setProperty("--accent",colors[name]);
 document.querySelectorAll("[data-theme-choice]").forEach(b=>b.classList.toggle("selected",b.dataset.themeChoice===name));
 localStorage.setItem(STORE,JSON.stringify(data));
 setTimeout(()=>document.body.classList.remove("theme-transition"),500);
}

installChristmasSantaToggle();

              
const fullTranslations={
 "İlkokul öğretmeninin adı":"Your primary school teacher's name",
 "En sevdiğin film":"Your favorite movie",
 "En çok gitmek istediğin ülke":"The country you want to visit most",
 "XP Yönetimi":"XP Management",
 "Kullanıcıya doğrudan XP ata.":"Assign XP directly to a user.",
 "Level Yönetimi":"Level Management",
 "Seçilen kullanıcıya level ata.":"Assign a level to the selected user.",
 "Her level 250 XP olarak hesaplanır.":"Each level is calculated as 250 XP.",
 "Kullanıcı hesaplarını buradan yönet.":"Manage user accounts here.",
 "Kullanıcı ara":"Search users",
 "Kullanıcı adı...":"Username...",
 "🎯 Nişangah Ayarları":"🎯 Crosshair Settings",
 "Duyuru Yönetimi":"Announcement Management",
 "Tüm kullanıcılara site içi duyuru yayınla.":"Publish an in-app announcement to all users.",
 "Duyuru başlığı":"Announcement title",
 "Örn. Yeni güncelleme!":"e.g. New update!",
 "Mesaj":"Message",
 "Duyuru mesajını yaz...":"Write your announcement...",
 "Duyuru türü":"Announcement type",
 "Bilgilendirme":"Information",
 "Güncelleme":"Update",
 "Başarı / Etkinlik":"Achievement / Event",
 "Önemli uyarı":"Important notice",
 "Yayın süresi":"Publication duration",
 "1 gün":"1 day",
 "3 gün":"3 days",
 "7 gün":"7 days",
 "30 gün":"30 days",
 "Süresiz":"No expiration",
 "Duyuruyu Yayınla":"Publish announcement",
 "Yayınlanan duyurular":"Published announcements",
 "XP Uygula":"Apply XP",
 "Level Uygula":"Apply level",
 "Güzel gidiyorsun. Performansını koru.":"You're doing great. Keep up your performance.",
 "Bir sonraki antrenmanda doğruluğa odaklan.":"Focus on accuracy in your next training session.",
 "İlk antrenmanını tamamla.":"Complete your first training session.",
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
 lang=language==="en"?"en":"tr";data.settings.language=lang;document.documentElement.lang=lang;
 document.querySelectorAll("nav [data-page]").forEach(b=>{const label=b.querySelector("span");if(label)label.textContent=tr(b.dataset.page)});
 translateWholeSite();
 if(typeof refreshLineupsLanguage==="function")refreshLineupsLanguage();
 if(typeof refreshMatchAnalyzerLanguage==="function")refreshMatchAnalyzerLanguage();
 if(typeof refreshMatchCoachLanguage==="function")refreshMatchCoachLanguage();
 $("languageSelect").value=lang;$("languageHeading").textContent=lang==="en"?"English":"Türkçe";
 if(typeof refreshAccountModalLanguage==="function")refreshAccountModalLanguage();
 if(typeof syncGuestPageLocks==="function")syncGuestPageLocks();
 $("trainingCoach").textContent=tr("ready");$("reflexStatus").textContent=tr("reflexReady");updateReflexSettings();updateAimLabels();refreshCoach();
 localStorage.setItem(STORE,JSON.stringify(data));
}
$("languageSelect").addEventListener("change",e=>setLanguage(e.target.value));
function renderDefaultThemeDeck(){
 const selected=data.settings.defaultTheme||"valorant";
 document.querySelectorAll("[data-default-theme]").forEach(tile=>{
  const active=tile.dataset.defaultTheme===selected;
  tile.classList.toggle("is-default",active);
  tile.setAttribute("aria-pressed",String(active));
 });
}
async function setDefaultTheme(name){
 const themes=["valorant","phantom","matrix","ice","sunset","crimson","cyberpunk","sakura","christmas"];
 if(!themes.includes(name))return;
 data.settings.defaultTheme=name;
 localStorage.setItem(STORE,JSON.stringify(data));
 renderDefaultThemeDeck();
 if(currentUser){
  const {error}=await supabaseClient.from("user_data").upsert({user_id:currentUser.id,data,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  if(error){toast((lang==="tr"?"Varsayılan tema hesaba kaydedilemedi: ":"Could not save default theme: ")+error.message);return;}
 }
 toast(lang==="tr"?"Varsayılan tema kaydedildi. Siteyi yeniden açtığında uygulanacak.":"Default theme saved. It will be applied the next time you open the site.");
}
const defaultThemeModal=$("defaultThemePickerModal");
function closeDefaultThemePicker(){
 if(!defaultThemeModal||defaultThemeModal.hidden)return;
 defaultThemeModal.classList.remove("visible");
 defaultThemeModal.setAttribute("aria-hidden","true");
 setTimeout(()=>{defaultThemeModal.hidden=true;},230);
}
$("openDefaultThemePicker")?.addEventListener("click",()=>{
 if(!defaultThemeModal)return;
 defaultThemeModal.hidden=false;
 defaultThemeModal.setAttribute("aria-hidden","false");
 requestAnimationFrame(()=>defaultThemeModal.classList.add("visible"));
});
$("closeDefaultThemePicker")?.addEventListener("click",closeDefaultThemePicker);
defaultThemeModal?.addEventListener("click",event=>{
 if(event.target===defaultThemeModal)closeDefaultThemePicker();
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape")closeDefaultThemePicker();
});
$("defaultThemeDeck")?.addEventListener("click",event=>{
 const tile=event.target.closest("[data-default-theme]");
 if(tile){setDefaultTheme(tile.dataset.defaultTheme);closeDefaultThemePicker();}
});

              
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
 if(!canStartProtectedActivity())return;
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
 if(!canStartProtectedActivity())return;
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

            
document.addEventListener("keydown",e=>{
 if(!currentUser||!$("accountBanScreen")?.hidden)return;
 const k=e.key.toUpperCase();
 if(!["W","A","S","D"].includes(k)||e.repeat)return;
 const tag=e.target.tagName;
 const editable=e.target.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(tag);
 if(editable)return;
 if(gameActive&&!gamePaused)return;
 if(trn.active&&$("training").classList.contains("active")){e.preventDefault();trainingKey(k);return}
 if(rx.active&&rx.ready&&$("reflex").classList.contains("active")){e.preventDefault();reflexKey(k)}
});

                    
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
 if(!canStartProtectedActivity())return;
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
 $("homeLast").textContent=ss.length?(lang==="tr"?`%${ss[ss.length-1].accuracy} doğruluk · ${ss[ss.length-1].time.toFixed(2)} saniye`:`${ss[ss.length-1].accuracy}% accuracy · ${ss[ss.length-1].time.toFixed(2)} seconds`):(lang==="tr"?"Henüz kayıt yok.":"No records yet.");
 renderAchievements();
 $("homeCoach").textContent=ss.length?(avg>=90?(lang==="tr"?"Güzel gidiyorsun. Performansını koru.":"You’re doing great. Keep up your performance."):(lang==="tr"?"Bir sonraki antrenmanda doğruluğa odaklan.":"Focus on accuracy in your next training session.")):(lang==="tr"?"İlk antrenmanını tamamla.":"Complete your first training session.");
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

               
function loadSettings(){
 const defaultTheme=data.settings.defaultTheme||"valorant";
 renderDefaultThemeDeck();
 setThemeMode(defaultTheme);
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
                                                                                  
syncGuestPageLocks();
document.body.classList.add("auth-required");
openGuestAuth("login");
(async()=>{
 try{
  const {data:sessionData,error}=await supabaseClient.auth.getSession();if(error)throw error;
  if(sessionData.session){currentUser=sessionData.session.user;let securityStatus=null;try{securityStatus=await securityQuestionsRequest("security-status")}catch(securityError){console.warn("Security status check skipped; continuing with the saved session.",securityError)}if(securityStatus&&!securityStatus.configured)showSecuritySetup(currentUser.user_metadata?.username||currentUser.email?.split("@")[0]);else{await loadUserData(currentUser.user_metadata?.username||currentUser.email?.split("@")[0]);await refreshAccountIndicator();}}
  else {currentUser=null;currentProfile=null;syncGuestPageLocks();openGuestAuth("login");await refreshAccountIndicator();}
 }catch(err){currentUser=null;currentProfile=null;syncGuestPageLocks();openGuestAuth("login");$("authMessage").textContent=err.message||"Supabase bağlantısı kurulamadı."}
})();


                                                                             
(()=>{
 const dock=document.getElementById("nav");
 if(!dock)return;
 const moveGlow=(button)=>{
  if(!button)return;
  const buttonRect=button.getBoundingClientRect();
  const dockRect=dock.getBoundingClientRect();
  const glowStyle=getComputedStyle(dock,"::before");
  const glowWidth=parseFloat(glowStyle.width)||48;
                                                                      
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
 const syncActiveGlow=()=>{const active=dock.querySelector("button.active");if(active)moveGlow(active)};
 const observer=new MutationObserver(records=>{if(records.some(record=>record.attributeName==="class"))requestAnimationFrame(syncActiveGlow)});
 dock.querySelectorAll("button[data-page]").forEach(button=>observer.observe(button,{attributes:true,attributeFilter:["class"]}));
 window.addEventListener("resize",()=>requestAnimationFrame(syncActiveGlow));
 dock.addEventListener("pointerleave",()=>requestAnimationFrame(syncActiveGlow));
 requestAnimationFrame(syncActiveGlow);
})();
