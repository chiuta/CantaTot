/* SPDX-License-Identifier: Apache-2.0 */
// Crawls the app in Romanian and records every string that goes through School.i18n.t (UI literals, names, tab labels, lesson titles).
// Usage: python3 -m http.server 8810 -d src & node tools/harvest-i18n.js http://localhost:8810/ tools/i18n/source.json
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const url=process.argv[2],out=process.argv[3];const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1200,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{localStorage.setItem('scoala.lang','"ro"');localStorage.setItem('scoala.profil',JSON.stringify({nivel:2,minute:30,scop:'piese',instrumente:['chitara','pian'],niveluri:{}}));});
await p.goto(url);await p.waitForTimeout(500);
await p.evaluate(()=>{window.__rec=new Set();School.i18n.record(window.__rec);});
const grab=async()=>p.evaluate(()=>{const a=[...window.__rec];window.__rec.clear();return a});
const all=new Set();const add=async()=>{(await grab()).forEach(s=>all.add(s))};
// home, plan editing mode
await p.evaluate(()=>{location.hash='#acasa'});await p.waitForTimeout(300);await add();
await p.evaluate(()=>{School.store.set('profil.edit',true);location.hash='#x';location.hash='#acasa'});await p.waitForTimeout(300);await add();
await p.evaluate(()=>{School.store.set('profil.edit',false)});
const ids=await p.evaluate(()=>Object.keys(School.instruments));
for(const id of ids){await p.evaluate(i=>{location.hash='#'+i},id);await p.waitForTimeout(150);await add();
 const n=await p.locator('.tabs button').count();
 for(let t=0;t<n;t++){await p.locator('.tabs button').nth(t).click();await p.waitForTimeout(120);await add();
  if(t===0){const m=await p.locator('.lesson-list button').count();for(let k=0;k<m;k++){await p.locator('.lesson-list button').nth(k).click();await p.waitForTimeout(40);await add();}}}
 process.stdout.write(id+' '+all.size+'\n');}
fs.writeFileSync(out,JSON.stringify([...all].sort(),null,0));console.log('total',all.size);await b.close();})();
