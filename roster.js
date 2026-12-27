(()=>{
const data=GB_ROSTER, youth=GB_YOUTH, mayFirstIds=new Set([83261927,2000594957,2000594952]), firstTeam=[...data.players,...youth].filter(p=>p.squadScope==="first"||(mayFirstIds.has(Number(p.uid))&&p.squadScope!=="loan")), prospects=youth.filter(p=>p.squadScope==="u19"&&p.potentialAbility>=139&&!mayFirstIds.has(Number(p.uid))), loans=[...data.players,...youth].filter(p=>p.squadScope==="loan"), allPlayers=[...data.players,...youth], portraitMap={...(window.GB_PORTRAITS||{}),...GB_YOUTH_PORTRAITS,...(window.GB_HOME_2728_PORTRAITS||{})};
let players=firstTeam,scope="first";
window.GB_rosterSeedDate=data.squadDate;
let storage;try{storage=window.localStorage}catch{}
const tracker=GB_createTracker({...data,players:allPlayers},storage,window.GB_syncStorage);
window.GB_autoRoster={players:allPlayers,latestDate:tracker.latestDate,ready:tracker.ready,importData:async d=>{const r=await tracker.importData(d);window.renderRoster();return r}};
const groups=[["GK","Tor","Goalkeepers"],["DEF","Abwehr","Defenders"],["MID","Mittelfeld","Midfielders"],["ATT","Angriff","Forwards"]];
const pos={GK:["TW","GK"],DL:["LV","LB"],DC:["IV","CB"],DR:["RV","RB"],WBL:["FL (L)","LWB"],WBR:["FL (R)","RWB"],DM:["DM","DM"],ML:["LM","LM"],MC:["ZM","CM"],MR:["RM","RM"],AML:["LA","LW"],AMC:["OM","AM"],AMR:["RA","RW"],ST:["ST","ST"]};
const technical={finishing:"Abschluss",first_touch:"Ballannahme",marking:"Deckung",dribbling:"Dribbling",crossing:"Flanken",heading:"Kopfballtechnik",passing:"Passen",tackling:"Tackling",technique:"Technik",long_shots:"Weitschüsse"};
const mental={aggression:"Aggressivität",anticipation:"Antizipation",work_rate:"Einsatzfreude",decisions:"Entscheidungen",leadership:"Führungsqualitäten",concentration:"Konzentration",flair:"Kreativität",bravery:"Mut",composure:"Nervenstärke",off_the_ball:"Ohne Ball",positioning:"Stellungsspiel",teamwork:"Teamwork",vision:"Übersicht",determination:"Zielstrebigkeit"};
const physical={acceleration:"Antritt",stamina:"Ausdauer",balance:"Balance",agility:"Beweglichkeit",natural_fitness:"Grundfitness",strength:"Kraft",pace:"Schnelligkeit",jumping_reach:"Sprunghöhe"};
const keeper={kicking:"Abschlag",throwing:"Abwurf",first_touch:"Ballannahme",one_on_ones:"Eins gegen Eins",eccentricity:"Exzentrizität",punching:"Fausten (Tendenz)",handling:"Halten",rushing_out:"Herauslaufen (Tendenz)",aerial_reach:"Hohe Bälle",communication:"Kommunikation",passing:"Passen",reflexes:"Reflexe",command_of_area:"Strafraumkontrolle"};
const standards={corners:"Ecken",penalty_taking:"Elfmeter",free_kicks:"Freistöße",long_throws:"Weite Einwürfe"};
const keeperTechnical={penalty_taking:"Elfmeter",free_kicks:"Freistöße",technique:"Technik"};
const hidden={consistency:"Konstanz",dirtiness:"Unsportlichkeit",important_matches:"Wichtige Spiele",injury_proneness:"Verletzungsanfälligkeit",versatility:"Vielseitigkeit",left_foot:"Linker Fuß",right_foot:"Rechter Fuß"};
const personality={adaptability:"Anpassungsfähigkeit",ambition:"Ehrgeiz",loyalty:"Loyalität",pressure:"Druck",professionalism:"Professionalität",sportsmanship:"Sportlichkeit",temperament:"Temperament",controversy:"Kontroversität"};
const en={first_touch:"First touch",free_kicks:"Free kicks",long_shots:"Long shots",long_throws:"Long throws",penalty_taking:"Penalty taking",off_the_ball:"Off the ball",work_rate:"Work rate",jumping_reach:"Jumping reach",natural_fitness:"Natural fitness",aerial_reach:"Aerial reach",command_of_area:"Command of area",one_on_ones:"One on ones",rushing_out:"Rushing out",important_matches:"Important matches",injury_proneness:"Injury proneness",left_foot:"Left foot",right_foot:"Right foot"};
const countries={Deutschland:"Germany",Frankreich:"France",Belgien:"Belgium",Niederlande:"Netherlands",Österreich:"Austria",Schweiz:"Switzerland",Dänemark:"Denmark",Portugal:"Portugal",Slowakei:"Slovakia",Marokko:"Morocco","Bosnien und Herzegowina":"Bosnia and Herzegovina",Kroatien:"Croatia",Finnland:"Finland",Italien:"Italy",Brasilien:"Brazil",Spanien:"Spain"};
const label=(key,de)=>t(de,en[key]||key.replaceAll("_"," ").replace(/^./,s=>s.toUpperCase()));
const el=(tag,cls,content)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(content!==undefined)a.textContent=content;return a};
const append=(parent,...nodes)=>{parent.append(...nodes.filter(Boolean));return parent};
const groupName=g=>{let i=groups.find(a=>a[0]===g);return t(i[1],i[2])};
const position=p=>pos[p]?.[language==="de"?0:1]||p;
const date=s=>!s?"—":new Date(s+"T12:00:00").toLocaleDateString(language==="de"?"de-DE":"en-GB",{day:"2-digit",month:"2-digit",year:"numeric"});
const money=(n,currency=data.currency)=>n==null?"—":new Intl.NumberFormat(language==="de"?"de-DE":"en-GB",{style:"currency",currency,maximumFractionDigits:0}).format(n);
function dataRow(k,v){const r=el("div","data-row");return append(r,el("span","data-label",k),el("strong","",v??"—"))}
function signed(n){return n>0?"+"+n:String(n)}
function deltaLabel(n){return n>0?t("Anstieg","Increase"):t("Rückgang","Decrease")}
function deltaNode(v,base){const n=Number.isInteger(v)&&Number.isInteger(base)?v-base:0;const badge=el("span","attribute-delta"+(n>0?" positive":n<0?" negative":""),n?signed(n):"");if(n)badge.title=deltaLabel(n)+": "+base+" → "+v;return badge}
function appendAttributeRows(sect,dict,attrs,base){for(const [k,de] of Object.entries(dict)){const v=attrs?.[k];const row=el("div","attribute-row");const value=el("strong","fm-attribute-value",v??"—");value.dataset.level=window.GB_attributeLevel(v);append(row,el("span","",label(k,de)),value,deltaNode(v,base?.[k]));sect.append(row)}}
function categories(heading,dict,attrs,base,subheading,subdict){const sect=el("section","attribute-category");sect.append(el("h3","",heading));appendAttributeRows(sect,dict,attrs,base);if(subdict){sect.append(el("h4","attribute-subheading",subheading));appendAttributeRows(sect,subdict,attrs,base);}return sect}
const allLabels={...technical,...standards,...mental,...physical,...keeper,...hidden,...personality};
function changeName(c){return c.field==="positionRatings"?t("Position: ","Position: ")+position(c.key):label(c.key,allLabels[c.key]||c.key)}
function developmentPanel(p,state){
 const panel=el("div","development-panel profile-box"),heading=el("div","development-player-head");
 append(heading,el("h3","",t("ENTWICKLUNG","DEVELOPMENT")),el("span","",date(state.baselineDate||tracker.baselineDate)+" – "+date(state.day)));panel.append(heading);
 const changes=tracker.changes(state.base,state.latest),up=changes.filter(c=>c.delta>0).length,down=changes.filter(c=>c.delta<0).length;
 const summary=el("div","development-summary");append(summary,el("span","positive",up+t(" gestiegen"," increased")),el("span","negative",down+t(" gesunken"," decreased")),el("span","",p.baselineDate?t("Seit erster Erfassung","Since first recorded snapshot"):t("Seit Savebeginn","Since save start")));panel.append(summary);
 const dates=tracker.history(p.uid);
 if(!dates.length){panel.append(el("p","roster-note",t("Startwerte gespeichert. Noch kein späterer Kaderstand importiert.","Baseline saved. No later squad snapshot imported.")));return panel}
 const history=el("details","development-history");history.append(el("summary","",t("Änderungsverlauf","Change history")+" ("+dates.length+")"));
 for(const snap of dates){const day=el("details","development-day");day.append(el("summary","",date(snap.day)+" · "+snap.changes.length+t(" Änderungen"," changes")));if(!snap.changes.length)day.append(el("p","roster-note",t("Keine Änderungen seit dem vorherigen Import.","No changes since the previous import.")));
 for(const c of snap.changes){const line=el("div","development-change");append(line,el("span","",changeName(c)),el("span","",c.old+" → "+c.value),el("strong",c.delta>0?"positive":"negative",signed(c.delta)));day.append(line)}history.append(day)}
 panel.append(history);return panel
}
function detail(title,content){const d=el("details","other-data");append(d,el("summary","",title),content);return d}
const scopePath=()=>scope==="first"?"mannschaft":"mannschaft/"+scope;
function selectPlayer(uid){location.hash=scopePath()+"/"+uid}
let selected=players[0].uid,firstSelected=selected; const openGroups=new Set(["GK"]);
function sidebar(p){
 const pane=$("roster-sidebar"),oldSearch=pane.querySelector("input"),searchValue=oldSearch?.value||"",outerScroll=pane.scrollTop;
 const scrolls=new Map([...pane.querySelectorAll("details[data-group]")].map(d=>[d.dataset.group,d.querySelector(".roster-group-list")?.scrollTop||0]));
 pane.replaceChildren();const searchBox=el("div","roster-search-box"),search=el("input","roster-search-input");
 search.type="search";search.placeholder=t("Spieler suchen …","Find player …");search.setAttribute("aria-label",t("Spieler suchen","Find player"));search.value=searchValue;searchBox.append(search);pane.append(searchBox);
 const dropdown=$("mobile-player");dropdown.replaceChildren();
 for(const [id,de,eng] of groups){
  const roster=players.filter(x=>x.group===id);const d=el("details");d.dataset.group=id;
  const head=el("summary","",t(de,eng).toUpperCase()+" ("+roster.length+")");
  d.open=openGroups.has(id);d.addEventListener("toggle",()=>{if(!search.value.trim()&&d.isConnected){d.open?openGroups.add(id):openGroups.delete(id)}});d.append(head);
  const list=el("div","roster-group-list");list.tabIndex=0;list.setAttribute("aria-label",t(de,eng));d.append(list);
  const optgroup=el("optgroup");optgroup.label=t(de,eng);
  for(const n of roster){const b=el("button",n.uid===p.uid?"active":"");b.type="button";b.setAttribute("aria-current",n.uid===p.uid?"true":"false");append(b,el("span","",n.contract?.squadNumber??"—"),el("span","",n.name));b.addEventListener("click",()=>selectPlayer(n.uid));list.append(b);let op=el("option","",(n.contract?.squadNumber??"—")+"  "+n.name);op.value=n.uid;optgroup.append(op)}
  pane.append(d);dropdown.append(optgroup);
 }
 dropdown.value=p.uid;dropdown.onchange=()=>selectPlayer(dropdown.value);
 const sections=[...pane.querySelectorAll("details")],empty=el("p","roster-search-empty",t("Keine Spieler gefunden.","No players found."));empty.hidden=true;pane.append(empty);
 search.oninput=()=>{const q=search.value.trim().toLocaleLowerCase(language);let count=0;for(const section of sections){let matches=0;section.querySelectorAll("button").forEach(button=>{const show=!q||button.textContent.toLocaleLowerCase(language).includes(q);button.hidden=!show;if(show)matches++;});section.hidden=!matches;if(q&&matches)section.open=true;else if(!q)section.open=openGroups.has(section.dataset.group);count+=matches;}empty.hidden=count!==0;};
 if(searchValue)search.oninput();
 for(const section of sections)section.querySelector(".roster-group-list").scrollTop=scrolls.get(section.dataset.group)||0;pane.scrollTop=outerScroll;
}
function playerAge(p){const day=[tracker.latestDate(),window.GB_homeDate?.(),p.profileDate].filter(Boolean).sort().at(-1);if(!p.dateOfBirth||!day)return p.age??"—";const age=Number(day.slice(0,4))-Number(p.dateOfBirth.slice(0,4))-(day.slice(5)<p.dateOfBirth.slice(5)?1:0);return age>=0?age:"—";}
function profile(p){const state=tracker.current(p.uid),c=p.contract||{},a=state.latest.attributes,main=$("player-main"),pic=$("player-picture");main.replaceChildren();pic.replaceChildren();const phot=portraitMap[p.uid];if(phot){const im=el("img","player-photo");im.src=phot.file;im.alt=p.name;if(phot.ingame)im.classList.add("fm-profile-photo");if(p.academyGroup)im.classList.add("academy-photo");im.addEventListener("error",()=>{im.replaceWith(fallback(p))});pic.append(im);if(phot.provisional){pic.append(el("span","photo-credit",t("Vorläufiges Porträt (ohne FM-Gesichtsvorlage)","Provisional portrait (no FM face reference)")));}else if(phot.kitEdited){pic.append(el("span","photo-credit",t("Porträt · Trikot digital angepasst","Portrait · kit digitally adapted")));}else if(phot.ingame){pic.append(el("span","photo-credit",t("FM27-Profilbild","FM27 profile photo")));}else if(!phot.generated&&phot.source){const credit=el("a","photo-credit",(t("Foto: ","Photo: ")+(phot.credit||(phot.source.includes("gettyimages")?"Getty Images":"Get Football News Germany"))));credit.href=phot.source;credit.target="_blank";credit.rel="noopener noreferrer";pic.append(credit);}if(phot.note&&phot.note!=="Offizielles VfB-Porträt")pic.append(el("p","roster-note",language==="de"?phot.note:phot.credit==="DFB"?"Earlier national team portrait":phot.credit==="Bundesliga"?"RB Leipzig kit":"Match photo, not a portrait"))}else pic.append(fallback(p));
const box=el("div","profile-box");box.append(el("h2","player-name",p.name));const sub=el("div","player-sub");append(sub,el("span","number",c.squadNumber??"—"),el("span","separator","/"),el("span","",p.positions.map(position).join(", ")),el("span","separator","/"),el("span","",playerAge(p)+" "+t("Jahre","years")));box.append(sub);
const facts=el("div","profile-data");const foot=p.preferredFoot==="Links"?t("Links","Left"):p.preferredFoot==="Rechts"?t("Rechts","Right"):a.left_foot==null||a.right_foot==null?"—":a.left_foot===a.right_foot?t("Beidfüßig","Both"):a.left_foot>a.right_foot?t("Links","Left"):t("Rechts","Right");
for(const [k,v] of [[t("Nationalität","Nationality"),language==="de"?p.nationality:(countries[p.nationality]||p.nationality)],[t("Geburtsdatum","Date of birth"),date(p.dateOfBirth)],[t("Größe","Height"),p.heightCm==null?"—":p.heightCm+" cm"],[t("Vertrag bis","Contract until"),date(c.expires)],[t("Starker Fuß","Preferred foot"),foot],[t("Jahresgehalt","Annual salary"),money(c.annualWage??(c.wagePerWeek==null?null:c.wagePerWeek*52),c.currency||data.currency)],[t("Im Verein seit","Joined"),date(c.joined)],[t("Nationalspiele","International caps"),p.international?.caps??"—"]])facts.append(dataRow(k,v));if(p.transfer){facts.append(dataRow(t("Vorheriger Verein","Previous club"),p.transfer.previousClub),dataRow(t("Ablöse","Transfer fee"),money(p.transfer.fee,p.transfer.currency)));}
if(c.squadStatusName&&p.profileDate)facts.append(dataRow(t("Kaderstatus","Squad status"),c.squadStatusName));
if(p.loan){facts.append(dataRow(t("Leihverein","Loan club"),p.club),dataRow(t("Leihe bis","Loan until"),date(p.loan.until)));}
if(p.personalityLabel)facts.append(dataRow(t("Persönlichkeit","Personality"),p.personalityLabel));
if(p.profileDate)facts.append(dataRow(t("Profilstand","Profile as of"),date(p.profileDate)));
box.append(facts);if(p.name==="Dennis Seimen")box.append(el("p","roster-note",t("Stammkeeper","First-choice goalkeeper")));main.append(box,developmentPanel(p,state));
const attrs=el("div","attributes-box"),isKeeper=p.group==="GK",baseAttrs=state.base.attributes;
append(attrs,
 isKeeper?categories(t("Torhüter","Goalkeeping"),keeper,a,baseAttrs):categories(t("Technisch","Technical"),technical,a,baseAttrs,t("Standards","Set pieces"),standards),
 categories(t("Mental","Mental"),mental,a,baseAttrs),
 isKeeper?categories(t("Athletik","Physical"),physical,a,baseAttrs,t("Technik","Technical"),keeperTechnical):categories(t("Athletik","Physical"),physical,a,baseAttrs));
main.append(attrs);
if(p.traits?.length){const traitBox=el("section","profile-box");traitBox.append(el("h3","",t("SPIELEREIGENSCHAFTEN","PLAYER TRAITS")));const list=el("ul","player-traits");for(const trait of language==="en"?(p.traitsEn||p.traits):p.traits)list.append(el("li","",trait));traitBox.append(list);main.append(traitBox);}
const positions=el("section");const pg=el("div","position-grid");for(const [k,v] of Object.entries(state.latest.positionRatings)){const item=el("div","pos-pill "+(v>=18?"natural":v>=13?"good":""));append(item,el("strong","",position(k)),el("span","",v),deltaNode(v,state.base.positionRatings[k]));pg.append(item)}positions.append(pg);main.append(detail(t("Positionseignung","Position ratings"),positions));
const extras=el("div","attributes-box"),displayed=isKeeper?{...keeper,...keeperTechnical}:{...technical,...standards},remaining=Object.fromEntries(Object.entries(isKeeper?{...technical,...standards}:keeper).filter(([k])=>!Object.hasOwn(displayed,k)));append(extras,categories(isKeeper?t("Feldspieler-Technik","Outfield technical"):t("Torhüter","Goalkeeping"),remaining,a,state.base.attributes),categories(t("Weitere Attribute","Other attributes"),hidden,a,state.base.attributes),categories(t("Persönlichkeit","Personality"),personality,state.latest.personality,state.base.personality));main.append(detail(t("Weitere Attribute & Persönlichkeit","Other attributes & personality"),extras));
const stats=el("p","stats-empty",t("Noch keine Saisonstatistiken aus dem Spielstand importiert.","No season statistics imported from the save yet."));main.append(detail(t("Saisonstatistiken","Season statistics"),stats));
}
function fallback(p){const wrap=el("div","player-photo portrait-fallback");const im=el("img");im.src="wappen.png";im.alt="VfB Stuttgart";append(wrap,im,el("span","",p.contract?.squadNumber??"—"),el("span","",t("Porträt noch nicht verfügbar","Portrait not yet available")));return wrap}
function route(){
 let hash=location.hash.slice(1);
 // Retain imported academy records for AutoSync and intake imports, but retire
 // the old academy view (including old bookmarks).
 if(hash==="nachwuchs"||hash.startsWith("nachwuchs/")){history.replaceState(null,"","#youth-intake");hash="youth-intake";}
 const isTeam=hash==="mannschaft"||hash.startsWith("mannschaft/");
 const isIntake=hash==="youth-intake"||hash.startsWith("youth-intake/"),isIntakeProfile=isIntake&&hash.startsWith("youth-intake/");
 const isTransfers=hash==="transfers"||hash.startsWith("transfers/");
 const isTrophies=hash==="trophaeen";
 const isStory=hash==="stories"||hash.startsWith("stories/");
 const isComp=hash==="wettbewerbe"||hash.startsWith("wettbewerbe/");
 const parts=hash.split("/"),nextScope=["u19","loan"].includes(parts[1])?parts[1]:"first",wanted=Number(parts[nextScope==="first"?1:2]);
 $("home-page").hidden=isTeam||isComp||isStory||isIntake||isTransfers||isTrophies; $("trophies-page").hidden=!isTrophies; $("transfers-page").hidden=!isTransfers; $("intake-page").hidden=!isIntake||isIntakeProfile; $("intake-profile-page").hidden=!isIntakeProfile; $("stories-page").hidden=!isStory; $("competitions-page").hidden=!isComp;$("roster-page").hidden=!isTeam;
 document.querySelectorAll(".nav [aria-current]").forEach(x=>x.removeAttribute("aria-current"));
 document.querySelector('.nav [data-page="'+(isTeam?"team":isIntake?"intake":isComp?"competitions":isStory?"stories":isTransfers?"transfers":isTrophies?"trophies":"home")+'"]').setAttribute("aria-current","page");
 if(isTeam){if(scope!==nextScope){$("roster-sidebar").replaceChildren();openGroups.clear();}
 scope=nextScope;players=scope==="u19"?prospects:scope==="loan"?loans:firstTeam;
 const p=players.find(x=>x.uid===wanted)||players.find(x=>x.uid===firstSelected)||players[0];selected=p?.uid;if(scope==="first")firstSelected=selected;if(p)openGroups.add(p.group);window.renderRoster();}
 else render();
 // Deep links have their own focus/scroll handler; ordinary page changes start at the top.
 if(!isComp||!["tabelle","spiel"].includes(hash.split("/")[2]))window.scrollTo(0,0);
}
window.renderRoster=()=>{
 if($("roster-page").hidden)return;
 const p=players.find(x=>x.uid===selected)||players[0],title=$("roster-title");
 title.dataset.de=scope==="u19"?"U19 · TALENTE":scope==="loan"?"LEIHSPIELER":"1. MANNSCHAFT";title.dataset.en=scope==="u19"?"U19 · PROSPECTS":scope==="loan"?"ON LOAN":"FIRST TEAM";
 title.textContent=title.dataset[language];
 $("save-status").textContent="FM27 · "+t("Attributstand: ","Attributes as of: ")+date(tracker.latestDate());
 $("roster-date").textContent=t("Kaderstand: ","Squad as of: ")+date(data.squadDate)+(data.transferDate?" · "+t("Transfers: ","Transfers: ")+date(data.transferDate):"")+" · "+players.length+" "+t("Spieler","players")+" · "+t("Attribute: ","Attributes: ")+date(tracker.latestDate());
 const tabs=$("roster-scope");tabs.replaceChildren();
 for(const [id,de,en,list] of [["first","1. Mannschaft","First team",firstTeam],["u19","U19-Talente","U19 prospects",prospects],["loan","Verliehen","On loan",loans]]){const link=el("a","secondary",t(de,en)+" ("+list.length+")");link.href="#mannschaft"+(id==="first"?"":"/"+id);if(id===scope)link.setAttribute("aria-current","page");tabs.append(link)}
 if(!p){$("roster-sidebar").replaceChildren();$("player-picture").replaceChildren();$("player-main").replaceChildren(el("p","roster-note",t("Keine Spieler.","No players.")));return;}
 sidebar(p);profile(p)
};
const file=$("development-file"),status=$("development-status");
$("development-import").onclick=()=>file.click();
$("development-export").onclick=()=>download(tracker.backup(),"generation-brustring-attributverlauf.json");
file.onchange=async()=>{if(!file.files[0])return;status.hidden=false;try{const result=await tracker.importData(JSON.parse(await file.files[0].text()));status.textContent=t("Import erfolgreich: ","Import successful: ")+result.count+t(" Spielerstände."," player snapshots.")+(result.persisted?"":t(" Lokale Speicherung fehlgeschlagen – bitte Verlauf sichern."," Local storage failed – please back up history."));status.classList.remove("negative");window.renderRoster()}catch(e){status.classList.add("negative");status.textContent=e.message==="date"?t("Bitte einen FM-Export mit Ingame-Datum nach dem 06.07.2026 wählen.","Select an FM export dated after 6 July 2026."):e.message==="empty"?t("Keine passenden Spielerprofile gefunden.","No matching player profiles found."):t("Ungültiger oder unvollständiger FM-Export. Bitte die ursprüngliche Exportstruktur verwenden.","Invalid or incomplete FM export. Use the original export format.")}finally{file.value=""}};
window.addEventListener("hashchange",route);route();tracker.ready.then(()=>window.renderRoster());
})();

