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
