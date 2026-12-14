/* KEYFLOW MATCH ANALYZER — timestamped visual samples for Gemini. */
(()=> {
 const $=id=>document.getElementById(id),input=$("matchVideoInput"),video=$("matchVideoPreview");
 if(!input||!video)return;
 let objectUrl=null,lastReport=null,selectedFile=null;
 const trMode=()=>typeof lang!=="undefined"&&lang==="tr",tr=(a,b)=>trMode()?a:b;
 const fmtTime=seconds=>{const s=Math.max(0,Math.floor(seconds||0)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;return [h,m,r].map(v=>String(v).padStart(2,"0")).join(":")};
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
 const categoryLabel=key=>({combat:tr("Çatışma","Combat"),movement:tr("Hareket","Movement"),positioning:tr("Pozisyon","Positioning"),crosshair:tr("Nişangâh","Crosshair"),peek:tr("Peek","Peek"),utility:tr("Yetenek","Utility"),teamplay:tr("Takım oyunu","Teamplay"),good_play:tr("İyi karar","Good play")}[key]||tr("Oyun anı","Gameplay"));
 function updatePlayer(){if(!Number.isFinite(video.duration))return;const d=video.duration,t=video.currentTime;seek.max=1000;seek.value=Math.round(t/d*1000);clock.textContent=fmtClock(t)+" / "+fmtClock(d);timeline.style.setProperty("--played",(t/d*100)+"%");playBtn.textContent=video.paused?"▶":"Ⅱ"}
 function drawActivity(){
  if(!activityCanvas)return;const rect=activityCanvas.getBoundingClientRect(),w=Math.max(1,Math.floor(rect.width)),h=54,dpr=window.devicePixelRatio||1;
  activityCanvas.width=w*dpr;activityCanvas.height=h*dpr;const c=activityCanvas.getContext("2d");c.scale(dpr,dpr);c.clearRect(0,0,w,h);
  if(!activityValues.length)return;
  const step=w/activityValues.length;c.fillStyle="#26394d";c.fillRect(0,h-1,w,1);
  activityValues.forEach((p,i)=>{const intensity=Math.max(0,Math.min(1,p.value)),bh=Math.max(1,intensity*(h-8));c.fillStyle=["edit","quiet","unknown"].includes(p.type)?"#68788b":p.type==="combat"?"#ff596f":p.type==="good_play"?"#55d6a2":intensity>.45?"#ffb454":"#38b8d8";c.globalAlpha=.3+intensity*.7;c.fillRect(i*step,h-bh,Math.max(1,step-1),bh)});c.globalAlpha=1;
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
  activityValues=(report.activity||[]).map(x=>({time:x.time,value:(Number(x.intensity)||0)/100,type:x.type||"unknown",intensity:Number(x.intensity)||0}));drawActivity();
  activityCanvas.onmousemove=e=>{if(!activityValues.length)return;const r=activityCanvas.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),idx=Math.min(activityValues.length-1,Math.floor(p*activityValues.length)),v=activityValues[idx];activityTip.style.display="block";activityTip.style.left=(p*100)+"%";activityTip.textContent=fmtClock(v.time)+" · "+tr("İnceleme önemi: ","Review priority: ")+Math.round(v.value*100)+"%"};
  activityCanvas.onmouseleave=()=>activityTip.style.display="none";
  playerMarkers=[];(report.aiMoments||[]).forEach(m=>addPlayerMarker(m.time,m.label||tr("İnceleme anı","Review moment")));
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
  const count=Math.min(72,Math.max(24,Math.ceil(duration/1))),frames=[];
  for(let i=0;i<count;i++){
   const time=Math.min(Math.max(0,duration-.08),(i+.5)*duration/count);await seekTo(time);ctx.drawImage(video,0,0,canvas.width,canvas.height);
   frames.push({time:Number(time.toFixed(2)),mimeType:"image/jpeg",data:canvas.toDataURL("image/jpeg",.48).split(",")[1]});
   setProgress(65+(i+1)/count*30,tr("Yapay zekâ görüntüleri hazırlanıyor: ","Preparing AI images: ")+(i+1)+"/"+count);await new Promise(resolve=>setTimeout(resolve,0));
  }
  await seekTo(Math.min(originalTime,Math.max(0,duration-.05)));return frames;
 }
 function comparePixels(a,b,width,height,yStart=0){const start=yStart*width*4;let diff=0,step=12;for(let i=start;i<a.data.length;i+=step)diff+=Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]);const sampled=Math.ceil((a.data.length-start)/step);return sampled?diff/(sampled*3*255):0}
 async function captureAudioEvidence(file,duration,originalTime){
  let audioContext;
  try{
   const AudioCtx=window.AudioContext||window.webkitAudioContext;
   if(!AudioCtx)throw new Error("Web Audio API unavailable");
   audioContext=new AudioCtx();
   if(file.size>250*1024*1024)throw new Error("Large video: use sampled browser audio capture");
   const decoded=await audioContext.decodeAudioData(await file.arrayBuffer());
   if(!decoded.numberOfChannels||!decoded.length)throw new Error("No audio track");
   const mono=new Float32Array(decoded.length);
   for(let ch=0;ch<decoded.numberOfChannels;ch++){
    const channel=decoded.getChannelData(ch);
    for(let i=0;i<channel.length;i++)mono[i]+=channel[i]/decoded.numberOfChannels;
   }
   const rate=16000,segmentSeconds=Math.min(2.5,Math.max(.5,duration));
   const count=Math.min(24,Math.max(1,Math.ceil(duration/7.5)));
   const silence=Math.round(rate*.18),segmentSamples=Math.max(1,Math.floor(segmentSeconds*rate));
   const output=new Float32Array(count*segmentSamples+Math.max(0,count-1)*silence),segments=[];
   let cursor=0;
   for(let n=0;n<count;n++){
    const start=duration<=segmentSeconds?0:(count===1?0:n*(duration-segmentSeconds)/(count-1));
    const sourceStart=Math.min(mono.length-1,Math.floor(start*decoded.sampleRate));
    for(let j=0;j<segmentSamples;j++){
     const src= Math.min(mono.length-1,start*decoded.sampleRate+j*decoded.sampleRate/rate);
     const lo=Math.floor(src),hi=Math.min(mono.length-1,lo+1),mix=src-lo;
     output[cursor++]=mono[lo]*(1-mix)+mono[hi]*mix;
    }
    segments.push({index:n+1,start:Number(start.toFixed(2)),end:Number(Math.min(duration,start+segmentSeconds).toFixed(2))});
    if(n<count-1)cursor+=silence;
   }
   const wav=new ArrayBuffer(44+output.length*2),view=new DataView(wav);
   const write=(offset,str)=>{for(let i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i))};
   write(0,"RIFF");view.setUint32(4,36+output.length*2,true);write(8,"WAVE");write(12,"fmt ");view.setUint32(16,16,true);
   view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);
   view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,"data");view.setUint32(40,output.length*2,true);
   for(let i=0;i<output.length;i++){const v=Math.max(-1,Math.min(1,output[i]));view.setInt16(44+i*2,v<0?v*32768:v*32767,true)}
   let binary="";const bytes=new Uint8Array(wav);
   for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+0x8000,bytes.length)));
   return {data:btoa(binary),mimeType:"audio/wav",segments,sampleRate:rate};
  }catch(error){
   console.warn("Direct audio decoding unavailable; trying browser audio capture:",error);
   try{
    if(!video.captureStream||!window.MediaRecorder)throw error;
    const captured=video.captureStream(),tracks=captured.getAudioTracks();
    if(!tracks.length)throw new Error("No audio track found in this video");
    const mime=MediaRecorder.isTypeSupported("audio/webm;codecs=opus")?"audio/webm;codecs=opus":MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")?"audio/ogg;codecs=opus":"";
    if(!mime)throw new Error("Browser audio recording format unsupported");
    const audioStream=new MediaStream(tracks),recorder=new MediaRecorder(audioStream,{mimeType:mime}),chunks=[];
    recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    const stopped=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=e=>reject(e.error||new Error("Audio capture failed"))});
    const oldRate=video.playbackRate,oldVolume=video.volume,oldMuted=video.muted;
    const count=Math.min(10,Math.max(1,Math.ceil(duration/18))),windowSeconds=Math.min(1.6,Math.max(.5,duration));
    const segments=[];
    try{
     video.muted=false;video.volume=1;video.playbackRate=1;recorder.start(250);
     for(let n=0;n<count;n++){
      const start=duration<=windowSeconds?0:(count===1?0:n*(duration-windowSeconds)/(count-1));
      await seekTo(start);await video.play();
      await new Promise(resolve=>setTimeout(resolve,windowSeconds*1000));
      video.pause();segments.push({index:n+1,start:Number(start.toFixed(2)),end:Number(Math.min(duration,start+windowSeconds).toFixed(2))});
      await new Promise(resolve=>setTimeout(resolve,120));
     }
     recorder.stop();await stopped;
    }finally{
     if(recorder.state!=="inactive")recorder.stop();
     video.pause();video.playbackRate=oldRate;video.volume=oldVolume;video.muted=oldMuted;
     try{await seekTo(Math.min(originalTime,Math.max(0,duration-.05)))}catch{}
     captured.getTracks().forEach(track=>track.stop());
    }
    const blob=new Blob(chunks,{type:recorder.mimeType||"audio/webm"});
    if(!blob.size)throw new Error("No audio samples were captured");
    const bytes=new Uint8Array(await blob.arrayBuffer());let binary="";
    for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+0x8000,bytes.length)));
    return {data:btoa(binary),mimeType:blob.type.split(";")[0],segments,sampleRate:null};
   }catch(fallbackError){console.warn("Browser audio capture unavailable:",fallbackError);return null}
  }
  finally{try{await audioContext?.close()}catch{}}
 }
 async function scanVideo(){
  if(!selectedFile||!Number.isFinite(video.duration))return;
  const button=$("analyzeMatchButton"),duration=video.duration,originalTime=video.currentTime;button.disabled=true;$("clearMatchVideo").disabled=true;video.pause();$("matchReport").hidden=true;hideNotice();
  try{
   setProgress(5,tr("Video ve ses örnekleri hazırlanıyor…","Preparing video and audio samples…"));
   const visionFrames=await captureVisionFrames(duration,originalTime);
   const audioEvidence=await captureAudioEvidence(selectedFile,duration,originalTime);
   const report={duration,step:duration/visionFrames.length,frames:visionFrames.length,transitions:[],motionPeaks:[],activity:[],aiMoments:[],filename:selectedFile.name,visualSamples:visionFrames.length};
   lastReport=report;window.matchAnalyzerReport=report;renderReport(report);setProgress(100,tr("Gemini maçını inceliyor…","Gemini is reviewing your match…"));
   if(window.matchCoachOnAnalysis)await window.matchCoachOnAnalysis(report,visionFrames,audioEvidence);video.currentTime=originalTime;
  }catch(error){console.error("Match Analyzer scan failed:",error);setProgress(0,tr("Tarama tamamlanamadı: ","Scan failed: ")+(error?.message||"Unknown error"));$("matchReport").hidden=true}
  finally{button.disabled=false;$("clearMatchVideo").disabled=false}
 }
 function renderReport(report){
  $("matchReport").hidden=false;
  $("analyzerSummary").textContent=tr("Video çözümlendi; "+report.visualSamples+" görüntü ve tarayıcının okuyabildiği ses örnekleri Gemini tarafından inceleniyor. Ayrıntılı değerlendirme koç sohbetinde hazırlanıyor.","Video decoded; "+report.visualSamples+" timestamped images and sampled audio (when available) are being reviewed by Gemini. Your detailed gameplay review is being generated in the coach chat.");
  $("analyzerDuration").textContent=fmtTime(report.duration);
  setupActivity(report);
  $("analyzerPovList").innerHTML='<div class="small">'+tr("Gemini hareket, pozisyon, nişangâh, peek, takım oyunu ve çatışma kararlarını inceliyor; değerlendirme tamamlanınca burada görünecek.","Gemini is reviewing movement, positioning, crosshair, peeks, teamwork and fight decisions; findings will appear here when ready.")+'</div>';
 }
 window.setMatchAIActivity=(activity,moments)=>{
  if(!lastReport)return;
  lastReport.activity=Array.isArray(activity)?activity:[];
  lastReport.aiMoments=Array.isArray(moments)?moments:[];
  window.matchAnalyzerReport=lastReport;setupActivity(lastReport);
  $("analyzerPovList").innerHTML=lastReport.aiMoments.length?lastReport.aiMoments.map(m=>'<div class="analyzer-event"><span><b>'+fmtTime(m.time)+'</b> · '+m.label+' <small>('+m.intensity+'% · '+categoryLabel(m.category)+')</small></span><button type="button" data-jump="'+m.time+'">'+tr("İzle","Review")+'</button></div>').join(""):'<div class="small">'+tr("Örneklenen görüntülerde güvenilir bir gelişim noktası doğrulanamadı. Bu, maçta hata olmadığı anlamına gelmez; görüntü aralığı yeterli kanıt sunmamış olabilir.","No reliable coaching moment could be confirmed from the sampled frames. This does not prove there were no mistakes; the samples may not contain enough evidence.")+'</div>';
  $("analyzerPovList").querySelectorAll("[data-jump]").forEach(btn=>btn.addEventListener("click",()=>{video.currentTime=Number(btn.dataset.jump);video.play().catch(()=>{})}));
 };
 $("analyzeMatchButton").addEventListener("click",scanVideo);
 window.refreshMatchAnalyzerLanguage=()=>{if(lastReport)renderReport(lastReport);if(selectedFile)$("matchFileInfo").textContent=selectedFile.name+" · "+(selectedFile.size/1024/1024).toFixed(1)+" MB"};
 window.addEventListener("beforeunload",()=>{if(objectUrl)URL.revokeObjectURL(objectUrl)});
})();