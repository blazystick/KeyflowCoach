                                                                     
(()=> {
 const $=id=>document.getElementById(id),form=$("coachChatForm");if(!form)return;
 const langNow=()=>typeof lang!=="undefined"&&lang==="tr"?"tr":"en",tr=(a,b)=>langNow()==="tr"?a:b;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const userKey=()=>typeof currentUser!=="undefined"&&currentUser?.id?currentUser.id:"guest",storeKey=()=>"keyflow_match_coach_v3_"+userKey();
 let chats=[],activeId=null,busy=false,videoReady=false,lastVisionFrames=null,lastAudioEvidence=null;
 const id=()=>"chat_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7),now=()=>new Date().toISOString();
 const input=$("coachChatInput"),sendButton=$("coachSendButton"),locked=$("coachLocked");
 function persist(){try{localStorage.setItem(storeKey(),JSON.stringify(chats))}catch(e){console.warn("Coach history could not be saved",e)}}
 function active(){return chats.find(c=>c.id===activeId)}
 function newChat(save=true){const c={id:id(),title:tr("Yeni sohbet","New chat"),createdAt:now(),messages:[]};chats.unshift(c);activeId=c.id;if(save)persist();render();return c}
 function shortTitle(prompt){
  const p=String(prompt||"").toLowerCase();
  const labels=[
   [/aim|nişan|aim program|aim routine|aim training/,tr("Aim Programı","Aim Plan")],
   [/crosshair|nişang|pre.?aim/,tr("Nişangâh","Crosshair")],
   [/hareket|movement|wasd|yürü|walk|strafe/,tr("Hareket","Movement")],
   [/peek|açı|angle|köşe|corner/,tr("Peek & Açılar","Peeks & Angles")],
   [/ses|audio|sound|ayak sesi|footstep/,tr("Ses Analizi","Audio Review")],
   [/takım|team|trade|rotasyon|rotation/,tr("Takım Oyunu","Teamplay")],
   [/antrenman|training|drill|alıştırma/,tr("Antrenman Planı","Training Plan")]
  ];
  for(const [re,label] of labels)if(re.test(p))return label;
  return tr("Maç İncelemesi","Match Review");
 }
 function setLock(state){videoReady=!state;input.disabled=state||busy;sendButton.disabled=state||busy;if(locked)locked.hidden=!state;$("coachMessages").hidden=state;$("coachChatForm").classList.toggle("is-locked",state)}
 function formatContent(value){
  const lines=esc(value).split(/\r?\n/);let out="",list="";
  const closeList=()=>{if(list){out+="</"+list+">";list=""}};
  for(const line of lines){
   let m;
   if((m=line.match(/^###\s+(.+)$/))){closeList();out+="<h4>"+m[1]+"</h4>";continue}
   if((m=line.match(/^##\s+(.+)$/))){closeList();out+="<h3>"+m[1]+"</h3>";continue}
   if((m=line.match(/^#\s+(.+)$/))){closeList();out+="<h2>"+m[1]+"</h2>";continue}
   if((m=line.match(/^\d+\.\s+(.+)$/))){if(list!=="ol"){closeList();out+="<ol>";list="ol"}out+="<li>"+m[1]+"</li>";continue}
   if((m=line.match(/^[-•]\s+(.+)$/))){if(list!=="ul"){closeList();out+="<ul>";list="ul"}out+="<li>"+m[1]+"</li>";continue}
   closeList();if(line.trim())out+="<p>"+line+"</p>";
  }
  closeList();return out.replace(/\*\*(.+?)\*\*/gs,"<strong>$1</strong>");
 }
 function render(){
  const c=active();$("coachMessages").innerHTML=(c?.messages||[]).map(m=>'<div class="coach-message '+(m.role==="user"?"user":"assistant")+'">'+formatContent(m.content)+'<small>'+new Date(m.at||now()).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</small></div>').join("");
  if(busy)$("coachMessages").insertAdjacentHTML("beforeend",'<div class="coach-message assistant coach-typing"><span></span><span></span><span></span><em>'+tr("Koç inceliyor…","Coach is thinking…")+'</em></div>');
  $("coachMessages").scrollTop=$("coachMessages").scrollHeight;
  const orderedChats=[...chats].sort((a,b)=>new Date(((b.messages||[]).slice(-1)[0]||{}).at||b.createdAt||0)-new Date(((a.messages||[]).slice(-1)[0]||{}).at||a.createdAt||0));$("coachChatList").innerHTML=orderedChats.map(x=>{const last=(x.messages||[]).slice(-1)[0],preview=last?String(last.content||"").replace(/\s+/g," ").slice(0,58):tr("Henüz mesaj yok","No messages yet"),date=new Date(last?.at||x.createdAt||now()),rawTitle=x.title||tr("Yeni sohbet","New chat"),displayTitle=rawTitle.length>28?shortTitle(rawTitle):rawTitle;return '<div class="coach-chat-item '+(x.id===activeId?"active":"")+'"><button type="button" class="coach-chat-open" data-chat="'+esc(x.id)+'"><strong>'+esc(displayTitle)+'</strong><span>'+esc(preview)+'</span><small>'+esc(date.toLocaleDateString(langNow()==="tr"?"tr-TR":"en-US",{day:"2-digit",month:"short"}))+'</small></button><button type="button" class="coach-chat-delete" data-delete-chat="'+esc(x.id)+'" aria-label="Delete chat">×</button></div>'}).join("");
  $("coachChatList").querySelectorAll("[data-chat]").forEach(el=>el.addEventListener("click",()=>{activeId=el.dataset.chat;render()}));
  $("coachChatList").querySelectorAll("[data-delete-chat]").forEach(el=>el.addEventListener("click",e=>{e.stopPropagation();chats=chats.filter(x=>x.id!==el.dataset.deleteChat);if(!chats.length)newChat(false);else if(!active())activeId=chats[0].id;persist();render()}));
 }
 function context(){const r=window.matchAnalyzerReport||{};return {videoName:r.filename||null,duration:r.duration||null,localScanFrames:r.frames||0,visionSamples:r.visualSamples||0,audioSegments:lastAudioEvidence?.segments||[],hasAudio:!!lastAudioEvidence,language:langNow()}}
 async function askAI(messages,visionFrames,includeTimeline=false){
  if(typeof supabaseClient==="undefined"||!supabaseClient?.functions?.invoke)throw new Error("Supabase client unavailable");
  const result=await supabaseClient.functions.invoke("match-coach",{body:{messages:messages.slice(-14).map(m=>({role:m.role,content:m.content})),context:context(),language:langNow(),videoFrames:visionFrames||[],audioData:lastAudioEvidence?.data||null,audioMimeType:lastAudioEvidence?.mimeType||null,audioSegments:lastAudioEvidence?.segments||[],includeTimeline}});
  if(result.error)throw result.error;const reply=result.data?.reply;if(!reply)throw new Error(result.data?.error||"Empty AI response");return result.data
 }
 async function runAI(messages,frames,includeTimeline=false){
  busy=true;input.disabled=true;sendButton.disabled=true;render();
  try{const result=await askAI(messages,frames,includeTimeline),c=active();if(c){c.messages.push({role:"assistant",content:result.reply,at:now()});persist()}if(includeTimeline)window.setMatchAIActivity?.(result.activity||[],result.moments||[])}
  catch(err){console.error("Match Coach AI error:",err);const c=active();if(c){c.messages.push({role:"assistant",content:tr("Görüntü analizi Gemini'ye gönderilemedi: ","Gemini could not complete the visual review: ")+(err?.message||"Bağlantı hatası"),at:now()});persist()}}
  finally{busy=false;setLock(!videoReady);render()}
 }
 async function send(text){if(busy||!videoReady)return;const value=String(text||"").trim();if(!value)return;const c=active()||newChat(false);c.messages.push({role:"user",content:value,at:now()});if(c.messages.filter(m=>m.role==="user").length===1&&c.title===tr("Yeni sohbet","New chat"))c.title=shortTitle(value);input.value="";persist();render();await runAI(c.messages,lastVisionFrames)}
 form.addEventListener("submit",e=>{e.preventDefault();send(input.value)});
 input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
 $("newCoachChat").addEventListener("click",()=>{const c=newChat();if(videoReady){c.messages.push({role:"user",content:tr("Bu maç videosunu baştan değerlendir. Görüntülerden çıkarabildiğin bilgileri kullan; yalnızca gerçekten gerekliyse soru sor.","Review the scanned match video from the beginning. Use what you can infer from the visuals and ask only if truly necessary."),at:now()});persist();runAI(c.messages,lastVisionFrames)}});
 $("clearCoachHistory").addEventListener("click",()=>{if(!confirm(tr("Bu tarayıcıdaki tüm koç sohbetleri silinsin mi?","Delete all coach chats stored in this browser?")))return;chats=[];newChat()});
 function load(){try{const raw=JSON.parse(localStorage.getItem(storeKey())||localStorage.getItem("keyflow_match_coach_v2_"+userKey())||"[]");chats=Array.isArray(raw)?raw:[]}catch(e){chats=[]}if(!chats.length)newChat(false);else activeId=chats[0].id}
 load();render();setLock(true);window.addEventListener("keyflow:user-ready",()=>{load();render();setLock(!videoReady)});
 window.resetMatchCoachVideo=()=>{videoReady=false;lastVisionFrames=null;lastAudioEvidence=null;setLock(true);render()};
 window.matchCoachOnAnalysis=async(report,frames)=>{
  lastVisionFrames=frames;videoReady=true;const c=newChat(false);c.title=tr("Maç İncelemesi","Match Review");setLock(false);
  c.messages.push({role:"user",content:tr("Yüklediğim VALORANT maçının tamamını incele. Sadece öldüğüm anlara veya çatışmalara bakma. Kazandığım çatışmalarda yaptığım hataları da bul. Hareket ve rota disiplini, köşe kontrolü, peek genişliği/zamanlaması, nişangâh ve pre-aim, açıkta kalma, cover kullanımı, pozisyon, takım arkadaşlarıyla mesafe, trade, rotasyon, spike ve yetenek kararlarını değerlendir. İyi kararlarımı da göster. Görüntülerin kanıtlamadığı tuş basışlarını veya olayları uydurma. En önemli 3-5 gelişim alanını, HH:MM:SS zaman damgalarını ve uygulanabilir antrenmanı ver.","Review my entire VALORANT match. Do not focus only on deaths or fights. Find mistakes I made even in fights I won. Evaluate movement and pathing discipline, corner clearing, peek width/timing, crosshair and pre-aim, exposure, cover usage, positioning, spacing from teammates, trading, rotations, spike and utility decisions. Also show good decisions. Never invent key presses or events that the frames cannot prove. Give the 3-5 most important improvements, HH:MM:SS timestamps and a practical drill."),at:now()});
  persist();await runAI(c.messages,frames,true)
 };
 window.refreshMatchCoachLanguage=()=>{render();setLock(!videoReady)};
 window.addEventListener("storage",e=>{if(e.key===storeKey()){load();render()}});
})();