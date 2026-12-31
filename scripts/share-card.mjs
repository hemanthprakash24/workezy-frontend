// Run with Playwright installed from the repository root.
import { chromium } from 'playwright';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const asset = name=>new URL('../public/'+name, import.meta.url);
const brand=readFileSync(asset('workezzy-logo.png')).toString('base64');
const browser=await chromium.launch();
try {
 const page=await browser.newPage({viewport:{width:1200,height:630}});
 await page.setContent(`<style>
 body{margin:0;background:radial-gradient(ellipse at 90% 0,#362970,transparent 60%),#0a1027;color:white;font:26px "Segoe UI",sans-serif;padding:62px 70px}
 header,section{display:flex;align-items:center;justify-content:space-between}header{color:#cdc9fb}
 img{width:272px;height:94px;object-fit:contain;background:white;border-radius:18px}
 h1{font-size:72px;line-height:1.06;letter-spacing:-3px;margin:57px 0 68px}
 article{width:31%;padding-top:20px;font-size:24px;border-top:6px solid var(--color);color:#d6ddf6}
 strong{display:block;color:white;font-size:38px;margin-bottom:4px}
 </style><header><img src="data:image/png;base64,${brand}">www.workezzy.co.in</header>
 <h1>AI for hiring, management<br>and cybersecurity</h1>
 <section><article style="--color:#57e6ca"><strong>HireSmart</strong>Intelligent Hiring OS</article>
 <article style="--color:#afa1ff"><strong>AI Boardroom</strong>Business management</article>
 <article style="--color:#ffc765"><strong>Cyber THaD</strong>Digital safety</article></section>`);
 await page.screenshot({path:fileURLToPath(asset('workezzy-social.png'))});
} finally {await browser.close()}
