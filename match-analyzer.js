/* Local Match Analyzer
   Video stays on-device. These are review signals, not computer-vision claims. */
(()=>{
 const $id=id=>document.getElementById(id);
 const input=$id("matchVideoInput"),video=$id("matchVideoPreview");
 if(!input||!video)return;
 let objectUrl=null,lastReport=null,selectedFile=null;
 const trMode=()=>lang==="tr";
 const fmtTime=seconds=>{
  const s=Math.max(0,Math.floor(seconds||0)),m=Math.floor(s/60),r=s%60;
  return String(m).padStart(2,"0")+":"+String(r).padStart(2,"0");
 };
 const setProgress=(pct,label)=>{
  $id("analyzerProgressBar").style.width=Math.max(0,Math.min(100,pct))+"%";
  $id("analyzerProgress").textContent=label||"";
 };
 function clearVideo(){
  video.pause();video.removeAttribute("src");video.load();
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  objectUrl=null;selectedFile=null;lastReport=null;window.matchAnalyzerReport=null;input.value="";
  $id("matchPreviewCard").hidden=true;$id("matchReport").hidden=true;
  $id("analyzeMatchButton").disabled=true;
  $id("matchFileInfo").textContent=trMode()?"Henüz video seçilmedi.":"No video selected yet.";
  setProgress(0,"");
 }
 input.addEventListener("change",()=>{
  const file=input.files&&input.files[0];if(!file)return;
  if(!file.type.startsWith("video/")){
   $id("matchFileInfo").textContent=trMode()?"Bu dosya video olarak tanınmadı.":"This file is not recognized as a video.";
   input.value="";return;
  }
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  objectUrl=URL.createObjectURL(file);selectedFile=file;lastReport=null;
  video.src=objectUrl;video.load();
  $id("matchPreviewCard").hidden=false;$id("matchReport").hidden=true;
  $id("analyzeMatchButton").disabled=true;
  $id("matchFileInfo").textContent=file.name+" · "+(file.size/1024/1024).toFixed(1)+" MB";
  setProgress(0,trMode()?"Video açılıyor…":"Loading video…");
 });
 video.addEventListener("loadedmetadata",()=>{
  if(!Number.isFinite(video.duration)||video.duration<=0){
   setProgress(0,trMode()?"Video süresi okunamadı; format desteklenmiyor olabilir.":"Could not read video duration; the codec may not be supported.");
   return;
  }
  $id("analyzeMatchButton").disabled=false;
  setProgress(0,(trMode()?"Süre: ":"Duration: ")+fmtTime(video.duration));
 });
 video.addEventListener("error",()=>{
  $id("analyzeMatchButton").disabled=true;
  setProgress(0,trMode()?"Tarayıcı bu video codec'ini açamadı. MP4 (H.264) veya WebM dene.":"This browser could not decode the video. Try MP4 (H.264) or WebM.");
 });
 $id("clearMatchVideo").addEventListener("click",clearVideo);
 function captureFrame(canvas,ctx,time){
  return new Promise((resolve,reject)=>{
   if(Math.abs(video.currentTime-time)<.015){
    try{ctx.drawImage(video,0,0,canvas.width,canvas.height);resolve(ctx.getImageData(0,0,canvas.width,canvas.height));}catch(e){reject(e)}
    return;
   }
   const onSeek=()=>{
    video.removeEventListener("seeked",onSeek);
    try{ctx.drawImage(video,0,0,canvas.width,canvas.height);resolve(ctx.getImageData(0,0,canvas.width,canvas.height));}catch(e){reject(e)}
   };
   video.addEventListener("seeked",onSeek,{once:true});
   video.currentTime=time;
  });
 }
 function comparePixels(a,b,width,height,yStart=0){
  const start=yStart*width*4,total=(height-yStart)*width;
  let diff=0,step=4*3;
  for(let i=start;i<a.data.length;i+=step){
   diff+=Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]);
  }
  const sampled=Math.ceil((a.data.length-start)/step);
  return sampled?diff/(sampled*3*255):0;
 }
 function escapeHtml(value){
  return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 }
 async function scanVideo(){
  if(!selectedFile||!Number.isFinite(video.duration))return;
  const button=$id("analyzeMatchButton"),duration=video.duration,originalTime=video.currentTime;
  button.disabled=true;$id("clearMatchVideo").disabled=true;
  video.pause();$id("matchReport").hidden=true;
  const canvas=document.createElement("canvas");canvas.width=96;canvas.height=54;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx){setProgress(0,trMode()?"Tarayıcı görüntü analizi başlatılamadı.":"Could not initialize frame analysis.");button.disabled=false;return;}
  const step=Math.max(1.25,duration/240),times=[];
  for(let t=0;t<duration;t+=step)times.push(Math.min(t,Math.max(0,duration-.05)));
  if(times.length<2)times.push(Math.max(0,duration-.05));
  const frames=[];
  try{
   for(let i=0;i<times.length;i++){
    const frame=await captureFrame(canvas,ctx,times[i]);
    frames.push(frame);
    setProgress((i+1)/times.length*100,(trMode()?"Kare taranıyor: ":"Scanning frames: ")+(i+1)+"/"+times.length);
    await new Promise(resolve=>setTimeout(resolve,0));
   }
  }catch(error){
   console.warn("Match Analyzer frame scan:",error);
   setProgress(0,trMode()?"Video kareleri okunamadı. Başka bir MP4/WebM dosyası dene.":"Could not read video frames. Try another MP4/WebM file.");
   button.disabled=false;$id("clearMatchVideo").disabled=false;return;
  }
  const transitions=[],motionPeaks=[];
  for(let i=1;i<frames.length;i++){
   const full=comparePixels(frames[i-1],frames[i],canvas.width,canvas.height,0);
   const hud=comparePixels(frames[i-1],frames[i],canvas.width,canvas.height,40);
   if(full>.34&&hud>.20)transitions.push({time:times[i],full,hud});
   else if(full>.26)motionPeaks.push({time:times[i],full,hud});
  }
  const report={duration,step,frames:frames.length,transitions,motionPeaks,filename:selectedFile.name};
  lastReport=report;window.matchAnalyzerReport=report;renderReport(report);if(window.matchCoachOnAnalysis)window.matchCoachOnAnalysis(report);
  video.currentTime=originalTime;
  button.disabled=false;$id("clearMatchVideo").disabled=false;
  setProgress(100,trMode()?"Tarama tamamlandı. Video cihazından çıkmadı.":"Scan complete. Your video stayed on this device.");
 }
 function renderReport(report){
  const tr=trMode(),n=report.transitions.length,m=report.motionPeaks.length;
  $id("matchReport").hidden=false;
  $id("analyzerDuration").textContent=fmtTime(report.duration);
  $id("analyzerPovCount").textContent=n;
  $id("analyzerMotionCount").textContent=m;
  $id("analyzerSummary").textContent=tr
   ? "Video "+report.frames+" örnek kare üzerinden incelendi. "+n+" adet ani görüntü + alt HUD değişimi ve "+m+" adet yüksek kamera-hareketi adayı bulundu. Bunlar oyuncu değiştirdiğini kesin kanıtlamaz; tekrar kontrol etmen gereken zamanlardır."
   : "The video was sampled at "+report.frames+" frames. "+n+" abrupt scene + lower-HUD changes and "+m+" high camera-motion moments were flagged. These do not prove a player switch; they are moments worth reviewing.";
  const findings=tr?[
   ["Movement","Hareketi tek bir uzun koşuya çevirmek yerine açıya yaklaşırken kısa duruşlar ve kontrollü counter-strafe kullan. Kamera hareketi zirvelerini tekrar izleyip peek öncesi durup durmadığını kontrol et.","Bu video taraması hareketin doğru/yanlış olduğunu tek başına ayırt edemez."],
   ["Crosshair placement","Köşeye yaklaşırken nişangahını rakibin çıkabileceği kafa hizasında tut. Her yeni açıya girmeden önce crosshair'i o açının olası konumuna taşı.","Düşman kafa konumu algılanmadığı için gerçek crosshair yüksekliği puanlanmadı."],
   ["Recoil control","Vandal/Phantom ile önce 2–4 mermilik kontrollü burst çalış. Uzun spray yerine kısa seri sonrası nişangahı yeniden hedefe getir.","Atış ve mermi izleri güvenilir biçimde ayrıştırılmadığı için recoil kontrolüne not verilmedi."],
   ["Ctrl / crouch","Ctrl'ü otomatik refleks gibi her düelloda kullanma. Önce duruşunu ve ilk mermilerini kontrol et; çömelmeyi yalnızca bilinçli bir düello kararında kullan.","Standart maç videosu klavye girişlerini kaydetmez; Ctrl basışları videodan doğrulanamaz."],
   ["Acele kararlar","Dar bir alana girmeden önce ilk yakın açıyı temizle, takımınla trade mesafesini koru ve bilgi gelmeden geniş swing yapma.","Karar hızını kesin ölçmek için round/kill bilgisi veya oyun telemetrisi gerekir."]
  ]:[
   ["Movement","Use short stops and controlled counter-strafes as you approach an angle instead of turning every approach into one long run. Review motion peaks and check whether you stopped before peeking.","This video scan cannot determine by itself whether movement was correct."],
   ["Crosshair placement","Keep your crosshair at likely head height while approaching corners. Move it to the most likely enemy position before exposing yourself to each new angle.","Enemy head positions were not detected, so actual crosshair height was not scored."],
   ["Recoil control","Practice controlled 2–4 bullet bursts with the Vandal/Phantom. Reset your aim between bursts instead of committing to a long spray.","Shots and bullet traces cannot be separated reliably, so recoil control was not scored."],
   ["Ctrl / crouch","Do not crouch automatically in every duel. Stabilize first and use crouch only as a deliberate choice for that fight.","A standard match video does not record keyboard input; Ctrl presses cannot be verified from video alone."],
   ["Rushing decisions","Clear the nearest angle before entering a tight space, stay close enough to trade with teammates and avoid wide swings without information.","Decision speed needs round/kill context or game telemetry for reliable scoring."]
  ];
  $id("analyzerFindings").innerHTML=findings.map((f,i)=>'<article class="analyzer-finding"><span class="finding-tag">'+escapeHtml(f[0])+'</span><strong>'+escapeHtml(f[1])+'</strong><p>'+escapeHtml(f[2])+'</p></article>').join("");
  $id("analyzerPovList").innerHTML=n?report.transitions.map(e=>'<div class="analyzer-event"><span><b>'+fmtTime(e.time)+'</b> · '+(tr?"Olası POV değişimi / sahne kesmesi":"Possible POV switch / scene cut")+'</span><button type="button" data-jump="'+e.time+'">'+(tr?"İzle":"Review")+'</button></div>').join(""):'<div class="small">'+(tr?"Belirgin bir aday bulunmadı. Bu, POV değişimi olmadığı anlamına gelmez.":"No clear candidate found. This does not guarantee there was no POV switch.")+'</div>';
  const drills=tr?[
   ["5 dakika — Counter-strafe","W/A/S/D ile kısa hareket et; ateş etmeden önce karşı yöne dokunup tamamen dur. Önce isabeti, sonra hızı artır."],
   ["5 dakika — Head-height crosshair","Ascent veya başka bir haritada her köşeyi kafa hizasında temizle. Nişangahını yere değil, rakibin çıkacağı çizgiye taşı."],
   ["5 dakika — Burst + reset","2–4 mermi at, geri tepmenin sakinleşmesini bekle ve yeniden nişan al. Uzun spray'i yalnızca yakın mesafede dene."],
   ["Ctrl disiplini","Bir ölüm tekrarında her çömelmenin gerçekten işe yarayıp yaramadığını kendin işaretle. Gereksiz crouch alışkanlığını azalt."]
  ]:[
   ["5 min — Counter-strafe","Move briefly with W/A/S/D, tap the opposite direction to stop, then fire. Build accuracy before speed."],
   ["5 min — Head-height crosshair","Clear each corner at head height. Keep your crosshair on the likely enemy path, not on the floor."],
   ["5 min — Burst + reset","Fire 2–4 bullets, let the recoil settle and reacquire the target. Save long sprays for close range."],
   ["Crouch discipline","Review each death and decide whether crouching actually helped. Reduce automatic crouch habits."]
  ];
  $id("analyzerDrills").innerHTML=drills.map(d=>'<article class="analyzer-drill"><strong>'+escapeHtml(d[0])+'</strong><p>'+escapeHtml(d[1])+'</p></article>').join("");
  $id("analyzerPovList").querySelectorAll("[data-jump]").forEach(btn=>btn.addEventListener("click",()=>{
   video.currentTime=Number(btn.dataset.jump);video.play().catch(()=>{});
  }));
 }
 $id("analyzeMatchButton").addEventListener("click",scanVideo);
 window.refreshMatchAnalyzerLanguage=()=>{
  if(lastReport)renderReport(lastReport);
  if(selectedFile)$id("matchFileInfo").textContent=selectedFile.name+" · "+(selectedFile.size/1024/1024).toFixed(1)+" MB";
 };
 window.addEventListener("beforeunload",()=>{if(objectUrl)URL.revokeObjectURL(objectUrl)});
})();
