(function(){
"use strict";
const p="portraits/", l="transfer-logos/", w="Medien/Wappen/";
const entry=(name,club,date,fee,photo,logo,max=null,loan=false)=>({name,club,date,fee,photo,logo,max,loan});
const history={
"2028/29":{asOf:"2028-09-01",complete:true,spent:22500000,received:525000,
 arrivals:[
 entry("Arsène Kouassi","FC Lorient","2028-08-19",7000000,p+"home-2728/2000397286.jpg",l+"lorient.png",9500000),
 entry("Philipp Treu","SC Freiburg","2028-09-01",13750000,p+"home-2728/91208079.jpg",w+"944.png"),
 entry("Piet Scobel","Hertha BSC","2028-09-01",2100000,p+"home-2728/2000467716.jpg",l+"hertha.png")],
 departures:[
 entry("Brayann Kenmoe","1. FC Kaiserslautern","2028-07-13",null,p+"home-2728/2000594952.jpg",l+"kaiserslautern.png",null,true),
 entry("Tiago Tomás","Sparta Praha","2028-07-13",null,p+"83261927.jpg",l+"sparta-praha.png",null,true),
 entry("Yannik Keitel","Holstein Kiel","2028-07-16",0,p+"home-2728/91179656.jpg",l+"holstein-kiel.png"),
 entry("Leo Sauer","FC Schalke 04","2028-08-01",null,p+"2000192797.jpg",w+"920.png",null,true),
 entry("Lukas Reich","1. FC Heidenheim","2028-09-01",null,p+"2000180864-2027.webp",l+"heidenheim.png",null,true),
 entry("Chris Führich","Hull City","2028-09-01",null,p+"91178612.jpg",l+"hull-city.png",null,true),
 entry("Noah Darvich","1. FC Kaiserslautern","2028-09-01",null,p+"noah-darvich.jpg",l+"kaiserslautern.png",null,true)]},

"2027/28":{asOf:"2028-02-02",complete:true,spent:22000000,received:26500000,
 arrivals:[
 entry("Marc Casadó","FC Barcelona","2027-07-13",18000000,p+"home-2728/2000058198.jpg",l+"barcelona.png"),
 entry("Daniel Gleiber","1. FSV Mainz 05","2027-08-28",4000000,p+"home-2728/2000197269.jpg",w+"917.png")],
 departures:[
 entry("Vadim Lenz","1. FC Nürnberg","2027-07-01",0,"youth-portraits/2000594962.png",l+"nuernberg.png"),
 entry("Ameen Al-Dakhil","VfL Wolfsburg","2027-07-09",500000,p+"18115004.jpg",l+"wolfsburg.png",600000),
 entry("Atakan Karazor","Girona FC","2027-07-16",3100000,p+"92074021.jpg",l+"girona.png",3400000),
 entry("Deniz Undav","Atlético de Madrid","2027-07-20",12750000,p+"91157307.jpg",l+"atletico.png",15750000),
 entry("Leonidas Stergiou","BSC Young Boys","2027-08-27",null,p+"84154025.jpg",l+"young-boys.png",null,true),
 entry("Dženan Pejčinović","FC Southampton","2027-09-01",null,p+"2000147146.jpg",l+"southampton.png",null,true),
 entry("Newertton","Al-Ahli Saudi FC","2028-01-03",10000000,p+"2000135788-2027.webp",l+"al-ahli.png"),
 entry("Noah Darvich","1. FC Union Berlin","2028-01-10",null,p+"noah-darvich.jpg",w+"121182.png",null,true)]},
"2026/27":{complete:false,arrivals:[
 entry("Newertton","Schachtar Donezk",null,8000000,p+"2000135788-2027.webp",l+"donezk.png"),
 entry("Lukas Reich","SpVgg Greuther Fürth",null,1500000,p+"2000180864-2027.webp",l+"fuerth.png"),
 entry("Adam Markhiev","1. FC Nürnberg","2027-02-01",2600000,p+"33082938-2027.webp",l+"nuernberg.png"),
 entry("Nicolò Tresoldi","Club Brügge","2027-02-01",24000000,p+"2000184216-2027.webp",l+"bruegge.png")],
 departures:[
 {...entry("Jamie Leweling","FC Bayern München",null,32500000,p+"92103754.jpg",w+"914.png"),clause:"release"},
 {...entry("Angelo Stiller","FC Bayern München",null,65000000,p+"91184426.jpg",w+"914.png"),clause:"sellon"}]}}
window.GB_TRANSFER_HISTORY=history;
if(typeof document==="undefined")return;
let season="2028/29", filter="all";
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const t=(de,en)=>document.documentElement.lang==="en"?en:de;
const fmt=n=>n===null?"–":(Math.abs(n)>=1000000?new Intl.NumberFormat(t("de-DE","en-GB"),{maximumFractionDigits:2}).format(n/1000000)+t(" Mio. €","m €"):new Intl.NumberFormat(t("de-DE","en-GB")).format(n)+" €");
const date=d=>d?new Date(d+"T12:00:00").toLocaleDateString(t("de-DE","en-GB"),{day:"2-digit",month:"2-digit",year:"numeric"}):t("Datum offen","Date unknown");
function img(src,cls,alt){const n=el("img",cls);n.src=src;n.alt=alt;n.loading="lazy";n.addEventListener("error",()=>{n.hidden=true},{once:true});return n}
function transferCard(r,incoming){
 const card=el("article","gb-transfer-card");
 card.append(img(r.photo,"gb-transfer-portrait",r.name));
 const info=el("div","gb-transfer-info");
 info.append(el("h3","",r.name));
 const club=el("div","gb-transfer-club");
 club.append(el("span","gb-transfer-direction",incoming?t("Von","From"):t("Zu","To")));
 if(r.logo)club.append(img(r.logo,"gb-transfer-logo",""));
 club.append(el("span","",r.club));info.append(club);
 info.append(el("div","gb-transfer-date",date(r.date)));
 const cost=el("div","gb-transfer-cost");
 cost.append(el("strong",r.loan?"gb-transfer-loan":"",r.loan?t("Leihe","Loan"):r.fee===0?t("Ablösefrei","Free transfer"):fmt(r.fee)));
 if(r.max)cost.append(el("small","",t("Bis ","Up to ")+fmt(r.max)));
 if(r.clause==="release")cost.append(el("small","",t("Ausstiegsklausel","Release clause")));
 if(r.clause==="sellon")cost.append(el("small","","20 % "+t("Weiterverkauf","sell-on")));
 card.append(info,cost);return card
}
function panel(rows,incoming){
 const section=el("section","gb-transfer-panel "+(incoming?"gb-transfer-in":"gb-transfer-out"));
 const h=el("h2","", (incoming?t("Zugänge","Arrivals"):t("Abgänge","Departures"))+" ("+rows.length+")");section.append(h);
 const grid=el("div","gb-transfer-grid");
 const visible=rows.filter(r=>filter==="all"||(filter==="loan"?r.loan:!r.loan));
 for(const r of visible)grid.append(transferCard(r,incoming));
 if(!visible.length)grid.append(el("p","gb-transfer-empty",t("Keine Einträge","No entries")));
 section.append(grid);return section
}
window.GB_renderTransfers=function(){
 const page=document.getElementById("transfers-page"),root=document.getElementById("transfers-content");
 if(!root||page.hidden)return;
 const d=history[season];root.replaceChildren();
 const header=el("div","gb-transfer-header"),titles=el("div");
 titles.append(el("h1","","Transfers"),el("p","gb-transfer-caption",d.asOf?t("Saison ","Season ")+season+" · "+t("Stand: ","As of: ")+date(d.asOf):t("Saison "+season+" · dokumentierte Transfers","Season "+season+" · documented transfers")));
 const controls=el("div","gb-transfer-controls"),label=el("label","",t("Saison","Season")),select=el("select");select.id="gb-transfer-season";label.htmlFor=select.id;
 for(const s of Object.keys(history)){const opt=el("option","",s);opt.value=s;opt.selected=s===season;select.append(opt)}
 select.addEventListener("change",()=>{season=select.value;filter="all";window.GB_renderTransfers();document.getElementById("gb-transfer-season")?.focus()});
 controls.append(label,select);header.append(titles,controls);root.append(header);
 if(d.complete){
 const sum=el("div","gb-transfer-summary");
 for(const [title,amount,cls] of [[t("Ausgaben","Spending"),d.spent,"negative"],[t("Einnahmen","Income"),d.received,"positive"],[t("Transferbilanz","Net balance"),d.received-d.spent,d.received-d.spent<0?"negative":"positive"]]){
 const item=el("div","gb-transfer-stat");item.append(el("span","",title),el("strong",cls,(title===t("Transferbilanz","Net balance")&&amount>0?"+":"")+fmt(amount)));sum.append(item)}
 root.append(sum)
 }else root.append(el("p","gb-transfer-note",t("Die Transferhistorie dieser Saison ist noch nicht vollständig. Deshalb werden keine Gesamtsummen ausgewiesen.","This season’s transfer history is incomplete, so totals are not shown.")));
 const filters=el("div","gb-transfer-filters");filters.setAttribute("aria-label",t("Transfertyp","Transfer type"));
 for(const [key,de,en] of [["all","Alle","All"],["permanent","Festtransfers","Permanent"],["loan","Leihen","Loans"]]){
 const b=el("button","",t(de,en));b.type="button";b.dataset.filter=key;b.setAttribute("aria-pressed",String(key===filter));b.addEventListener("click",()=>{filter=key;window.GB_renderTransfers();root.querySelector('[data-filter="'+key+'"]')?.focus()});filters.append(b)}
 root.append(filters,panel(d.arrivals,true),panel(d.departures,false));
 if(season==="2028/29")root.append(el("p","gb-transfer-note",t("FM-Übersicht: 22,5 Mio. € Ausgaben und 525.000 € Einnahmen. Die angezeigten Einzelablösen ergeben 22,85 Mio. € vor möglichen Boni; die Differenz und die Zuordnung der Einnahmen sind nicht ersichtlich.","FM overview: €22.5m spent and €525,000 received. Listed individual fees total €22.85m before potential bonuses; the discrepancy and income allocation are not shown.")));
 else if(d.complete)root.append(el("p","gb-transfer-note",t("Transferbilanz gemäß FM-Übersicht (26,5 Mio. € Einnahmen). Einzelablösen können durch zusätzliche Klauseln abweichen.","Balance according to the FM overview (€26.5m income). Individual fees may differ due to additional clauses.")));
 if(season==="2027/28"||season==="2028/29")root.append(el("p","gb-transfer-credit",t("Foto Noah Darvich: Getty Images.","Noah Darvich photo: Getty Images.")));
}
})();
