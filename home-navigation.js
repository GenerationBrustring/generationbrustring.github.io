(function(root){
"use strict";
const $=id=>document.getElementById(id);
const tr=(de,en)=>document.documentElement.lang==="en"?en:de;
const css=document.createElement("style");
css.textContent=".gb-home-detail{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;margin-top:8px;border-top:1px solid #e6e6e6;color:#ae0020;font-size:14px;font-weight:700;line-height:1.35}.gb-home-detail::after{content:'›';font-size:23px;line-height:1;color:#ae0020}.gb-home-detail:hover{text-decoration:underline}.match-card .gb-home-detail{padding:14px 24px;margin:0}.gb-home-click{cursor:pointer}.gb-jump-target{scroll-margin-top:24px}.gb-match-focus{outline:2px solid #d40020;outline-offset:-2px;border-radius:4px}.gb-home-detail:focus-visible{outline-offset:2px}";
css.textContent+='.dashboard .table-scroll th{padding:5px 4px;font-size:13px}.dashboard .table-scroll td{padding:4px 4px;font-size:14px;line-height:20px}.dashboard .table-scroll .gb-small-crest{width:20px;height:20px;margin-right:6px;vertical-align:middle}.dashboard .table-scroll .empty-table td{padding:16px 4px}.bundesliga .comp-table th,.bundesliga .comp-table td{padding:5px 9px;line-height:20px}.bundesliga .comp-table .gb-small-crest{width:20px;height:20px;margin-right:6px;vertical-align:middle}';
document.head.append(css);
const matchCard=document.querySelector(".match-card"),tableCard=$("league")?.closest("article");
if(!matchCard||!tableCard)return;
function action(card,id){
 const a=document.createElement("a");a.id=id;a.className="gb-home-detail";
 card.classList.add("gb-home-click");card.append(a);
 card.addEventListener("click",e=>{
  if(e.defaultPrevented||e.target.closest("a,button,input,select,textarea,label")||getSelection()?.toString())return;
  a.click();
 });
 return a;
}
const next=action(matchCard,"gb-open-next"),table=action(tableCard,"gb-open-table");
function compKey(name){
 const n=String(name||"").toLowerCase().replace(/[^a-z0-9]/g,"");
 if(n==="bundesliga"||n==="1bundesliga")return "bundesliga";
 if(n==="dfbpokal"||n==="dfbcup")return "dfbpokal";
 if(n==="uefachampionsleague"||n==="championsleague")return "championsleague";
 return null;
}
function update(m){
 const id=compKey(m?.competition),d=m?.date;
 const valid=typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
 next.href=id&&valid?"#wettbewerbe/"+id+"/spiel/"+d:"#wettbewerbe";
 next.textContent=id&&valid?tr("Spiel im Spielplan öffnen","Open match in fixtures"):tr("Wettbewerbe öffnen","Open competitions");
 next.setAttribute("aria-label",next.textContent);
 table.href="#wettbewerbe/bundesliga/tabelle";
 table.textContent=tr("Vollständige Tabelle öffnen","Open full standings");
}
let activeHash="";
function focusRoute(){
 const raw=location.hash;
 if(raw===activeHash)return;
 activeHash=raw;
 const [,comp,view,day]=raw.slice(1).split("/");
 if(!["bundesliga","dfbpokal","championsleague"].includes(comp)||!["tabelle","spiel"].includes(view))return;
 requestAnimationFrame(()=>{
  if(location.hash!==raw||$("competitions-page")?.hidden)return;
  const panel=$("comp-panel"),sections=panel?.querySelectorAll(".comp-content > .comp-section");
  if(!sections?.length)return;
  let target=view==="tabelle"?sections[0]:sections[sections.length-1];
  if(view==="spiel"&&/^\d{4}-\d{2}-\d{2}$/.test(day||"")){
   const display=day.split("-").reverse().join(".");
   const row=[...target.querySelectorAll(".comp-match")].find(r=>r.querySelector("time")?.textContent.trim()===display);
   if(row){target=row;row.classList.add("gb-match-focus");}
  }
  target.classList.add("gb-jump-target");target.scrollIntoView({block:"start",behavior:"auto"});
 });
}
const originalMatch=root.GB_matchMedia;
root.GB_matchMedia=function(m){const r=originalMatch?.(m);update(m);return r;};
const originalComp=root.GB_renderCompetitions;
root.GB_renderCompetitions=function(d){const r=originalComp?.(d);focusRoute();return r;};
root.addEventListener("hashchange",focusRoute);
update(typeof data!=="undefined"?data.nextMatch:null);
focusRoute();
})(window);

