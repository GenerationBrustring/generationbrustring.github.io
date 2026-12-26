(function(root){
"use strict";
const FILE="GenerationBrustring-AutoSync.json", BASE="2026-07-06";
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"");
const dateOk=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d>=BASE;
const int=v=>Number.isInteger(v)&&v>=1&&v<=20;
const fields=["attributes","personality","positionRatings"];
function prepare(d,roster){
 if(d?.project!=="generation-brustring"||d.schema!==1||!["vfbstuttgart","vfbstuttgart1893","stuttgart"].includes(norm(d.club))||!dateOk(d.gameDate)||!Array.isArray(d.players))throw Error("Keine gültige VfB-AutoSync-Datei.");
 const refs=new Map(roster.map(p=>[String(p.uid),p])), ids=new Set(),players=[],allowed=Object.fromEntries(fields.map(f=>[f,new Set(roster.flatMap(p=>Object.keys(p[f]||{})))]));
 for(const p of d.players){const uid=String(p?.uid),ref=refs.get(uid);if(!ref)continue;if(ids.has(uid))throw Error("Doppelte Spieler-ID.");ids.add(uid);const item={uid};for(const f of fields){item[f]={};for(const key of allowed[f]){const v=p?.[f]?.[key];if(int(v))item[f][key]=v;}}if(fields.some(f=>Object.keys(item[f]).length))players.push(item);}
 if(!players.length)throw Error("Keine passenden Spielerattribute gefunden.");
 const patch={}; if(/^\d{4}\/\d{2}$/.test(d.season||""))patch.season=d.season;
 if(Object.hasOwn(d,"nextMatch")&&(d.nextMatch===null||dateOk(d.nextMatch.date)&&["opponent","venue","competition"].every(k=>typeof d.nextMatch[k]==="string"&&d.nextMatch[k].trim())))patch.nextMatch=d.nextMatch;
 if(Array.isArray(d.form)&&d.form.every(v=>["W","D","L"].includes(v)))patch.form=d.form.slice(-5);
 if(Array.isArray(d.table)&&d.table.length&&d.table.every(r=>typeof r.club==="string"&&Number.isInteger(r.rank)&&r.rank>0&&Number.isInteger(r.played)&&r.played>=0&&Number.isInteger(r.points))&&new Set(d.table.map(r=>r.rank)).size===d.table.length)patch.table=d.table;
 if(d.competitions&&root.GB_cleanCompetitions){const c=root.GB_cleanCompetitions(d.competitions);if(Object.keys(c).length)patch.competitions=c;}
 if(d.seasonStats&&root.GB_cleanSeasonStats){const stats=root.GB_cleanSeasonStats(d.seasonStats,d.gameDate,d.season,new Set(refs.keys()));if(stats&&Object.keys(stats.players).length)patch.seasonStats=stats;}
 return {gameDate:d.gameDate,partial:true,players,patch,unknown:d.players.length-ids.size};
}
root.GB_prepareAutoSync=prepare;
if(typeof document==="undefined")return;
const el=id=>document.getElementById(id),say=m=>{el("as-state").textContent=m}, lastKey="generation-brustring-autosync-last";
let handle=null,busy=false,seen=new Map(),paused=false,queued=false,connecting=false,activeRun=null,stadiumNamesStamp="";
function refresh(){el("as-stop").disabled=!handle;el("as-now").disabled=false;let last=lastImport;try{last=last||JSON.parse(localStorage.getItem(lastKey))}catch{}el("as-last").textContent=last?"Letzter Import · FM "+(root.GB_dateDisplay?.(last.day)||last.day)+" · "+last.count+" Spieler":"";}
const remember=(value,read=false)=>read?root.GB_syncStorage.get("folder"):root.GB_syncStorage.set("folder",value);
let applyQueue=Promise.resolve(),lastImport=null;
function apply(d,{seed=false,history=false}={}){
 const run=applyQueue.then(async()=>{
  const payload=prepare(d,root.GB_autoRoster.players),day=payload.gameDate,errors=[];
  let home=false,attributes=false;
  // Home and attributes are independent; an attribute storage failure must not block fixtures.
  try{if(root.GB_seasons||(!seed&&!history)||day>root.GB_homeDate())home=await root.GB_applyAutoHome(payload.patch,day)}catch(e){errors.push("Spielplan/Tabelle: "+e.message)}
  try{if(day>BASE&&(!seed||day>root.GB_autoRoster.latestDate())){const r=await root.GB_autoRoster.importData(payload);if(!r.persisted)throw Error("Speicherung fehlgeschlagen");attributes=true;}}catch(e){errors.push("Attributverlauf: "+e.message)}
  if(errors.length){say("AutoSync "+day+" · "+errors.join(" · ")+" · Erneuter Versuch folgt.");throw Error(errors.join(" · "));}
  let last=lastImport;try{last=last||JSON.parse(localStorage.getItem(lastKey))}catch{}
  if(!last||last.day<=day){lastImport={day,count:payload.players.length};try{await root.GB_syncStorage.set("last",lastImport)}catch{}try{localStorage.setItem(lastKey,JSON.stringify(lastImport))}catch{}}
  refresh();say("Synchronisiert · "+(root.GB_dateDisplay?.(day)||day)+" · "+payload.players.length+" Spieler"+(!home?" · Startseite bereits aktueller":"")+(payload.unknown?" · "+payload.unknown+" neue/unbekannte Spieler nicht übernommen":"")+". Fehlende Werte bleiben unverändert.");
  return {day,home,attributes};
 });
 applyQueue=run.catch(()=>{});return run;
}
const startup=(async()=>{
 await root.GB_autoRoster.ready;await root.GB_restoreAutoHome();
 try{lastImport=await root.GB_syncStorage.get("last")||null}catch{}
 // The verified private snapshot is a fallback, never an overwrite of newer local data.
 for(const day of ["2027-03-03","2027-06-27"]){
  const archive=root.GB_seasons?.get(root.GB_currentHome?.(),"2026/27");
  try{if(root.GB_homeDate()<day||root.GB_autoRoster.latestDate()<day||(root.GB_seasons&&(!archive||!archive.seasonDay||archive.seasonDay<day))){
   const response=await fetch("autosync-initial-"+day+".json",{cache:"no-cache"});
   if(!response.ok)throw Error("Startstand nicht erreichbar");
   await apply(await response.json(),{seed:true});
  }else if(day==="2027-06-27"&&root.GB_seasons&&archive&&(!archive.competitions?.bundesliga?.tableDate||archive.competitions.bundesliga.tableDate<day||(["33082938","2000184216","2000135788","2000180864"].some(id=>!archive.seasonStats?.players?.[id])&&archive.seasonDay<=day))){
   // Backfill the confirmed final table even when this device already has the June snapshot.
   // Only update standings, not the other locally saved data.
   const response=await fetch("autosync-initial-"+day+".json",{cache:"no-cache"});
   if(!response.ok)throw Error("Abschlusstabelle nicht erreichbar");
   const payload=prepare(await response.json(),root.GB_autoRoster.players);
   const patch={season:payload.patch.season};
   if((!archive.competitions?.bundesliga?.tableDate||archive.competitions.bundesliga.tableDate<day)&&payload.patch.table?.length===18)patch.table=payload.patch.table;
   if(archive.seasonDay<=day&&payload.patch.seasonStats)patch.seasonStats={...payload.patch.seasonStats,players:{...archive.seasonStats?.players,...payload.patch.seasonStats.players}};
   if(patch.table||patch.seasonStats)await root.GB_applyAutoHome(patch,day);
  }}catch(e){console.warn("Startstand:",e);say("Startstand: "+e.message)}
 }
 // Import newly recognised players and current season data from the supplied January export.
 if(root.GB_rosterSeedDate){
  const key="roster-january-2028-seed-v1";
  try{
   if(!await root.GB_syncStorage.get(key)){
    const response=await fetch("autosync-initial-2028-01-26.json",{cache:"no-cache"});if(!response.ok)throw Error("Januar-Spielstand fehlt");
    await apply(await response.json(),{history:true});
    const snapshot=await fetch("roster-snapshot-2028-01-29.json",{cache:"no-cache"});if(!snapshot.ok)throw Error("Kaderstand fehlt");
    const result=await root.GB_autoRoster.importData(await snapshot.json());if(!result.persisted)throw Error("Kaderstand konnte nicht gespeichert werden");
    await root.GB_syncStorage.set(key,true);
   }
  }catch(e){console.warn("Januar-Kaderstand:",e);say(e.message);}
 }
 // Verified May fixtures: only backfill the final 2027/28 snapshot, never roll back newer game data.
 try{
  const day="2028-05-14",existing=root.GB_seasons.get(root.GB_currentHome(),"2027/28");
  if(!existing||!existing.seasonDay||existing.seasonDay<=day){
   const response=await fetch("season-2728/final.json",{cache:"no-cache"});
   if(response.ok)await root.GB_applyAutoHome(await response.json(),day);
  }
 }catch(e){console.warn("Saisonabschluss:",e)}
 refresh();
})();
async function sync(interactive=false){
 await startup;
 if(!handle||paused)return;
 if(busy){if(interactive){queued=true;say("Synchronisierung läuft · Deine manuelle Aktualisierung folgt.");}return activeRun;}
 const folder=handle;busy=true;
 activeRun=(async()=>{
  try{
   let permission=await folder.queryPermission({mode:"read"});
   if(permission!=="granted"&&interactive)permission=await folder.requestPermission({mode:"read"});
   if(folder!==handle||paused)return;
   if(permission!=="granted"){say("Ordnerzugriff erneut erlauben: Jetzt synchronisieren.");return}
   try{root.GB_mediaFolder?.(folder)}catch(e){console.warn("Medienordner:",e)}
   let namesChanged=false;
   try{const namesFile=await (await folder.getFileHandle("stadionnamen.json")).getFile();const stamp=namesFile.lastModified+":"+namesFile.size;
    if(stamp!==stadiumNamesStamp&&root.GB_importStadiumNames){root.GB_importStadiumNames(await namesFile.text());stadiumNamesStamp=stamp;namesChanged=true;}
   }catch(e){if(e.name!=="NotFoundError"&&interactive)console.warn("Stadionnamensliste:",e.message);}
   if(interactive)say("Synchronisiere · "+folder.name+" wird geprüft …");
   const files=[];try{const history=await folder.getDirectoryHandle("Verlauf");for await(const [name,h] of history.entries())if(h.kind==="file"&&/^\d{4}-\d{2}-\d{2}\.json$/.test(name))files.push([name,h]);}catch(e){if(e.name!=="NotFoundError")throw e}
   files.sort((a,b)=>a[0].localeCompare(b[0]));
   // Prefer the newest live export before replaying history.
   try{files.unshift([FILE,await folder.getFileHandle(FILE)])}catch(e){
    if(e.name!=="NotFoundError")throw e;
    const copies=[];for await(const [name,h] of folder.entries())if(h.kind==="file"&&/^GenerationBrustring-AutoSync(?: \(?\d+\)?|\(\d+\))\.json$/i.test(name)){const f=await h.getFile();copies.push([name,h,f.lastModified])}
    copies.sort((a,b)=>b[2]-a[2]);files.unshift(...copies);
   }
   if(!files.length){say("AutoSync aktiv · Warte auf "+FILE);return}
   let imported=0,skipped=0,lastPayload=null,errors=[],liveDay=null;
   for(const [name,h] of files){
    if(folder!==handle||paused)return;
    try{
     const f=await h.getFile();const stamp=f.lastModified+":"+f.size;
     if(seen.get(name)===stamp&&!(interactive&&name===FILE)){if(name===FILE)liveDay=root.GB_homeDate();skipped++;continue}
     const payload=JSON.parse(await f.text());
     if(folder!==handle||paused)return;
     const history=/^\d{4}-/.test(name);
     if(history&&payload.gameDate===liveDay){seen.set(name,stamp);skipped++;continue}
     await apply(payload,{history});if(!history)liveDay=payload.gameDate;seen.set(name,stamp);imported++;if(!lastPayload||payload.gameDate>=lastPayload.gameDate)lastPayload=payload;
    }catch(e){errors.push(name+": "+(e.message||"Lesefehler"));/* Retry unreadable or unsaved files on the next poll. */}
   }
   if(interactive||imported||namesChanged)root.GB_refreshMatchMedia?.();
   if(imported&&lastImport)say("Synchronisiert · FM "+(root.GB_dateDisplay?.(lastImport.day)||lastImport.day)+" · "+lastImport.count+" Spieler");
   if(interactive&&lastPayload){
    const c=lastPayload.competitions||{};
    const tableCount=Array.isArray(lastPayload.table)&&lastPayload.table.length||c.bundesliga?.table?.length||0;
    const compCount=Object.values(c).filter(v=>v?.table?.length||v?.matches?.length).length;
    el("as-state").textContent+=" · "+(tableCount?"Bundesligatabelle: "+tableCount+" Vereine":"Keine Bundesligatabelle in der Exportdatei")+(compCount?" · "+compCount+" Wettbewerbe enthalten":" · Keine weiteren Wettbewerbsdaten im Export")+".";
   }else if(interactive&&!imported){say("Ordner geprüft · Keine neuen Daten gefunden.");}
   if(errors.length)el("as-state").textContent+=" · "+errors.length+" Datei(en) nicht vollständig importiert: "+errors[0];
  }catch(e){if(folder===handle&&!paused)say("AutoSync: "+(e.message||"Datei konnte nicht gelesen werden."));}
  finally{busy=false;activeRun=null;refresh();if(queued&&!paused&&handle){queued=false;void sync(true);}}
 })();
 return activeRun;
}
async function connect(){
 if(connecting){say("Ordnerauswahl läuft bereits.");return;}
 if(!root.showDirectoryPicker){say("Ordnerzugriff wird hier nicht unterstützt. Nutze Chrome/Edge am PC oder den manuellen JSON-Import.");return}
 connecting=true;
 try{
  const chosen=await root.showDirectoryPicker({mode:"read"});handle=chosen;paused=false;seen.clear();stadiumNamesStamp="";
  refresh();say("AutoSync aktiv · "+handle.name+" · prüfe Export …");
  void remember(handle).catch(()=>{});
  await sync(true);
 }catch(e){if(e.name==="AbortError")say(handle?"Ordnerauswahl abgebrochen. Bisheriger Ordner bleibt verbunden.":"Ordnerauswahl abgebrochen. Bitte AutoSync-Ordner verbinden.");else say("Ordner konnte nicht verbunden werden: "+e.message);}
 finally{connecting=false;refresh();}
}
el("autosync-btn").onclick=()=>{refresh();el("autosync-dialog").showModal();};
el("as-connect").onclick=connect;
el("as-now").onclick=async()=>{
 if(!handle||paused){await connect();return;}
 // Request access directly from this click before any queued background work.
 try{if(typeof handle.requestPermission==="function"){const p=await handle.requestPermission({mode:"read"});if(p!=="granted"){say("Ordnerzugriff nicht erlaubt. Bitte den AutoSync-Ordner erneut verbinden.");return;}}}
 catch(e){say("Ordnerzugriff nicht möglich: "+e.message+" · Bitte Ordner erneut verbinden.");return;}
 await sync(true);
};
el("as-stop").onclick=async()=>{paused=true;queued=false;handle=null;seen.clear();stadiumNamesStamp="";root.GB_mediaFolder?.(null);root.GB_refreshMatchMedia?.();refresh();say("AutoSync getrennt.");try{await remember(null)}catch{}};
el("as-file").onchange=async e=>{try{if(e.target.files[0]){await startup;await apply(JSON.parse(await e.target.files[0].text()))}}catch(err){say("Import: "+err.message)}finally{e.target.value=""}};
refresh();say("Nicht verbunden · Exportordner auswählen oder JSON importieren.");
(async()=>{try{await startup;const old=await remember(null,true);if(old&&!handle&&!paused){handle=old;refresh();await sync()}}catch{}})();
setInterval(()=>{if(!document.hidden)sync()},15000);root.addEventListener("focus",()=>{if(!document.hidden)sync()});document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
})(typeof window==="undefined"?globalThis:window);
