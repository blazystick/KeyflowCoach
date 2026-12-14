/* Lineup Library integration */
function refreshLineupsLanguage(){
 const frame=document.getElementById("lineupLibraryFrame");
 if(!frame)return;
 frame.title=lang==="tr"?"VALORANT lineup kütüphanesi":"VALORANT lineup library";
}
document.addEventListener("DOMContentLoaded",refreshLineupsLanguage);