;(function(root){
"use strict";
const kinds=["overall","league","cup","continental","non_competitive"];
const counts="starts substitute_appearances minutes rated_appearances goals assists player_of_the_match yellow_cards red_cards clean_sheets goals_allowed passes_attempted passes_completed tackles_attempted tackles_completed shots_on_target_faced saves_held saves_parried saves_tipped".split(" ");
const rates="average_rating expected_goals expected_assists pass_completion_percent save_percent".split(" ");
const tr=(de,en)=>document.documentElement.lang==="en"?en:de;
function clean(s,day,season,allowed){
 if(!s||s.gameDate!==day||s.season!==season||!s.players||typeof s.players!=="object"||Array.isArray(s.players))return null;
 const players={};
 for(const [id,rows] of Object.entries(s.players)){
  if(!/^\d+$/.test(id)||allowed&&!allowed.has(id)||!Array.isArray(rows))continue;
  const seen=new Set(),out=[];
  for(const r of rows){
   if(!r||!kinds.includes(r.kind)||!/^\d+$/.test(r.teamId)||typeof r.firstTeam!=="boolean")continue;
   const key=r.teamId+":"+r.kind;if(seen.has(key))continue;seen.add(key);
   const item={teamId:String(r.teamId),firstTeam:r.firstTeam,kind:r.kind};
   for(const k of counts)if(Number.isInteger(r[k])&&r[k]>=0&&r[k]<=1000000)item[k]=r[k];
   for(const k of rates)if(Number.isFinite(r[k])&&r[k]>=0&&r[k]<=(k==="average_rating"?10:k.endsWith("_percent")?100:100000))item[k]=r[k];
   if(["starts","substitute_appearances","minutes"].every(k=>Object.hasOwn(item,k)))out.push(item);
  }
  if(out.length)players[id]=out;
 }
 return {gameDate:day,season,players};
}
root.GB_cleanSeasonStats=clean;
if(typeof document==="undefined")return;
const style=document.createElement("style");
style.textContent=".gb-season-wrap{display:grid;gap:12px;margin-top:12px}.gb-season-scroll{overflow:auto}.gb-season-table{border-collapse:collapse;min-width:620px;width:100%;font-size:14px;font-variant-numeric:tabular-nums}.gb-season-table td,.gb-season-table th{padding:7px 8px;text-align:right;white-space:nowrap;line-height:19px;border-bottom:1px solid #e6e6e6}.gb-season-table td:first-child,.gb-season-table th:first-child{text-align:left;width:auto}.gb-season-table th{font-weight:600;background:#f5f5f5}.gb-season-total{font-weight:700;background:#fff0f2}.gb-season-title{font-size:16px;margin:6px 0 0}.gb-season-meta{font-size:13px;color:#666;margin:0}.gb-season-metrics{font-size:14px;min-width:540px}";
document.head.append(style);
function currentData(){if(root.GB_PUBLIC_DATA)return root.GB_PUBLIC_DATA;try{return JSON.parse(localStorage.getItem("generation-brustring-data")||"null")}catch{return null}}
const node=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a};
const label=(k,r,season)=>({overall:tr("Gesamt (Verein)","Overall (club)"),league:r.firstTeam&&season==="2026/27"?"Bundesliga":tr("Liga","League"),cup:tr("Nationaler Pokal","Domestic cup"),continental:r.firstTeam&&season==="2026/27"?"Champions League":tr("Europapokal","Continental"),non_competitive:tr("Testspiele","Friendlies")})[k];
const fmt=(v,k)=>v==null?"—":new Intl.NumberFormat(document.documentElement.lang==="en"?"en-GB":"de-DE",{minimumFractionDigits:k==="average_rating"?2:0,maximumFractionDigits:k==="average_rating"?2:1}).format(v)+(k?.endsWith("_percent")?" %":"");
const c=(key,de,en)=>[key,tr(de,en)];
function table(rows,columns,season,extra=false){
 const wrap=node("div",null,"gb-season-scroll"),tab=node("table",null,"gb-season-table"+(extra?" gb-season-metrics":"")),head=node("thead"),hr=node("tr");
 hr.append(node("th",tr("Wettbewerb","Competition")));for(const [,name] of columns)hr.append(node("th",name));head.append(hr);tab.append(head);
 const body=node("tbody");for(const r of rows){const row=node("tr",null,r.kind==="overall"?"gb-season-total":"");row.append(node("td",label(r.kind,r,season)));for(const [k] of columns)row.append(node("td",fmt(k==="apps"?r.starts+r.substitute_appearances:r[k],k)));body.append(row)}tab.append(body);wrap.append(tab);return wrap;
}
function update(){
 const main=document.getElementById("player-main"),profile=document.getElementById("roster-page");
 if(!main||!profile||profile.hidden)return;
 const detail=[...main.querySelectorAll("details.other-data")].find(d=>d.querySelector("summary")?.textContent===tr("Saisonstatistiken","Season statistics"));
 if(!detail)return;
 const empty=detail.querySelector(".stats-empty");if(!empty)return;
 const d=currentData(),s=d?.seasonStats;
 if(!s||s.season!==d.season)return;
 const uid=document.getElementById("mobile-player")?.value||location.hash.split("/")[1];
 const rows=s.players?.[uid];
 if(!Array.isArray(rows)||!rows.length){empty.textContent=tr("Für diesen Spieler wurden keine Saisonstatistik-Zeilen aus dem aktuellen Spielstand gelesen.","No season statistics rows were read for this player.");return;}
 const wrap=node("div",null,"gb-season-wrap");wrap.append(node("p",tr("Saison ","Season ")+s.season+" · "+tr("Stand: ","As of: ")+s.gameDate.split("-").reverse().join("."),"gb-season-meta"));
 const groups=new Map();for(const r of rows){if(!groups.has(r.teamId))groups.set(r.teamId,[]);groups.get(r.teamId).push(r);}
 for(const group of [...groups.values()].sort((a,b)=>Number(b[0].firstTeam)-Number(a[0].firstTeam))){
  group.sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind));
  const first=group[0];wrap.append(node("h4",first.firstTeam?tr("1. Mannschaft","First team"):tr("Weitere VfB-Mannschaft","Other VfB team")+" · "+first.teamId,"gb-season-title"));
  const columns=[c("apps","Sp.","Apps"),c("starts","Startelf","Starts"),c("substitute_appearances","Einw.","Subs"),c("minutes","Min.","Min."),c("goals","Tore","Goals"),c("assists","Vorlagen","Assists"),c("average_rating","Ø Note","Avg."),c("yellow_cards","Gelb","Yellow"),c("red_cards","Rot","Red"),c("player_of_the_match","SdS","POTM")];
  const gk=group.some(r=>r.shots_on_target_faced!=null||r.save_percent!=null);
  if(gk)columns.push(c("clean_sheets","Zu null","Clean sheets"),c("goals_allowed","Gegentore","Goals conceded"),c("save_percent","Paraden %","Save %"));
  wrap.append(table(group,columns,s.season));
  const extended=[c("expected_goals","xG","xG"),c("expected_assists","xA","xA"),c("pass_completion_percent","Passquote","Pass %"),c("tackles_completed","Tacklings","Tackles")].filter(([k])=>group.some(r=>r[k]!=null));
  if(extended.length){const ext=node("details");ext.append(node("summary",tr("Weitere Leistungsdaten","More performance data")),table(group,extended,s.season,true));wrap.append(ext);}
 }
 empty.replaceWith(wrap);detail.open=true;
}
const old=root.renderRoster;if(typeof old==="function"){root.renderRoster=function(...args){const result=old.apply(this,args);update();return result};update();}
})(typeof window==="undefined"?globalThis:window);
