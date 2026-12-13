/* SPDX-License-Identifier: Apache-2.0 */
// Generează icon-192.png, icon-512.png, icon-maskable-512.png (Playwright). Folosire: node tools/make-icons.js
const {chromium}=require('playwright');const path=require('path');
const svg=(pad)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#14201d"/><g transform="translate(256 256) scale(${pad}) translate(-256 -256)">
<g stroke="#e6a23c" stroke-width="14" stroke-linecap="round"><path d="M96 168H416M96 212H416M96 256H416"/></g><g stroke="#cfd8d2" stroke-width="14" stroke-linecap="round"><path d="M96 300H416M96 344H416M96 388H416"/></g>
<circle cx="190" cy="278" r="34" fill="#e6a23c"/><circle cx="330" cy="190" r="34" fill="#f4efe4"/><path d="M364 190V104" stroke="#f4efe4" stroke-width="14" stroke-linecap="round"/></g></svg>`;
(async()=>{const b=await chromium.launch();
for(const [n,s,pad] of [['icon-192.png',192,.82],['icon-512.png',512,.82],['icon-maskable-512.png',512,.62]]){
const p=await b.newPage({viewport:{width:s,height:s}});await p.setContent('<body style="margin:0">'+svg(pad).replace('width="512" height="512"',`width="${s}" height="${s}"`));
await p.screenshot({path:path.join(__dirname,'..',n)});await p.close();}
await b.close();})();
