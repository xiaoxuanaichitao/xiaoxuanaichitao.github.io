// 由 scripts/sync-notes.mjs 生成
const version='984b5394aabedd0a';
const files=[
  "index.html",
  "manifest.webmanifest",
  "style.css",
  "app.js",
  "assets/THIRD-PARTY.txt",
  "assets/art/peach.webp",
  "assets/art/petal.svg",
  "assets/flower.svg",
  "assets/fonts/allura-latin-400-normal.woff2",
  "assets/fonts/cormorant-garamond-latin-500-italic.woff2",
  "assets/fonts/dm-sans-latin-500-normal.woff2",
  "assets/fonts/licenses/allura.txt",
  "assets/fonts/licenses/cormorant-garamond.txt",
  "assets/fonts/licenses/dm-sans.txt",
  "assets/fonts/licenses/noto-serif-sc.txt",
  "assets/fonts/tao-serif.woff2",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/images/lesson02_gd.png",
  "assets/images/lesson03_fit.png",
  "assets/images/lesson05_nn.png",
  "assets/math/fonts/KaTeX_AMS-Regular.woff2",
  "assets/math/fonts/KaTeX_Caligraphic-Bold.woff2",
  "assets/math/fonts/KaTeX_Caligraphic-Regular.woff2",
  "assets/math/fonts/KaTeX_Fraktur-Bold.woff2",
  "assets/math/fonts/KaTeX_Fraktur-Regular.woff2",
  "assets/math/fonts/KaTeX_Main-Bold.woff2",
  "assets/math/fonts/KaTeX_Main-BoldItalic.woff2",
  "assets/math/fonts/KaTeX_Main-Italic.woff2",
  "assets/math/fonts/KaTeX_Main-Regular.woff2",
  "assets/math/fonts/KaTeX_Math-BoldItalic.woff2",
  "assets/math/fonts/KaTeX_Math-Italic.woff2",
  "assets/math/fonts/KaTeX_SansSerif-Bold.woff2",
  "assets/math/fonts/KaTeX_SansSerif-Italic.woff2",
  "assets/math/fonts/KaTeX_SansSerif-Regular.woff2",
  "assets/math/fonts/KaTeX_Script-Regular.woff2",
  "assets/math/fonts/KaTeX_Size1-Regular.woff2",
  "assets/math/fonts/KaTeX_Size2-Regular.woff2",
  "assets/math/fonts/KaTeX_Size3-Regular.woff2",
  "assets/math/fonts/KaTeX_Size4-Regular.woff2",
  "assets/math/fonts/KaTeX_Typewriter-Regular.woff2",
  "assets/math/katex.min.css",
  "assets/notes-data.js"
];
const prefix = 'tao-notes:' + self.registration.scope + ':';
const key = prefix + version;
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(key);
  await cache.addAll(files.map(path => new Request(new URL(path, self.registration.scope), {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(prefix) && name!==key) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req=event.request;
  if (req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return;
  const url = new URL(req.url);
  if(url.href.split('?')[0]===self.registration.scope) url.pathname+='index.html';
  event.respondWith(caches.open(key).then(cache=>cache.match(url,{ignoreSearch:true})).then(hit=>hit||fetch(req)));
});
