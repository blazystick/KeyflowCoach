/* KEYFLOW MATCH ANALYZER — timestamped visual samples for Gemini. */
(()=> {
 const $=id=>document.getElementById(id),input=$("matchVideoInput"),video=$("matchVideoPreview");
 if(!input||!video)return;
 let objectUrl=null,lastReport=null,selectedFile=null;
 const trMode=()=>typeof lang!=="undefined"&&lang==="tr",tr=(a,b)=>trMode()?a:b;
 const fmtTime=seconds=>{const s=Math.max(0,Math.floor(seconds||0)),m=Math.floor(s/60),r=s%60;return String(m).padStart(2,"0")+":"+String(r).padStart(2,"0")};
 const setProgress=(pct,label)=>{$("analyzerProgressBar").style.width=Math.max(0,Math.min(100,pct))+"%";$("analyzerProgress").textContent=label||""};
 const notice=$("analyzerNotice");
 function showNotice(){if(notice)notice.hidden=false}
 function hideNotice(){if(notice)notice.hidden=true}
 $("analyzerNoticeClose")?.addEventListener("click",hideNotice);
 function lockCoach(){window.resetMatchCoachVideo?.()}
 function clearVideo(){
  video.pause();video.removeAttribute("src");video.load();if(objectUrl)URL.revokeObjectURL(objectUrl);
  objectUrl=null;selectedFile=null;lastReport=null;window.matchAnalyzerReport=null;input.value="";
  $("matchPreviewCard").hidden=true;$("matchReport").hidden=true;$("analyzeMatchButton").disabled=true;
  $("matchFileInfo").textContent=tr("Henüz video seçilmedi.","No video selected yet.");setProgress(0,"");hideNotice();showNotice();lockCoach();
 }
 input.addEventListener("change",()=>{
  const file=input.files&&input.files[0];if(!file)return;
  if(!file.type.startsWith("video/")){$("matchFileInfo").textContent=tr("Bu dosya video olarak tanınmadı.","This file is not recognized as a video.");input.value="";return}
  if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(file);selectedFile=file;lastReport=null;window.matchAnalyzerReport=null;
  video.src=objectUrl;video.load();$("matchPreviewCard").hidden=false;$("matchReport").hidden=true;$("analyzeMatchButton").disabled=true;
  $("matchFileInfo").textContent=file.name+" · "+(file.size/1024/1024).toFixed(1)+" MB";
  setProgress(0,tr("Video hazır. Taramayı başlatabilirsin.","Video ready. You can start the scan."));showNotice();lockCoach();
 });
 video.addEventListener("loadedmetadata",()=>{
  if(!Number.isFinite(video.duration)||video.duration<=0){setProgress(0,tr("Video süresi okunamadı; format desteklenmiyor olabilir.","Could not read video duration; the codec may not be supported."));return}
  $("analyzeMatchButton").disabled=false;setProgress(0,tr("Süre: ","Duration: ")+fmtTime(video.duration));
 });
 video.addEventListener("error",()=>{$("analyzeMatchButton").disabled=true;setProgress(0,tr("Tarayıcı bu video codec'ini açamadı. MP4 (H.264) veya WebM dene.","This browser could not decode the video. Try MP4 (H.264) or WebM."))});
 $("clearMatchVideo").addEventListener("click",clearVideo);

 const player=$("analyzerPlayer"),seek=$("analyzerSeek"),clock=$("analyzerClock"),playBtn=$("analyzerPlay"),timeline=$("analyzerTimeline"),markerLayer=$("analyzerMarkers"),activityCanvas=$("analyzerActivity"),activityTip=$("analyzerActivityTip");
 let playerMarkers=[],activityValues=[],dragMarker=null;
 const fmtClock=t=>fmtTime(t);
 function updatePlayer(){if(!Number.isFinite(video.duration))return;const d=video.duration,t=video.currentTime;seek.max=1000;seek.value=Math.round(t/d*1000);clock.textContent=fmtClock(t)+" / "+fmtClock(d);timeline.style.setProperty("--played",(t/d*100)+"%");playBtn.textContent=video.paused?"▶":"Ⅱ"}
 function drawActivity(){
  if(!activityCanvas)return;const rect=activityCanvas.getBoundingClientRect(),w=Math.max(1,Math.floor(rect.width)),h=54,dpr=window.devicePixelRatio||1;
  activityCanvas.width=w*dpr;activityCanvas.height=h*dpr;const c=activityCanvas.getContext("2d");c.scale(dpr,dpr);c.clearRect(0,0,w,h);
  if(!activityValues.length)return;const max=Math.max(.04,...activityValues.map(x=>x.value));
  const step=w/activityValues.length;c.fillStyle="#26394d";c.fillRect(0,h-1,w,1);
  activityValues.forEach((p,i)=>{const bh=Math.max(2,(p.value/max)*(h-8));c.fillStyle=p.value/max>.72?"#ff6b75":p.value/max>.42?"#ffb454":"#38b8d8";c.globalAlpha=.38+(p.value/max)*.62;c.fillRect(i*step,h-bh,Math.max(1,step-1),bh)});c.globalAlpha=1;
 }
 function renderMarkers(){
  markerLayer.innerHTML="";const d=video.duration||1;
  playerMarkers.forEach((m,i)=>{const b=document.createElement("button");b.type="button";b.className="analyzer-marker"+(m.user?" user":"");b.style.left=(m.time/d*100)+"%";b.title=m.label+" · "+fmtClock(m.time);b.setAttribute("aria-label",b.title);b.dataset.marker=String(i);
   b.addEventListener("click",()=>{if(!dragMarker){video.currentTime=m.time;video.pause();updatePlayer()}});
   b.addEventListener("dblclick",e=>{e.stopPropagation();const name=prompt(tr("İşaret adı:","Marker name:"),m.label);if(name&&name.trim()){m.label=name.trim().slice(0,48);renderMarkers()}});
   b.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();dragMarker=i;b.setPointerCapture(e.pointerId)});
   b.addEventListener("pointermove",e=>{if(dragMarker!==i)return;const r=timeline.getBoundingClientRect();m.time=Math.max(0,Math.min(d,(e.clientX-r.left)/r.width*d));b.style.left=(m.time/d*100)+"%";b.title=m.label+" · "+fmtClock(m.time)});
   b.addEventListener("pointerup",()=>{if(dragMarker===i){dragMarker=null;video.currentTime=m.time;updatePlayer()}});
   markerLayer.appendChild(b);
  });
 }
 function addPlayerMarker(time,label,user=false){playerMarkers.push({time:Math.max(0,Math.min(video.duration||0,time)),label,user});playerMarkers.sort((a,b)=>a.time-b.time);renderMarkers()}
 function setupActivity(report){
  activityValues=(report.activity||[]).map(x=>({time:x.time,value:x.value}));drawActivity();
  activityCanvas.onmousemove=e=>{if(!activityValues.length)return;const r=activityCanvas.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),idx=Math.min(activityValues.length-1,Math.floor(p*activityValues.length)),v=activityValues[idx];activityTip.style.display="block";activityTip.style.left=(p*100)+"%";activityTip.textContent=fmtClock(v.time)+" · "+tr("Hareket: ","Motion: ")+Math.round(v.value*100)+"%"};
  activityCanvas.onmouseleave=()=>activityTip.style.display="none";
  playerMarkers=[];(report.reviewMoments||[]).forEach((m,i)=>addPlayerMarker(m.time,m.kind==="scene"?tr("Görüntü değişimi","Visual change"):tr("Hareket adayı","Motion candidate")));
 }
 playBtn.addEventListener("click",()=>{if(video.paused)video.play().catch(()=>{});else video.pause()});
 $("analyzerBack").addEventListener("click",()=>{video.currentTime=Math.max(0,video.currentTime-10);updatePlayer()});
 $("analyzerForward").addEventListener("click",()=>{video.currentTime=Math.min(video.duration||0,video.currentTime+10);updatePlayer()});
 $("analyzerVolume").addEventListener("input",e=>video.volume=Number(e.target.value));
 $("analyzerSpeed").addEventListener("change",e=>video.playbackRate=Number(e.target.value));
 $("analyzerFullscreen").addEventListener("click",()=>{if(document.fullscreenElement)document.exitFullscreen?.();else player.requestFullscreen?.()});
 $("analyzerAddMarker").addEventListener("click",()=>{const name=prompt(tr("Bu işaretin adı ne olsun?","Name this marker:"),tr("Önemli an","Key moment"));if(name&&name.trim())addPlayerMarker(video.currentTime,name.trim(),true)});
 seek.addEventListener("input",()=>{if(Number.isFinite(video.duration)){video.currentTime=Number(seek.value)/1000*video.duration;updatePlayer()}});
 video.addEventListener("timeupdate",updatePlayer);video.addEventListener("play",updatePlayer);video.addEventListener("pause",updatePlayer);video.addEventListener("loadedmetadata",updatePlayer);
 window.addEventListener("resize",drawActivity);

 function seekTo(time){return new Promise((resolve,reject)=>{if(Math.abs(video.currentTime-time)<.015){resolve();return}let timer;const done=()=>{video.removeEventListener("seeked",done);clearTimeout(timer);resolve()};video.addEventListener("seeked",done,{once:true});video.currentTime=time;timer=setTimeout(()=>{video.removeEventListener("seeked",done);reject(new Error("Video seek timed out"))},10000)})}
 async function captureVisionFrames(duration,originalTime){
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");if(!ctx)throw new Error("Could not initialize visual frame capture");
  const ratio=Math.min(1,640/video.videoWidth);canvas.width=Math.max(1,Math.round(video.videoWidth*ratio));canvas.height=Math.max(1,Math.round(video.videoHeight*ratio));
  const count=Math.min(72,Math.max(10,Math.ceil(duration/3))),frames=[];
  for(let i=0;i<count;i++){
   const time=Math.min(Math.max(0,duration-.08),(i+.5)*duration/count);await seekTo(time);ctx.drawImage(video,0,0,canvas.width,canvas.height);
   frames.push({time:Number(time.toFixed(2)),mimeType:"image/jpeg",data:canvas.toDataURL("image/jpeg",.48).split(",")[1]});
   setProgress(65+(i+1)/count*30,tr("Yapay zekâ görüntüleri hazırlanıyor: ","Preparing AI images: ")+(i+1)+"/"+count);await new Promise(resolve=>setTimeout(resolve,0));
  }
  await seekTo(Math.min(originalTime,Math.max(0,duration-.05)));return frames;
 }
 function comparePixels(a,b,width,height,yStart=0){const start=yStart*width*4;let diff=0,step=12;for(let i=start;i<a.data.length;i+=step)diff+=Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]);const sampled=Math.ceil((a.data.length-start)/step);return sampled?diff/(sampled*3*255):0}
 async function scanVideo(){
  if(!selectedFile||!Number.isFinite(video.duration))return;
  const button=$("analyzeMatchButton"),duration=video.duration,originalTime=video.currentTime;button.disabled=true;$("clearMatchVideo").disabled=true;video.pause();$("matchReport").hidden=true;hideNotice();
  try{
   const canvas=document.createElement("canvas");canvas.width=96;canvas.height=54;const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw new Error("Frame analysis unavailable");
   const step=Math.max(1.25,duration/240),times=[];for(let t=0;t<duration;t+=step)times.push(Math.min(t,Math.max(0,duration-.05)));if(times.length<2)times.push(Math.max(0,duration-.05));
   const frames=[];
   for(let i=0;i<times.length;i++){await seekTo(times[i]);ctx.drawImage(video,0,0,canvas.width,canvas.height);frames.push(ctx.getImageData(0,0,canvas.width,canvas.height));setProgress((i+1)/times.length*60,tr("Video taranıyor: ","Scanning video: ")+(i+1)+"/"+times.length)}
   const transitions=[],motionPeaks=[],activity=[];
   for(let i=1;i<frames.length;i++){const full=comparePixels(frames[i-1],frames[i],canvas.width,canvas.height,0),hud=comparePixels(frames[i-1],frames[i],canvas.width,canvas.height,40);activity.push({time:times[i],value:full});if(full>.34&&hud>.20)transitions.push({time:times[i],full,hud});else if(full>.26)motionPeaks.push({time:times[i],full,hud})}
   const visionFrames=await captureVisionFrames(duration,originalTime),report={duration,step,frames:frames.length,transitions,motionPeaks,activity,filename:selectedFile.name,visualSamples:visionFrames.length};
   lastReport=report;window.matchAnalyzerReport=report;renderReport(report);setProgress(100,tr("Gemini maçını inceliyor…","Gemini is reviewing your match…"));
   if(window.matchCoachOnAnalysis)await window.matchCoachOnAnalysis(report,visionFrames);video.currentTime=originalTime;
  }catch(error){console.error("Match Analyzer scan failed:",error);setProgress(0,tr("Tarama tamamlanamadı: ","Scan failed: ")+(error?.message||"Unknown error"));$("matchReport").hidden=true}
  finally{button.disabled=false;$("clearMatchVideo").disabled=false}
 }
 function renderReport(report){
  $("matchReport").hidden=false;
  $("analyzerSummary").textContent=tr("Video çözümlendi ve "+report.visualSamples+" zaman damgalı görüntü Gemini'ye gönderildi. Ayrıntılı oyun değerlendirmesi koç sohbetinde otomatik hazırlanıyor.","Video decoded and "+report.visualSamples+" timestamped images were sent to Gemini. Your detailed gameplay review is being generated in the coach chat.");
  $("analyzerDuration").textContent=fmtTime(report.duration);
  const reviewMoments=[...report.transitions.map(e=>({...e,kind:"scene"})),...report.motionPeaks.map(e=>({...e,kind:"motion"}))]
   .sort((a,b)=>b.full-a.full).slice(0,8).sort((a,b)=>a.time-b.time);report.reviewMoments=reviewMoments;setupActivity(report);
  $("analyzerPovList").innerHTML=reviewMoments.length?reviewMoments.map(e=>'<div class="analyzer-event"><span><b>'+fmtTime(e.time)+'</b> · '+(e.kind==="scene"?tr("Olası görüntü/HUD değişimi","Possible visual/HUD change"):tr("Kamera hareketi adayı","Possible camera-motion moment"))+'</span><button type="button" data-jump="'+e.time+'">'+tr("İzle","Review")+'</button></div>').join(""):'<div class="small">'+tr("Basit görüntü karşılaştırması belirgin bir değişim yakalayamadı. Bu, videoda çatışma veya round geçişi olmadığı anlamına gelmez; Gemini yine seçilen görüntüleri analiz eder.","The basic pixel comparison did not detect a strong change. This does not mean the video has no fights or round transitions; Gemini still analyzes the sampled frames.")+'</div>';
  $("analyzerPovList").querySelectorAll("[data-jump]").forEach(btn=>btn.addEventListener("click",()=>{video.currentTime=Number(btn.dataset.jump);video.play().catch(()=>{})}));
 }
 $("analyzeMatchButton").addEventListener("click",scanVideo);
 window.refreshMatchAnalyzerLanguage=()=>{if(lastReport)renderReport(lastReport);if(selectedFile)$("matchFileInfo").textContent=selectedFile.name+" · "+(selectedFile.size/1024/1024).toFixed(1)+" MB"};
 window.addEventListener("beforeunload",()=>{if(objectUrl)URL.revokeObjectURL(objectUrl)});
})();