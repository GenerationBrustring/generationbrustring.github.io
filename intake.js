(function(root){
"use strict";
const FORMAT="generation-brustring-youth-intake-v1", KEY="youth-intake-v1";
const season=n=>Number.isInteger(+n)&&+n>=1900&&+n<=9998?String(+n)+"/"+String((+n+1)%100).padStart(2,"0"):"";
const validSeason=s=>typeof s==="string"&&/^\d{4}\/\d{2}$/.test(s)&&season(s.slice(0,4))===s;
const date=(v)=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v?v:"";
const str=(v,max=4000)=>typeof v==="string"?v.trim().slice(0,max):"";
const labels={corners:"Ecken",crossing:"Flanken",dribbling:"Dribbling",finishing:"Abschluss",first_touch:"Ballannahme",free_kicks:"Freistöße",heading:"Kopfballtechnik",long_shots:"Weitschüsse",long_throws:"Weite Einwürfe",marking:"Deckung",passing:"Passen",penalty_taking:"Elfmeter",tackling:"Tackling",technique:"Technik",aggression:"Aggressivität",anticipation:"Antizipation",bravery:"Mut",composure:"Nervenstärke",concentration:"Konzentration",decisions:"Entscheidungen",determination:"Zielstrebigkeit",flair:"Kreativität",leadership:"Führungsqualitäten",off_the_ball:"Ohne Ball",positioning:"Stellungsspiel",teamwork:"Teamwork",vision:"Übersicht",work_rate:"Einsatzfreude",acceleration:"Antritt",agility:"Beweglichkeit",balance:"Balance",jumping_reach:"Sprunghöhe",natural_fitness:"Grundfitness",pace:"Schnelligkeit",stamina:"Ausdauer",strength:"Kraft",aerial_reach:"Hohe Bälle",command_of_area:"Strafraumkontrolle",communication:"Kommunikation",eccentricity:"Exzentrizität",handling:"Halten",kicking:"Abschlag",one_on_ones:"Eins gegen Eins",reflexes:"Reflexe",rushing_out:"Herauslaufen (Tendenz)",punching:"Fausten (Tendenz)",throwing:"Abwurf"};
const fieldTechnical=["finishing","first_touch","marking","dribbling","crossing","heading","passing","tackling","technique","long_shots"];
const standardKeys=["corners","penalty_taking","free_kicks","long_throws"];
const mentalKeys=["aggression","anticipation","work_rate","decisions","leadership","concentration","flair","bravery","composure","off_the_ball","positioning","teamwork","vision","determination"];
const physicalKeys=["acceleration","stamina","balance","agility","natural_fitness","strength","pace","jumping_reach"];
const keeperKeys=["kicking","throwing","first_touch","one_on_ones","eccentricity","punching","handling","rushing_out","aerial_reach","communication","passing","reflexes","command_of_area"];
const keeperTechnicalKeys=["penalty_taking","free_kicks","technique"];
const attributeGroups=(attrs,isKeeper=false)=>{
 const main=isKeeper?[["Torhüter","Goalkeeping",keeperKeys],["Mental","Mental",mentalKeys],["Athletik","Physical",physicalKeys.concat(keeperTechnicalKeys),keeperTechnicalKeys,"Technik","Technical"]]:[["Technisch","Technical",fieldTechnical.concat(standardKeys),standardKeys,"Standards","Set pieces"],["Mental","Mental",mentalKeys],["Athletik","Physical",physicalKeys]];
 const used=new Set(main.flatMap(g=>g[2]));
 main.push([isKeeper?"Weitere Feldspielerattribute":"Torhüter",isKeeper?"Other outfield attributes":"Goalkeeping",(isKeeper?fieldTechnical.concat(standardKeys):keeperKeys).filter(k=>!used.has(k))]);
 return main.map(([de,en,keys,subkeys,subde,suben])=>({de,en,subkeys,subde,suben,rows:keys.filter(k=>Number.isInteger(attrs?.[k])&&attrs[k]>=1&&attrs[k]<=20).map(k=>[k,attrs[k]])})).filter(g=>g.rows.length);
};
const attributeLevel=root.GB_attributeLevel;
const flagNames={at:"AT",aut:"AT","österreich":"AT",austria:"AT",de:"DE",ger:"DE",deu:"DE",deutschland:"DE",germany:"DE",tr:"TR",tur:"TR","türkei":"TR",turkey:"TR","türkiye":"TR",bg:"BG",bul:"BG",bgr:"BG",bulgarien:"BG",bulgaria:"BG"};
const countryFlag=n=>flagNames[String(n||"").trim().toLowerCase()]||"";
const portraitCountries={"2002117470":"TR","2002117474":"BG","2002117475":"AT","2002117477":"DE","2002117478":"DE"};
const flagForPortrait=(p,photo)=>{const code=countryFlag(p.nationality);return code&&portraitCountries[p.uid]===code&&photo?.generated&&photo.file===("youth-portraits/"+p.uid+".webp")?code:"";};
const flagPortraitPath=(p,photo)=>flagForPortrait(p,photo)?"intake-portraits/"+p.uid+".webp":"";
const statuses={open:["Offen","Undecided"],watch:["Beobachten","Monitor"],signed:["Verpflichtet","Signed"],declined:["Nicht verpflichtet","Declined"]};
const id=()=>root.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const blank=s=>({season:s,date:"",preview:"",report:"",players:[]});
const validAttributes=a=>Object.fromEntries(Object.keys(labels).filter(k=>Number.isInteger(a?.[k])&&a[k]>=1&&a[k]<=20).map(k=>[k,a[k]]));
const player=p=>{
 if(!p||!str(p.name,150))throw Error("Spielername fehlt / Missing player name");
 const attrs={};for(const k of Object.keys(labels)){const n=p.attributes?.[k];if(Number.isInteger(n)&&n>=1&&n<=20)attrs[k]=n;}
 return {id:str(p.id,100)||id(),uid:/^\d+$/.test(String(p.uid??""))?String(p.uid):"",name:str(p.name,150),birth:date(p.birth||p.dateOfBirth),age:Number.isInteger(p.age)&&p.age>=0&&p.age<=60?p.age:null,position:str(p.position||(Array.isArray(p.positions)?p.positions.join(", "):p.positions),150),nationality:str(p.nationality,150),rating:str(p.rating,100),status:Object.hasOwn(statuses,p.status)?p.status:"open",notes:str(p.notes),attributes:attrs,...(date(p.attributeDate)?{attributeDate:date(p.attributeDate)}:{}),...(date(p.attributeBaselineDate)?{attributeBaselineDate:date(p.attributeBaselineDate),attributeBaseline:validAttributes(p.attributeBaseline)}:{})};
};
const same=(a,b)=>a.id===b.id||!!a.uid&&a.uid===b.uid||(!a.uid||!b.uid)&&a.name.toLowerCase()===b.name.toLowerCase()&&(!a.birth||!b.birth||a.birth===b.birth);
function clean(d){
 if(d?.format!==FORMAT||!Array.isArray(d.years)||!d.years.length)throw Error("Ungültiges Intake-Archiv / Invalid intake archive");
 const years=[],seen=new Set();
 for(const y of d.years){if(!validSeason(y?.season)||seen.has(y.season)||!Array.isArray(y.players))throw Error("Ungültiger oder doppelter Jahrgang / Invalid or duplicate year");seen.add(y.season);const players=[];for(const p of y.players){const n=player(p);if(players.some(x=>same(x,n)))throw Error("Doppelte Spieler / Duplicate players");players.push(n);}years.push({...blank(y.season),date:date(y.date),preview:str(y.preview),report:str(y.report),players});}
 return {format:FORMAT,appliedSeeds:Array.isArray(d.appliedSeeds)?d.appliedSeeds.filter(x=>typeof x==="string"):[],years:years.sort((a,b)=>b.season.localeCompare(a.season))};
}
function merge(a,b){const out=clean(a),incoming=clean(b);out.appliedSeeds=[...new Set([...out.appliedSeeds,...incoming.appliedSeeds])];for(const y of incoming.years){let old=out.years.find(x=>x.season===y.season);if(!old){out.years.push(y);continue;}for(const k of ["date","preview","report"])if(!old[k])old[k]=y[k];for(const p of y.players)if(!old.players.some(x=>same(x,p)))old.players.push(p);}return clean(out);}
function applyAttributeUpdates(archive,updates=[]){
 const out=clean(archive);
 for(const u of updates){
  if(!u?.id||out.appliedSeeds.includes(u.id)||!validSeason(u.season)||!date(u.date)||!date(u.baselineDate))continue;
  const y=out.years.find(x=>x.season===u.season);if(!y)continue;
  for(const entry of u.players||[]){
   const p=y.players.find(x=>x.uid===String(entry.uid));if(!p||p.attributeDate&&p.attributeDate>=u.date)continue;
   const attrs=validAttributes(entry.attributes),baseline=validAttributes(entry.baseline);
   if(Object.keys(attrs).length!==36||Object.keys(baseline).length!==36)throw Error("Invalid intake attribute update");
   p.attributes={...p.attributes,...attrs};p.attributeDate=u.date;p.attributeBaselineDate=u.baselineDate;p.attributeBaseline=baseline;
  }
  out.appliedSeeds.push(u.id);
 }
 return clean(out);
}
function attributeChanges(p){
 const rows=Object.entries(p.attributeBaseline||{}).filter(([k,v])=>Number.isInteger(p.attributes?.[k])).map(([k,v])=>[k,p.attributes[k]-v]);
 return {up:rows.filter(([,v])=>v>0).length,down:rows.filter(([,v])=>v<0).length,total:rows.length};
}
function candidates(d,roster=[]){const arr=Array.isArray(d)?d:d?.players;if(!Array.isArray(arr))throw Error("Keine Spielerliste / No player list");const refs=new Map(roster.map(p=>[String(p.uid),p]));const result=[];for(const p of arr){if(!p||typeof p!=="object")continue;const ref=refs.get(String(p.uid));const src={...ref,...p,name:p.name||ref?.name};if(!str(src.name))continue;const n=player({...src,id:undefined,birth:src.dateOfBirth||src.birth,rating:"",status:"open",notes:""});if(!result.some(x=>same(x,n)))result.push(n);}return result.sort((a,b)=>(a.age??99)-(b.age??99)||a.name.localeCompare(b.name));}
const profileHash=(year,p)=>"#youth-intake/"+encodeURIComponent(year)+"/"+encodeURIComponent(p.id);
function profileTarget(archive,hash){
 const parts=String(hash).replace(/^#/,"").split("/");
 if(parts.length!==3||parts[0]!=="youth-intake")return null;
 try{const y=archive.years.find(x=>x.season===decodeURIComponent(parts[1]));const p=y?.players.find(x=>x.id===decodeURIComponent(parts[2]));return p?{year:y,player:p}:null;}catch{return null;}
}
function profileGroup(position){
 const raw=String(position||"").trim().toUpperCase(),first=raw.split(/[,;\/]/)[0].trim();
 if(/^(TW|GK|TORWART)$/.test(first))return "GK";
 if(/^(IV|LV|RV|RFV|LFV|CB|LB|RB|LWB|RWB|DC|DL|DR|WBL|WBR|V(?:\b|\s|\())/.test(first))return "DEF";
 if(/^(ST|STZ|CF|STÜRMER)(?:\b|\s|\()/.test(first))return "ATT";
 return first?"MID":"OTHER";
}
function profileFacts(p){
 const firstLine=p.notes.split("\n")[0]||"",height=firstLine.match(/\b(\d{3})\s*cm\b/i),contract=firstLine.match(/Vertrag bis (\d{2}\.\d{2}\.\d{4})/i);
 const foot=firstLine.match(/(?:rechter Fuß|linker Fuß) sehr stark/i);
 return {height:height?height[1]+" cm":"",contract:contract?contract[1]:"",foot:foot?foot[0].toLowerCase().startsWith("rechter")?"right":"left":""};
}
// Keep original scouting notes intact in storage: classify the confirmed report
// sentences for presentation, and preserve any custom text as an assessment.
const scoutSections=[
 ["strengths","Stärken","Strengths"],
 ["development","Entwicklungsbedarf","Development priorities"],
 ["role","Spielerprofil & Perspektive","Player profile & outlook"],
 ["watch","Zu beobachten","Monitor"],
 ["assessment","Einschätzung","Assessment"]
];
function scoutingReport(p){
 const raw=String(p.notes||"").trim();
 const lines=raw.split("\n"),first=lines[0]||"";
 const header=/^\d{3}\s*cm\s*·\s*([^·]+)\s*·\s*((?:rechter|linker) Fuß[^·]+)\s*·\s*Vertrag bis \d{2}\.\d{2}\.\d{4}\.$/i.exec(first);
 const details=header?{personality:header[1].trim(),feet:header[2].trim()}:null;
 const body=(header?lines.slice(1).join("\n"):raw).trim();
 const segments=body.split(/(?<=[.!?])\s+|;\s*|\n+/).map(x=>x.trim()).filter(Boolean);
 const result={strengths:[],development:[],role:[],watch:[],assessment:[]};
 for(const value of segments){
  let key="assessment";
  if(/^(Beweglicher, mutiger|Ausgewogenes Profil|Größe, Deckung|Herausragende Basis|Starker Zweikämpfer)/i.test(value))key="strengths";
  else if(/^(Entwicklungsschwerpunkt:|Ballannahme, Antizipation|Kraft, Kopfballtechnik|zunächst Kraft|Antritt, Schnelligkeit)/i.test(value))key="development";
  else if(/^(Als klassischer|Kann langfristig|Als defensiver|nicht als offensiven)/i.test(value))key="role";
  else if(/^Verletzungsanfälligkeit/i.test(value))key="watch";
  else {const named=/^(Stärken|Entwicklungsbedarf|Entwicklungsschwerpunkte?|Perspektive|Empfehlung|Zu beobachten|Einschätzung):\s*/i.exec(value);if(named){const label=named[1].toLowerCase();key=label==="stärken"?"strengths":label.startsWith("entwicklungs")?"development":label==="perspektive"||label==="empfehlung"?"role":label==="zu beobachten"?"watch":"assessment";}}
  const item=value.replace(/^(Entwicklungsschwerpunkt:|Stärken:|Entwicklungsbedarf:|Entwicklungsschwerpunkte?:|Perspektive:|Empfehlung:|Zu beobachten:|Einschätzung:)\s*/i,"");if(item)result[key].push(item.charAt(0).toUpperCase()+item.slice(1));
 }
 return {details,sections:scoutSections.map(([key,de,en])=>({key,de,en,items:result[key]})).filter(x=>x.items.length)};
}
root.GB_intakeCore={FORMAT,season,blank,clean,merge,player,same,candidates,attributeGroups,attributeLevel,countryFlag,flagForPortrait,flagPortraitPath,profileHash,profileTarget,profileGroup,profileFacts,scoutingReport,applyAttributeUpdates,attributeChanges};
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id), t=(de,en)=>document.documentElement.lang==="en"?en:de;
const node=(tag,text,cls)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(text,fn,cls="secondary")=>{const e=node("button",text,cls);e.type="button";e.onclick=fn;return e;};
let data={format:FORMAT,years:[blank("2026/27")]},selected="2026/27",ready=false,busy=false,mode="",handler=null;
const current=()=>data.years.find(y=>y.season===selected)||data.years[0];
function status(msg,error=false){$("intake-status").textContent=msg;$("intake-status").dataset.error=String(error);}
const fmt=v=>v?new Date(v+"T12:00:00").toLocaleDateString(t("de-DE","en-GB")):"";
const profileGroups=[["GK","Tor","Goalkeepers"],["DEF","Abwehr","Defenders"],["MID","Mittelfeld","Midfielders"],["ATT","Angriff","Forwards"],["OTHER","Weitere","Other"]];
function openAttributes(p){location.hash=profileHash(current().season,p);}
function renderProfile(){
 const main=$("intake-profile-main"),pic=$("intake-profile-picture"),sidebar=$("intake-profile-sidebar"),select=$("intake-profile-select");
 main.replaceChildren();pic.replaceChildren();sidebar.replaceChildren();select.replaceChildren();
 const target=profileTarget(data,location.hash);
 if(!target){const box=node("div",null,"profile-box");box.append(node("p",ready?t("Dieses Talent wurde nicht gefunden.","This prospect was not found."):t("Spielerprofile werden geladen …","Loading player profiles …")));main.append(box);return;}
 const y=target.year,p=target.player;selected=y.season;
 $("intake-profile-date").textContent=t("Jahrgang ","Intake ")+y.season+" · "+y.players.length+" "+t("Spieler","players");
 for(const [key,de,en] of profileGroups){
  const members=y.players.filter(x=>profileGroup(x.position)===key);if(!members.length)continue;
  const section=node("details"),header=node("summary",t(de,en).toUpperCase()+" ("+members.length+")");section.open=members.some(x=>x.id===p.id);section.append(header);
  const optgroup=node("optgroup");optgroup.label=t(de,en);
  for(const a of members){const b=btn("",()=>{location.hash=profileHash(y.season,a);},a.id===p.id?"active":"");b.setAttribute("aria-current",String(a.id===p.id));b.append(node("span","—"),node("span",a.name));section.append(b);const opt=node("option",a.name);opt.value=a.id;optgroup.append(opt);}
  select.append(optgroup);sidebar.append(section);
 }
 select.value=p.id;select.onchange=()=>{const a=y.players.find(x=>x.id===select.value);if(a)location.hash=profileHash(y.season,a);};
 const photo=root.GB_PORTRAITS?.[p.uid];
 const fallback=()=>{const e=node("div",null,"player-photo portrait-fallback");const crest=node("img");crest.src="wappen.png";crest.alt="VfB Stuttgart";e.append(crest,node("span",t("Porträt noch nicht verfügbar","Portrait not yet available")));return e;};
 if(photo?.file){const im=node("img",null,"player-photo intake-detail-photo");im.alt=p.name;const enhanced=flagPortraitPath(p,photo);im.addEventListener("error",()=>{if(enhanced&&im.getAttribute("src")===enhanced)im.src=photo.file;else im.replaceWith(fallback());});im.src=enhanced||photo.file;pic.append(im);}
 else pic.append(fallback());
 const box=node("div",null,"profile-box");box.append(node("h2",p.name,"player-name"));
 const sub=node("div",null,"player-sub");
 sub.append(node("span",p.position||"—"),node("span","/","separator"),node("span",p.age==null?"—":p.age+" "+t("Jahre","years")));
 box.append(sub);
 const facts=node("div",null,"profile-data"),f=profileFacts(p),scout=scoutingReport(p),rows=[
  [t("Nationalität","Nationality"),p.nationality],[t("Geburtsdatum","Date of birth"),fmt(p.birth)],[t("Größe","Height"),f.height],[t("Vertrag bis","Contract until"),f.contract],[t("Starker Fuß","Preferred foot"),f.foot==="right"?t("Rechts","Right"):f.foot==="left"?t("Links","Left"):""],[t("Einschätzung","Assessment"),p.rating],[t("Status","Status"),t(...statuses[p.status])],[t("Jahrgang","Intake"),y.season]];
 if(scout.details)rows.push([t("Persönlichkeit","Personality"),scout.details.personality],[t("Fußstärken","Foot strengths"),scout.details.feet]);
 for(const [label,value] of rows){const row=node("div",null,"data-row");row.append(node("span",label,"data-label"),node("strong",value||"—"));facts.append(row);}
 box.append(facts);const actions=node("div",null,"intake-detail-actions"),edit=btn(t("Bearbeiten","Edit"),()=>editPlayer(p));edit.dataset.editorOnly="";edit.disabled=!ready||busy;if(scout.sections.length)actions.append(btn(t("Scoutingbericht","Scouting report"),()=> $("intake-scout-report")?.scrollIntoView({block:"start",behavior:"smooth"})));actions.append(edit);box.append(actions);main.append(box);
 const development=node("div",null,"development-panel profile-box"),devHead=node("div",null,"development-player-head");devHead.append(node("h3",t("ENTWICKLUNG","DEVELOPMENT")));if(p.attributeDate&&p.attributeBaselineDate){const changes=attributeChanges(p);devHead.append(node("span",fmt(p.attributeBaselineDate)+" – "+fmt(p.attributeDate)));const summary=node("p",null,"roster-note");summary.append(node("span",changes.up+" "+t("gestiegen","improved"),"attribute-delta positive"),document.createTextNode(" · "),node("span",changes.down+" "+t("gesunken","declined"),"attribute-delta negative"),document.createTextNode(" · "+t("Seit Aufnahme","Since intake")));development.append(devHead,summary);}else{if(y.date)devHead.append(node("span",fmt(y.date)));development.append(devHead,node("p",t("Noch keine Vergleichswerte vorhanden.","No comparison data available."),"roster-note"));}main.append(development);
 const attrs=node("div",null,"attributes-box"),groups=attributeGroups(p.attributes,profileGroup(p.position)==="GK");
 if(groups.length){for(const g of groups){const section=node("section",null,"attribute-category");section.append(node("h3",t(g.de,g.en)));let subheading=false;for(const [k,v] of g.rows){if(!subheading&&g.subkeys?.includes(k)){section.append(node("h4",t(g.subde,g.suben),"attribute-subheading"));subheading=true;}const row=node("div",null,"attribute-row"),value=node("strong",v,"fm-attribute-value");value.dataset.level=attributeLevel(v);const name=k.replaceAll("_"," ").replace(/^./,s=>s.toUpperCase());const baseline=p.attributeBaseline?.[k],delta=Number.isInteger(baseline)?v-baseline:0,indicator=node("span",delta?(delta>0?"+":"")+delta:"","attribute-delta"+(delta>0?" positive":delta<0?" negative":""));if(delta)indicator.title=baseline+" → "+v;row.append(node("span",t(labels[k],name)),value,indicator);section.append(row);}attrs.append(section);}main.append(attrs);}
 else{const empty=node("div",null,"profile-box");empty.append(node("p",t("Noch keine Attribute importiert.","No attributes imported yet."),"roster-note"));main.append(empty);}
 if(scout.sections.length){
  const detail=node("section",null,"profile-box intake-detail-notes"),layout=node("div",null,"intake-scout-grid");
  detail.id="intake-scout-report";detail.append(node("h3",t("SCOUTINGBERICHT","SCOUTING REPORT")));if(p.attributeBaselineDate)detail.append(node("p",t("Ursprüngliche Einschätzung · ","Original assessment · ")+fmt(p.attributeBaselineDate),"roster-note"));
  const icons={strengths:"✓",development:"↑",role:"◎",watch:"!",assessment:"•"};
  for(const g of scout.sections){const section=node("section",null,"intake-scout-section");section.dataset.kind=g.key;const heading=node("h4"),icon=node("span",icons[g.key],"intake-scout-icon");icon.setAttribute("aria-hidden","true");heading.append(icon,node("span",t(g.de,g.en)));section.append(heading);const ul=node("ul");for(const item of g.items)ul.append(node("li",item));section.append(ul);layout.append(section);}
  detail.append(layout);main.append(detail);
 }
}
function render(){
 if(!$("intake-profile-page").hidden){renderProfile();return;}
 if($("intake-page").hidden)return;
 const y=current();selected=y.season;$("intake-years").replaceChildren();
 for(const row of data.years){const b=btn("",()=>{selected=row.season;render();},"intake-year");b.setAttribute("aria-pressed",String(row.season===selected));b.append(node("strong",row.season),node("small",String(row.players.length)));$("intake-years").append(b);}
 $("intake-season").textContent=y.season;$("intake-date-display").textContent=y.date?fmt(y.date):t("Intake-Datum noch nicht erfasst","Intake date not recorded");
 $("intake-total").textContent=y.players.length;$("intake-signed").textContent=y.players.filter(p=>p.status==="signed").length;
 const report=$("intake-report");report.replaceChildren();
 for(const [key,de,en] of [["preview","Youth-Intake-Vorschau","Intake preview"],["report","Bericht zum Jahrgang","Intake report"]]){const e=node("div",null,"intake-report-block");e.append(node("h3",t(de,en)),node("p",y[key]||t("Noch nicht erfasst.","Not recorded yet."),y[key]?"":"intake-muted"));report.append(e);}
 const list=$("intake-player-list");list.replaceChildren();
 if(!y.players.length){const e=node("div",null,"intake-empty");e.append(node("h3",t("Noch keine Talente erfasst","No prospects recorded")),node("p",t("Sobald der Jahrgang im FM vorgestellt wurde, kannst du die Spieler hier hinzufügen.","Once the FM intake has arrived, add its prospects here.")));list.append(e);}
 for(const p of y.players){
  const card=node("article",null,"intake-card"),head=node("div",null,"intake-card-head"),title=node("div");const link=node("a",p.name,"intake-name-link");link.href=profileHash(y.season,p);const name=node("h3");name.append(link);title.append(name,node("p",p.position||t("Position offen","Position unknown")));const initials=()=>node("div",p.name.split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase(),"intake-monogram");
  const photo=root.GB_PORTRAITS?.[p.uid];
  if(photo?.file){const frame=node("a",null,"intake-portrait-frame"),img=node("img",null,"intake-portrait");frame.href=profileHash(y.season,p);frame.setAttribute("aria-label",t("Profil öffnen: ","Open profile: ")+p.name);const enhanced=flagPortraitPath(p,photo);img.alt=p.name;img.loading="lazy";img.addEventListener("error",()=>{if(enhanced&&img.getAttribute("src")===enhanced){img.src=photo.file;return;}frame.remove();head.prepend(initials());});img.src=enhanced||photo.file;frame.append(img);card.append(frame);head.append(title);}
  else head.append(initials(),title);card.append(head);
  const body=node("div",null,"intake-card-body"),meta=node("div",null,"intake-card-meta");
  const pf=profileFacts(p),footLabel=pf.foot==="right"?t("Rechts","Right"):pf.foot==="left"?t("Links","Left"):"";
  for(const [label,value] of [[t("Nationalität","Nationality"),p.nationality],[t("Alter (Export)","Age (export)"),p.age==null?"":p.age+" "+t("Jahre","years")],[t("Geburtsdatum","Date of birth"),fmt(p.birth)],[t("Größe","Height"),pf.height],[t("Starker Fuß","Preferred foot"),footLabel],[t("Vertrag bis","Contract until"),pf.contract]]){
   const k=node("div",null,"intake-meta-cell");k.append(node("small",label),node("strong",value||"—"));meta.append(k);
  }
  const chip=node("span",null,"intake-chip");chip.dataset.state=p.status;if(p.status==="signed"){const mark=node("span","✓","intake-status-symbol");mark.setAttribute("aria-hidden","true");chip.append(mark);}chip.append(node("span",t(...statuses[p.status])));
  body.append(chip,meta);
  const rating=node("div",null,"intake-rating"),star=node("span","★","intake-rating-symbol");star.setAttribute("aria-hidden","true");const ratingText=node("div");ratingText.append(node("small",t("Scout-Einschätzung","Scout assessment")),node("strong",p.rating||"—"));rating.append(star,ratingText);body.append(rating);
  body.append(btn(t("Spielerprofil öffnen","Open player profile"),()=>openAttributes(p),"secondary intake-profile-button"));
  const foot=node("div",null,"intake-card-footer");foot.dataset.editorOnly="";const edit=btn(t("Bearbeiten","Edit"),()=>editPlayer(p)),del=btn(t("Entfernen","Remove"),()=>{if(confirm(t("Talent aus diesem Jahrgang entfernen?","Remove prospect from this intake?")))void update(d=>{const a=d.years.find(a=>a.season===y.season);a.players=a.players.filter(x=>x.id!==p.id);}).catch(e=>status(e.message,true));});edit.disabled=del.disabled=!ready||busy;foot.append(edit,del);body.append(foot);card.append(body);list.append(card);
 }
 for(const name of ["add-season","edit-report","import-players","add-player","backup","restore"])$("intake-"+name).disabled=!ready||busy;
}
root.GB_renderIntake=render;
async function update(fn){if(!ready||busy)throw Error(t("Archiv gerade nicht verfügbar.","Archive not available."));busy=true;render();try{const next=structuredClone(data);fn(next);const validated=clean(next);await root.GB_syncStorage.set(KEY,validated);data=validated;status(t("Archiv gespeichert.","Archive saved."));}finally{busy=false;render();}}
function field(label,name,value="",kind="text",options=null){const e=node("label",null,"intake-field");e.append(node("span",label));const f=node(kind==="textarea"?"textarea":kind==="select"?"select":"input");f.name=name;if(kind==="select"){for(const [v,l] of options){const o=node("option",l);o.value=v;f.append(o);}}else if(kind!=="textarea")f.type=kind;f.value=value??"";e.append(f);$("intake-fields").append(e);return f;}
function dialog(title,build,action){if(!ready||busy)return;handler=action;$("intake-dialog-title").textContent=title;$("intake-fields").replaceChildren();$("intake-form-error").textContent="";build();$("intake-dialog").showModal();}
function editPlayer(p){const y=current().season;dialog(p?t("Talent bearbeiten","Edit prospect"):t("Talent hinzufügen","Add prospect"),()=>{field(t("Name","Name"),"name",p?.name).required=true;field(t("Position(en)","Position(s)"),"position",p?.position);field(t("Geburtsdatum","Birth date"),"birth",p?.birth,"date");field(t("Alter beim Export (optional)","Age at export (optional)"),"age",p?.age,"number").min=0;field(t("Nationalität","Nationality"),"nationality",p?.nationality);field(t("Scout-Einschätzung (optional)","Scout assessment (optional)"),"rating",p?.rating);field("Status","status",p?.status||"open","select",Object.entries(statuses).map(([v,l])=>[v,t(...l)]));field(t("Notizen","Notes"),"notes",p?.notes,"textarea");},async f=>{const a=player({...p,...f,age:f.age===""?null:Number(f.age)});await update(d=>{const row=d.years.find(x=>x.season===y);if(row.players.some(x=>x.id!==p?.id&&same(x,a)))throw Error(t("Dieses Talent ist schon erfasst.","Prospect already recorded."));if(p)row.players=row.players.map(x=>x.id===p.id?a:x);else row.players.push(a);});});}
$("intake-add-player").onclick=()=>editPlayer();
$("intake-add-season").onclick=()=>dialog(t("Neuer Jahrgang","New intake year"),()=>{const f=field(t("Startjahr (z. B. 2027 für 2027/28)","Starting year (e.g. 2027 for 2027/28)"),"year",Number(data.years[0].season.slice(0,4))+1,"number");f.min=1900;f.max=9998;f.required=true;},async f=>{const s=season(f.year);if(!s)throw Error(t("Ungültiges Jahr.","Invalid year."));await update(d=>{if(d.years.some(y=>y.season===s))throw Error(t("Jahrgang existiert bereits.","Year already exists."));d.years.push(blank(s));});selected=s;render();});
$("intake-edit-report").onclick=()=>{const y=current();dialog(t("Jahrgangsbericht bearbeiten","Edit intake report"),()=>{field(t("Intake-Datum","Intake date"),"date",y.date,"date");field(t("Vorschau","Preview"),"preview",y.preview,"textarea");field(t("Jahrgangsbericht","Intake report"),"report",y.report,"textarea");},async f=>update(d=>Object.assign(d.years.find(x=>x.season===y.season),f)));};
$("intake-form").onsubmit=async e=>{e.preventDefault();if(busy)return;const f=Object.fromEntries(new FormData(e.target));$("intake-submit").disabled=true;$("intake-form-error").textContent="";try{await handler(f);$("intake-dialog").close();}catch(e){$("intake-form-error").textContent=e.message;}finally{$("intake-submit").disabled=false;}};
for(const id of ["intake-cancel","intake-cancel-bottom"])$(id).onclick=()=>{if(!busy)$("intake-dialog").close()};
$("intake-dialog").addEventListener("cancel",e=>{if(busy)e.preventDefault()});
$("intake-backup").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})),a=node("a");a.href=url;a.download="GenerationBrustring-YouthIntake.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
$("intake-restore").onclick=()=>{mode="archive";$("intake-file").click();};
$("intake-import-players").onclick=()=>{mode="players";$("intake-file").click();};
$("intake-file").onchange=async e=>{const file=e.target.files[0];e.target.value="";if(!file)return;try{const d=JSON.parse(await file.text());if(mode==="archive"){const backup=clean(d);if(!confirm(t("Archiv ergänzen? Bestehende Einträge bleiben erhalten.","Merge archive? Existing records will be preserved.")))return;await update(x=>Object.assign(x,merge(x,backup)));return;}
 const y=current(),raw=candidates(d,root.GB_autoRoster?.players||[]),items=raw.filter(p=>!y.players.some(x=>same(x,p)));if(!items.length)throw Error(t("Keine neuen Spieler mit Namen gefunden.","No new named players found."));
 const chosen=new Set();dialog(t("Intake-Spieler auswählen","Select intake prospects"),()=>{const info=node("p",t("Nur bestätigte Intake-Spieler auswählen. Der Import ist eine Momentaufnahme der Daten.","Select only confirmed intake prospects. This import is a snapshot."),"intake-muted");$("intake-fields").append(info);const q=field(t("Spieler suchen","Search players"),"search");const list=node("div",null,"intake-picker");$("intake-fields").append(list);function draw(){list.replaceChildren();for(const p of items.filter(p=>p.name.toLowerCase().includes(q.value.toLowerCase()))){const row=node("label",null,"intake-pick-row"),c=node("input");c.type="checkbox";c.checked=chosen.has(p.id);c.onchange=()=>c.checked?chosen.add(p.id):chosen.delete(p.id);row.append(c,node("span",p.name),node("small",[p.age??"",p.position].filter(x=>x!=="").join(" · ")));list.append(row);}}q.oninput=draw;draw();},async()=>{if(!chosen.size)throw Error(t("Bitte mindestens ein Talent auswählen.","Select at least one prospect."));await update(d=>{let row=d.years.find(x=>x.season===y.season);for(const p of items.filter(p=>chosen.has(p.id)))if(!row.players.some(x=>same(x,p)))row.players.push(p);});});
 }catch(e){status(e.message,true);}};
(async()=>{try{const saved=await root.GB_syncStorage.get(KEY);if(saved)data=clean(saved);const seed=root.GB_intakeSeed;let enriched=data;if(seed&&!seed.appliedSeeds.every(id=>data.appliedSeeds?.includes(id)))enriched=merge(enriched,seed);const updates=root.GB_intakeAttributeUpdates||[];if(updates.some(u=>!enriched.appliedSeeds?.includes(u.id)))enriched=applyAttributeUpdates(enriched,updates);if(enriched!==data){await root.GB_syncStorage.set(KEY,enriched);data=enriched;}selected=data.years[0].season;ready=true;}catch(e){status(t("Archiv konnte nicht geladen werden. Bitte Seite neu laden.","Could not load archive. Please reload."),true);}render();})();
})(typeof window==="undefined"?globalThis:window);
