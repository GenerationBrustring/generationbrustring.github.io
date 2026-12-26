/* Immutable start values, dated import snapshots, and player-specific history. */
(function(root){
  const BASE_DATE="2026-07-06", KEY="generation-brustring-attribute-history-v1";
  const fields=["attributes","personality","positionRatings"];
  function makeTracker(roster,storage,durable){
    const baseline=Object.fromEntries(roster.players.map(p=>[String(p.uid),Object.fromEntries(fields.map(f=>[f,{...p[f]}]))]));
    const playerDates=Object.fromEntries(roster.players.map(p=>[String(p.uid),p.baselineDate||BASE_DATE]));
    const allowed=Object.fromEntries(fields.map(f=>[f,new Set(roster.players.flatMap(p=>Object.keys(p[f]||{})))]));
    let snapshots={},lastPersisted=false;
    const validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d>BASE_DATE;
    const validValue=v=>Number.isInteger(v)&&v>=1&&v<=20;
    function normalize(p,id,partial=false){
      if(!p||typeof p!=="object")throw Error("invalid");
      const out={};
      for(const field of fields){
        const original=baseline[id][field], incoming=p[field];
        if((!incoming||typeof incoming!=="object")&&!partial)throw Error("invalid");
        out[field]={};
        for(const key of new Set([...Object.keys(original),...Object.keys(incoming||{}).filter(k=>allowed[field].has(k))])){
          if(partial&&!Object.hasOwn(incoming||{},key))continue;
          if(!validValue(incoming[key]))throw Error("invalid");
          out[field][key]=incoming[key];
        }
      }
      if(!fields.some(f=>Object.keys(out[f]).length))throw Error("empty");
      return out;
    }
    const merge=(a,b)=>Object.fromEntries(fields.map(f=>[f,{...a?.[f],...b?.[f]}]));
    function parseBackup(d){
      if(d.format!=="generation-brustring-attribute-history-v1"||d.baselineDate!==BASE_DATE||!d.snapshots||typeof d.snapshots!=="object"||Array.isArray(d.snapshots))throw Error("invalid");
      const clean={};
      for(const [date,records] of Object.entries(d.snapshots)){
        if(!validDate(date)||!records||typeof records!=="object"||Array.isArray(records))throw Error("invalid");
        for(const [id,p] of Object.entries(records)){
          if(!Object.hasOwn(baseline,id))continue;
          (clean[date]??={})[id]=normalize(p,id,true);
        }
      }
      return clean;
    }
    try{const raw=storage?.getItem(KEY);if(raw)snapshots=parseBackup(JSON.parse(raw));}catch{}
    const ready=(async()=>{
      if(!durable)return;
      try{
        const saved=await durable.get(KEY);
        if(saved){
          const stored=parseBackup(saved);
          for(const [day,records] of Object.entries(stored))for(const [id,p] of Object.entries(records)){snapshots[day]??={};snapshots[day][id]=merge(snapshots[day][id],p);}
        }
        // Remove the old history key only after a successful durable transaction.
        if(storage?.getItem(KEY)){await durable.set(KEY,backup());storage.removeItem(KEY);lastPersisted=true;}else if(saved)lastPersisted=true;
      }catch(e){console.warn("Attributverlauf: Datenbank noch nicht verfügbar",e);}
    })();
    const dates=()=>Object.keys(snapshots).sort();
    function backup(s=snapshots){return {format:"generation-brustring-attribute-history-v1",baselineDate:BASE_DATE,snapshots:structuredClone(s)}}
    let writeQueue=Promise.resolve();
    function importData(d){const result=writeQueue.then(()=>importBatch(d));writeQueue=result.catch(()=>{});return result;}
    async function importBatch(d){
      await ready;
      let batch={},count=0;
      if(d?.format==="generation-brustring-attribute-history-v1"){
        batch=parseBackup(d);
        count=Object.values(batch).reduce((sum,r)=>sum+Object.keys(r).length,0);
      }else{
        if(!validDate(d?.gameDate))throw Error("date");
        if(!Array.isArray(d.players))throw Error("invalid");
        const records={};
        for(const p of d.players){
          const id=String(p?.uid);
          if(!Object.hasOwn(baseline,id))continue;
          if(Object.hasOwn(records,id))throw Error("invalid");
          records[id]=normalize(p,id,d.partial===true);count++;
        }
        batch[d.gameDate]=records;
      }
      if(!count)throw Error("empty");
      const next=structuredClone(snapshots);
      for(const [day,records] of Object.entries(batch))for(const [id,p] of Object.entries(records)){next[day]??={};next[day][id]=merge(next[day][id],p);}
      if(lastPersisted&&JSON.stringify(next)===JSON.stringify(snapshots))return {count,persisted:true};
      let persisted=true;
      try{
        if(durable){await durable.set(KEY,backup(next));try{storage?.removeItem(KEY)}catch{}}
        else {if(!storage)throw Error();storage.setItem(KEY,JSON.stringify(backup(next)));}
      }catch{persisted=false}
      snapshots=next;lastPersisted=persisted;return {count,persisted};
    }
    function current(uid){
      const id=String(uid),base=baseline[id];
      let latest=base,day=playerDates[id];
      for(const d of dates())if(d>playerDates[id]&&snapshots[d][id]){latest=merge(latest,snapshots[d][id]);day=d}
      return {day,base,latest,baselineDate:playerDates[id]};
    }
    function changes(a,b){
      const out=[];
      for(const field of fields)for(const [key,old] of Object.entries(a[field])){
        const value=b[field][key];if(Number.isInteger(value)&&Number.isInteger(old)&&value!==old)out.push({field,key,old,value,delta:value-old});
      }
      return out;
    }
    function history(uid){
      const id=String(uid);let prev=baseline[id],prevDate=playerDates[id];const result=[];
      for(const day of dates()){
        const observed=snapshots[day][id];if(day<=playerDates[id]||!observed)continue;const next=merge(prev,observed);
        result.push({day,previous:prevDate,changes:changes(prev,next)});prev=next;prevDate=day;
      }
      return result.reverse();
    }
    return {baselineDate:BASE_DATE,ready,importData,backup,current,history,changes,latestDate:()=>dates().at(-1)||BASE_DATE};
  }
  root.GB_createTracker=makeTracker;
})(typeof window==="undefined"?globalThis:window);
