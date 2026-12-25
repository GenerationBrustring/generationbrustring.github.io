(function(root){
"use strict";
const copy=v=>structuredClone(v);
const validSeason=s=>typeof s==="string"&&/^\d{4}\/\d{2}$/.test(s)&&Number(s.slice(5))===(Number(s.slice(0,4))+1)%100;
const fromDay=d=>{const [y,m]=String(d||"").split("-").map(Number);if(!y||m<1||m>12)return null;const start=y-(m<7?1:0);return start+"/"+String((start+1)%100).padStart(2,"0")};
const dayOk=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
const blank=s=>({season:s,nextMatch:null,form:[],table:[],competitions:{}});
function snapshot(d,day){
 const v=blank(d.season);for(const k of ["nextMatch","form","table","competitions","seasonStats","partialData"])if(d[k]!==undefined)v[k]=copy(d[k]);
 v.seasonDay=d.seasonDay||day||null;
 // Legacy home data may not have per-competition dates yet.
 for(const c of Object.values(v.competitions||{}))for(const k of ["table","matches"])if(Array.isArray(c[k])&&!c[k+"Date"]&&v.seasonDay)c[k+"Date"]=v.seasonDay;
 if(v.table.length&&!v.competitions.bundesliga?.table?.length){v.competitions.bundesliga={...v.competitions.bundesliga,table:copy(v.table),tableDate:v.seasonDay};}
 return v;
}
function archiveOf(d){const out={};for(const [s,v] of Object.entries(d?.seasonArchive||{}))if(validSeason(s)&&v?.season===s)out[s]=snapshot(v,v.seasonDay);return out;}
function updateSeason(base,patch,day,allowHome=true){
 const next=snapshot(base,base.seasonDay);
 const newer=!next.seasonDay||day>=next.seasonDay;
 if(allowHome&&newer)for(const k of ["nextMatch","form","seasonStats"])if(Object.hasOwn(patch,k))next[k]=copy(patch[k]);
 if(newer&&Object.hasOwn(patch,"partialData"))next.partialData=patch.partialData;
 if(newer&&!patch.partialData&&(patch.table?.length===18||patch.competitions?.bundesliga?.table?.length===18)&&patch.seasonStats)delete next.partialData;
 const merged={...(patch.competitions||{})};
 if(patch.table?.length)merged.bundesliga={...(merged.bundesliga||{}),table:patch.table};
 // Empty exports are not evidence that previously recorded fixtures or tables vanished.
 for(const [id,c] of Object.entries(merged)){merged[id]={...c};for(const k of ["table","matches"])if(Array.isArray(c[k])&&!c[k].length&&next.competitions[id]?.[k]?.length)delete merged[id][k];}
 next.competitions=root.GB_mergeCompetitions(next.competitions,merged,day);
 if(next.competitions?.bundesliga?.table)next.table=copy(next.competitions.bundesliga.table);
 if(newer)next.seasonDay=day;
 return next;
}
function mergeSnapshots(a,b){
 if(!a)return snapshot(b,b.seasonDay);
 if(!b)return snapshot(a,a.seasonDay);
 const later=(b.seasonDay||"")>=(a.seasonDay||"")?b:a;
 const other=later===b?a:b;
 const out=snapshot(later,later.seasonDay);
 for(const [id,c] of Object.entries(other.competitions||{}))for(const k of ["table","matches"]){
  if(!Array.isArray(c[k])||!c[k].length)continue;
  const prev=out.competitions[id]||{},d=c[k+"Date"]||other.seasonDay||"";
  if(!prev[k]?.length||d>(prev[k+"Date"]||out.seasonDay||""))out.competitions[id]={...prev,[k]:copy(c[k]),[k+"Date"]:d};
 }
 if(out.competitions.bundesliga?.table)out.table=copy(out.competitions.bundesliga.table);
 return out;
}
function apply(current,patch,day,currentDay){
 if(!dayOk(day))throw Error("Ungültiges FM-Datum.");
 const target=validSeason(patch.season)?patch.season:fromDay(day);
 if(!validSeason(target))throw Error("Ungültige Saison.");
 const active=snapshot(current,currentDay),archive=archiveOf(current);
 // An older export may improve the archive but cannot roll back the active season.
 if(target<active.season){
  archive[target]=updateSeason(archive[target]||blank(target),patch,day);
  return {...active,seasonArchive:archive};
 }
 if(target>active.season){
  if(day<currentDay)throw Error("Saisonwechsel mit älterem FM-Datum.");
  archive[active.season]=mergeSnapshots(archive[active.season],active);
  const next=updateSeason(archive[target]||blank(target),patch,day);
  delete archive[target];return {...next,seasonArchive:archive};
 }
 const next=updateSeason(active,patch,day,day>=currentDay);
 delete archive[target];return {...next,seasonArchive:archive};
}
function mergeBackups(current,incoming,currentDay){
 const active=snapshot(current,currentDay),inc=snapshot(incoming,incoming.seasonDay||null),archive=archiveOf(current);
 for(const [s,v] of Object.entries(archiveOf(incoming)))archive[s]=mergeSnapshots(archive[s],v);
 let next;
 if(inc.season<active.season){archive[inc.season]=mergeSnapshots(archive[inc.season],inc);next=active}
 else if(inc.season>active.season){archive[active.season]=mergeSnapshots(archive[active.season],active);next=mergeSnapshots(archive[inc.season],inc)}
 else next=mergeSnapshots(active,inc);
 if(archive[next.season])next=mergeSnapshots(archive[next.season],next);
 delete archive[next.season];return {...next,seasonArchive:archive};
}
const list=d=>[...new Set([d.season,...Object.keys(archiveOf(d))])].sort().reverse();
const get=(d,s)=>s===d.season?d:archiveOf(d)[s]||null;
root.GB_seasons={validSeason,fromDay,snapshot,apply,mergeBackups,list,get};
})(typeof window==="undefined"?globalThis:window);

