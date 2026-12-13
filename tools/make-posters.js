/* SPDX-License-Identifier: Apache-2.0 */
// Generează screenshot.png (ro) și screenshot-<cod>.png (1280x800) din tools/i18n/poster-<cod>.json. Folosire: node tools/make-posters.js [cod ...]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=path.join(__dirname,'i18n'),ROOT=path.join(__dirname,'..');
const APP=fs.readFileSync(path.join(__dirname,'poster','app.png')).toString('base64');
const RTL=['ar','ur','fa'];
const CHIPS=['Chitară','Pian','Vioară','Harpă','Saxofon','Tobe','Sitar','Koto','Theremin','Handpan','Kalimba','Ocarina','Oud','Djembe','Trompetă','Orgă','Ukulele','Taiko','Didgeridoo','Nai','Steelpan','Kora','Erhu','Marimba','Acordeon','Flaut','Cobză','Țambal','Cimpoi','Duduk'];
const page=(p,ui,rtl)=>{const chips=CHIPS.map((n,i)=>`<span class="c c${i%4}">${ui[n]||n}</span>`).join('');return `<!doctype html><html dir="${rtl?'rtl':'ltr'}"><meta charset=utf-8><style>
*{box-sizing:border-box;margin:0}body{width:1280px;height:800px;overflow:hidden;font-family:Inter,"Noto Sans","WenQuanYi Zen Hei",FreeSans,Loma,"DejaVu Sans",Arial,sans-serif;color:#f4efe4;background:radial-gradient(900px 600px at 85% 20%,#24433b,#14201d 70%);position:relative}
.l{position:absolute;inset-inline-start:64px;top:64px;width:560px}
.k{text-transform:uppercase;color:#e6a23c;letter-spacing:${rtl?0:'.14em'};font-weight:700;font-size:18px}
h1{font-size:112px;line-height:1.05;margin:14px 0 18px;letter-spacing:-.03em;direction:ltr;text-align:start}h1 b{color:#e6a23c}
p{font-size:30px;line-height:1.3;color:#cfd8d2}
.n{display:flex;gap:26px;margin-top:30px}.n div{font-size:19px;color:#9fb3aa}.n strong{display:block;font-size:54px;color:#fff;line-height:1}
.chips{position:absolute;inset-inline-start:64px;bottom:96px;width:600px;display:flex;flex-wrap:wrap;gap:8px}
.c{font-size:16px;padding:5px 12px;border-radius:99px;border:1px solid #3d5a51;color:#cfd8d2}.c0{background:#e6a23c22;border-color:#e6a23c88}.c2{background:#ffffff0d}
.s{position:absolute;left:660px;top:150px;width:700px;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px #000a;border:6px solid #0b1210;transform:rotate(-2deg)}.s img{display:block;width:700px}
.f{position:absolute;left:64px;bottom:40px;right:64px;display:flex;justify-content:space-between;font-size:22px;color:#9fb3aa}.f b{color:#e6a23c;direction:ltr}
</style><div class=l><div class=k>${p.kicker}</div><h1>Canta<b>Tot</b></h1><p>${p.tagline}</p>
<div class=n><div><strong>90</strong>${p.instruments}</div><div><strong>1000+</strong>${p.lessons}</div><div><strong>0</strong>${p.external}</div></div></div>
<div class=chips>${chips}</div><div class=s><img src="data:image/png;base64,${APP}"></div>
<div class=f><span>${p.footer}</span><b>cantatot.chiuta.ro</b></div></html>`};
(async()=>{const want=process.argv.slice(2);const b=await chromium.launch();
const langs=['ro',...fs.readdirSync(D).filter(f=>/^poster-.+\.json$/.test(f)).map(f=>f.slice(7,-5))].filter(c=>!want.length||want.includes(c));
for(const c of langs){const p=JSON.parse(fs.readFileSync(path.join(D,c==='ro'?'poster-source.json':`poster-${c}.json`),'utf8'));
 let ui={};for(let i=1;i<=4&&c!=='ro';i++){const f=path.join(D,`ui-${c}.${i}.json`);if(fs.existsSync(f))Object.assign(ui,JSON.parse(fs.readFileSync(f,'utf8')));}
 const pg=await b.newPage({viewport:{width:1280,height:800}});await pg.setContent(page(p,ui,RTL.includes(c)));await pg.waitForTimeout(300);
 await pg.screenshot({path:path.join(ROOT,c==='ro'?'screenshot.png':`screenshot-${c}.png`)});await pg.close();}
await b.close();console.log(langs.join(' '));})();
