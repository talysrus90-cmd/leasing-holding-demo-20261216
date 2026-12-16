"use strict";
// Move the existing controls, not their clones: event bindings and IDs survive.
(()=>{const nav=document.querySelector("header .nav-right"),menu=document.getElementById("mobileMenu");if(!nav||!menu)return;
const controls=[...nav.querySelectorAll("#lkQrOpen,.msg-max,#callbackTrigger,.lk-share-top")];
const slots=controls.map(el=>{const marker=document.createComment("mix-control");el.before(marker);return {el,marker}});
const group=document.createElement("div");group.className="lk-menu-group mix-menu-tools";const title=document.createElement("div");title.className="lk-menu-group-title";title.textContent="Связь и быстрые действия";group.append(title);menu.append(group);
const mq=matchMedia("(max-width:767px)");function sync(){if(mq.matches){for(const x of slots)group.append(x.el);group.hidden=false}else{for(const x of slots)x.marker.after(x.el);group.hidden=true}}mq.addEventListener("change",sync);sync();})();