/* KEYFLOW COACH — native Lineup Library
   Starter entries are manually structured from published lineup guides.
   Exact pixel coordinates are intentionally not invented. */
const LINEUP_DATA = [
 {id:"asc-kj-arafters-default",map:"Ascent",agent:"Killjoy",ability:"Nanoswarm",side:"Attack",difficulty:"Easy",title:"A Rafters → A Default",from:"A Rafters",to:"A Default",type:"Post-plant",steps:["A Rafters'ta kaynakta gösterilen duruş noktasına geç.","Nişangahını referans görselindeki hizaya getir; yaklaşık 34° yukarı açı kullan.","Nanoswarm'u sağ tıkla alttan atışla gönder.","Yetenek A Default üzerine iner; spike kurulduktan sonra tetikle."],stepsEn:["Stand at the position shown in the reference at A Rafters.","Match the reference crosshair; use an approximately 34° upward angle.","Right-click to lob Nanoswarm underhand.","It lands on A Default. Trigger it after the spike is planted."],source:"https://metabot.gg/en/valorant/agent/Killjoy/lineups/ascent",sourceName:"MetaBot · Killjoy Ascent"},
 {id:"asc-kj-asite-default",map:"Ascent",agent:"Killjoy",ability:"Nanoswarm",side:"Defense",difficulty:"Easy",title:"A Site → A Default",from:"A Site",to:"A Default",type:"Retake",steps:["A Site'ta kaynak görselinde belirtilen başlangıç noktasına yerleş.","Nişangahını referans hizasına getir; yaklaşık 38° yukarı açı kullan.","Nanoswarm'u sağ tıkla alttan atışla gönder.","Yetenek doğrudan A Default üzerine iner."],stepsEn:["Stand at the position shown in the reference on A Site.","Match the reference crosshair; use an approximately 38° upward angle.","Right-click to lob Nanoswarm underhand.","It lands directly on A Default."],source:"https://metabot.gg/en/valorant/agent/Killjoy/lineups/ascent",sourceName:"MetaBot · Killjoy Ascent"},
 {id:"asc-kj-bmain-default",map:"Ascent",agent:"Killjoy",ability:"Nanoswarm",side:"Attack",difficulty:"Easy",title:"B Main → B Default",from:"B Main",to:"B Default",type:"Post-plant",steps:["B Main'de, lineup kaynağındaki duruş noktasına geç.","Nişangahını kaynak görselindeki hizaya getir; yaklaşık 20° yukarı açı kullan.","Nanoswarm'u sağ tıkla alttan atışla gönder.","Nanoswarm B Default üzerine düşer; spike kurulduktan sonra tetikle."],stepsEn:["Move to the standing position shown in the lineup reference at B Main.","Match the crosshair to the reference image; use an approximately 20° upward angle.","Right-click to throw Nanoswarm underhand.","It lands on B Default. Trigger it after the spike is planted."],source:"https://metabot.gg/en/valorant/agent/Killjoy/lineups/ascent",sourceName:"MetaBot · Killjoy Ascent"},
 {id:"asc-kj-bsite-main",map:"Ascent",agent:"Killjoy",ability:"Nanoswarm",side:"Attack",difficulty:"Hard",title:"B Site → B Site near Main",from:"B Site",to:"B Site · Main side",type:"Post-plant",steps:["B Site üzerinde kaynakta gösterilen başlangıç noktasına yerleş.","Nişangahını referans hizasına getir; yaklaşık 31° yukarı açı kullan.","Nanoswarm'u sağ tıkla alttan atışla gönder.","Yetenek iki kez sekerek Main tarafındaki hedef bölgeye iner."],stepsEn:["Stand at the position shown in the reference on B Site.","Match the reference crosshair; use an approximately 31° upward angle.","Right-click to lob Nanoswarm underhand.","It bounces twice and lands near the Main side of the site."],source:"https://metabot.gg/en/valorant/agent/Killjoy/lineups/ascent",sourceName:"MetaBot · Killjoy Ascent"},
 {id:"asc-kj-boathouse-default",map:"Ascent",agent:"Killjoy",ability:"Nanoswarm",side:"Defense",difficulty:"Easy",title:"B Boat House → B Default",from:"B Boat House",to:"B Default",type:"Retake",steps:["B Boat House'ta kaynak görselindeki duruş noktasına geç.","Nişangahını kaynak hizasına getir; yaklaşık 33° yukarı açı kullan.","Nanoswarm'u sağ tıkla alttan atışla gönder.","Yetenek B Default alanına iner; retake sırasında spike'ı durdurmak için kullan."],stepsEn:["Stand at the position shown in the reference at B Boat House.","Match the reference crosshair; use an approximately 33° upward angle.","Right-click to lob Nanoswarm underhand.","It lands on B Default and can delay a defuse during a retake."],source:"https://metabot.gg/en/valorant/agent/Killjoy/lineups/ascent",sourceName:"MetaBot · Killjoy Ascent"},
 {id:"asc-kj-boathouse-near",map:"Ascent",agent:"Killjoy",ability:"Nanoswarm",side:"Defense",difficulty:"Hard",title:"B Boat House → B Site near Boat House",from:"B Boat House",to:"B Site · Boat House side",type:"Retake",steps:["B Boat House'ta kaynakta gösterilen noktada dur.","Nişangahını referans hizasına getir; yaklaşık 2° yukarı açı kullan.","Nanoswarm'u sağ tıkla alttan atışla gönder.","İki kez sekerek Boat House tarafındaki hedef alana iner."],stepsEn:["Stand at the reference position in B Boat House.","Match the reference crosshair; use an approximately 2° upward angle.","Right-click to lob Nanoswarm underhand.","It bounces twice and lands near the Boat House side."],source:"https://metabot.gg/en/valorant/agent/Killjoy/lineups/ascent",sourceName:"MetaBot · Killjoy Ascent"},
 {id:"asc-kj-wine-rafters",map:"Ascent",agent:"Killjoy",ability:"Nanoswarm",side:"Defense",difficulty:"Easy",title:"A Wine → A Rafters",from:"A Wine",to:"A Site · Rafters",type:"Retake",steps:["A Wine'da kaynakta gösterilen duruş noktasına geç.","Nişangahını referans görselindeki hizaya getir; yaklaşık 23° yukarı açı kullan.","Nanoswarm'u kaynakta gösterilen atış biçimiyle gönder.","Yetenek A Site Rafters yakınına iner."],stepsEn:["Move to the standing spot shown in the reference at A Wine.","Match the reference crosshair; use an approximately 23° upward angle.","Throw Nanoswarm using the throw type shown in the reference.","It lands near A Site Rafters."],source:"https://metabot.gg/en/valorant/agent/Killjoy/lineups/ascent",sourceName:"MetaBot · Killjoy Ascent"},
 {id:"asc-sova-a-scan",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Medium",title:"A Lobby → A Site Recon",from:"A Lobby",to:"A Site",type:"Entry information",steps:["A Lobby'de yeşil kutunun köşesine yerleş.","A Site'e bakan açıya dön ve referans rehberindeki hedef noktasını kullan.","Recon Bolt'u tek sekme/şarj ayarıyla gönder; atıştan önce özel oyun içinde doğrula.","Ok, Heaven ve Hell dışındaki yaygın A Site açılarını taramak için tasarlanmıştır."],stepsEn:["Stand in the corner of the green box in A Lobby.","Face A Site and use the aim point shown in the reference guide.","Fire the Recon Bolt with the listed one-charge setup; verify the exact alignment in a custom game.","The arrow is intended to scan common A Site positions except Heaven and Hell."],source:"https://mobalytics.gg/valorant/map/ascent?advice=sova-ascent-shock-a-backsite&agent=sova&misc=callouts&team=attackers",sourceName:"Mobalytics · Ascent Sova"},
 {id:"asc-sova-b-lobby",map:"Ascent",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Easy",title:"B Lobby → B Site + Stairs",from:"B Lobby",to:"B Site · Stairs",type:"Entry information",steps:["B Lobby'den B Main girişine yaklaş.","Kaynak lineup videosundaki duruş ve nişangah hizasını kullan.","Recon Bolt'u belirtilen şarj ve sekme ayarıyla gönder.","Ok B Site ve merdiven çevresinde bilgi almak için kullanılır."],stepsEn:["Approach the B Main entrance from B Lobby.","Use the standing spot and crosshair alignment shown in the source lineup video.","Fire the Recon Bolt with the video's charge and bounce settings.","The arrow is intended to reveal B Site and the stairs area."],source:"https://tricks.gg/lineups/ascent/sova",sourceName:"Tricks.gg · Sova Ascent"},
 {id:"bind-sova-bscan",map:"Bind",agent:"Sova",ability:"Recon Bolt",side:"Attack",difficulty:"Medium",title:"Attacker Spawn → B Site Recon",from:"Attacker Spawn",to:"B Site · Backsite / Short",type:"Entry information",steps:["Attacker Spawn'dan B Site yönündeki radyo antenini görüşe al.","Kaynak rehberdeki tam şarj ve sekme ayarını uygula.","Atışın B Short, cubby ve backsite alanlarını taraması hedeflenir.","Bind kapı/teleporter rotasyonları nedeniyle atış öncesi takımın konumunu kontrol et."],stepsEn:["From Attacker Spawn, line up the radio dish above B Site.","Use the full-charge and bounce setup described in the source guide.","The intended scan covers B Short, cubby and backsite.","Check your team's position before firing because Bind's teleporter routes can change the timing."],source:"https://valorant.jycsd.com/guides/lineups/sova-lineups",sourceName:"ValGuide · Sova Lineups"}
];
const LINEUP_MAPS=["Ascent","Bind","Haven","Split","Icebox","Breeze","Fracture","Pearl","Lotus","Sunset","Abyss","Corrode","Other"];
const LINEUP_AGENTS=["Astra","Breach","Brimstone","Chamber","Clove","Cypher","Deadlock","Fade","Gekko","Harbor","Iso","Jett","KAY/O","Killjoy","Neon","Omen","Phoenix","Raze","Reyna","Sage","Skye","Sova","Tejo","Veto","Viper","Vyse","Waylay","Yoru"];
const LINEUP_ABILITIES=["Alarmbot","Cloudburst","Curveball","Dark Cover","Flashpoint","Gravity Well","Nanoswarm","Poison Cloud","Recon Bolt","Shock Bolt","Snake Bite","Trailblazer","Toxic Screen","อื่น"];
function lineupIsTR(){return typeof lang!=="undefined"&&lang==="tr"}
function lineupText(tr,en){return lineupIsTR()?tr:en}
function lineupEscape(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
function lineupFillSelect(id,values,allValue,allTR,allEN){
 const el=document.getElementById(id);if(!el)return;
 const previous=el.value||"all";
 el.innerHTML='<option value="all">'+lineupEscape(lineupText(allTR,allEN))+'</option>'+values.map(v=>'<option value="'+lineupEscape(v)+'">'+lineupEscape(v)+'</option>').join("");
 if(values.includes(previous))el.value=previous;
}
function initLineupFilters(){
 lineupFillSelect("lineupMap",LINEUP_MAPS,"all","Tüm haritalar","All maps");
 lineupFillSelect("lineupAgent",LINEUP_AGENTS,"all","Tüm ajanlar","All agents");
 lineupFillSelect("lineupAbility",LINEUP_ABILITIES,"all","Tüm yetenekler","All abilities");
}
function lineupDifficultyLabel(level){return ({Easy:lineupText("Kolay","Easy"),Medium:lineupText("Orta","Medium"),Hard:lineupText("Zor","Hard"),Pro:"Pro"})[level]||level}
function renderLineups(){
 const grid=document.getElementById("lineupGrid");if(!grid)return;
 const get=id=>document.getElementById(id)?.value||"all";
 const map=get("lineupMap"),agent=get("lineupAgent"),side=get("lineupSide"),ability=get("lineupAbility"),difficulty=get("lineupDifficulty"),search=(document.getElementById("lineupSearch")?.value||"").trim().toLowerCase();
 let list=LINEUP_DATA.filter(x=>(map==="all"||x.map===map)&&(agent==="all"||x.agent===agent)&&(side==="all"||x.side===side)&&(ability==="all"||x.ability===ability)&&(difficulty==="all"||x.difficulty===difficulty)&&(!search||[x.title,x.map,x.agent,x.ability,x.from,x.to,x.type].join(" ").toLowerCase().includes(search)));
 const sort=get("lineupSort");
 if(sort==="easy")list.sort((a,b)=>["Easy","Medium","Hard","Pro"].indexOf(a.difficulty)-["Easy","Medium","Hard","Pro"].indexOf(b.difficulty));
 else if(sort==="hard")list.sort((a,b)=>["Easy","Medium","Hard","Pro"].indexOf(b.difficulty)-["Easy","Medium","Hard","Pro"].indexOf(a.difficulty));
 else if(sort==="az")list.sort((a,b)=>a.agent.localeCompare(b.agent));
 else list.sort((a,b)=>LINEUP_DATA.indexOf(a)-LINEUP_DATA.indexOf(b));
 const total=document.getElementById("lineupTotal"),maps=document.getElementById("lineupMapCount"),agents=document.getElementById("lineupAgentCount"),count=document.getElementById("lineupResultCount");
 if(total)total.textContent=LINEUP_DATA.length;
 if(maps)maps.textContent=new Set(LINEUP_DATA.map(x=>x.map)).size;
 if(agents)agents.textContent=new Set(LINEUP_DATA.map(x=>x.agent)).size;
 if(count)count.textContent=lineupText(list.length+" sonuç",""+list.length+" results");
 if(!list.length){grid.innerHTML='<div class="lineup-empty"><strong>'+lineupText("Bu filtrelerle lineup bulunamadı.","No lineups match these filters.")+'</strong><span>'+lineupText("Filtreleri değiştir veya temizle.","Change or clear the filters.")+'</span></div>';return}
 grid.innerHTML=list.map(x=>{
  const tr=lineupIsTR(),steps=tr?x.steps:x.stepsEn;
  return '<article class="lineup-card"><div class="lineup-card-top"><span class="lineup-agent-tag">'+lineupEscape(x.agent)+'</span><span class="lineup-difficulty difficulty-'+x.difficulty.toLowerCase()+'">'+lineupEscape(lineupDifficultyLabel(x.difficulty))+'</span></div><h3>'+lineupEscape(x.title)+'</h3><div class="lineup-card-meta"><span>'+lineupEscape(x.map)+'</span><span>'+lineupEscape(x.side==="Attack"?lineupText("Saldırı","Attack"):lineupText("Savunma","Defense"))+'</span><span>'+lineupEscape(x.ability)+'</span></div><div class="lineup-route"><div><small>'+lineupText("BAŞLANGIÇ","START")+'</small><b>'+lineupEscape(x.from)+'</b></div><span aria-hidden="true">→</span><div><small>'+lineupText("HEDEF","LANDING")+'</small><b>'+lineupEscape(x.to)+'</b></div></div><div class="lineup-card-actions"><button type="button" class="primary lineup-detail-toggle" data-lineup-id="'+x.id+'">'+lineupText("Adımları göster","Show steps")+'</button><a href="'+lineupEscape(x.source)+'" target="_blank" rel="noopener noreferrer">'+lineupText("Kaynak","Source")+' ↗</a></div><div class="lineup-steps" id="lineup-steps-'+x.id+'" hidden><ol>'+steps.map(step=>"<li>"+lineupEscape(step)+"</li>").join("")+'</ol><p class="small">'+lineupText("Yetenek türü","Utility type")+": "+lineupEscape(x.type)+'</p><a href="'+lineupEscape(x.source)+'" target="_blank" rel="noopener noreferrer">'+lineupText("Kaynak rehberi incele","View reference guide")+' ↗</a></div></article>';
 }).join("");
}
function refreshLineupsLanguage(){
 const page=document.getElementById("lineups");if(!page)return;
 const search=document.getElementById("lineupSearch");
 if(search)search.placeholder=lineupText("Örn. B Main, Default, Retake","e.g. B Main, Default, Retake");
 initLineupFilters();renderLineups();
}
document.addEventListener("DOMContentLoaded",()=>{
 initLineupFilters();
 ["lineupMap","lineupAgent","lineupSide","lineupAbility","lineupDifficulty","lineupSort"].forEach(id=>document.getElementById(id)?.addEventListener("change",renderLineups));
 document.getElementById("lineupSearch")?.addEventListener("input",renderLineups);
 document.getElementById("lineupReset")?.addEventListener("click",()=>{
  ["lineupMap","lineupAgent","lineupSide","lineupAbility","lineupDifficulty","lineupSort"].forEach(id=>{const el=document.getElementById(id);if(el)el.value=id==="lineupSort"?"newest":"all"});
  const search=document.getElementById("lineupSearch");if(search)search.value="";
  renderLineups();
 });
 document.getElementById("lineupGrid")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-lineup-id]");if(!button)return;
  const panel=document.getElementById("lineup-steps-"+button.dataset.lineupId);if(!panel)return;
  panel.hidden=!panel.hidden;button.textContent=panel.hidden?lineupText("Adımları göster","Show steps"):lineupText("Adımları gizle","Hide steps");
 });
 refreshLineupsLanguage();
});
