(function(root){
"use strict";
const $=id=>document.getElementById(id);
const tr=(de,en)=>document.documentElement.lang==="en"?en:de;
const css=document.createElement("style");
css.textContent=".gb-home-detail{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;margin-top:8px;border-top:1px solid #e6e6e6;color:#ae0020;font-size:14px;font-weight:700;line-height:1.35}.gb-home-detail:hover{text-decoration:underline}.match-card .gb-home-detail{padding:14px 24px;margin:0}.gb-home-click{cursor:pointer}.gb-jump-target{scroll-margin-top:24px}.gb-match-focus{outline:2px solid #d40020;outline-offset:-2px;border-radius:4px}.gb-home-detail:focus-visible{outline-offset:2px}";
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
 const [,comp,view,day]=raw.slice(1).split("/");
 if(!["bundesliga","dfbpokal","championsleague"].includes(comp)||!["tabelle","spiel"].includes(view)){activeHash="";return;}
 requestAnimationFrame(()=>{
  if(location.hash!==raw||$("competitions-page")?.hidden)return;
  const panel=$("comp-panel"),sections=panel?.querySelectorAll(".comp-content > .comp-section");
  if(!sections?.length)return;
  let target=view==="tabelle"?sections[0]:sections[sections.length-1];
  if(view==="spiel"&&/^\d{4}-\d{2}-\d{2}$/.test(day||"")){
   const display=day.split("-").reverse().join(".");
   const row=[...target.querySelectorAll(".comp-match")].find(r=>r.querySelector("time")?.textContent.trim()===display);
   if(row){target=row;row.classList.add("gb-match-focus");}else return;
  }
  activeHash=raw;target.classList.add("gb-jump-target");target.scrollIntoView({block:"start",behavior:"auto"});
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
function currentData(){if(root.GB_PUBLIC_DATA)return root.GB_PUBLIC_DATA;if(root.GB_currentHome)return root.GB_currentHome();try{return JSON.parse(localStorage.getItem("generation-brustring-data")||"null")}catch{return null}}
const node=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a};
const label=(k,r,season)=>({overall:tr("Gesamt (Verein)","Overall (club)"),league:r.firstTeam&&season==="2026/27"?"Bundesliga":tr("Liga","League"),cup:tr("Nationaler Pokal","Domestic cup"),continental:r.firstTeam&&season==="2026/27"?"Champions League":tr("Europapokal","Continental"),non_competitive:tr("Testspiele","Friendlies")})[k];
const fmt=(v,k)=>v==null?"—":new Intl.NumberFormat(document.documentElement.lang==="en"?"en-GB":"de-DE",{minimumFractionDigits:k==="average_rating"?2:0,maximumFractionDigits:k==="average_rating"?2:1}).format(v)+(k?.endsWith("_percent")?" %":"");
const c=(key,de,en)=>[key,tr(de,en)];
function table(rows,columns,season,extra=false){
 const wrap=node("div",null,"gb-season-scroll"),tab=node("table",null,"gb-season-table"+(extra?" gb-season-metrics":"")),head=node("thead"),hr=node("tr");
 hr.append(node("th",tr("Wettbewerb","Competition")));for(const [,name] of columns)hr.append(node("th",name));head.append(hr);tab.append(head);
 const body=node("tbody");for(const r of rows){const row=node("tr",null,r.kind==="overall"?"gb-season-total":"");row.append(node("td",label(r.kind,r,season)));for(const [k] of columns)row.append(node("td",fmt(k==="apps"?r.starts+r.substitute_appearances:r[k],k)));body.append(row)}tab.append(body);wrap.append(tab);
 const mobile=node("div",null,"gb-season-mobile");
 for(const r of rows){
  const card=node("details",null,"gb-season-mobile-card"+(r.kind==="overall"?" gb-season-mobile-total":""));
  const summary=node("summary"),heading=node("span",label(r.kind,r,season),"gb-season-mobile-name");
  summary.append(heading);
  if(!extra){
   const overview=node("span",null,"gb-season-mobile-overview");
   overview.append(node("span",fmt(r.starts+r.substitute_appearances,"apps")+" "+tr("Sp.","Apps")),node("strong",fmt(r.average_rating,"average_rating")+" "+tr("Ø","Avg.")));
   summary.append(overview);
  }
  card.append(summary);card.open=r.kind==="overall";
  const values=node("dl",null,"gb-season-mobile-grid");
  for(const [k,name] of columns){
   const metric=node("div");metric.append(node("dt",name),node("dd",fmt(k==="apps"?r.starts+r.substitute_appearances:r[k],k)));values.append(metric);
  }
  card.append(values);mobile.append(card);
 }
 wrap.append(mobile);return wrap;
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


/* Smartphone view: desktop rules above are intentionally untouched. */
;(function(root){
"use strict";
if(typeof document==="undefined")return;
const mobileCSS=document.createElement("style");
mobileCSS.id="gb-smartphone-v1";
mobileCSS.textContent=`
.gb-season-mobile,.gb-mobile-table-toggle{display:none}
@media(max-width:850px){
 .header-inner{padding:4px 12px 0}
 .brand img{width:60px;height:60px}
 .brand-name{font-size:23px}
 .brand-year{font-size:16px}
 .languages button{min-width:40px;min-height:44px}
 .nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));height:auto;min-width:0;gap:0;overflow:visible;padding:0}
 .nav a{min-height:48px;height:auto;justify-content:center;text-align:center;white-space:normal;line-height:1.12;font-size:14px;padding:8px 3px}
 .nav a[aria-current=page]:after{height:3px}
 .hero h1{font-size:clamp(35px,10.8vw,68px)}
 .dashboard{grid-template-columns:minmax(0,1fr);padding:12px;gap:12px}
 .dashboard .tile:last-child{grid-column:auto}
 .dashboard .tile{min-height:0}
 .dashboard .form-body{min-height:95px}
 .match-fixture{grid-template-columns:minmax(0,1fr) 32px minmax(0,1fr);padding:20px 12px 16px;gap:5px}
 .match-crest{width:clamp(78px,25vw,112px);height:clamp(78px,25vw,112px)}
 .match-versus{margin-top:calc(clamp(78px,25vw,112px)/2 - 11px)}
 .match-team strong{font-size:18px;line-height:1.15;min-height:2.3em}
 .match-meta{padding:8px 8px;margin:0 12px;font-size:12px;gap:5px}
 .match-card .gb-home-detail{min-height:44px;padding:12px 16px}
 .dashboard .table-scroll table{table-layout:fixed;width:100%;min-width:0}
 .dashboard .table-scroll th:first-child,.dashboard .table-scroll td:first-child{width:28px}
 .dashboard .table-scroll th:nth-last-child(-n+2),.dashboard .table-scroll td:nth-last-child(-n+2){width:38px;text-align:right}
 .dashboard .gb-table-club{white-space:normal;overflow-wrap:anywhere;line-height:1.25}
 .roster-page{padding:18px 12px 28px}
 .roster-layout,.player-layout{grid-template-columns:minmax(0,1fr);min-width:0}
 .roster-sidebar{display:none}
 .roster-select{display:block;margin-bottom:12px;min-width:0}
 .roster-select label{display:block;margin:0 0 6px;font-weight:700}
 .roster-select select{width:100%;min-width:0;min-height:48px;padding:10px;font-size:16px;border:1px solid #ccc;border-radius:6px;background:#fff}
 .player-picture{width:min(100%,220px);max-width:220px;position:static;justify-self:center}
 .player-photo{aspect-ratio:3/4;object-position:center top}
 .player-name{font-size:clamp(30px,8vw,42px)}
 .player-sub{gap:9px}
 .profile-data{grid-template-columns:minmax(0,1fr)}
 .data-row .data-label{flex-shrink:1;min-width:0}
 .data-row strong{min-width:0}
 .attributes-box{grid-template-columns:minmax(0,1fr);gap:20px}
 .attribute-row{min-height:32px;font-size:14px;grid-template-columns:minmax(0,1fr) 34px 26px;gap:6px}
 .profile-box,.attributes-box,.other-data{padding:14px}
 .other-data summary{min-height:44px;font-size:21px;padding:7px 0}
 .development-toolbar{padding:12px;gap:8px}
 .development-actions{width:100%;gap:8px}
 .development-actions button{min-height:44px;flex:1 1 125px}
 .gb-season-wrap{min-width:0;gap:9px}
 .gb-season-scroll{overflow:visible;min-width:0}
 .gb-season-table{display:none}
 .gb-season-mobile{display:grid;gap:8px;min-width:0}
 .gb-season-mobile-card{border:1px solid #e1e1e1;border-radius:7px;overflow:hidden;background:#fff}
 .gb-season-mobile-total{border-color:#e9bec4;background:#fff5f6}
 .gb-season-wrap .gb-season-mobile-card>summary{margin:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 10px;min-height:48px;list-style:none;cursor:pointer;font:600 14px/1.3 Inter,Arial,sans-serif}
 .gb-season-mobile-card>summary::-webkit-details-marker{display:none}
 .gb-season-mobile-card>summary:after{content:"";height:8px;width:8px;flex:0 0 8px;border:solid #a00018;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 3px 4px 0}
 .gb-season-mobile-card[open]>summary:after{transform:rotate(225deg);margin-bottom:-3px}
 .gb-season-mobile-card[open]>summary{margin-bottom:0;border-bottom:1px solid #e4e4e4}
 .gb-season-mobile-name{min-width:0;overflow-wrap:anywhere;flex:1}
 .gb-season-mobile-overview{display:flex;align-items:center;gap:8px;font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums;color:#555}
 .gb-season-mobile-overview strong{color:#111;font-size:13px}
 .gb-season-mobile-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin:0;padding:4px 8px 8px}
 .gb-season-mobile-grid>div{padding:8px 4px;border-bottom:1px solid #e6e6e6;min-width:0}
 .gb-season-mobile-grid dt{font-size:12px;color:#686868;overflow-wrap:anywhere;line-height:1.3}
 .gb-season-mobile-grid dd{font-weight:700;font-size:16px;margin:4px 0 0;font-variant-numeric:tabular-nums;white-space:normal}
 .gb-season-meta{font-size:13px}
 .youth-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .youth-portrait-frame{height:clamp(135px,40vw,200px)}
 .youth-card-info p{overflow-wrap:anywhere}
 .comp-shell{padding:18px 10px 32px}
 .comp-heading{align-items:flex-start;gap:6px}
 .comp-heading h1{font-size:clamp(32px,8.5vw,43px);line-height:1}
 .comp-heading span{font-size:12px;text-align:right}
 .comp-content{padding:10px;gap:12px;min-width:0}
 .comp-section h2{padding:10px 12px;font-size:24px}
 .comp-scroll{max-width:100%;overflow:auto}
 .comp-scroll:not(.gb-mobile-full) .comp-table{min-width:0;width:100%;table-layout:fixed}
 .comp-scroll:not(.gb-mobile-full) .comp-table :is(th,td):nth-child(n+4):nth-child(-n+7){display:none}
 .comp-scroll:not(.gb-mobile-full) .comp-table :is(th,td){padding:7px 4px;font-size:12px;line-height:1.3}
 .comp-scroll:not(.gb-mobile-full) .comp-table :is(th,td):first-child{width:25px;text-align:center}
 .comp-scroll:not(.gb-mobile-full) .comp-table :is(th,td):nth-child(2){width:auto;white-space:normal;overflow-wrap:anywhere;text-align:left}
 .comp-scroll:not(.gb-mobile-full) .comp-table :is(th,td):nth-child(3){width:31px}
 .comp-scroll:not(.gb-mobile-full) .comp-table :is(th,td):nth-child(8){width:37px}
 .comp-scroll:not(.gb-mobile-full) .comp-table :is(th,td):nth-child(9){width:35px}
 .gb-mobile-table-toggle{display:block;position:sticky;left:0;min-height:44px;padding:10px 12px;border:0;border-bottom:1px solid #e6e6e6;background:#fafafa;color:#a00018;font-weight:700;font-size:13px;width:100%;text-align:left}
 .comp-matches{padding:0 8px}
 .comp-teams{grid-template-columns:minmax(0,1fr) 52px minmax(0,1fr);gap:5px;font-size:13px;line-height:1.2}
 .comp-teams .gb-team-label{flex-direction:column;justify-content:center;text-align:center;gap:5px;min-width:0}
 .comp-teams .gb-team-label span:last-child{text-align:center;overflow-wrap:anywhere;min-width:0}
 .comp-teams .gb-small-crest{width:32px;height:32px;margin:0}
 .comp-result{padding:8px 2px}
 .gb-match-stadium .fixture-stadium-photo{height:auto;aspect-ratio:2.7;max-width:100%}
 footer{padding:0 14px 18px;font-size:13px}
 .footer-actions{gap:4px 14px}
 .footer-actions button,.footer-actions a{min-height:44px;display:inline-flex;align-items:center}
 dialog{max-width:calc(100vw - 24px);width:min(92vw,550px);padding:18px;max-height:85dvh;overflow:auto}
 dialog input[type=file]{max-width:100%}
 dialog .actions button,.primary,.secondary{min-height:44px}
}
@media(max-width:360px){
 .brand-name{font-size:20px}
 .brand img{width:52px;height:52px}
 .languages button{min-width:32px}
 .nav{grid-template-columns:repeat(5,minmax(0,1fr))}.nav a{font-size:12px;padding:8px 1px}
 .gb-season-mobile-card>summary{padding:10px 8px;gap:5px}
 .gb-season-mobile-overview{gap:4px}
 .gb-season-mobile-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
`;
document.head.append(mobileCSS);
function enhanceTables(){
 for(const box of document.querySelectorAll(".comp-scroll")){
  if(!box.querySelector(".comp-table")||box.querySelector(".gb-mobile-table-toggle"))continue;
  const btn=document.createElement("button");btn.type="button";btn.className="gb-mobile-table-toggle";
  const setLabel=()=>{const full=box.classList.contains("gb-mobile-full"),en=document.documentElement.lang==="en";btn.textContent=full?(en?"Compact table":"Kompakte Tabelle"):(en?"Show all columns":"Alle Spalten anzeigen");btn.setAttribute("aria-expanded",String(full))};
  btn.addEventListener("click",()=>{box.classList.toggle("gb-mobile-full");setLabel()});setLabel();box.prepend(btn);
 }
}
const original=root.GB_renderCompetitions;
if(typeof original==="function"){root.GB_renderCompetitions=function(...args){const result=original.apply(this,args);enhanceTables();return result};}
enhanceTables();
const compPanel=document.getElementById("comp-panel");
if(compPanel)new MutationObserver(enhanceTables).observe(compPanel,{childList:true,subtree:true});
})(typeof window==="undefined"?globalThis:window);


// Original club crest supplied by the user (Wikimedia Commons, SpVgg Greuther Fürth 2017).
// Keep the verified FM club UID and the alternate name spellings aligned on both editions.
(function(root){
"use strict";
const uid="2252",src="data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgaGVpZ2h0PSI3OTEuMDgiIHdpZHRoPSI3OTEuMDgiPgoJPHBhdGggZD0iTTc5MS4wNzcgMzk1LjU0MWMwIDIxOC40NTEtMTc3LjA4OCAzOTUuNTM5LTM5NS41MzggMzk1LjUzOUMxNzcuMDg5IDc5MS4wOCAwIDYxMy45OTIgMCAzOTUuNTQxIDAgMTc3LjA5MiAxNzcuMDkuMDAzIDM5NS41MzkuMDAzYzIxOC40NSAwIDM5NS41MzggMTc3LjA4OSAzOTUuNTM4IDM5NS41MzgiIGZpbGw9IiNmZmYiLz4KCTxwYXRoIGQ9Ik0xOC44OTkgMzk1LjU0NGMwLTIwOC4wMTYgMTY4LjYyNS0zNzYuNjQxIDM3Ni42NDEtMzc2LjY0MSAyMDguMDE1IDAgMzc2LjY0IDE2OC42MjUgMzc2LjY0IDM3Ni42NDEgMCAyMDguMDE1LTE2OC42MjUgMzc2LjY0LTM3Ni42NCAzNzYuNjQtMjA4LjAxNiAwLTM3Ni42NDEtMTY4LjYyNS0zNzYuNjQxLTM3Ni42NHptMzguNDY5IDBjMCAxODYuNzcgMTUxLjQwMSAzMzguMTcgMzM4LjE3MiAzMzguMTcgMTg2Ljc3IDAgMzM4LjE3Mi0xNTEuNCAzMzguMTcyLTMzOC4xN1M1ODIuMzExIDU3LjM3MiAzOTUuNTQgNTcuMzcyYy0xODYuNzcgMC0zMzguMTcyIDE1MS40MDEtMzM4LjE3MiAzMzguMTcyIiBmaWxsPSIjMmZhNjQxIi8+Cgk8cGF0aCBkPSJNMzQ1LjIwNSAzNjQuNzY3YzMuODc1LTUuMTQ4IDcuMjcxLTEwLjI0My0xOS41ODEtMzUuNDUtMzIuOTc5LTMwLjk2MS04OC4zOTctODYuNjYtNTIuOTEtMTUzLjE1NCAyNC4wOS00NS4xMzUgNjkuMzUzLTM2LjE1OCA4OC4zMDYtMjYuNDI3IDEzLjA5NiA2LjcyMyA0NC40NiAyNy4yNjEgNzQuNjY4IDUuMDkzIDMzLjY5Ny0yNC43MjkgODMuNjc1LTYuMjAyIDk0LjU0NCAyMy40NTQgMTAuNjA3IDI4LjkzOCAxMy44MiA3NC4xOS0yOS4yNyAxMTkuMDM0LTQzLjA5MSA0NC44NDMtNjcuMzMxIDYyLjczLTQ2LjQ4NyA3MS4yNyA3LjkxMyAzLjI0NCAxNC41MTYtNy41MzggMjUuMDktMjAuMzA0IDE3Ljc1OC0yMS40MzUgNDguNzktNDIuODggODkuMzM0LTYxLjY2NyA0My4wMi0xOS45MzMgMTE5LjI3NiA2LjI2NCA4Ny4zMzMgMTAwLjMzMy05Ljk5MiAyOS40MjYtMTEuNTgzIDYyLjM0NC0xIDgyLjMzNCAxNSAyOC4zMzMgMTIgNzcuMzMzLTI1IDkyLjMzMy0zNi4zNjEgMTQuNzQxLTc5LjM4OCAxMC44NTctMTA1LjM5LTcuODc1LTI2LjAwMy0xOC43MzItNjYuMTc4LTc2LjQxOC03My4zOTQtODUuNzU3LTcuMjE2LTkuMzM5LTE0Ljk2NS0yMy44MjctMzMuMjczLTI3LjcwMSAzLjQ1IDI4LjEyNS0zLjM5NiA2OC4yNDUtNS4wOTQgNzguNDg2LTEuNjk4IDEwLjI0My0xMy42OTMgNDQuMzY2LTI2LjkwNiA3Mi41NDYtMTMuMjE0IDI4LjE3OC0xMy42MzkgMjguNjA0LTMyLjQyNiAzMS41NzQtMTguNzg2IDIuOTcyLTU2LjYwMSAxMy40NTktNjMuMTUgMTYuMTg2LTQuNzEgMS45NjEtMTcuOTM4LTEuNjQzLTIxLjMzNC03LjIxNi0zLjM5Ni01LjU3NCAyLjk3Mi0xMC4xOTEgOC4xMi0xMi43OSA1LjE0OC0yLjYwMSAxMDIuNDIyLTYxLjkzMiAxMDIuODQ2LTE3My42OTIgMC0xNy40NTgtOS4zOTItMTEuMDkyLTE3LjA4OC0zLjgyMS03LjY5NSA3LjI3LTI0LjM1OSAyMC4xMTItNzMuODE4IDgxLjA5LTQ5LjQ1OCA2MC45NzMtMTE5LjA5MyA0MC42MzctMTI3LjU3NiAzNy41MTctMzEuNzg1LTExLjY5MS00OS4yOTctNTkuODc4LTM0LjEyMS05Mi42MDQgMTQuMzk5LTMxLjA1NSAyMi42MTItNTEuNzAzIDEyLjc4OC03Ni4zNjQtNS4wOTMtMTIuNzktMjAuODU0LTQ2LjA2NC01LjA5My03NS45NDIgMTUuNzYtMjkuODc3IDU4LjA5NC01Mi4yNjYgMTEzLjg4Mi0yMC45MDggMzQuMTc4IDE5LjIxMSA1My4zODggNDMuODg3IDY0LjkwMyA1Ni4zMDQgMTEuNTE2IDEyLjQyIDIxLjc1OSAyMy41MTEgMzEuMDk3IDE0LjExOCIgZmlsbD0iIzJmYTY0MSIvPgo8L3N2Zz4K";
const clean=name=>String(name||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const matches=(id,name)=>String(id)===uid||["spvgggreutherfurth","spvgggreutherfuerth","greutherfurth","greutherfuerth","spvgggreutherfurthev","spvgggreutherfuerthev"].includes(clean(name));
const original=root.GB_crest,builtin=root.GB_builtinMedia;
if(typeof original!=="function")return;
root.GB_crest=function(container,id,name){
 if(!matches(id,name))return original.apply(this,arguments);
 container._gbImageGeneration=Symbol();
 const img=document.createElement("img");img.className="gb-crest";img.alt="SpVgg Greuther Fürth";img.decoding="async";img.src=src;container.replaceChildren(img);
};
if(typeof builtin==="function")root.GB_builtinMedia=function(kind,id,name){return kind==="Wappen"&&matches(id,name)?src:builtin.apply(this,arguments)};
root.GB_refreshMatchMedia?.();
})(typeof window==="undefined"?globalThis:window);

;(function(){
 if(typeof document==="undefined")return;
 const home=document.getElementById("story-vfb-crest"),away=document.getElementById("story-bayern-crest");
 if(home)window.GB_crest?.(home,null,"VfB Stuttgart");
 if(away)window.GB_crest?.(away,"914","FC Bayern München");
 for(const row of document.querySelectorAll(".gb-story-stat")){
  const values=[...row.querySelectorAll("b")].map(b=>Number(b.textContent.replace("%","").trim().replace(",",".")));
  if(values.length!==2||values.some(v=>!Number.isFinite(v)||v<0)||values[0]+values[1]===0)continue;
  const bar=document.createElement("div");bar.className="gb-story-stat-bar";bar.setAttribute("aria-hidden","true");const a=document.createElement("span"),b=document.createElement("span");a.style.flexGrow=String(values[0]);b.style.flexGrow=String(values[1]);bar.append(a,b);row.append(bar);
 }
})();
