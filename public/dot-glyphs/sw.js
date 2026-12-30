// Works offline: the newest page when there is a connection, the kept copy when there is not.
// It only looks after /dot-glyphs/, so the rest of the site is untouched.
const KEEP='dot-glyphs-c5b40f67',FILES=['/dot-glyphs/','/dot-glyphs/manifest.webmanifest','/dot-glyphs/icon-180.png','/dot-glyphs/icon-192.png','/fonts/GoogleSansFlex-wght.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(KEEP).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('dot-glyphs-')&&n!==KEEP).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
	if(r.mode==='navigate'){const kept=()=>caches.match('/dot-glyphs/'),net=fetch(r).then(a=>{if(a.ok){const b=a.clone();e.waitUntil(caches.open(KEEP).then(c=>c.put('/dot-glyphs/',b)))}return a});
		const slow=new Promise(ok=>setTimeout(ok,3000)).then(kept).then(a=>a||net);e.respondWith(Promise.race([net,slow]).catch(async()=>await kept()||Response.error()));return}
	if(FILES.includes(u.pathname))e.respondWith(caches.match(r).then(a=>a||fetch(r)))});
