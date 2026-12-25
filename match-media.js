(function(root){
"use strict";
const uid=v=>/^\d+$/.test(String(v||""))?String(v):null;
const own=s=>/^(vfb\s*stuttgart(?:\s*1893)?)$/i.test(String(s||"").trim());
const clean=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ß/g,"ss").replace(/[^a-z0-9]/g,"");
let folder=null;const urls=new Map(),pending=new Map(),cropped=new Map();
const logos={torinofc:"torino-logo.png",torino:"torino-logo.png","torino1906":"torino-logo.png",sgsonnenhofgrossaspach:"grossaspach-logo.png",sonnenhofgrossaspach:"grossaspach-logo.png",grossaspach:"grossaspach-logo.png",sgsonnenhofgrossaspachev:"grossaspach-logo.png"};// Verified built-in opponent logos can be indexed by normalized club name.
const clubLogosById={"879225":"Medien/Wappen/879225.png","906":"Medien/Wappen/906.png","121198":"Medien/Wappen/121198.png","917":"Medien/Wappen/917.png","91013387":"Medien/Wappen/91013387.png","912":"Medien/Wappen/912.png","121182":"Medien/Wappen/121182.png","947":"Medien/Wappen/947.png","901":"Medien/Wappen/901.png","1174":"Medien/Wappen/1174.png","121199":"Medien/Wappen/121199.png","920":"Medien/Wappen/920.png","916":"Medien/Wappen/916.png","960":"wappen.png","948":"Medien/Wappen/948.png","944":"Medien/Wappen/944.png","908":"Medien/Wappen/908.png","2238":"Medien/Wappen/2238.png","914":"Medien/Wappen/914.png","8700473":"grossaspach-logo.png","8700474":"grossaspach-logo.png"};
const stadiumPhotosById={"1291":"Medien/Stadien/1291.jpg","8700469":"Medien/Stadien/8700469.jpg","91000175":"Medien/Stadien/91000175.jpg","1286":"Medien/Stadien/1286.jpg","1311":"Medien/Stadien/1311.jpg","43005752":"Medien/Stadien/43005752.jpg","1299":"Medien/Stadien/1299.jpg","8701013":"Medien/Stadien/8701013.jpg","8700726":"Medien/Stadien/8700726.jpg","1339":"Medien/Stadien/1339.jpg","1293":"Medien/Stadien/1293.jpg","1315":"Medien/Stadien/1315.jpg","35015249":"Medien/Stadien/35015249.jpg","91183670":"Medien/Stadien/91183670.jpg","6000017":"Medien/Stadien/6000017.jpg","35014241":"Medien/Stadien/35014241.jpg","6000018":"Medien/Stadien/6000018.jpg","29074561":"Medien/Stadien/29074561.jpg","1347":"Medien/Stadien/1347.jpg","8701015":"Medien/Stadien/8701015.jpg"};
const clubNamesById={"8700473":"SG Sonnenhof Großaspach","960":"VfB Stuttgart","914":"FC Bayern München","916":"1. FC Köln","879225":"TSG 1899 Hoffenheim","906":"Borussia Dortmund","121198":"SC Paderborn 07","947":"Hamburger SV","908":"Borussia Mönchengladbach","901":"Bayer 04 Leverkusen","948":"SV Werder Bremen","920":"FC Schalke 04","912":"Eintracht Frankfurt","121199":"SV 07 Elversberg","121182":"1. FC Union Berlin","944":"SC Freiburg","2238":"FC Augsburg","91013387":"RasenBallsport Leipzig","917":"1.FSV Mainz 05"};
for(const [id,name] of Object.entries(clubNamesById))logos[clean(name)]=clubLogosById[id];
Object.assign(logos,{bayernmunchen:clubLogosById["914"],bayern:clubLogosById["914"],bayernmunich:clubLogosById["914"],rbleipzig:clubLogosById["91013387"],tsghoffenheim:clubLogosById["879225"],hoffenheim:clubLogosById["879225"],bvb:clubLogosById["906"],svelversberg:clubLogosById["121199"]});
// Supplemental crests: JoseArroyave/football-logos, verified club filenames.
for(const [name,file] of Object.entries({"Hertha BSC": "hertha", "Hertha": "hertha", "FC Ingolstadt 04": "ingolstadt", "Ingolstadt 04": "ingolstadt", "VfL Wolfsburg": "wolfsburg", "Wolfsburg": "wolfsburg", "KAA Gent": "gent", "Gent": "gent", "Celtic FC": "celtic", "Celtic": "celtic", "SpVgg Greuther Fürth": "fuerth", "1. FC Heidenheim": "heidenheim", "1. FC Heidenheim 1846": "heidenheim", "Sportklub Puntigamer Sturm Graz": "sturm", "Sturm Graz": "sturm", "Paris Saint-Germain FC": "psg", "Paris Saint-Germain": "psg", "Como 1907": "como", "FC Barcelona": "barcelona", "Villarreal CF": "villarreal", "Manchester United": "manutd", "Sporting CP": "sporting", "Feyenoord Rotterdam": "feyenoord", "SK Slavia Prag": "slavia", "Juventus": "juventus", "Athletic Club": "athletic", "Athletic Bilbao": "athletic"}))logos[clean(name)]="Medien/Wappen/extra/"+file+".svg";
Object.assign(clubLogosById,{"2252":"Medien/Wappen/extra/fuerth.svg","880294":"Medien/Wappen/extra/heidenheim.svg","156":"Medien/Wappen/extra/sturm.svg","868":"Medien/Wappen/extra/psg.svg","1123":"Medien/Wappen/extra/como.svg","1708":"Medien/Wappen/extra/barcelona.svg","1777":"Medien/Wappen/extra/villarreal.svg","680":"Medien/Wappen/extra/manutd.svg","1489":"Medien/Wappen/extra/sporting.svg","1013":"Medien/Wappen/extra/feyenoord.svg","474":"Medien/Wappen/extra/slavia.svg"});
Object.assign(logos,{gladbach:clubLogosById["908"],mainz05:clubLogosById["917"],fckoln:clubLogosById["916"],stuttgart:clubLogosById["960"]});
const stadiums={mhparena:"stadion.jpg",mhparenastuttgart:"stadion.jpg",stadioolimpicograndetorino:"torino-stadium.jpg",olimpicograndetorino:"torino-stadium.jpg"};
root.GB_dateDisplay=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d.split("-").reverse().join("."):String(d||"");
root.GB_mediaFolder=f=>{if(f===folder)return;folder=f;for(const url of urls.values())URL.revokeObjectURL(url);urls.clear();pending.clear();cropped.clear();};
function builtImage(kind,id,name){return kind==="Wappen"?(own(name)?"wappen.png":clubLogosById[uid(id)]||logos[clean(name)]):stadiumPhotosById[uid(id)]||stadiums[clean(name)];}
root.GB_builtinMedia=builtImage;
async function imageUrl(kind,id,name){
 const built=builtImage(kind,id,name);
 if(!uid(id)||!folder)return built||null;
 const key=kind+"/"+id,source=folder;
 if(urls.has(key))return urls.get(key);
 if(pending.has(key))return pending.get(key);
 const promise=(async()=>{try{
  const dir=await (await source.getDirectoryHandle("Medien")).getDirectoryHandle(kind);
  for(const ext of [".png",".jpg",".jpeg",".webp"]){
   try{const file=await (await dir.getFileHandle(uid(id)+ext)).getFile();if(!file.size||file.size>15000000)continue;if(source!==folder)return built||null;const url=URL.createObjectURL(file);urls.set(key,url);return url;}catch{}
  }
 }catch{}return built||null;})();
 pending.set(key,promise);
 try{return await promise;}finally{if(pending.get(key)===promise)pending.delete(key);}
}
// Remove only a solid, edge-connected backdrop. Preserve existing alpha and enclosed artwork.
function stripExterior(p,w,h,protect){
 const count=w*h,corners=[0,w-1,(h-1)*w,count-1];
 // Native transparent artwork needs no background removal.
 for(let i=3;i<p.length;i+=4)if(p[i]<24)return false;
 const distance=(i,j)=>Math.max(Math.abs(p[i*4]-p[j*4]),Math.abs(p[i*4+1]-p[j*4+1]),Math.abs(p[i*4+2]-p[j*4+2]));
 const sample=corners.find(i=>corners.filter(j=>distance(i,j)<=12).length>=3);
 if(sample===undefined)return false;
 const bg=[p[sample*4],p[sample*4+1],p[sample*4+2]];
 const seen=new Uint8Array(count),queue=new Int32Array(count);let head=0,tail=0;
 const enqueue=i=>{
  if(seen[i])return;seen[i]=1;
  if(protect?.(i%w,Math.floor(i/w),w,h))return;
  const j=i*4;
  if(Math.max(Math.abs(p[j]-bg[0]),Math.abs(p[j+1]-bg[1]),Math.abs(p[j+2]-bg[2]))>32)return;
  queue[tail++]=i;
 };
 for(let x=0;x<w;x++){enqueue(x);enqueue((h-1)*w+x);}
 for(let y=0;y<h;y++){enqueue(y*w);enqueue(y*w+w-1);}
 while(head<tail){
  const i=queue[head++],x=i%w,y=Math.floor(i/w);
  if(x>0)enqueue(i-1);if(x+1<w)enqueue(i+1);if(y>0)enqueue(i-w);if(y+1<h)enqueue(i+w);
 }
 // Avoid making a genuinely monochrome or nearly empty file disappear.
 if(!tail||tail>count*.98)return false;
 for(let i=0;i<tail;i++)p[queue[i]*4+3]=0;
 return true;
}
root.GB_stripCrestExterior=stripExterior;
function crestBounds(p,w,h){
 let left=w,right=-1,top=h,bottom=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(p[(y*w+x)*4+3]<24)continue;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 if(right<left||bottom<top)return [0,0,w,h];
 left=Math.max(0,left-1);top=Math.max(0,top-1);right=Math.min(w-1,right+1);bottom=Math.min(h-1,bottom+1);
 return [left,top,right-left+1,bottom-top+1];
}
root.GB_crestBounds=crestBounds;
async function normalizedLogo(src){
 if(cropped.has(src))return cropped.get(src);
 const work=new Promise(resolve=>{
  const img=new Image();
  img.onload=()=>{try{
   const scale=Math.min(1,768/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
   const can=document.createElement("canvas");can.width=w;can.height=h;const ctx=can.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);
   const pixels=ctx.getImageData(0,0,w,h);
   // The supplied Leipzig artwork has open shield sides; retain the white shield body.
   const protect=/Medien\/Wappen\/91013387\.png$/.test(src)?(x,y,w,h)=>{
    const a=x/w,b=y/h;return b>=.245&&b<=.756&&a>=.244&&a<=.756&&(b<=.59||Math.pow((a-.5)/.256,2)+Math.pow((b-.59)/.166,2)<=1);
   }:null;
   const changed=stripExterior(pixels.data,w,h,protect);
   if(changed)ctx.putImageData(pixels,0,0);
   const [x,y,cw,ch]=crestBounds(pixels.data,w,h);
   if(!changed&&x===0&&y===0&&cw===w&&ch===h){resolve(src);return;}
   const out=document.createElement("canvas");out.width=cw;out.height=ch;out.getContext("2d").drawImage(can,x,y,cw,ch,0,0,cw,ch);resolve(out.toDataURL("image/png"));
  }catch{resolve(src);}};
  img.onerror=()=>resolve(src);img.src=src;
 });
 cropped.set(src,work);return work;
}
function insert(container,kind,id,name,css){
 const fallback=container.textContent;
 const generation=Symbol();container._gbImageGeneration=generation;
 imageUrl(kind,id,name).then(async src=>{
  if(!src||container._gbImageGeneration!==generation||!container.isConnected)return;
  if(kind==="Wappen")src=await normalizedLogo(src);
  if(container._gbImageGeneration!==generation||!container.isConnected)return;
  const img=document.createElement("img");img.className=css;img.alt=name||"Stadion";img.loading="lazy";img.decoding="async";img.onerror=async()=>{if(container._gbImageGeneration!==generation)return;const built=builtImage(kind,id,name);if(built&&!img._gbTriedFallback){img._gbTriedFallback=true;const next=kind==="Wappen"?await normalizedLogo(built):built;if(container._gbImageGeneration===generation&&next!==img.getAttribute("src")){img.src=next;return;}}if(container._gbImageGeneration===generation)container.textContent=fallback;};
  img.src=src;container.replaceChildren(img);
 });
}
root.GB_crest=(container,id,name)=>{if(!container.textContent)container.textContent=String(name||"?").split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();insert(container,"Wappen",id,name,"gb-crest");};
root.GB_stadium=(container,id,name)=>insert(container,"Stadien",id,name,"gb-stadium-image");
const knownStadiumNames={"8700469":"WIRmachenDRUCK Arena","8700726":"Allianz Arena","1347":"MHP Arena","35015249":"SNP Arena","35014241":"Home Deluxe Arena","1315":"Volksparkstadion","1291":"BayArena","1311":"VELTINS-Arena","6000017":"URSAPHARM-Arena an der Kaiserlinde","91183670":"Europa-Park Stadion","8701013":"Red Bull Arena","1286":"RheinEnergieSTADION","1293":"Signal Iduna Park","8701015":"ista-Borussia-Park","1339":"Weserstadion","1299":"Deutsche Bank Park","6000018":"Stadion An der Alten Försterei","91000175":"WWK Arena","29074561":"MEWA Arena","43005752":"Stadio Olimpico Grande Torino"};
for(const [id,name] of Object.entries(knownStadiumNames))stadiums[clean(name)]=stadiumPhotosById[id];
const stadiumKey=m=>uid(m?.stadiumUid)?"id:"+m.stadiumUid:"match:"+m?.date+":"+m?.opponent+":"+m?.venue;
function readNames(key){try{const v=JSON.parse(localStorage.getItem(key)||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch{return {}}}
// The screenshots show these actual venues for the given fixtures. Use them to resolve
// the same stadium ID in subsequent fixtures, but never promote a home-ground guess to a confirmed ID.
function screenshotVenue(m){
 if(!m)return "";
 const home=m.home||m.homeTeam||(m.venue==="Auswärts"?m.opponent:m.venue==="Heim"?"VfB Stuttgart":"");
 const away=m.away||m.awayTeam||(m.venue==="Auswärts"?"VfB Stuttgart":m.venue==="Heim"?m.opponent:"");
 if(m.venue==="Neutral"||m.neutral===true||m.is_neutral_venue===true)return "";
 if(m.date==="2026-08-23"&&/^(sg)?(sonnenhof)?grossaspach(ev)?$/.test(clean(home))&&own(away))return "WIRmachenDRUCK Arena";
 if(m.date==="2026-09-04"&&own(home)&&/^(1)?(fc)?koln$/.test(clean(away)))return "MHP Arena";
 if(m.date==="2026-09-12"&&/^(tsg)?(1899)?hoffenheim$/.test(clean(home))&&own(away))return "SNP Arena";
 return "";
}
let fixtureStadiums={};
root.GB_indexFixtureStadiums=data=>{
 const candidates=new Map();
 for(const m of [data?.nextMatch,...Object.values(data?.competitions||{}).flatMap(c=>c.matches||[])]){
  const id=uid(m?.stadiumUid),name=m?.stadiumName||screenshotVenue(m);
  if(!id||!name)continue;const names=candidates.get(id)||new Set();names.add(name);candidates.set(id,names);
 }
 fixtureStadiums=Object.fromEntries([...candidates].filter(([,n])=>n.size===1).map(([id,n])=>[id,[...n][0]]));
};
function stadiumInfo(m){
 const id=uid(m?.stadiumUid);
 const exact=m?.stadiumName||readNames("gb-stadium-names")[stadiumKey(m)]||readNames("gb-stadium-name-imports")[id]||fixtureStadiums[id]||knownStadiumNames[id]||screenshotVenue(m);
 if(exact)return {name:exact,confirmed:true};
 const home=root.GB_homeStadium?.(m)||"";
 return {name:home,confirmed:false};
}
function stadiumName(m){return stadiumInfo(m).name}
root.GB_stadiumName=stadiumName;
root.GB_stadiumInfo=stadiumInfo;
function parseStadiumNames(text){
 const names={};const add=(id,v)=>{if(uid(id)&&typeof v==="string"&&v.trim()&&v.length<=200)names[id]=v.trim();};
 const raw=String(text).replace(/^\uFEFF/,"").trim();
 if(raw.startsWith("{")){
  const obj=JSON.parse(raw);for(const [id,v] of Object.entries(obj))add(id,typeof v==="string"?v:v?.name);
 }else{
  for(const line of raw.split(/\r?\n/)){
   const lnc=line.match(/^\s*"STADIUM_NAME_CHANGE"\s+(\d+)\s+"([^"]+)"/i);
   if(lnc){add(lnc[1],lnc[2]);continue;}
   const csv=line.match(/^\s*(\d+)\s*[;,\t]\s*"?([^";,\t]+)"?\s*$/);
   if(csv)add(csv[1],csv[2]);
  }
 }
 return names;
}
root.GB_parseStadiumNames=parseStadiumNames;
root.GB_importStadiumNames=(text)=>{const names=parseStadiumNames(text);if(!Object.keys(names).length)throw Error("Keine gültigen Stadionnamen mit FM-ID gefunden.");localStorage.setItem("gb-stadium-name-imports",JSON.stringify({...readNames("gb-stadium-name-imports"),...names}));return Object.keys(names).length};
root.GB_allStadiumNames=()=>{const out={...knownStadiumNames,...fixtureStadiums,...readNames("gb-stadium-name-imports")};for(const [k,v] of Object.entries(readNames("gb-stadium-names")))if(k.startsWith("id:")&&uid(k.slice(3)))out[k.slice(3)]=v;return out;};
root.GB_saveStadiumName=(id,name)=>{if(!uid(id)||!name.trim())return false;const names=readNames("gb-stadium-names");names["id:"+id]=name.trim();localStorage.setItem("gb-stadium-names",JSON.stringify(names));return true;};
root.GB_matchMedia=m=>{
 const mark=document.getElementById("opponent-mark"),ownMark=document.getElementById("own-mark"),box=document.getElementById("fixture-stadium"),photo=document.getElementById("fixture-stadium-photo"),name=document.getElementById("fixture-stadium-name");
 if(mark){mark._gbImageGeneration=null;if(m){mark.textContent=m.opponent.split(/\s+/).slice(0,2).map(s=>s[0]||"").join("").toUpperCase();root.GB_crest(mark,m.opponentUid||(m.venue==="Auswärts"?m.homeUid:m.venue==="Heim"?m.awayUid:null),m.opponent);}}
 if(ownMark){ownMark.textContent="VfB";root.GB_crest(ownMark,null,"VfB Stuttgart");}
 const fixture=document.getElementById("match-fixture");
 if(fixture)fixture.classList.toggle("gb-away",!!m&&(m.awayTeam==="VfB Stuttgart"||m.venue==="Auswärts"));
 const oppName=document.getElementById("opponent-name");if(oppName)oppName.textContent=m?.opponent||"Gegner offen";
 const metadata=document.getElementById("fixture-meta");
 if(metadata)metadata.hidden=!m;
 if(m){document.getElementById("fixture-competition").textContent=m.competition;document.getElementById("fixture-date").textContent=root.GB_dateDisplay(m.date);document.getElementById("fixture-venue").textContent=m.venue;}
 const empty=document.getElementById("fixture-label");if(empty)empty.hidden=!!m;
 if(!box)return;box.hidden=!m;photo._gbImageGeneration=null;photo.textContent="";
 if(!m)return;
 const info=stadiumInfo(m),resolved=info.name;
 name.textContent=resolved||"Stadionname noch offen";
 const source=document.getElementById("fixture-stadium-source");if(source){source.hidden=!resolved||info.confirmed;source.textContent="Heimstadion · nicht im FM bestätigt";}
 photo.textContent="Kein Stadionfoto verfügbar";
 root.GB_stadium(photo,m.stadiumUid,info.confirmed||!m.stadiumUid?resolved:"");
 const edit=document.getElementById("fixture-stadium-edit"),input=document.getElementById("stadium-name-input"),save=document.getElementById("stadium-name-save"),dialog=document.getElementById("stadium-name-dialog");
 if(edit){edit.hidden=!!m.stadiumName;edit.textContent=resolved?"Stadionname bearbeiten":"Stadionname ergänzen";edit.onclick=()=>{input.value=resolved;dialog.showModal()};save.onclick=()=>{const v=input.value.trim();if(!v)return;let names={};try{names=JSON.parse(localStorage.getItem("gb-stadium-names")||"{}");names[stadiumKey(m)]=v;localStorage.setItem("gb-stadium-names",JSON.stringify(names))}catch{return;}dialog.close();root.GB_matchMedia(m);if(root.GB_refreshMatchMedia)root.GB_refreshMatchMedia();};}
};
})(typeof window==="undefined"?globalThis:window);

