/* Hash navigation keeps the current track, running timer and local edits alive. */
(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,esc:e,icon:I,button:B,link,empty,modal,actions,pages,photo:P,photoImg:img,read,write}=T;
  const view=$('#view');
  const nav=[
    ['home','首页','Home'],['work','作品','Work'],['gallery','相册','Album'],
    ['journal','随笔','Journal'],['studio','小屋','Studio'],['about','关于我','About']
  ];
  const labels=Object.fromEntries(nav);
  Object.assign(labels,{guide:'使用指南',music:'音乐室',focus:'花时专注钟',postcard:'花信明信片',saved:'收藏夹',desk:'我的书桌',write:'写随笔',
    'edit-work':'编辑作品',credits:'摄影署名',fortune:'花签',watch:'追番手帐',albums:'主题影集','edit-album':'编辑影集'});
  const belongs={guide:'studio',music:'studio',focus:'studio',postcard:'studio',fortune:'studio',watch:'studio',saved:'studio',desk:'studio',write:'journal','edit-work':'work',credits:'gallery',albums:'gallery','edit-album':'gallery'};
  const routes = new Set(Object.keys(labels));
  if(T.published)for(const path of ['desk','edit-work','edit-album','write']){routes.delete(path);delete labels[path];}
  const meta=$('meta[name="theme-color"]');
  const mobile=matchMedia('(max-width: 850px)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  let rendered=false;
  const positions=new Map();
  let previous='',serial=0;
  // A single history entry represents the entire viewing session, even during slideshows.
  T.beginViewer=id=>{
    if(T.route!=='gallery'||T.id||!$('#photos'))return false;
    try{history.pushState({wall:true},'','#gallery/'+id);}
    catch{return false;}
    positions.set('gallery/',scrollY);
    previous='gallery/'+id;
    T.id=id;
    return true;
  };
  T.setViewerId=id=>{
    const hash=id?'#gallery/'+id:'#gallery';
    if(location.hash!==hash){
      try{history.replaceState(id?history.state:{},'',hash);}catch{return;}
    }
    T.id=id;previous='gallery/'+id;
  };
  function setMode() {
    const dark=document.documentElement.dataset.theme==='dark';
    meta.content=dark?'#211f20':'#fbf9f5';
    $$('.theme').forEach(b=>{
      b.innerHTML=I(dark?'sun':'moon')+(b.classList.contains('btn')?(dark?'浅色模式':'深色模式'):'');
      b.title=dark?'切到浅色模式':'切到深色模式';
      b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-pressed',dark);
    });
  }
  T.setMode=setMode;
  actions.theme=()=>{
    const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=next;
    write('theme',next);
    setMode();
  };
  actions.menu=()=>{
    const route=belongs[T.route]||T.route;
    modal(`<div class="sheet-top"><h2 id="dialog-title">小桃的主页</h2>${B('close','close','关闭菜单','autofocus')}</div>
      <div class="mobile-links">${nav.map(([path,label,en])=>`<a href="#${path}" ${route===path?'aria-current="page"':''}><span>${label}</span><i>${en}</i>${I('arrow-up-right')}</a>`).join('')}<a href="notes/"><span>学习区</span><i>Study Notes</i>${I('arrow-up-right')}</a></div>
      <div class="actions">${link('saved','收藏夹')}${T.published?link('credits','摄影署名'):link('desk','我的书桌')}<button class="bare theme" data-act="theme" aria-label="深色模式"></button></div>`,'menu-sheet');
    setMode();
  };
  function findItems(){
    const items=Object.entries(labels).filter(([path])=>!['edit-work','edit-album','write'].includes(path)).map(([id,name])=>({
        title:name,path:id,mark:'页面',text:({guide:'帮助 说明 使用 教程 快捷键 怎么用',studio:'小屋 放松 工具',desk:'管理内容 草稿',music:'歌曲 播放器 雨声 海浪',credits:'摄影 署名 许可 照片来源 原作者',
        focus:'学习 专注 任务 计时 番茄钟',gallery:'照片 摄影 相册',albums:'主题影集 相册 摄影集 照片书 写真',postcard:'明信片 写信 图片',saved:'收藏 喜欢',watch:'二次元 动漫 追番 手账 手帐 动画 日漫'})[id]||name
    }));
    if(!T.published)items.push(
      {title:'首页设置',path:'desk/home',mark:'书桌',text:'自我介绍 排序 首页精选 我的主页 隐藏 示例'},
      {title:'备份与分享',path:'desk/backup',mark:'书桌',text:'分享网站 导入 导出 恢复 JSON HTML ZIP 打包 迁移'},
      {title:'写随笔',path:'write',mark:'书桌',text:'写文章 博客 日志 创作'},
      {title:'添加作品',path:'edit-work',mark:'书桌',text:'新建项目'},
      {title:'新建影集',path:'edit-album',mark:'书桌',text:'制作影集'},
      {title:'管理照片和影集',path:'desk/photos',mark:'书桌',text:'导入照片 上传图片 编辑照片'},
      {title:'管理随笔和草稿',path:'desk/posts',mark:'书桌',text:'导入文章 导入文字 Markdown'},
      {title:'管理作品',path:'desk/works',mark:'书桌',text:'修改作品 展示设计'}
    );
    for(const w of T.allWorks())items.push({title:w.title,path:'work/'+w.id,mark:'作品',text:[w.blurb,w.description,...w.tags].join(' '),cover:P(w.cover)});
    for(const a of T.allPosts())items.push({title:a.title,path:'journal/'+a.id,mark:a.category,text:a.summary+' '+a.body,cover:P(a.cover)});
    for(const a of T.allBooks())items.push({title:a.title,path:'albums/'+a.id,mark:'影集',text:[a.intro,...Object.values(a.lines||{})].join(' '),cover:P(a.cover)});
    for(const p of T.photoList())items.push({title:p.title,path:'gallery/'+p.id,mark:'相册',text:[p.group,p.group==='街巷'?'日系街景':'',p.author,p.year,p.place,p.caption,p.alt].join(' '),cover:p});
    for(const m of T.tracks)items.push({title:m.title,path:'music/'+m.id,mark:'音乐',text:m.style+' '+m.en,cover:P(m.cover)});
    return items;
  }
  actions.search=()=>{
    const all=findItems();
    const box=modal(`<h2 class="sr-only" id="dialog-title">搜索全站</h2>
      <div class="search-box">${I('search')}<input type="search" aria-label="搜索全站" placeholder="搜索作品、照片、文字和音乐" autofocus autocomplete="off">${B('close','close','关闭搜索')}</div>
      <div class="search-head"><div class="search-suggestions" aria-live="polite"></div>${link('guide','使用指南')}</div>
      <div class="sr-only" id="hit-status" aria-live="polite" aria-atomic="true"></div>
      <div class="search-results" id="search-hits"></div>
      <div class="search-foot"><span>↑ ↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span></div>`,'search-modal');
    const input=$('input',box);
    const suggestions=$('.search-suggestions',box);
    const list=$('.search-results',box);
    input.setAttribute('aria-controls','search-hits');
    const status=$('#hit-status',box);
    let cursor=0;
    function draw() {
      const q=input.value.trim().toLowerCase();
      const parts=q.split(/\s+/);
      const result=q?all.filter(item=>parts.every(word=>(item.title+' '+item.mark+' '+item.text).toLowerCase().includes(word)))
        .sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q))):
        ['work','gallery','albums','focus','music','postcard','watch','saved','desk','desk/home','desk/backup'].map(path=>all.find(item=>item.path===path)).filter(Boolean);
      suggestions.textContent=q?(result.length?'找到 '+result.length+' 项':'没有匹配结果，试试「海」「京都」或「桃花」'):'常用入口';
      cursor=0;
      status.textContent=result.length?'已选择 '+result[0].title:'';
      list.innerHTML=result.map((item,i)=>`<a class="hit ${!i?'current':''}" href="#${item.path}">${item.cover?T.decorativeThumb(item.cover):I('arrow-up-right')}<span>${e(item.title)}</span><small>${e(item.mark)}</small></a>`).join('');
      list.scrollTop=0;
    }
    function select(i) {
      const links=$$('a',list);
      if(!links.length)return;
      cursor=(i+links.length)%links.length;
      links.forEach((item,index)=>item.classList.toggle('current',index===cursor));
      status.textContent=`第 ${cursor+1} 项，${$('span',links[cursor]).textContent}，${$('small',links[cursor]).textContent}`;
      links[cursor].scrollIntoView({block:'nearest',behavior:'instant'});
    }
    draw();
    input.focus();
    input.addEventListener('input',draw);
    input.addEventListener('keydown',ev=>{
      if(ev.isComposing)return;
      if(ev.key==='Escape'){
        // Search fields can consume Escape to clear the query before a dialog sees it.
        ev.preventDefault();ev.stopPropagation();T.close();
      } else if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
        ev.preventDefault();select(cursor+(ev.key==='ArrowDown'?1:-1));
      } else if(ev.key==='Enter') {
        ev.preventDefault();$$('a',list)[cursor]?.click();
      }
    });
  };
  function savedItems(){
    return T.saved().map(key=>{
      const [section,id]=key.split('/');
      const item=section==='work'?T.findWork(id):section==='gallery'?P(id):section==='journal'?T.findPost(id):
        section==='music'?T.tracks.find(t=>t.id===id):section==='albums'?T.findBook(id):null;
      return item ? {section,key,item} : null;
    }).filter(Boolean);
  }
  let savedGroup='全部';
  function savedList(){
    const list=savedItems().filter(({section})=>savedGroup==='全部'||section===savedGroup);
    if(!list.length)return empty('还没有收藏在这里','看到喜欢的内容，点一下心形就能留在这里。',link('gallery','去相册看看','btn'));
    return `<div class="saved-grid">${list.map(({section,key,item})=>{
      const art=section==='work'?T.projectArt(item):img(section==='gallery'?item:P(item.cover));
      return `<div class="saved-item">
        ${section==='gallery'?`<button data-act="photo" data-id="${item.id}" class="art-link" aria-label="查看${e(item.title)}">${art}</button>`:
          `<a href="#${key}" aria-label="查看${e(item.title)}" class="art-link">${art}</a>`}
        <div><a href="#${key}"><small>${labels[section]}</small>${e(item.title)}</a>${T.love(key)}</div>
      </div>`;
    }).join('')}</div>`;
  }
  pages.saved=()=>`<div class="page frame">
      ${T.pageHeading('收藏夹','Favourites',T.published?link('studio','回小屋'):link('desk','我的书桌'))}
      <div class="toolbar">${T.filters(['全部',['work','作品'],['gallery','照片'],['albums','影集'],['journal','随笔'],['music','音乐']],savedGroup,'saved-group','收藏类型')}</div>
      <div id="saved-list">${savedList()}</div><p class="footnote">收藏保存在当前浏览器${T.published?'':'，可以从「我的书桌」导出备份'}。</p>
    </div>`;
  actions['saved-group']=el=>{savedGroup=el.dataset.value;T.refresh();};
  document.addEventListener('tao:saved',()=>{if($('#saved-list')&&!T.popup.open)$('#saved-list').innerHTML=savedList();});
  function scrollToPicks() {
    $('#picks')?.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }
  function headerScroll() {
    $('.header').classList.toggle('scrolled',scrollY>20);
  }
  function draw(options={}) {
    const seq=++serial;
    const input=location.hash.slice(1).split('/');
    const raw=input[0]||'home';
    const here=raw==='picks'?'home':raw;
    const id=/^[a-z0-9-]+$/i.test(input[1]||'')?input[1]:'';
    const key=here+'/'+id;
    const same=previous===key;
    const pos=scrollY;
    if(previous && !same)positions.set(previous,pos);
    const restore=options.keep?pos:options.pop?positions.get(key)||0:0;
    if(T.popup.open)T.close('navigate');
    if($('#ask').open)$('#ask').close('no');
    T.leave?.();
    T.leave=null;
    T.route=here;T.id=id;
    const isHome=here==='home';
    const isAbout=here==='about';
    if(isHome||isAbout)T.applyProfile();
    $('#home').hidden=!isHome;
    $('#about').hidden=!isAbout;
    document.body.dataset.page=here;
    const render=routes.has(here)&&pages[here];
    view.innerHTML=render?render(id):empty('没有找到这一页','',link('home','返回首页'));
    view.hidden=false;
    view.className=isHome?'':isAbout?'about-view':'inner-view';
    $$('#nav a').forEach(a=>{
      if(a.hash==='#'+(belongs[here]||here))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const title = (here==='journal'&&id?T.findPost(id)?.title:here==='work'&&id?T.findWork(id)?.title:here==='albums'&&id?T.findBook(id)?.title:null)||labels[here]||'找不到页面';
    document.title=isHome?'小桃 · Xiaotao':title+' · 小桃';
    setMode();
    if(!options.keep&&rendered)$('#main').focus({preventScroll:true});
    const init=T['after'+here[0]?.toUpperCase()+here.slice(1)];
    if(typeof init==='function')init(id);
    previous=key;rendered=true;
    T.updateFocus?.();T.paintSound?.();
    const position=()=>{
      if(seq!==serial)return;
      if(raw==='picks') scrollToPicks();
      else window.scrollTo({top:restore,behavior:'instant'});
      headerScroll();
    };
    position();
    if(restore)requestAnimationFrame(position);
  }
  function go(path,replace=false) {
    if(!path||path==='main')return;
    if(path==='picks'&&T.route==='home') {scrollToPicks();return;}
    if(T.popup.open)T.close('navigate');
    const target='#'+path;
    if(location.hash===target && !replace) {
      if(T.route==='home') actions.top();
      else draw();
      return;
    }
    try { history[replace?'replaceState':'pushState']({},'',target); }
    catch { location.hash=target;return; }
    draw();
  }
  T.refresh=()=>draw({keep:true});
  T.go=go;
  window.addEventListener('popstate',()=>{
    if(!rendered)return;
    if(location.hash==='#gallery'&&T.route==='gallery'&&T.id&&$('#photos')){
      if(T.popup.open)T.close('navigate');
      T.setViewerId('');
      document.title='相册 · 小桃';
      if(positions.has('gallery/'))window.scrollTo({top:positions.get('gallery/'),behavior:'instant'});
      return;
    }
    draw({pop:true});
  });
  window.addEventListener('hashchange',()=>{
    const [here,id]=location.hash.slice(1).split('/');
    if(rendered&&((here||'home')!==T.route||(id||'')!==T.id))draw();
  });
  document.addEventListener('click',ev=>{
    const anchor=ev.target.closest('a[href^="#"]');
    if(!anchor||ev.defaultPrevented||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||ev.button!==0)return;
    ev.preventDefault();
    const path=anchor.getAttribute('href').slice(1);
    if(path==='main'){$('#main').focus({preventScroll:true});return;}
    go(path);
  });
  document.addEventListener('keydown',ev=>{
    if(ev.isComposing||$('#ask').open)return;
    if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){
      ev.preventDefault();
      if(T.popup.open) { if(T.popup.classList.contains('search-modal'))T.close(); return; }
      actions.search();
    }
    if(ev.key==='Escape'&&!T.popup.open&&!$('#player-dock').hidden) T.dock(false);
    if(['/', '?','？'].includes(ev.key) && !ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&!T.popup.open &&
        !ev.target.closest('input,textarea,select,[contenteditable="true"]')){
      ev.preventDefault();if(ev.key==='/')actions.search();else T.go('guide');
    }
  });
  mobile.addEventListener?.('change',()=>{if(T.popup.classList.contains('menu-sheet'))T.close();});
  window.addEventListener('scroll',headerScroll,{passive:true});
  $('.header-search').innerHTML=I('search');
  $('.mobile-menu').innerHTML=I('menu');
  $('#year').textContent=new Date().getFullYear();
  $('.sound-wrap').hidden=false;
  T.ready.then(()=>draw());
})();
