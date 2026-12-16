"use strict";
(()=>{
const $=id=>document.getElementById(id),api=window.LHUnifiedSearch;
if(!api)return;
api.mount({form:"de-intake-form",submit:"de-req-submit",status:"de-req-status",consentText:"unified-consent",consent:"de-req-consent-search",build:()=>({
 contact:{name:$("unified-name").value.trim(),phone:$("de-req-contact").value.trim()},
 items:[{...api.category($("unified-type").value),description:$("de-req-asset").value.trim()}],
 funding:$("de-req-consent-finance").checked?"lease":"unknown"
})});
})();