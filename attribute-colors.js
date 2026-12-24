/* One attribute scale for every player profile; 0/missing values stay neutral. */
(function(root){
  "use strict";
  const level=v=>Number.isInteger(v)&&v>=1&&v<=20?(v>=16?"high":v>=10?"mid":"low"):"";
  root.GB_attributeLevel=level;
  if(typeof module!=="undefined"&&module.exports)module.exports=level;
})(typeof window==="undefined"?globalThis:window);
