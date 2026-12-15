/* Shared helpers, icons, browser-only storage, and accessible overlays. */
(() => {
  'use strict';
  const $ = (q, base = document) => base.querySelector(q);
  const $$ = (q, base = document) => Array.from(base.querySelectorAll(q));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const url = value => {
    try {
      const u = new URL(value);
      return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password ? u.href : '';
    } catch { return ''; }
  };
  const file = path => window.TAO_FILES?.[path] || path;
  const pad = n => String(n).padStart(2,'0');
  const clock = t => pad(Math.floor(Math.max(0,t)/60))+':'+pad(Math.floor(Math.max(0,t)%60));
  const date = (stamp = Date.now()) => {
    const d = new Date(stamp);
    return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  };
  const clamp = (v,min,max) => Math.min(max,Math.max(min,Number(v) || 0));
  const uid = () => 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
  const pick = list => list[Math.floor(Math.random()*list.length)];
  const paths = {
    search:'<circle cx="10.4" cy="10.4" r="7.2"/><path d="m15.8 15.8 5 5"/>',
    menu:'<path d="M3 8h18M3 16h18"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    left:'<path d="M20 12H4m7 7-7-7 7-7"/>',
    right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    prev:'<path d="m15 5-7 7 7 7"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    heart:'<path d="M20.4 5.3A5.6 5.6 0 0 0 12 6.4a5.6 5.6 0 0 0-8.4-1.1C.8 8 2.1 12 4.4 14.5L12 21l7.6-6.5C22 12 23.1 8 20.4 5.3Z"/>',
    star:'<path d="m12 2 3.1 6.4 7 .9-5.1 4.9 1.3 6.9-6.3-3.3-6.3 3.3L7 14.2l-5.1-4.9 7-.9Z"/>',
    save:'<path d="M5 21V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17l-7-4-7 4Z"/>',
    share:'<path d="M12 15V2m-4 4 4-4 4 4M6 9H4a1 1 0 0 0-1 1v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a1 1 0 0 0-1-1h-2"/>',
    link:'<path d="m10.5 13.5 3-3M9 7l3.2-3.2a5.6 5.6 0 0 1 8 8L17 15m-2 2-3.2 3.2a5.6 5.6 0 0 1-8-8L7 9"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h2"/>',
    zoom:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5M7 10h6m-3-3v6"/>',
    minusZoom:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5M7 10h6"/>',
    expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    shrink:'<path d="M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',
    minus:'<path d="M4 12h16"/>',
    down:'<path d="m5 9 7 7 7-7"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    wall:'<rect x="3" y="3" width="7" height="10" rx="1"/><rect x="14" y="3" width="7" height="6" rx="1"/><rect x="3" y="17" width="7" height="4" rx="1"/><rect x="14" y="13" width="7" height="8" rx="1"/>',
    list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
    info:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11v5m0-9v.6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    moon:'<path d="M20.8 14A9.1 9.1 0 0 1 10 3.2 9.1 9.1 0 1 0 20.8 14Z"/>',
    play:'<path fill="currentColor" stroke-width="1" d="M6 3.5q0-1 1-.5l14 8.3q1 .7 0 1.3L7 21q-1 .5-1-.5Z"/>',
    pause:'<path stroke-width="3.4" d="M8 4v16m8-16v16"/>',
    forward:'<path d="M19 5v14" stroke-width="2.2"/><path d="M4 5.2 15 12 4 18.8Z" fill="currentColor"/>',
    back:'<path d="M5 5v14" stroke-width="2.2"/><path d="M20 5.2 9 12l11 6.8Z" fill="currentColor"/>',
    repeat:'<path d="M17 2.5 20.5 6 17 9.5M20 6H8a5 5 0 0 0-5 5m4 10.5L3.5 18 7 14.5M4 18h12a5 5 0 0 0 5-5"/>',
    once:'<path d="M17 2.5 20.5 6 17 9.5M20 6H8a5 5 0 0 0-5 5m4 10.5L3.5 18 7 14.5M4 18h12a5 5 0 0 0 5-5M11 10l1.5-1v6"/>',
    shuffle:'<path d="M3 5h2c5 0 8 14 13 14h3m-3-3 3 3-3 3M3 19h2c2 0 3-2 5-4m4-6c1-2 3-4 5-4h2m-3-3 3 3-3 3"/>',
    volume:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m-5 0 5-5"/>',
    music:'<path d="M9 17V6l11-3v12M9 10l11-3"/><ellipse cx="6" cy="17.6" rx="3.1" ry="2.7"/><ellipse cx="17" cy="15.5" rx="3.1" ry="2.7"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    timer:'<circle cx="12" cy="13" r="8.5"/><path d="M9 1.5h6M12 2v2m5.8 3L20 4.8m-8 3v5.5"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    reset:'<path d="M3 9a9 9 0 1 1 .7 8M3 3v6h6"/>',
    image:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><circle cx="8" cy="9.5" r="2"/><path d="m21 15-5-4-8 9"/>',
    pen:'<path d="m4 16-1 5 5-1 13-13-4-4ZM14 6l4 4"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
    mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    settings:'<path d="M3 6h10m4 0h4M3 12h4m4 0h10M3 18h10m4 0h4"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
    book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
    leaf:'<path d="M20 3C11 5 1 5 4 16c12 8 16-4 16-13ZM3 21l12-12"/>',
    random:'<path d="M12 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 2v5m-2.5-2.5h5M5 16v5m-2.5-2.5h5"/>',
    type:'<path d="M3 19 9 4l6 15M5 14h8M16 11q5-2 5 2v6m0-5q-6-1-5 3 0 3 5 1"/>',
    rain:'<path d="M5 15a4 4 0 0 1 0-8 6 6 0 0 1 11.7 0 4.1 4.1 0 1 1 2.3 8M9 14l-3 6m8-6-3 6m8-3-2 4"/>',
    waves:'<path d="M2 6q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 18q2.5-3 5 0t5 0 5 0 5 0"/>',
    desk:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-9 0v9M6 14h3m6 0h3"/>',
    pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    folder:'<path d="M2 7a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/>'
  };
  function icon(name,extra='') {
    return `<svg class="icon ${extra}" viewBox="0 0 24 24" focusable="false" aria-hidden="true">${paths[name] || '<use href="#'+name+'"/>'}</svg>`;
  }
  function button(act, name, label, attrs = '', extra = '') {
    return `<button type="button" class="bare ${extra}" data-act="${act}" title="${esc(label)}" aria-label="${esc(label)}" ${attrs}>${icon(name)}</button>`;
  }
  function external(href,title,cls='inline-link') {
    const target = url(href);
    return target ? `<a class="${cls}" href="${esc(target)}" target="_blank" rel="noopener noreferrer">${esc(title)}${icon('arrow-up-right','external')}</a>` : esc(title);
  }
  const pageHeading = (title, en, tools='', desc='') => `<div class="page-heading">
    <div><h1>${esc(title)}</h1><em lang="en">${esc(en)}</em></div>
    ${tools ? '<div class="head-actions">'+tools+'</div>' : ''}
  </div>${desc?'<p class="intro-copy">'+esc(desc)+'</p>':''}`;
  const empty = (title,text='',action='') => `<div class="empty"><img width="35" height="35" alt="" src="${file('assets/flower.svg')}"><h2>${esc(title)}</h2>${text?'<p>'+esc(text)+'</p>':''}${action}</div>`;
  const back = (path,text) => `<a class="back-link" href="#${path}">${icon('left')}${esc(text)}</a>`;
  const link = (path, text, cls='text-link') => `<a class="${cls}" href="#${path}">${esc(text)}${icon('right')}</a>`;
  const filters = (list,current,action,label) => `<div class="filters" role="group" aria-label="${esc(label)}">${list.map(item=>{
    const [key,name] = Array.isArray(item)?item:[item,item];
    return `<button type="button" data-act="${action}" data-value="${esc(key)}" aria-pressed="${key===current}">${esc(name)}</button>`;
  }).join('')}</div>`;
  const actions = Object.create(null);
  const pages = Object.create(null);
  let toastTimer;
  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    const host = $('dialog[open]') || document.body;
    if (el.parentElement !== host) host.append(el);
    el.hidden=false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>{el.hidden=true;},3150);
  }
  function freeToast(node) {
    const el=$('#toast',node);
    if(el){el.hidden=true;document.body.append(el);}
  }
  const popup = $('#popup');
  let disposer;
  function close(reason='dismiss') {
    if(!popup.open)return;
    freeToast(popup);
    popup.close();
    const fn = disposer;
    disposer = undefined;
    popup.replaceChildren();
    popup.removeAttribute('aria-label');
    document.body.classList.remove('overlay-open');
    fn?.(reason);
  }
  function modal(content,className='',onClose) {
    close('replace');
    popup.className = className;
    popup.innerHTML = content;
    disposer = onClose;
    popup.showModal();
    document.body.classList.add('overlay-open');
    return popup;
  }
  function ask(title,description,ok='确定',danger=false,cancel='取消') {
    const askBox=$('#ask');
    if(askBox.open) return Promise.resolve(false);
    askBox.innerHTML=`<form method="dialog" class="prompt">
      <h2 id="ask-title">${esc(title)}</h2><p>${esc(description)}</p>
      <div class="actions"><button value="no" autofocus class="btn">${esc(cancel)}</button><button value="yes" class="btn primary ${danger?'danger':''}">${esc(ok)}</button></div>
    </form>`;
    askBox.returnValue='no';
    askBox.showModal();
    return new Promise(done=>askBox.addEventListener('close',()=>done(askBox.returnValue==='yes'),{once:true}));
  }
  popup.addEventListener('cancel',e=>{e.preventDefault();close();});
  popup.addEventListener('pointerdown',e=>{
    if(e.target!==popup)return;
    const box=popup.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) close();
  });
  function download(blob,name) {
    const a=document.createElement('a');
    a.download=name;
    const objectURL=URL.createObjectURL(blob);
    a.href=objectURL;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(objectURL),60000);
  }
  async function copy(text,message='已复制') {
    try { await navigator.clipboard.writeText(text); toast(message); }
    catch {
      const field=document.createElement('textarea');
      field.value=text;
      field.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
      ($('dialog[open]')||document.body).append(field);
      field.select();
      let ok=false;
      try {ok=document.execCommand('copy');}catch{}
      field.remove();
      if(ok) toast(message);
      else window.prompt('请复制下面的内容',text);
    }
  }
  const published=Boolean(window.TAO_PUBLIC);
  const preview=published&&location.protocol==='blob:'&&window.parent!==window;
  const prefix=published?'tao-show-'+window.TAO_PUBLIC.key+'-':'tao-';
  const memory = new Map();
  let volatile = false;
  function read(key,fallback) {
    try {
      const data = memory.has(key) ? memory.get(key) : preview?null:localStorage.getItem(prefix+key);
      return data === null ? fallback : JSON.parse(data);
    } catch { return fallback; }
  }
  function write(key,value) {
    const data=JSON.stringify(value);
    if(preview){memory.set(key,data);return true;}
    try { localStorage.setItem(prefix+key,data); memory.delete(key); return true; }
    catch {
      memory.set(key,data);
      if(!volatile)toast('浏览器存储不可用，请及时导出备份');
      volatile=true;
      return false;
    }
  }
  let db;
  const records = new Map();
  const ready = new Promise(resolve=>{
    if(published){
      for(const item of window.TAO_PUBLIC.items)records.set(item.id,item);
      resolve(true);
      return;
    }
    try {
      const req=indexedDB.open('xiaotao-notebook',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'});
      req.onerror=req.onblocked=()=>resolve(false);
      req.onsuccess=()=>{
        db=req.result;
        db.onversionchange=()=>{db.close();db=null;};
        const r=db.transaction('items').objectStore('items').getAll();
        r.onsuccess=()=>{for(const item of r.result) records.set(item.id,item);resolve(true);};
        r.onerror=()=>resolve(false);
      };
    }catch{resolve(false);}
  });
  async function change(put=[],remove=[]) {
    await ready;
    if(!db) throw new Error('浏览器未允许本地存储。请改用本机预览地址或普通浏览模式。');
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('items','readwrite');
      tx.oncomplete=resolve;
      tx.onerror=tx.onabort=()=>reject(new Error('保存失败，请检查浏览器存储空间后重试。'));
      const store=tx.objectStore('items');
      for(const id of remove)store.delete(id);
      for(const item of put)store.put(item);
    });
    for(const id of remove) records.delete(id);
    for(const item of put)records.set(item.id,item);
  }
  const items = kind => [...records.values()].filter(item=>item.kind===kind).sort((a,b)=>b.updated-a.updated);
  const saved = () => {const list=read('saved',[]);return Array.isArray(list)?list:[];};
  const isSaved = key => saved().includes(key);
  function love(key,cls='') {
    const active=isSaved(key);
    return button('save','heart',active?'取消收藏':'加入收藏',`aria-pressed="${active}" data-key="${esc(key)}"`,'favorite '+cls);
  }
  function updateHearts() {
    const all=saved();
    $$('[data-act="save"]').forEach(el=>{
      const active=all.includes(el.dataset.key);
      el.setAttribute('aria-pressed',active);
      el.setAttribute('aria-label',el.title=active?'取消收藏':'加入收藏');
    });
  }
  function toggleSave(key) {
    const next=saved().filter(i=>i!==key);
    const adding=!isSaved(key);
    if(adding)next.unshift(key);
    if(write('saved',next)) toast(adding?'已加入收藏夹':'已取消收藏');
    updateHearts();
    document.dispatchEvent(new CustomEvent('tao:saved',{detail:{key,adding}}));
  }
  const photoList = ()=>[...items('photo'),...T.photos];
  const photo = id => records.get(id)?.kind==='photo'?records.get(id):T.photos.find(p=>p.id===id);
  function photoURL(p,small=false) {
    if(!p) return file('assets/art/peach.webp');
    if(p.kind==='photo')return (small && p.thumb) || p.image;
    return file('assets/photos/'+(small?'small/':'')+p.id+'.webp');
  }
  const photoImg = (p,cls='',small=true,lazy=true)=> `<img class="${cls}" alt="${esc(p?.alt||p?.title||'')}" ${lazy?'loading="lazy"':''} decoding="async" style="object-position:${esc(p?.position||'center')}" src="${photoURL(p,small)}">`;
  // Use only when nearby text already names the link, button or list item.
  const decorativeThumb = p=>`<img alt="" loading="lazy" decoding="async" style="object-position:${esc(p?.position||'center')}" src="${photoURL(p,true)}">`;
  function credit(p,compact=false) {
    if(!p)return '';
    let author=p.author || (published?'小桃选图':'本机照片');
    if(p.source)author=external(p.source,author,'credit-link');
    else author=esc(author);
    if(compact) return `<span class="byline">${author}</span>`;
    const details=p.license?external(p.licenseUrl,p.license,'credit-link'):'';
    return `<div class="credit"><span>${p.author?'摄影　':''}${author}</span>${details?'<span>'+details+'</span>':''}</div>`;
  }
  const T=window.Tao={$, $$, esc, url, file, pad, clock, date, clamp, uid, pick, icon, button, external, pageHeading, empty, back, link, published, prefix,
    filters, actions, pages, toast, popup, modal, close, ask, copy, download, ready, read, write, change, records, items, saved, isSaved,
    love, updateHearts, photoList, photo, photoURL, photoImg, decorativeThumb, credit, photos:[], route:'home', id:'', github:'https://github.com/xiaoxuanaichitao'};
  Object.assign(actions,{
    save:el=>toggleSave(el.dataset.key),
    close:()=>close(),
    copy:el=>copy(el.dataset.text),
    top:()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}),
    share:el=>{
      if(preview)return toast('这里是访客预览，返回选择后可以生成分享文件。');
      if(location.protocol==='file:' || location.protocol==='about:') return toast(published?'本地文件没有公开网址，可以直接分享这个文件。':'本地文件没有公开网址，可用「我的书桌」导出分享版');
      const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
      return copy(new URL('#'+(el.dataset.path||location.hash.slice(1)),location.href).href,
        local?'已复制本机预览地址。给朋友看请导出分享版。':'已复制页面链接');
    }
  });
  document.addEventListener('click',async event=>{
    const el=event.target.closest('button[data-act]');
    if(!el || el.disabled) return;
    const handler=actions[el.dataset.act];
    if(!handler)return;
    event.preventDefault();
    try { await handler(el,event); } catch(e) { console.error(e);toast(e.message||'操作未完成，请重试'); }
  });
  window.addEventListener('storage',e=>{if(e.key===prefix+'saved')updateHearts();});
})();
