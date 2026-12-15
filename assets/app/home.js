(() => {
  'use strict';
  const T = window.Tao;
  const {$, $$, esc:e, icon:I, button:B, photo:P, photoImg:img, photoURL, file, credit, external, love, link, back, pageHeading, filters, empty, actions, pages, read, write} = T;
  const projectsURL = T.github + '?tab=repositories';
  const asset = name => file('assets/work/'+name+'.webp');
  const store = {category:'全部',layout:read('work-layout','tiles')};
  function projectArt(work) {
    if (work.kind==='work') {
      const p=P(work.cover);
      if (p) return `<div class="art-board local-work">${img(p)}</div>`;
      return `<div class="art-board ink-work"><img alt="" src="${file('assets/art/peach.webp')}"><span>${e(work.title.slice(0,9))}</span></div>`;
    }
    switch (work.cover) {
      case 'phone':
        return `<div class="art-board phone-art">${[1,0,2].map(i=>`<img loading="lazy" src="${asset('md-screen'+i)}" alt="${work.mediaLabels[i]}">`).join('')}</div>`;
      case 'site':
        return `<div class="art-board site-art"><div class="site-window"><div><i></i><i></i><i></i></div><img loading="lazy" alt="personalweb 深色首页" src="${asset('personalweb')}"></div></div>`;
      case 'postcard':
        return `<div class="art-board post-art">
          <div class="envelope" aria-hidden="true"></div>
          <div class="post-sheet">${img(P('112897628'))}<div><em>From the sea</em><span>海 风 来 信</span></div></div>
          <div class="seal" aria-hidden="true">桃</div>
        </div>`;
      default:
        return `<div class="art-board time-art">${img(P('58798173'))}<div class="print-dial"><small>F O C U S</small><strong>25:00</strong>${I('play')}</div></div>`;
    }
  }
  T.projectArt=projectArt;
  function projectTile(work) {
    return `<article class="work-piece">
      <a class="art-link" href="#work/${work.id}" aria-label="查看${e(work.title)}">${projectArt(work)}</a>
      <div class="piece-text">
        <div class="piece-meta"><span>${e(work.group)}</span><span>${e(work.tags.join('　/　'))}</span></div>
        <h2><a href="#work/${work.id}">${e(work.title)}${I('arrow-up-right','external')}</a></h2><p>${e(work.blurb)}</p>
      </div>
      ${love('work/'+work.id,'under-art')}
    </article>`;
  }
  T.projectTile=projectTile;
  const relatedPhoto = (p,i) => `<figure class="home-photo hp-${i}">
    <a class="art-link" href="#gallery/${p.id}" aria-label="打开照片，${e(p.title)}">${img(p)}</a>
    <figcaption><a href="#gallery/${p.id}" title="${e(p.title)}">${e(p.title)}</a>${credit(p,true)}</figcaption></figure>`;
  pages.home = () => {
    const sections=T.visibleSections();
    const on=kind=>sections.includes(kind);
    $('.home .scroll').hidden=!sections.length;
    return `<div class="frame home-inside" id="picks">
    ${on('work')?`<section class="home-stripe">
      <div class="section-line"><div class="section-title"><h2>作品选</h2><span lang="en">Featured work</span></div>${link('work','所有作品')}</div>
      <div class="piece-grid">${T.featured('work').map(projectTile).join('')}</div>
    </section>`:''}
    ${on('photo')?`<section class="home-stripe">
      <div class="section-line"><div class="section-title"><h2>光影选集</h2><span lang="en">Photo album</span></div>${link('gallery','翻开相册')}</div>
      <div class="home-album">${T.featured('photo').map(relatedPhoto).join('')}</div>
    </section>`:''}
    ${on('post')?`<section class="home-stripe home-writing">
      <div class="section-line"><div class="section-title"><h2>随笔</h2><span lang="en">From the journal</span></div>${link('journal','全部文章')}</div>
      <div>${T.featured('post').map((article,i)=>`<a class="post-line" href="#journal/${article.id}"><i>0${i+1}</i><h3>${e(article.title)}</h3><span>${e(article.category)}</span>${I('arrow-up-right','external')}</a>`).join('')}</div>
    </section>`:''}
    ${on('studio')?`<a class="home-room" href="#studio"><div><h2>来小屋坐坐</h2><p>听首曲子，写一张明信片，或是安静地读一会儿书。</p></div><span>${I('right')}</span></a>`:''}
  </div>`;
  };
  pages.about = () => `<div class="frame about-links">
    <div><p class="eyeline">GITHUB</p><h2>在别处找到我</h2></div>
    <div class="github-line">${I('github')}${external(T.github,'@xiaoxuanaichitao','text-link')}${B('copy','copy','复制 GitHub 地址',`data-text="${T.github}"`)}</div>
    <div class="about-sign" aria-hidden="true">Xiaotao</div>
  </div>`;
  $$('[data-side]').forEach(btn=>btn.addEventListener('click',()=>{
    $$('[data-side]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    $$('[data-voice]').forEach(p=>p.hidden=p.dataset.voice!==btn.dataset.side);
  }));
  $('.switch').hidden=false;
  $('[data-voice="inner"]').hidden=true;
  const initial = [
    {name:'md3Music',date:'2026-12-13',stars:3,language:'Dart'},
    {name:'personalweb',date:'2026-09-18',stars:0,language:'CSS'}
  ];
  function repoPanel() {
    const data=read('repo-snapshot',null);
    const list=Array.isArray(data?.list) ? data.list : initial;
    return `<div class="section-line">
      <div class="section-title"><h2>仓库动态</h2><span lang="en">On GitHub</span></div>
      <button class="text-link" data-act="update-repos">${I('reset')}刷新动态</button>
    </div>
    <p class="source-note" role="status">${data?.at?'上次更新于 '+e(new Date(data.at).toLocaleString('zh-CN',{hour12:false})):'页面内置快照'} · 点刷新读取 GitHub 上非派生仓库的最近推送。</p>
    <div class="repo-list">${list.map(item=>`<a target="_blank" rel="noopener noreferrer" href="${T.github}/${encodeURIComponent(item.name)}">
      ${I('github')}<b>${e(item.name)}</b><span>${e(item.language||'')}</span><span>${I('star')} ${Number(item.stars)||0}</span><time>${e(item.date)}</time>${I('arrow-up-right','external')}</a>`).join('')}</div>
    ${external(projectsURL,'查看全部 GitHub 仓库','text-link')}`;
  }
  actions['update-repos']=async el=>{
    if(el.disabled)return;
    const section=el.closest('.activity');
    el.disabled=true;
    const status=$('.source-note',section);
    status.textContent='正在读取 GitHub 公开仓库…';
    try {
      const abort = new AbortController();
      const timer=setTimeout(()=>abort.abort(),11000);
      let response;
      try {
        response=await fetch('https://api.github.com/users/xiaoxuanaichitao/repos?per_page=100&sort=pushed',{signal:abort.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
      } finally { clearTimeout(timer); }
      if(!response.ok)throw new Error('GitHub unavailable');
      const rows=await response.json();
      const list=rows.filter(r=>!r.fork&&!r.private&&/^[A-Za-z0-9_.-]+$/.test(r.name)).slice(0,8).map(r=>({
        name:r.name,date:r.pushed_at.slice(0,10),stars:r.stargazers_count,language:r.language
      }));
      if(!list.length)throw new Error('No repositories');
      write('repo-snapshot',{list,at:Date.now()});
      section.innerHTML=repoPanel();
      T.toast('已更新仓库动态');
    } catch {
      status.textContent='暂时无法连接 GitHub，已保留上次的记录。';
      el.disabled=false;
    }
  };
  function workList() {
    let list=T.allWorks();
    if (store.category==='已收藏')list=list.filter(p=>T.isSaved('work/'+p.id));
    else if (store.category!=='全部')list=list.filter(p=>p.group===store.category);
    return list.length?`<div class="piece-grid ${store.layout==='list'?'as-rows':''}">${list.map(projectTile).join('')}</div>`:
      empty('还没有收藏作品','点一下作品旁的心形，就能在这里找到它。','<button class="btn" data-act="work-filter" data-value="全部">查看全部</button>');
  }
  function workControls() {
    const groups = ['全部',...new Set(T.allWorks().map(p=>p.group)),'已收藏'];
    if(!groups.includes(store.category))store.category='全部';
    return filters(groups,store.category,'work-filter','筛选作品')+`<div class="modes">${['tiles','list'].map((kind,n)=>B('work-view',n?'list':'grid',n?'列表视图':'画册视图',`data-value="${kind}" aria-pressed="${store.layout===kind}"`)).join('')}</div>`;
  }
  function updateWorks() {
    if(!$('#pieces'))return;
    $('#piece-switch').innerHTML=workControls();
    $('#pieces').innerHTML=workList();
  }
  actions['work-filter']=el=>{store.category=el.dataset.value;updateWorks();};
  actions['work-view']=el=>{store.layout=el.dataset.value;write('work-layout',store.layout);updateWorks();};
  document.addEventListener('tao:saved',()=>{if(store.category==='已收藏')updateWorks();});
  pages.work = id => {
    if(id)return projectDetail(T.findWork(id));
    return `<div class="page frame">
      ${pageHeading('作品','Selected work',T.published?external(projectsURL,'GitHub','text-link'):link('edit-work','添加作品','btn'))}
      <div class="toolbar" id="piece-switch">${workControls()}</div>
      <div id="pieces">${workList()}</div>
      <section class="activity">${repoPanel()}</section>
    </div>`;
  };
  function projectDetail(w){
    if(!w)return empty('没有找到这件作品','',link('work','回到作品'));
    const all=T.allWorks();
    const other=all[(all.findIndex(p=>p.id===w.id)+1)%all.length];
    const local=w.kind==='work';
    const images=(w.images||[]).map(P).filter(Boolean);
    const photos=images.length?`<section class="work-images">
      <h2>作品图集</h2>
      <div class="detail-album ${images.length===1?'one-image':''}">${images.map(p=>`<figure>
        <button data-act="work-album" data-id="${p.id}" class="art-link" aria-label="打开图集，${e(p.title)}">${img(p,'',images.length>1)}</button>
        <figcaption><span>${e(p.title)}</span>${credit(p,true)}</figcaption></figure>`).join('')}</div>
    </section>`:'';
    const action=w.demo ? link(w.demo,w.demoText,'btn primary') : w.source ? external(w.source,local?'打开项目':'前往 GitHub','btn primary') : '';
    const gallery=w.media?`<section class="work-images">
      <h2>界面剪影</h2>
      <div class="project-shots ${w.media.length===1?'single':''}">
        ${w.media.map((name,i)=>`<button data-act="shot" data-index="${i}"><img src="${asset(name)}" loading="lazy" alt=""><span>${w.mediaLabels[i]}${I('zoom')}</span></button>`).join('')}
      </div>
      <p class="source-note">${w.mediaSource?external(w.mediaSource,'截图来源 · md3Music 仓库') : external(w.source,'根据 personalweb 仓库渲染的首页')}</p>
    </section>`:'';
    const photo=w.cover==='timer'?P('58798173'):w.cover==='postcard'?P('112897628'):local?P(w.cover):null;
    return `<article class="page frame detail">
      ${back('work','全部作品')}
      <div class="work-hero">
        <div><div class="piece-meta">${e(w.year)}　/　${e(w.group)}</div>
          <h1>${e(w.title)}</h1>
          <p>${e(w.description)}</p>
          <div class="tags">${w.tags.map(t=>`<span>${e(t)}</span>`).join('')}</div>
          <div class="actions">${action}${love('work/'+w.id)}
          ${local&&!T.published?`<a class="btn" href="#edit-work/${w.id}">${I('pen')}编辑作品</a>`:B('share','link','复制页面链接')}</div>
        </div>
        <figure>${local&&photo?`<button type="button" class="art-link" data-act="work-album" data-id="${photo.id}" aria-label="放大作品封面">${projectArt(w)}</button>`:projectArt(w)}${photo?`<figcaption>${credit(photo)}</figcaption>`:''}</figure>
      </div>
      ${w.details?`<div class="detail-points">${w.details.map(([title,p],i)=>`<div><i>0${i+1}</i><h2>${e(title)}</h2><p>${e(p)}</p></div>`).join('')}</div>`:''}
      ${gallery}${photos}
      ${w.reference?`<p class="source-note">项目说明中的上游地址　${external(w.reference,'zzyoxml/md3Music')}</p>`:''}
      ${w.related&&(!w.related.startsWith('journal/')||T.findPost(w.related.split('/')[1]))?link(w.related,w.relatedText):''}
      <div class="next-piece"><span>下一件作品</span>${link('work/'+other.id,other.title)}</div>
    </article>`;
  }
  actions['work-album']=el=>{
    const work=T.findWork(T.id);
    if(!work)return;
    const gallery=(work.images||[]).map(P).filter(Boolean);
    if(!gallery.some(p=>p.id===el.dataset.id))gallery.unshift(P(el.dataset.id));
    T.openPhoto(el.dataset.id,gallery);
  };
  actions.shot=el=>{
    const w=T.findWork(T.id);
    if(!w?.media)return;
    let i=Number(el.dataset.index);
    const keys=ev=>{
      if(ev.key==='ArrowLeft')show(i-1);
      if(ev.key==='ArrowRight')show(i+1);
    };
    const pop=T.modal(`<div class="shot-head"><h2 id="dialog-title"></h2>${B('close','close','关闭预览','autofocus')}</div>
      <div class="shot-stage"><img alt=""></div>
      ${w.media.length>1?`<div class="actions">${B('shot-prev','left','上一张截图')}<span></span>${B('shot-next','right','下一张截图')}</div>`:''}`,'shot-modal',()=>document.removeEventListener('keydown',keys));
    function show(index) {
      i=(index+w.media.length)%w.media.length;
      $('#dialog-title',pop).textContent=w.mediaLabels[i];
      $('img',pop).src=asset(w.media[i]);
      $('img',pop).alt=w.mediaLabels[i];
      if($('.actions span',pop))$('.actions span',pop).textContent=(i+1)+' / '+w.media.length;
    }
    actions['shot-prev']=()=>show(i-1);
    actions['shot-next']=()=>show(i+1);
    document.addEventListener('keydown',keys);
    show(i);
  };
  function customCredits(){
    const photos=T.items('photo');
    if(!photos.length)return '';
    return `<div class="custom-credits">
      <h2>${T.published?'小桃选图':'本机照片'}</h2>
      <p class="source-note">${T.published?'以下是小桃加入这份分享版的照片。':'在这里检查摄影署名和来源，点铅笔可以补充或修改。'}</p>
      <div class="credits-list">${photos.map(p=>`<div>
        <a href="#gallery/${p.id}">${T.decorativeThumb(p)}<span>${e(p.title)}</span></a>
        <div>${p.author?'<b>'+e(p.author)+'</b>':'未填写摄影署名'}　${e(p.year)}${p.place?'<p>'+e(p.place)+'</p>':''}</div>
        <span class="credit-tools">${p.source?external(p.source,'原作链接'):''}
          ${T.published?'':B('edit-photo','pen','编辑照片，'+p.title,`data-id="${p.id}"`)}
        </span>
      </div>`).join('')}</div>
      <h2>相册精选</h2>
    </div>`;
  }
  pages.credits=()=>`<div class="page frame">
    ${pageHeading('摄影署名','Photo credits',link('gallery','回到相册'))}
    <p class="intro-copy">相册精选来自 Wikimedia Commons，题名和配文为本站另写。照片按原许可使用，已等比缩放并转换为 WebP，部分预览会裁切。打开原图页可以查看摄影师、原始文件和完整许可。</p>
    ${customCredits()}
    <div class="credits-list">${T.photos.map(p=>`<div>
      <a href="#gallery/${p.id}">${img(p)}<span>${e(p.title)}</span></a>
      <div><b>${e(p.author)}</b>　${e(p.year)}<p>${external(p.source,p.original)}</p></div>
      ${external(p.licenseUrl,p.license)}
    </div>`).join('')}</div>
    <div class="credit-end"><h2>其他素材</h2><p>桃花插画与四首器乐小品为本站制作。作品界面来自 ${external(T.github+'/md3Music','md3Music')} 和 ${external(T.github+'/personalweb','personalweb')} 的公开仓库。</p>
    ${T.samplesVisible()?'<p>随笔中的示例文章为本站撰写。相册、影集和花签里的短句也为画面另作。</p>':''}
    <p>字体使用 Noto Serif SC、Allura、DM Sans 与 Cormorant Garamond。${external('https://openfontlicense.org/','SIL Open Font License')}</p></div>
  </div>`;
})();
