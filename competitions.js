(function(root){
"use strict";
const ids=["bundesliga","dfbpokal","championsleague"];
const label={bundesliga:"Bundesliga",dfbpokal:"DFB-Pokal",championsleague:"UEFA Champions League"};
const iso=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const str=v=>typeof v==="string"&&v.trim().length>0;
const int=v=>Number.isInteger(v);
const score=v=>int(v)&&v>=0;
const uid=v=>/^\d+$/.test(String(v||""))?String(v):null;
// AutoSync often omits the names of the opening three cup rounds.
function cupRounds(matches){
 const sorted=matches.slice().sort((a,b)=>a.date.localeCompare(b.date));
 const startsInOpeningPeriod=sorted.length>0&&[7,8,9].includes(Number(sorted[0].date.slice(5,7)));
 return sorted.map((m,i)=>{
  const raw=(m.round||"").trim(),explicit=raw.match(/^(?:Runde|Round)\s*([123])$|^([123])\.\s*(?:Runde|Round)$/i);
  if(explicit)return {...m,round:"Runde "+(explicit[1]||explicit[2])};
  if(/^(?:Achtelfinale|Round of 16)$/i.test(raw))return {...m,round:"Runde 3"};
  if(startsInOpeningPeriod&&i<3&&(!raw||/^(?:Ergebnis|Result|Anstehend|Upcoming)$/i.test(raw)))return {...m,round:"Runde "+(i+1)};
  return m;
 });
}
function clean(input){
 const out={};
 for(const id of ids){const c=input?.[id];if(!c||typeof c!=="object")continue;let x={};
 if(id!=="dfbpokal"&&Array.isArray(c.table)&&c.table.every(r=>str(r?.club)&&int(r.rank)&&r.rank>0&&score(r.played)&&int(r.points))&&new Set(c.table.map(r=>r.rank)).size===c.table.length){
 x.table=c.table.map(r=>{const a={club:r.club,rank:r.rank,played:r.played,points:r.points};if(uid(r.clubUid))a.clubUid=uid(r.clubUid);for(const k of ["won","drawn","lost","gf","ga","diff"])if(int(r[k]))a[k]=r[k];return a;});}
 if(Array.isArray(c.matches)&&c.matches.every(m=>iso(m?.date)&&str(m.home)&&str(m.away)&&((m.homeGoals==null&&m.awayGoals==null)||(score(m.homeGoals)&&score(m.awayGoals))))){
 x.matches=c.matches.map(m=>({date:m.date,home:m.home,away:m.away,homeGoals:m.homeGoals??null,awayGoals:m.awayGoals??null,...(str(m.round)?{round:m.round}:{}),...(str(m.note)?{note:m.note}:{}),...(uid(m.homeUid)?{homeUid:uid(m.homeUid)}:{}),...(uid(m.awayUid)?{awayUid:uid(m.awayUid)}:{}),...(uid(m.stadiumUid)?{stadiumUid:uid(m.stadiumUid)}:{}),...(str(m.stadiumName)?{stadiumName:m.stadiumName}:{}),...(m.neutral===true||m.is_neutral_venue===true||m.venue==="Neutral"?{neutral:true}:{})}));}
 if(id==="dfbpokal"&&x.matches)x.matches=cupRounds(x.matches);
 if(Object.keys(x).length)out[id]=x;
 }return out;
}
function merge(old,patch,day){const next={...(old||{})};for(const [id,c] of Object.entries(clean(patch))){const prev=next[id]||{},updated={...prev};for(const k of ["table","matches"])if(Object.hasOwn(c,k)&&(!prev[k+"Date"]||day>=prev[k+"Date"])){updated[k]=c[k];updated[k+"Date"]=day}next[id]=updated;}return next;}
root.GB_cupRounds=cupRounds;root.GB_cleanCompetitions=clean;root.GB_mergeCompetitions=merge;
if(typeof document==="undefined")return;
let selected="bundesliga",last=null,selectedSeason=null;
const filters=new Map();let stadiumPhotos=true;
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
const lang=(de,en)=>document.documentElement.lang==="en"?en:de;
const own=s=>/vfb\s*stuttgart/i.test(s);
function makeTable(rows,id){const box=el("div","comp-scroll"),table=el("table","comp-table"),thead=el("thead"),tr=el("tr");
 const labels=["#",lang("Verein","Club"),lang("Sp","Pld"),lang("S","W"),lang("U","D"),lang("N","L"),lang("Tore","Goals"),lang("Diff.","GD"),lang("Pkt","Pts")];for(const k of labels)tr.append(el("th","",k));thead.append(tr);table.append(thead);const body=el("tbody");
 for(const r of rows.slice().sort((a,b)=>a.rank-b.rank)){const row=el("tr",own(r.club)?"comp-own":"");if(id==="championsleague"&&r.rank===8)row.classList.add("ucl-cut");if(id==="championsleague"&&r.rank===24)row.classList.add("ucl-cut2");for(const [i,v] of [r.rank,r.club,r.played,r.won??"–",r.drawn??"–",r.lost??"–",int(r.gf)&&int(r.ga)?r.gf+":"+r.ga:"–",r.diff??"–",r.points].entries()){const td=el("td",i===1?"gb-table-club":"");if(i===1){const crest=el("span","gb-small-crest");td.append(crest,document.createTextNode(v));root.GB_crest?.(crest,r.clubUid,r.club);}else td.textContent=String(v);row.append(td);}body.append(row);}
 table.append(body);box.append(table);return box;
}
function makeMatches(rows,competition,season){if(competition==="dfbpokal")rows=cupRounds(rows);const wrap=el("div","comp-fixtures"),list=el("div","comp-matches"),tools=el("div","comp-match-controls"),choices=el("div","comp-match-filters");choices.setAttribute("role","group");choices.setAttribute("aria-label",lang("Spielplan filtern","Filter fixtures"));const modes=[["all",lang("Alle","All")],["played",lang("Ergebnisse","Results")],["upcoming",lang("Anstehend","Upcoming")]];const deep=location.hash.split("/")[2]==="spiel";let active=deep?"all":filters.get(season+":"+competition)||"all";const counts={all:rows.length,played:rows.filter(m=>m.homeGoals!=null&&m.awayGoals!=null).length};counts.upcoming=counts.all-counts.played;
 const empty=el("p","comp-empty",lang("Keine Spiele in dieser Auswahl.","No matches in this selection."));empty.hidden=true;
 const buttons=new Map();for(const [key,name] of modes){const b=el("button","comp-filter-button",name+" ("+counts[key]+")");b.type="button";b.onclick=()=>{active=key;filters.set(season+":"+competition,key);apply();};choices.append(b);buttons.set(key,b);}
 const photoToggle=el("button","comp-photo-toggle");photoToggle.type="button";photoToggle.onclick=()=>{stadiumPhotos=!stadiumPhotos;apply();};
 function apply(){let visible=0;for(const row of list.querySelectorAll(".comp-match")){row.hidden=active!=="all"&&row.dataset.state!==active;if(!row.hidden)visible++;}empty.hidden=visible!==0;for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===active));wrap.classList.toggle("comp-no-photos",!stadiumPhotos);photoToggle.textContent=stadiumPhotos?lang("Stadionbilder ausblenden","Hide stadium photos"):lang("Stadionbilder anzeigen","Show stadium photos");photoToggle.setAttribute("aria-pressed",String(stadiumPhotos));}
 tools.append(choices,photoToggle);wrap.append(tools,list,empty);for(const m of rows.slice().sort((a,b)=>a.date.localeCompare(b.date))){const row=el("div","comp-match"+(own(m.home)||own(m.away)?" comp-match-own":""));row.dataset.state=m.homeGoals!=null&&m.awayGoals!=null?"played":"upcoming";const info=el("div","comp-match-info");const day=el("time","",m.date.split("-").reverse().join("."));day.dateTime=m.date;const round=el("span","",(competition==="dfbpokal"&&/^Runde [123]$/.test(m.round)?lang(m.round,m.round.replace("Runde","Round")):m.round)|| (row.dataset.state==="played"?lang("Ergebnis","Result"):lang("Anstehend","Upcoming")));info.append(round,day);row.append(info);const teams=el("div","comp-teams");const team=(n,id)=>{const a=el("span","gb-team-label"),crest=el("span","gb-small-crest");a.append(crest,el("span","",n));root.GB_crest?.(crest,id,n);return a};teams.append(team(m.home,m.homeUid),el("strong","comp-result",m.homeGoals==null?"–":m.homeGoals+" : "+m.awayGoals),team(m.away,m.awayUid));row.append(teams);if(m.note)row.append(el("div","comp-note",m.note));{const match={...m,competition};const info=root.GB_stadiumInfo?.(match)||{name:m.stadiumName||"",confirmed:!!m.stadiumName};const venue=el("div","gb-match-stadium"),photo=el("div","fixture-stadium-photo");const venueText=el("div","comp-venue-text"),name=el("div","",info.name||lang("Stadionname noch offen","Stadium name unavailable"));venueText.append(name);if(info.name&&!info.confirmed)venueText.append(el("small","gb-venue-source",lang("Heimstadion · nicht im FM bestätigt","Home ground · not confirmed by FM")));venue.append(venueText);if(m.stadiumUid||info.name){venue.append(photo);root.GB_stadium?.(photo,m.stadiumUid,info.confirmed||!m.stadiumUid?info.name:"");}row.append(venue);}list.append(row);}apply();return wrap;}
