(()=>{"use strict";
const p=new URLSearchParams(location.search);
if(p.get("cond")!=="new"||p.get("view")!=="category")return;
function init(){
 const store=window.LHMarketplaceStore,root=document.getElementById("v46-marketplace-root");if(!store||!root)return;
 const cat=p.get("cat")||"all",sub=p.get("subcat"),q=p.get("q"),menu=root.querySelector('.lh-condition-categories[data-condition="new"]'),search=root.querySelector(".lh-market-search");
 if(!menu||!search)return;
 const meta=store.getCategoryMeta(cat),choose=!sub&&!q;
 document.body.classList.add("lh-new-flow");document.body.classList.toggle("lh-new-choose",choose);
 const block=document.createElement("section");block.id="lh-new-directory";block.setAttribute("aria-label",cat==="all"?"Категории нового имущества":"Виды имущества");
 const make=(label,url,img)=>{let a=document.createElement("a");a.href=url; if(img){let i=document.createElement("img");i.src=img;i.alt="";i.loading="lazy";a.append(i)}let t=document.createElement("span");t.textContent=label;a.append(t);let b=document.createElement("b");b.textContent="›";b.setAttribute("aria-hidden","true");a.append(b);return a};
 const url=(c,s)=>{let u=new URLSearchParams({cat:c,cond:"new",mode:"model",view:"category"});if(s)u.set("subcat",s);return "/leasing-holding-demo-20261216/marketplace.html?"+u};
 if(choose){
  if(cat==="all"){for(const a of menu.querySelectorAll("a")){let u=new URL(a.href),c=u.searchParams.get("cat"),m=store.getCategoryMeta(c);if(m)block.append(make(m.label,url(c),a.querySelector("img")?.getAttribute("src")));}}
  else if(meta){for(const name of meta.subcategories)block.append(make(name,url(cat,name)));block.append(make("Все варианты",url(cat,"all")));}
  (document.getElementById("lh-search-suggestions")||search).after(block);
 }
 menu.hidden=true;menu.style.setProperty("display","none","important");
 const concealed=[];
 if(choose) for(const node of root.querySelectorAll("#lh-quick-models,#lh-model-selected-actions,#mkt-grid,#mkt-empty,#mkt-status,#lh-market-results-title,#lh-model-more,#lh-stock-pages,.v46-toolbar,.lh-market-filters,.lh-market-category-heading,#mkt-tax-strip,#mkt-cat-context,.lh-stock-switch,#lh-market-reference-note,#lh-market-find")){
  concealed.push([node,node.style.getPropertyValue("display"),node.style.getPropertyPriority("display")]);node.style.setProperty("display","none","important");
 }
 if(sub&&meta){let title=document.getElementById("lh-category-title");if(sub!=="all")title.textContent=sub;
  const back=document.querySelector(".lh-category-back");if(back)back.href=url(cat);
 }
 if(q&&cat==="all"){document.body.classList.remove("lh-condition-directory");}
 const input=document.getElementById("mkt-query"),go=document.getElementById("lh-search-submit"),suggestions=document.getElementById("lh-search-suggestions");
 const run=()=>{let value=input.value.trim();if(!value)return;let u=new URLSearchParams({cat,cond:"new",mode:"model",view:"category",q:value});if(sub)u.set("subcat",sub);location.href="/leasing-holding-demo-20261216/marketplace.html?"+u};
 go?.addEventListener("click",e=>{if(input.value.trim()){e.preventDefault();e.stopImmediatePropagation();run()}},true);
 input?.addEventListener("keydown",e=>{if(e.key==="Enter"&&input.value.trim()){e.preventDefault();e.stopImmediatePropagation();run()}},true);
 suggestions?.addEventListener("click",e=>{if(e.target.closest("button")){document.body.classList.remove("lh-new-choose");block.hidden=true;for(const [node,value,priority] of concealed){if(value)node.style.setProperty("display",value,priority);else node.style.removeProperty("display");}}},true);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();