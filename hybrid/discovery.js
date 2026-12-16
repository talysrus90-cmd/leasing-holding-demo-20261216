(function () {
"use strict";
const route = /^\.\/(?:v5-(?:service|comparison)|article|guide)-[a-z-]+\.html$/;
const words = text => (text.normalize("NFKC").toLowerCase().replaceAll("ё", "е").match(/[а-яa-z0-9]+/g) || []);
const nicheTypes = {"energy": 2, "robotics": 2, "medical": 2, "servers": 2, "modular": 6, "used-equipment": 2};
let catalog=[], pending, loaded=false;
function loadCatalog(doc) {
if(loaded)return Promise.resolve(catalog);
if(pending)return pending;
const script=doc.createElement("script");
script.src="./hybrid/catalog-index.js";
let resolve;
const result=pending=new Promise(r=>{resolve=r});
let done=false;
const finish=ok=>{
if(done)return;
done=true;
clearTimeout(timer);
script.onload=script.onerror=null;
if(!ok)script.remove();
pending=undefined;
resolve(catalog);
};
const timer=setTimeout(()=>finish(false),8000);
script.onload=()=>finish(loaded);
script.onerror=()=>finish(false);
try{doc.head.append(script)}catch(_){finish(false)}
return result;
}
function find(corpus,query,only=false){
if(typeof query!=="string"||query.length>80)return [];
const tokens=words(query),terms=[...new Set(tokens)],results=new Map();
if(!terms.length||tokens.length>10)return [];
for(const entry of corpus){
if(!entry)continue;
const {url,title,description}=entry;
if(typeof url!=="string"||typeof title!=="string"||typeof description!=="string"||!route.test(url)||(only&&!/^\.\/(?:v5-service|guide)-/.test(url)))continue;
const tw=words(title),all=[...tw,...words(description)];
if(!terms.every(t=>all.some(w=>w===t||(t.length>=4&&w.startsWith(t)))))continue;
const score=terms.filter(t=>tw.some(w=>w.startsWith(t))).length;
if(!results.has(url)||score>results.get(url).score)results.set(url,{url,title,score});
}
return [...results.values()].sort((a,b)=>b.score-a.score).slice(0,8).map(({url,title})=>({url,title}));
}
function corpus(doc) {
const links = [...doc.querySelectorAll("[data-discovery]")].map(link => ({
url: link.getAttribute("href"),
title: link.querySelector("h3, strong")?.textContent.replace(/\s*↗$/, "") || link.textContent,
description: link.dataset.discovery + " " + link.textContent
}));
return [...links, ...catalog];
}
function mount(doc) {
const input = doc.getElementById("discovery-query");
const list = doc.getElementById("discovery-results");
const status = doc.getElementById("discovery-status");
function render() {
const results = find(corpus(doc), input.value);
list.replaceChildren(...results.map(({ url, title }) => {
const row = doc.createElement("li");
const link = doc.createElement("a");
link.href = url;
link.textContent = title;
row.append(link);
return row;
}));
list.hidden = results.length === 0;
status.textContent = !input.value.trim() ? "" : results.length
? "Найдено: " + results.length
: "Совпадений нет. Попробуйте название имущества или темы.";
}
if (pending) pending.then(render);
input.addEventListener("input", () => {
if (!loaded && !pending && input.value.trim()) loadCatalog(doc).then(render);
render();
});
}
const api={find,corpus,mount,loadCatalog,
nicheType:k=>Object.hasOwn(nicheTypes,k)?nicheTypes[k]:undefined,
acceptCatalog:entries=>{
if(!Array.isArray(entries)||entries.length>1000)return;
catalog = entries;
loaded = true;
} };
if (typeof module === "object") module.exports = api;
else window.HybridDiscovery = api;
})();
