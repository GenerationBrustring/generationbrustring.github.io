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
style.textContent=".gb-season-wrap{display:grid;gap:12px;margin-top:12px}.gb-season-scroll{overflow:auto}.gb-season-table{border-collapse:collapse;min-width:620px;width:100%;font-size:14px;font-variant-numeric:tabular-nums}.gb-season-table td,.gb-season-table th{padding:7px 8px;text-align:right;white-space:nowrap;line-height:19px;border-bottom:1px solid #e6e6e6}.gb-season-table td:first-child,.gb-season-table th:first-child{text-align:left;width:auto}.gb-season-table th{font-weight:600;background:#f5f5f5}.gb-season-total{font-weight:700;background:#fff0f2}.gb-season-title{font-size:16px;margin:6px 0 0}.gb-season-meta{font-size:13px;color:#666;margin:0}.gb-season-metrics{font-size:14px;min-width:540px}.gb-season-competition{display:inline-flex;align-items:center;gap:8px;vertical-align:middle}.gb-season-competition-logo{width:22px;height:22px;object-fit:contain;flex:0 0 22px;display:block}";
style.textContent+=".gb-final-performance{margin:0}.gb-final-performance .gb-season-title{margin:12px 0 6px}.gb-final-metric-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:1px;background:#e6e6e6;border:1px solid #e6e6e6;border-radius:6px;overflow:hidden;margin:5px 0 12px}.gb-final-metric-grid>div{background:#fff;padding:10px 12px;min-width:0}.gb-final-metric-grid dt{font-size:13px;color:#666;line-height:1.35;overflow-wrap:anywhere}.gb-final-metric-grid dd{font-size:19px;font-weight:700;font-variant-numeric:tabular-nums;margin:5px 0 0}.gb-final-performance .gb-season-meta{margin-top:8px}";
document.head.append(style);
// Confirmed first-team overview, FM squad screenshots 3102/3103, 14 May 2028.
// No competition-level allocation or missing metrics are inferred.
const finalOverview={"2000175080":{"teamId":"787","firstTeam":true,"kind":"overall","starts":37,"substitute_appearances":0,"goals":0,"assists":1,"average_rating":7.26,"yellow_cards":0,"red_cards":0},"2000332522":{"teamId":"787","firstTeam":true,"kind":"overall","starts":11,"substitute_appearances":0,"goals":0,"assists":0,"average_rating":7.15,"yellow_cards":0,"red_cards":0},"16162879":{"teamId":"787","firstTeam":true,"kind":"overall","starts":0,"substitute_appearances":0,"goals":0,"assists":0,"yellow_cards":0,"red_cards":0},"49053443":{"teamId":"787","firstTeam":true,"kind":"overall","starts":24,"substitute_appearances":2,"goals":1,"assists":1,"average_rating":7.05,"yellow_cards":9,"red_cards":0},"91184445":{"teamId":"787","firstTeam":true,"kind":"overall","starts":25,"substitute_appearances":21,"goals":2,"assists":1,"average_rating":6.96,"yellow_cards":8,"red_cards":0},"2000180889":{"teamId":"787","firstTeam":true,"kind":"overall","starts":40,"substitute_appearances":3,"goals":2,"assists":1,"average_rating":7.03,"yellow_cards":16,"red_cards":0},"48043086":{"teamId":"787","firstTeam":true,"kind":"overall","starts":3,"substitute_appearances":6,"goals":0,"assists":1,"average_rating":6.92,"yellow_cards":0,"red_cards":0},"91177332":{"teamId":"787","firstTeam":true,"kind":"overall","starts":41,"substitute_appearances":2,"goals":1,"assists":0,"average_rating":7.07,"yellow_cards":12,"red_cards":0},"2000594957":{"teamId":"787","firstTeam":true,"kind":"overall","starts":1,"substitute_appearances":0,"goals":0,"assists":0,"average_rating":6.69,"yellow_cards":0,"red_cards":0},"37065561":{"teamId":"787","firstTeam":true,"kind":"overall","starts":14,"substitute_appearances":29,"goals":1,"assists":0,"average_rating":6.9,"yellow_cards":8,"red_cards":2},"91143714":{"teamId":"787","firstTeam":true,"kind":"overall","starts":44,"substitute_appearances":1,"goals":3,"assists":14,"average_rating":7.15,"yellow_cards":15,"red_cards":0},"91179656":{"teamId":"787","firstTeam":true,"kind":"overall","starts":1,"substitute_appearances":8,"goals":0,"assists":0,"average_rating":6.5,"yellow_cards":0,"red_cards":0},"2000251660":{"teamId":"787","firstTeam":true,"kind":"overall","starts":39,"substitute_appearances":4,"goals":2,"assists":5,"average_rating":6.86,"yellow_cards":5,"red_cards":0},"91144397":{"teamId":"787","firstTeam":true,"kind":"overall","starts":42,"substitute_appearances":1,"goals":6,"assists":2,"average_rating":6.96,"yellow_cards":8,"red_cards":0},"2001040995":{"teamId":"787","firstTeam":true,"kind":"overall","starts":0,"substitute_appearances":4,"goals":0,"assists":0,"average_rating":6.59,"yellow_cards":0,"red_cards":0},"33082938":{"teamId":"787","firstTeam":true,"kind":"overall","starts":6,"substitute_appearances":27,"goals":2,"assists":1,"average_rating":6.88,"yellow_cards":2,"red_cards":0},"2000058198":{"teamId":"787","firstTeam":true,"kind":"overall","starts":44,"substitute_appearances":2,"goals":1,"assists":6,"average_rating":6.94,"yellow_cards":13,"red_cards":0},"27135742":{"teamId":"787","firstTeam":true,"kind":"overall","starts":4,"substitute_appearances":5,"goals":0,"assists":1,"average_rating":6.9,"yellow_cards":1,"red_cards":0},"2000554497":{"teamId":"787","firstTeam":true,"kind":"overall","starts":7,"substitute_appearances":12,"goals":0,"assists":2,"average_rating":6.82,"yellow_cards":1,"red_cards":0},"2000197269":{"teamId":"787","firstTeam":true,"kind":"overall","starts":7,"substitute_appearances":24,"goals":2,"assists":4,"average_rating":6.94,"yellow_cards":3,"red_cards":0},"2000055184":{"teamId":"787","firstTeam":true,"kind":"overall","starts":44,"substitute_appearances":3,"goals":11,"assists":16,"average_rating":7.05,"yellow_cards":2,"red_cards":0},"91178612":{"teamId":"787","firstTeam":true,"kind":"overall","starts":3,"substitute_appearances":4,"goals":1,"assists":2,"average_rating":6.88,"yellow_cards":0,"red_cards":0},"83261927":{"teamId":"787","firstTeam":true,"kind":"overall","starts":1,"substitute_appearances":0,"goals":1,"assists":0,"average_rating":7.5,"yellow_cards":0,"red_cards":0},"2000123587":{"teamId":"787","firstTeam":true,"kind":"overall","starts":12,"substitute_appearances":16,"goals":6,"assists":1,"average_rating":6.86,"yellow_cards":1,"red_cards":0},"2000594952":{"teamId":"787","firstTeam":true,"kind":"overall","starts":7,"substitute_appearances":2,"goals":2,"assists":3,"average_rating":7.4,"yellow_cards":1,"red_cards":0},"2000184216":{"teamId":"787","firstTeam":true,"kind":"overall","starts":44,"substitute_appearances":4,"goals":28,"assists":12,"average_rating":7.3,"yellow_cards":2,"red_cards":0},"91158071":{"teamId":"787","firstTeam":true,"kind":"overall","starts":35,"substitute_appearances":12,"goals":19,"assists":13,"average_rating":7.26,"yellow_cards":1,"red_cards":0}};
// Squad overview 3112–3115: season-wide performance values, no inferred competition split.
const finalPerformance={"2000332522":{"pass_completion_percent":90,"passes_attempted":325,"errors_leading_to_goal":2,"headers_won":0,"headers_attempted":0,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":0,"pressures_attempted":0,"possessions_won_per90":9.18,"progressive_passes_per90":0.82,"distance_per90":6.65,"dribbles_per90":0},"49053443":{"pass_completion_percent":86,"passes_attempted":1413,"errors_leading_to_goal":0,"headers_won":45,"headers_attempted":75,"crosses_completed":18,"crosses_attempted":95,"pressures_successful":17,"pressures_attempted":117,"possessions_won_per90":10.37,"progressive_passes_per90":9.52,"distance_per90":12.65,"dribbles_per90":1.85},"2000180889":{"pass_completion_percent":95,"passes_attempted":2807,"errors_leading_to_goal":0,"headers_won":92,"headers_attempted":159,"crosses_completed":0,"crosses_attempted":2,"pressures_successful":12,"pressures_attempted":48,"possessions_won_per90":9.9,"progressive_passes_per90":4.33,"distance_per90":null,"dribbles_per90":0.05},"91177332":{"pass_completion_percent":93,"passes_attempted":2651,"errors_leading_to_goal":0,"headers_won":181,"headers_attempted":232,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":15,"pressures_attempted":64,"possessions_won_per90":10.78,"progressive_passes_per90":3.89,"distance_per90":10.02,"dribbles_per90":0},"91143714":{"pass_completion_percent":83,"passes_attempted":2142,"errors_leading_to_goal":2,"headers_won":61,"headers_attempted":82,"crosses_completed":61,"crosses_attempted":517,"pressures_successful":65,"pressures_attempted":208,"possessions_won_per90":9.84,"progressive_passes_per90":6.96,"distance_per90":null,"dribbles_per90":2.21},"2000058198":{"pass_completion_percent":93,"passes_attempted":2116,"errors_leading_to_goal":0,"headers_won":23,"headers_attempted":53,"crosses_completed":1,"crosses_attempted":2,"pressures_successful":47,"pressures_attempted":157,"possessions_won_per90":8.19,"progressive_passes_per90":5.18,"distance_per90":null,"dribbles_per90":0.07},"91144397":{"pass_completion_percent":89,"passes_attempted":2457,"errors_leading_to_goal":0,"headers_won":57,"headers_attempted":96,"crosses_completed":7,"crosses_attempted":49,"pressures_successful":52,"pressures_attempted":229,"possessions_won_per90":6.27,"progressive_passes_per90":6.64,"distance_per90":12.22,"dribbles_per90":0.49},"2000055184":{"pass_completion_percent":83,"passes_attempted":1839,"errors_leading_to_goal":0,"headers_won":23,"headers_attempted":52,"crosses_completed":38,"crosses_attempted":210,"pressures_successful":43,"pressures_attempted":194,"possessions_won_per90":5.48,"progressive_passes_per90":4.85,"distance_per90":12.87,"dribbles_per90":1.46},"2000251660":{"pass_completion_percent":87,"passes_attempted":1903,"errors_leading_to_goal":0,"headers_won":35,"headers_attempted":66,"crosses_completed":11,"crosses_attempted":45,"pressures_successful":40,"pressures_attempted":172,"possessions_won_per90":5.74,"progressive_passes_per90":6.94,"distance_per90":null,"dribbles_per90":0.59},"2000594952":{"pass_completion_percent":85,"passes_attempted":239,"errors_leading_to_goal":0,"headers_won":11,"headers_attempted":33,"crosses_completed":4,"crosses_attempted":42,"pressures_successful":16,"pressures_attempted":40,"possessions_won_per90":2.24,"progressive_passes_per90":1.34,"distance_per90":12.12,"dribbles_per90":0.6},"2000184216":{"pass_completion_percent":84,"passes_attempted":1390,"errors_leading_to_goal":0,"headers_won":88,"headers_attempted":240,"crosses_completed":26,"crosses_attempted":94,"pressures_successful":43,"pressures_attempted":187,"possessions_won_per90":2.35,"progressive_passes_per90":1.7,"distance_per90":12.15,"dribbles_per90":1.24},"16162879":{"pass_completion_percent":0,"passes_attempted":0,"errors_leading_to_goal":0,"headers_won":0,"headers_attempted":0,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":0,"pressures_attempted":0,"possessions_won_per90":0,"progressive_passes_per90":0,"distance_per90":0,"dribbles_per90":0},"91184445":{"pass_completion_percent":86,"passes_attempted":1837,"errors_leading_to_goal":1,"headers_won":64,"headers_attempted":109,"crosses_completed":14,"crosses_attempted":117,"pressures_successful":30,"pressures_attempted":150,"possessions_won_per90":10.33,"progressive_passes_per90":7.68,"distance_per90":12.99,"dribbles_per90":1.74},"2000594957":{"pass_completion_percent":75,"passes_attempted":20,"errors_leading_to_goal":0,"headers_won":0,"headers_attempted":0,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":0,"pressures_attempted":0,"possessions_won_per90":0,"progressive_passes_per90":0,"distance_per90":0,"dribbles_per90":0},"91158071":{"pass_completion_percent":86,"passes_attempted":1596,"errors_leading_to_goal":0,"headers_won":93,"headers_attempted":233,"crosses_completed":15,"crosses_attempted":80,"pressures_successful":31,"pressures_attempted":158,"possessions_won_per90":2.31,"progressive_passes_per90":2.57,"distance_per90":12.18,"dribbles_per90":0.98},"91179656":{"pass_completion_percent":86,"passes_attempted":51,"errors_leading_to_goal":0,"headers_won":1,"headers_attempted":4,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":0,"pressures_attempted":3,"possessions_won_per90":7.74,"progressive_passes_per90":6.77,"distance_per90":14.81,"dribbles_per90":0},"33082938":{"pass_completion_percent":88,"passes_attempted":649,"errors_leading_to_goal":0,"headers_won":12,"headers_attempted":25,"crosses_completed":2,"crosses_attempted":8,"pressures_successful":9,"pressures_attempted":55,"possessions_won_per90":7.13,"progressive_passes_per90":7.79,"distance_per90":13.39,"dribbles_per90":0.86},"2000197269":{"pass_completion_percent":85,"passes_attempted":505,"errors_leading_to_goal":0,"headers_won":3,"headers_attempted":8,"crosses_completed":10,"crosses_attempted":35,"pressures_successful":11,"pressures_attempted":45,"possessions_won_per90":4.77,"progressive_passes_per90":6.47,"distance_per90":13.93,"dribbles_per90":1.25},"2000554497":{"pass_completion_percent":86,"passes_attempted":468,"errors_leading_to_goal":0,"headers_won":4,"headers_attempted":11,"crosses_completed":8,"crosses_attempted":55,"pressures_successful":7,"pressures_attempted":37,"possessions_won_per90":4.27,"progressive_passes_per90":7.44,"distance_per90":12.98,"dribbles_per90":0.83},"83261927":{"pass_completion_percent":65,"passes_attempted":20,"errors_leading_to_goal":0,"headers_won":0,"headers_attempted":0,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":0,"pressures_attempted":0,"possessions_won_per90":0,"progressive_passes_per90":0,"distance_per90":0,"dribbles_per90":0},"2000175080":{"pass_completion_percent":87,"passes_attempted":1261,"errors_leading_to_goal":1,"headers_won":0,"headers_attempted":0,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":0,"pressures_attempted":0,"possessions_won_per90":11.14,"progressive_passes_per90":1.15,"distance_per90":6.67,"dribbles_per90":0},"48043086":{"pass_completion_percent":92,"passes_attempted":253,"errors_leading_to_goal":0,"headers_won":10,"headers_attempted":14,"crosses_completed":0,"crosses_attempted":0,"pressures_successful":1,"pressures_attempted":5,"possessions_won_per90":12.48,"progressive_passes_per90":5.05,"distance_per90":10.63,"dribbles_per90":0},"37065561":{"pass_completion_percent":90,"passes_attempted":1185,"errors_leading_to_goal":0,"headers_won":55,"headers_attempted":79,"crosses_completed":8,"crosses_attempted":66,"pressures_successful":13,"pressures_attempted":55,"possessions_won_per90":10.55,"progressive_passes_per90":5.41,"distance_per90":12.08,"dribbles_per90":0.71},"2001040995":{"pass_completion_percent":94,"passes_attempted":17,"errors_leading_to_goal":0,"headers_won":0,"headers_attempted":0,"crosses_completed":0,"crosses_attempted":3,"pressures_successful":0,"pressures_attempted":1,"possessions_won_per90":0,"progressive_passes_per90":0,"distance_per90":0,"dribbles_per90":0},"27135742":{"pass_completion_percent":89,"passes_attempted":254,"errors_leading_to_goal":0,"headers_won":4,"headers_attempted":11,"crosses_completed":2,"crosses_attempted":9,"pressures_successful":6,"pressures_attempted":23,"possessions_won_per90":3.5,"progressive_passes_per90":4.16,"distance_per90":12.02,"dribbles_per90":0.44},"91178612":{"pass_completion_percent":89,"passes_attempted":106,"errors_leading_to_goal":0,"headers_won":2,"headers_attempted":13,"crosses_completed":2,"crosses_attempted":10,"pressures_successful":5,"pressures_attempted":13,"possessions_won_per90":3.31,"progressive_passes_per90":2.71,"distance_per90":11.8,"dribbles_per90":2.41},"2000123587":{"pass_completion_percent":85,"passes_attempted":433,"errors_leading_to_goal":0,"headers_won":28,"headers_attempted":74,"crosses_completed":4,"crosses_attempted":36,"pressures_successful":9,"pressures_attempted":51,"possessions_won_per90":2.65,"progressive_passes_per90":1.67,"distance_per90":12.47,"dribbles_per90":1.59}};
// Exact appearances only when final total, existing January appearance lower bounds and remaining fixture limits uniquely determine the split.
const finalDay="2028-05-14",finalSeason="2027/28";
function currentData(){if(root.GB_PUBLIC_DATA)return root.GB_PUBLIC_DATA;if(root.GB_currentHome)return root.GB_currentHome();try{return JSON.parse(localStorage.getItem("generation-brustring-data")||"null")}catch{return null}}
const node=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a};
const label=(k,r,season)=>({overall:tr("Gesamt (Verein)","Overall (club)"),league:r.firstTeam?"Bundesliga":tr("Liga","League"),cup:r.firstTeam?"DFB Pokal":tr("Nationaler Pokal","Domestic cup"),continental:r.firstTeam?"Champions League":tr("Europapokal","Continental"),non_competitive:tr("Testspiele","Friendlies")})[k];
const competitionLogos={league:"bundesliga.png",cup:"dfbpokal.png",continental:"championsleague.png"};
function competitionLabel(r,season){
 const name=node("span",null,"gb-season-competition");
 if(r.firstTeam&&competitionLogos[r.kind]){
  const logo=node("img",null,"gb-season-competition-logo");logo.src=competitionLogos[r.kind];logo.alt="";logo.width=22;logo.height=22;logo.addEventListener("error",()=>logo.remove());name.append(logo);
 }
 name.append(node("span",label(r.kind,r,season)));return name;
}
const fmt=(v,k)=>v==null?"—":new Intl.NumberFormat(document.documentElement.lang==="en"?"en-GB":"de-DE",{minimumFractionDigits:k==="average_rating"?2:0,maximumFractionDigits:k==="average_rating"?2:1}).format(v)+(k?.endsWith("_percent")?" %":"");
const c=(key,de,en)=>[key,tr(de,en)];
const apps=r=>Number.isInteger(r.apps)?r.apps:Number.isInteger(r.starts)&&Number.isInteger(r.substitute_appearances)?r.starts+r.substitute_appearances:null;
function table(rows,columns,season,extra=false){
 const wrap=node("div",null,"gb-season-scroll"),tab=node("table",null,"gb-season-table"+(extra?" gb-season-metrics":"")),head=node("thead"),hr=node("tr");
 hr.append(node("th",tr("Wettbewerb","Competition")));for(const [,name] of columns)hr.append(node("th",name));head.append(hr);tab.append(head);
 const body=node("tbody");for(const r of rows){const row=node("tr",null,r.kind==="overall"?"gb-season-total":"");const nameCell=node("td");nameCell.append(competitionLabel(r,season));row.append(nameCell);for(const [k] of columns)row.append(node("td",fmt(k==="apps"?apps(r):r[k],k)));body.append(row)}tab.append(body);wrap.append(tab);
 const mobile=node("div",null,"gb-season-mobile");
 for(const r of rows){
  const card=node("details",null,"gb-season-mobile-card"+(r.kind==="overall"?" gb-season-mobile-total":""));
  const summary=node("summary"),heading=node("span",null,"gb-season-mobile-name");heading.append(competitionLabel(r,season));
  summary.append(heading);
  if(!extra){
   const overview=node("span",null,"gb-season-mobile-overview");
   overview.append(node("span",fmt(apps(r),"apps")+" "+tr("Sp.","Apps")),node("strong",fmt(r.average_rating,"average_rating")+" "+tr("Ø","Avg.")));
   summary.append(overview);
  }
  card.append(summary);card.open=r.kind==="overall";
  const values=node("dl",null,"gb-season-mobile-grid");
  for(const [k,name] of columns){
   const metric=node("div");metric.append(node("dt",name),node("dd",fmt(k==="apps"?apps(r):r[k],k)));values.append(metric);
  }
  card.append(values);mobile.append(card);
 }
 wrap.append(mobile);return wrap;
}
function performanceBlock(metrics){
 const block=node("details",null,"gb-final-performance");block.open=true;
 block.append(node("summary",tr("Weitere Leistungsdaten · Saisonabschluss","Additional performance data · Final season")));
 const groups=[
  [tr("Passspiel und Offensive","Passing and attack"),[["pass_completion_percent","Passquote","Pass completion"],["passes_attempted","Versuchte Pässe","Passes attempted"],["progressive_passes_per90","Progressive Pässe /90","Progressive passes /90"],["crosses_completed","Angekommene Flanken","Completed crosses"],["crosses_attempted","Versuchte Flanken","Crosses attempted"],["dribbles_per90","Dribblings /90","Dribbles /90"]]],
  [tr("Defensive und Pressing","Defence and pressing"),[["headers_won","Gewonnene Kopfballduelle","Headers won"],["headers_attempted","Versuchte Kopfballduelle","Headers attempted"],["errors_leading_to_goal","Fehler mit Torfolge","Errors leading to goals"],["pressures_successful","Erfolgreiche Pressingversuche","Successful pressures"],["pressures_attempted","Pressingversuche","Pressures attempted"],["possessions_won_per90","Ballgewinne /90","Possessions won /90"],["distance_per90","Laufleistung /90 (km)","Distance /90 (km)"]]]
 ];
 for(const [title,fields] of groups){
  block.append(node("h4",title,"gb-season-title"));
  const grid=node("dl",null,"gb-final-metric-grid");
  for(const [k,de,en] of fields){
   const item=node("div");const v=metrics[k];
   const shown=v==null?"—":new Intl.NumberFormat(document.documentElement.lang==="en"?"en-GB":"de-DE",{minimumFractionDigits:k.endsWith("_per90")?2:0,maximumFractionDigits:k.endsWith("_per90")?2:0}).format(v)+(k.endsWith("_percent")?" %":"");
   item.append(node("dt",tr(de,en)),node("dd",shown));grid.append(item);
  }
  block.append(grid);
 }
 block.append(node("p",tr("Gesamtwerte aus der Kaderübersicht vom 14.05.2028. Nicht vollständig lesbare Werte sind mit einem Strich gekennzeichnet.","Season totals from the squad overview dated 14 May 2028. Values not fully legible are marked with a dash."),"gb-season-meta"));return block;
}
function update(){
 const main=document.getElementById("player-main"),profile=document.getElementById("roster-page");
 if(!main||!profile||profile.hidden)return;
 const detail=[...main.querySelectorAll("details.other-data")].find(d=>d.querySelector("summary")?.textContent===tr("Saisonstatistiken","Season statistics"));
 if(!detail)return;
 const empty=detail.querySelector(".stats-empty");if(!empty)return;
 const d=currentData();
 const uid=document.getElementById("mobile-player")?.value||location.hash.split("/")[1];
 const current=d?.seasonStats?.season===d?.season?d.seasonStats:null;
 const finalView=d?.season===finalSeason;
 // Never present a pre-final snapshot as the completed 2027/28 season, even for players absent from the final overview.
 const s=finalView&&!(current?.gameDate>=finalDay)?null:current;
 const uncertain=finalView&&["83261927","2000594957"].includes(String(uid));
 // Screenshot and reader disagree on the team assignment of these two players.
 // Do not turn either source into an invented competition allocation.
 const rows=uncertain?[]:(s?.players?.[uid]||[]);
 const overall=finalView?finalOverview[uid]:null;
 const completeCurrent=rows.some(r=>r.firstTeam&&r.kind==="overall");
 const useFinal=!!overall&&!completeCurrent;
 if(!rows.length&&!useFinal){empty.textContent=finalView?tr("Keine bestätigten Saisonabschlusswerte für diesen Spieler vorhanden.","No verified final-season statistics for this player."):tr("Für diesen Spieler wurden keine Saisonstatistik-Zeilen aus dem aktuellen Spielstand gelesen.","No season statistics rows were read for this player.");return;}
 const wrap=node("div",null,"gb-season-wrap");
 const cols=[c("apps","Sp.","Apps"),c("starts","Startelf","Starts"),c("substitute_appearances","Einw.","Subs"),c("minutes","Min.","Min."),c("goals","Tore","Goals"),c("assists","Vorlagen","Assists"),c("average_rating","Ø Note","Avg."),c("yellow_cards","Gelb","Yellow"),c("red_cards","Rot","Red"),c("player_of_the_match","SdS","POTM")];
 const displayRows=useFinal?[overall,...rows.filter(r=>!(r.firstTeam&&r.kind==="overall"))]:[...rows];
 if(finalView){
  const firstRows=displayRows.filter(r=>r.firstTeam&&["league","cup","continental"].includes(r.kind));
  const confirmed=displayRows.find(r=>r.firstTeam&&r.kind==="overall");
  const total=confirmed?apps(confirmed):null;
  const missing=["league","cup","continental"].filter(kind=>!firstRows.some(r=>r.kind===kind));
  const zeroKnown=!uncertain&&total!==null&&firstRows.reduce((n,r)=>n+(apps(r)||0),0)===total;
  if(confirmed)displayRows.push(...missing.map(kind=>({
   kind,firstTeam:true,teamId:confirmed.teamId,
   ...(zeroKnown?{starts:0,substitute_appearances:0,minutes:0,goals:0,assists:0,yellow_cards:0,red_cards:0,player_of_the_match:0}:{})
  })));
 }
 if(displayRows.length){
  const day=s?.gameDate||finalDay;
  wrap.append(node("p",tr("Saison ","Season ")+(s?.season||finalSeason)+" · "+tr("Stand: ","As of: ")+day.split("-").reverse().join("."),"gb-season-meta"));
 }
 if(uncertain)wrap.append(node("p",tr("Die Mannschaftszuordnung im Export weicht von der FM-Kaderübersicht ab. Die bestätigte Gesamtsumme bleibt erhalten; die Aufteilung nach Wettbewerben ist noch nicht bestätigt.","The exported team assignment differs from the FM squad overview. Verified totals are retained; the competition breakdown is not yet confirmed."),"gb-season-meta"));
 const groups=new Map();for(const r of displayRows){if(!groups.has(r.teamId))groups.set(r.teamId,[]);groups.get(r.teamId).push(r);}
 for(const group of [...groups.values()].sort((a,b)=>Number(b[0].firstTeam)-Number(a[0].firstTeam))){
  group.sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind));
  const first=group[0];wrap.append(node("h4",first.firstTeam?tr("1. Mannschaft","First team"):tr("Weitere VfB-Mannschaft","Other VfB team")+" · "+first.teamId,"gb-season-title"));
  const columns=cols.slice();
  const gk=group.some(r=>r.shots_on_target_faced!=null||r.save_percent!=null);
  if(gk)columns.push(c("clean_sheets","Zu null","Clean sheets"),c("goals_allowed","Gegentore","Goals conceded"),c("save_percent","Paraden %","Save %"));
  wrap.append(table(group,columns,s?.season||finalSeason));
  const extended=[c("expected_goals","xG","xG"),c("expected_assists","xA","xA"),c("pass_completion_percent","Passquote","Pass %"),c("tackles_completed","Tacklings","Tackles")].filter(([k])=>group.some(r=>r[k]!=null));
  if(extended.length){const ext=node("details");ext.append(node("summary",tr("Weitere Leistungsdaten","More performance data")),table(group,extended,s?.season||finalSeason,true));wrap.append(ext);}
 }
 if(finalView&&finalPerformance[uid])wrap.append(performanceBlock(finalPerformance[uid]));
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