function section(title,empty,content){const a=el("article","comp-section");a.append(el("h2","",title));a.append(content||el("p","comp-empty",empty));return a;}
function render(d){last=d;const panel=document.getElementById("comp-panel");if(!panel)return;selected=ids.includes(location.hash.split("/")[1])?location.hash.split("/")[1]:selected;if(panel.closest("main")?.hidden)return;panel.className="comp-panel "+selected;
 const [, ,view,key]=location.hash.split("/");
 const requested=view==="saison"&&key?key.replace("-","/"):null;
 const seasonApi=root.GB_seasons;
 selectedSeason=requested&&seasonApi.get(d,requested)?requested:d.season;
 const displayed=seasonApi.get(d,selectedSeason)||d;
 const seasonSelect=document.getElementById("comp-season");seasonSelect.setAttribute("aria-label",lang("Saison","Season"));
 seasonSelect.replaceChildren();
 for(const season of seasonApi.list(d)){const option=el("option","",season+(season===d.season?lang(" · Aktuell"," · Current"):""));option.value=season;seasonSelect.append(option);}
 seasonSelect.value=selectedSeason;
 const asOf=displayed.seasonDay||(selectedSeason===d.season?root.GB_homeDate?.():null);
 document.getElementById("comp-season-date").textContent=(selectedSeason!==d.season?lang("Archiv","Archive")+(asOf?" · ":""):"")+(asOf?lang("Stand: ","As of: ")+asOf.split("-").reverse().join("."):"");

 document.querySelectorAll("[data-comp]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.comp===selected)));
 const c=displayed.competitions?.[selected]||{},rows=selected==="bundesliga"?(c.table||displayed.table||[]):(c.table||[]),matches=c.matches||[];
 const hero=el("div","comp-hero");const img=el("img","comp-logo");img.src=selected+".png";img.alt=label[selected]+" Logo";const head=el("div");head.append(el("h2","",label[selected]),el("p","",selected==="dfbpokal"?lang("K.-o.-Wettbewerb","Knockout competition"):selected==="championsleague"?lang("Ligaphase & K.-o.-Runden","League phase & knockout rounds"):lang("Ligatabelle & Spielplan","League table & fixtures")));hero.append(img,head);panel.replaceChildren(hero);
 const content=el("div","comp-content");
 if(selected!=="dfbpokal"){const title=selected==="championsleague"?lang("Ligaphase","League phase"):lang("Tabelle","Standings");const tab=section(title,lang("Noch keine Tabellendaten importiert.","Standings not imported yet."),rows.length?makeTable(rows,selected):null);const lastPlayed=matches.filter(m=>Number.isInteger(m.homeGoals)&&Number.isInteger(m.awayGoals)).map(m=>m.date).sort().at(-1);if(selected==="bundesliga"&&rows.length&&c.tableDate&&lastPlayed>c.tableDate){const complete=matches.length===34&&matches.every(m=>Number.isInteger(m.homeGoals)&&Number.isInteger(m.awayGoals));const notice=el("p","gb-table-asof",lang("Tabellenstand: ","Standings as of: ")+c.tableDate.split("-").reverse().join(".")+(complete?lang(" · Abschlusstabelle noch nicht verfügbar"," · Final standings not yet available"):lang(" · Neuere Ergebnisse liegen vor"," · More recent results available")));tab.insertBefore(notice,tab.children[1]);}if(selected==="championsleague"&&rows.length){tab.append(el("p","comp-legend",lang("Platz 1–8: Achtelfinale · 9–24: Play-offs · 25–36: Ausscheiden","1–8: Round of 16 · 9–24: Play-offs · 25–36: Eliminated")));}content.append(tab);}
 const mtitle=selected==="dfbpokal"?lang("Pokalrunden","Cup rounds"):lang("Spiele des VfB","VfB matches");
 content.append(section(mtitle,lang("Noch keine Begegnungen aus FM27 importiert.","No FM27 fixtures imported yet."),matches.length?makeMatches(matches,selected,selectedSeason):null));panel.append(content);
}
root.GB_renderCompetitions=render;
function routeTo(comp,season){return "wettbewerbe/"+comp+(last&&season&&season!==last.season?"/saison/"+season.replace("/","-"):"");}
document.querySelectorAll("[data-comp]").forEach(b=>b.onclick=()=>{selected=b.dataset.comp;location.hash=routeTo(selected,selectedSeason);render(last);});
document.getElementById("comp-season").onchange=e=>{if(!last)return;selectedSeason=e.target.value;location.hash=routeTo(selected,selectedSeason);render(last);};
const dialog=document.getElementById("comp-import-dialog"),status=document.getElementById("comp-import-status");
document.getElementById("comp-import-open").onclick=()=>{status.textContent="";dialog.showModal();};
document.getElementById("comp-template").onclick=()=>{const c=selected==="dfbpokal"?{matches:[]}:{table:[],matches:[]};download({gameDate:"",season:selectedSeason||last?.season,competition:selected,...c},"generation-brustring-"+selected+"-"+(selectedSeason||last?.season||"").replace("/","-")+".json");};
document.getElementById("comp-import-file").onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const d=JSON.parse(await f.text());if(!ids.includes(d.competition)||!iso(d.gameDate))throw Error("Datum/Wettbewerb fehlt.");const raw={[d.competition]:d},parsed=clean(raw);if(!parsed[d.competition]||["table","matches"].some(k=>Object.hasOwn(d,k)&&!Object.hasOwn(parsed[d.competition],k)))throw Error("Ungültige Tabelle oder Begegnungen.");if(d.season&&!root.GB_seasons.validSeason(d.season))throw Error("Ungültige Saison.");await root.GB_applyCompetitionImport(parsed,d.gameDate,d.season);status.textContent=lang("Wettbewerbsdaten importiert.","Competition data imported.");}catch(err){status.textContent=err.message;}finally{e.target.value="";}};
})(typeof window==="undefined"?globalThis:window);
