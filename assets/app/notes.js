(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,esc:e,photo:P,photoImg,credit,link,back,love,button:B,icon:I,read,write,pages,actions,empty,filters,clamp} = T;
  const state={filter:'全部', query:''};
  const count=post=>T.totalChars(post.body);
  const bookmarkFor=id=>clamp(read('reading-position-'+id,0),0,1);
  function continueLink(p){
    const progress=bookmarkFor(p.id);
    if(progress>.04&&progress<.98)return `<button class="text-link" data-act="continue-story" data-id="${p.id}">${I('save')}接着读 · ${Math.round(progress*100)}%</button>`;
    return link('journal/'+p.id,'阅读全文');
  }
  const info=p=>`<div class="piece-meta">${e(p.category)}<span>${count(p)} 字</span>${p.kind==='post'?'<span>'+(T.published?'':'本机 · ')+e(T.date(p.updated))+'</span>':'<span>示例</span>'}</div>`;
  const lines = text => e(text).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\n/g,'<br>');
  const photoLine=/^!\[([^\]\n]{0,240})\]\(photo:([a-z0-9-]{1,45})\)\s*$/;
  function transformPhotos(body,convert){
    let code=false;
    return body.split('\n').map(line=>{
      if(/^```/.test(line))code=!code;
      const match=!code&&line.match(photoLine);
      return match?convert(match[2],match[1],line):line;
    }).join('\n');
  }
  T.plainText=body=>transformPhotos(body,(_,caption)=>caption);
  T.imageRefs=item=>{
    const ids=new Set(item.cover?[item.cover]:[]);
    if(item.kind==='work'||item.kind==='book')for(const id of item.images||[])ids.add(id);
    if(item.body)transformPhotos(item.body,id=>{ids.add(id);return '';});
    return [...ids];
  };
  T.omitPhoto=(item,removed)=>{
    const updated={...item};
    if(updated.cover===removed)updated.cover='';
    if(updated.images)updated.images=updated.images.filter(id=>id!==removed);
    if(item.kind==='book'){
      updated.cover=updated.images[0]||'';
      updated.lines={...item.lines};
      delete updated.lines[removed];
    }
    if(updated.body)updated.body=transformPhotos(updated.body,(id,caption,line)=>id===removed?caption:line);
    return updated;
  };
  function inlinePhoto(p,caption){
    if(!p)return caption?'<p>'+e(caption)+'</p>':'';
    return `<figure class="inline-photo" style="--natural:${p.width}/${p.height}">
      <button type="button" data-act="photo" data-id="${p.id}" aria-label="放大照片，${e(p.title)}">
        ${photoImg(p,'',false)}<span>${I('zoom')}</span>
      </button>
      <figcaption>${caption?'<span>'+e(caption)+'</span>':''}${credit(p)}</figcaption>
    </figure>`;
  }
  function renderText(body) {
    const html=[], toc=[];
    let inside=false, buffer=[];
    function flush(){
      if(!buffer.length)return;
      const content=buffer.join('\n');
      if(inside) html.push(`<div class="code-example"><div class="code-line"><span>Code</span>${B('copy-code','copy','复制代码')}</div><pre tabindex="0"><code>${e(content)}</code></pre></div>`);
      else html.push(`<p>${lines(content)}</p>`);
      buffer=[];
    }
    for(const line of body.split(/\r?\n/)) {
      if(/^```/.test(line)){flush();inside=!inside;continue;}
      if(inside){buffer.push(line);continue;}
      if(!line.trim()){flush();continue;}
      const match=line.match(photoLine);
      if(match){flush();html.push(inlinePhoto(P(match[2]),match[1]));continue;}
      const heading=line.match(/^#{1,3}\s+(.+)/);
      if(heading) {
        flush();toc.push(heading[1]);
        html.push(`<h2 id="part-${toc.length}">${e(heading[1])}</h2>`);
      } else if(/^>\s?/.test(line)) {
        flush();html.push(`<blockquote>${lines(line.replace(/^>\s?/,''))}</blockquote>`);
      } else buffer.push(line);
    }
    flush();
    return {html:html.join(''),toc};
  }
  T.renderText=renderText;
  function entry(p,feature=false) {
    const cover=T.getCover(p);
    return `<article class="entry ${feature?'lead-entry':''}">
      ${cover?`<a class="entry-photo art-link" href="#journal/${p.id}" aria-label="阅读${e(p.title)}">${photoImg(cover,'',!feature,!feature)}</a>`:'<div class="entry-photo blank-cover">'+I('pen')+'</div>'}
      <div class="entry-text">
        ${info(p)}
        <h2><a href="#journal/${p.id}">${e(p.title)}</a></h2>
        <p>${e(p.summary)}</p>
        <div class="between">${continueLink(p)}${love('journal/'+p.id)}</div>
      </div>
    </article>`;
  }
  T.entry=entry;
  function listPosts() {
    const all=T.allPosts();
    const target=state.query.trim().toLowerCase();
    const list=all.filter(p=>(state.filter==='全部'||(state.filter==='已收藏'?T.isSaved('journal/'+p.id):p.category===state.filter)) &&
      [p.title,p.category,p.body,p.summary].join(' ').toLowerCase().includes(target));
    return list.length?list.map((p,i)=>entry(p,i===0)).join(''):
      empty('没有找到随笔','换一个分类或搜索词试试。','<button class="btn" data-act="reset-posts">返回全部</button>');
  }
  function resetPosts() {
    if(!$('#entries'))return;
    $('#entries').innerHTML=listPosts();
    $$('#post-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===state.filter));
  }
  actions['post-filter']=el=>{state.filter=el.dataset.value;resetPosts();};
  actions['reset-posts']=()=>{
    state.filter='全部';state.query='';$('#journal-search').value='';resetPosts();
  };
  document.addEventListener('tao:saved',()=>{if(state.filter==='已收藏')resetPosts();});
  pages.journal=id=>{
    if(id)return reader(T.findPost(id));
    const groups=['全部',...new Set(T.allPosts().map(p=>p.category)),'已收藏'];
    if(!groups.includes(state.filter))state.filter='全部';
    const header=T.pageHeading('随笔','Journal',T.published?link('saved','收藏夹'):`<a href="#write" class="btn">${I('pen')}写一篇</a>`);
    if(!T.allPosts().length)return `<div class="page frame journal">${header}
      ${empty('第一篇随笔还在路上',T.published?'先去翻一翻照片吧。':'写一点今天的事，或者去首页设置里恢复示例文章。',T.published?link('albums','翻开影集','btn'):link('desk/home','首页设置','btn'))}
    </div>`;
    return `<div class="page frame journal">
      ${header}
      <div class="toolbar">
        <div id="post-tabs">${filters(groups,state.filter,'post-filter','随笔分类')}</div>
        <label class="inline-search">${I('search')}<input type="search" placeholder="搜索文章" id="journal-search" aria-label="搜索文章" value="${e(state.query)}"></label>
      </div>
      <div id="entries">${listPosts()}</div>
      ${T.published?'':`<p class="footnote">自己写的随笔和草稿保存在当前浏览器。${link('desk/posts','管理我的文字')}</p>`}
    </div>`;
  };
  const readerSettings = () => ({size:clamp(read('font-size',19),16,26),face:read('reading-font','serif')==='sans'?'sans':'serif'});
  function reader(p){
    if(!p)return empty('没有找到这篇随笔','',link('journal','返回随笔'));
    const all=T.allPosts(),next=all[(all.findIndex(post=>post.id===p.id)+1)%all.length];
    const cover=T.getCover(p);
    const {html,toc}=renderText(p.body);
    const config=readerSettings();
    return `<article class="page frame reading" data-font="${config.face}" style="--read-size:${config.size}px">
      <div class="reader-bar">${back('journal','全部随笔')}<div class="actions">
        ${p.kind==='post'&&!T.published?`<a class="bare" href="#write/${p.id}" aria-label="编辑随笔">${I('pen')}</a>`:B('share','link','复制文章链接')}
        ${love('journal/'+p.id)}
        ${B('read-settings','type','阅读设置','aria-expanded="false" aria-controls="read-options"')}
      </div>
      <div class="read-options" id="read-options" hidden>
        <div>${B('smaller','minus','减小字号')}<span id="font-size">${config.size} px</span>${B('larger','plus','增大字号')}</div>
        ${filters([['serif','宋体'],['sans','黑体']],config.face,'face','正文字体')}
        <button class="btn theme" type="button" data-act="theme"></button>
        <button class="text-link" data-act="download-note">${I('download')}保存为 Markdown</button>
      </div></div>
      <header class="reader-intro">
        ${info(p)}<h1>${e(p.title)}</h1><p>${e(p.summary)}</p>
        ${bookmarkFor(p.id)>.04&&bookmarkFor(p.id)<.98?continueLink(p):''}
      </header>
      ${cover?`<figure class="reader-cover"><button data-act="photo" data-id="${cover.id}" aria-label="放大封面照片">${photoImg(cover,'',false,false)}</button><figcaption>${credit(cover)}</figcaption></figure>`:''}
      <div class="article-layout">
        ${toc.length?`<aside class="toc"><h2>目录</h2>${toc.map((t,i)=>`<button data-act="part" data-value="${i+1}">${e(t)}</button>`).join('')}</aside>`:''}
        <div class="prose" id="story">${html}
          ${p.action&&!(T.published&&p.action==='desk')?link(p.action,p.actionText):''}
          <div class="story-end"><img src="${T.file('assets/flower.svg')}" width="28" height="28" alt=""></div>
        </div>
      </div>
      <div class="next-piece">${all.length>1?`<span>下一篇</span>${link('journal/'+next.id,next.title)}`:back('journal','全部随笔')}</div>
      <div class="read-progress" aria-hidden="true"></div>
    </article>`;
  }
  actions['copy-code']=el=>T.copy($('pre code',el.closest('.code-example')).textContent);
  actions['download-note']=()=>{
    const p=T.findPost(T.id);
    if(!p)return;
    const photoNote=(id,label)=>{
      const photo=P(id);
      if(!photo)return label;
      const by=photo.author||photo.title;
      const original=photo.source?'['+by+'](<'+photo.source+'>)':by;
      const license=photo.licenseUrl?' · ['+photo.license+'](<'+photo.licenseUrl+'>)':'';
      return '[配图] '+(label||photo.title)+'　摄影 '+original+license;
    };
    const body=transformPhotos(p.body,photoNote);
    const data=['# '+p.title,p.cover?photoNote(p.cover,'封面'):'',body].filter(Boolean).join('\n\n');
    T.download(new Blob([data+'\n'],{type:'text/markdown;charset=utf-8'}),(p.title.replace(/[\\/:*?"<>|]/g,'_').slice(0,58)||'随笔')+'.md');
  };
  function progressRange(){
    const story=$('#story');
    if(!story)return null;
    const intro=$('.reader-intro').getBoundingClientRect().top;
    const total=Math.max(1,story.getBoundingClientRect().bottom-intro-innerHeight+$('.header').offsetHeight);
    const start=scrollY+intro-$('.header').offsetHeight;
    return {start,total,value:clamp((scrollY-start)/total,0,1)};
  }
  actions['continue-story']=async el=>{
    const id=el.dataset.id;
    const value=bookmarkFor(id);
    if(!$('#story')||T.id!==id)T.go('journal/'+id);
    const current=$('#story');
    if(!current)return;
    await document.fonts.ready;
    if(!current.isConnected)return;
    const range=progressRange();
    window.scrollTo({top:range.start+range.total*value,behavior:'instant'});
  };
  actions['read-settings']=el=>{
    const panel=$('#read-options');
    panel.hidden=!panel.hidden;
    el.setAttribute('aria-expanded',!panel.hidden);
  };
  actions.part=el=>$('#part-'+el.dataset.value)?.scrollIntoView({block:'start'});
  function changeSize(delta) {
    const size=clamp(readerSettings().size+delta,16,26);
    write('font-size',size);
    $('#font-size').textContent=size+' px';
    $('.reading').style.setProperty('--read-size',size+'px');
    updateProgress();
  }
  actions.smaller=()=>changeSize(-1);
  actions.larger=()=>changeSize(1);
  actions.face=el=>{
    write('reading-font',el.dataset.value);
    $('.reading').dataset.font=el.dataset.value;
    $$('#read-options .filters button').forEach(b=>b.setAttribute('aria-pressed',b===el));
    updateProgress();
  };
  const mark = () => $('#story') ? $('.read-progress') : null;
  let queued=false;
  function updateProgress() {
    if(!mark()||queued)return;
    queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      if(!mark())return;
      const {value}=progressRange();
      mark().style.transform='scaleX('+value+')';
      let current=1;
      $$('#story h2').forEach((heading,i)=>{if(heading.getBoundingClientRect().top<innerHeight*.48)current=i+1;});
      $$('.toc button').forEach(b=>b.classList.toggle('current',Number(b.dataset.value)===current));
    });
  }
  T.afterJournal=id=>{
    const input=$('#journal-search');
    if(input)input.addEventListener('input',()=>{state.query=input.value;resetPosts();});
    if(id&&$('#story')) {
      write('last-article',id);
      updateProgress();
      let hold;
      const record=()=>{
        clearTimeout(hold);
        const info=progressRange();
        if(!info||info.value<.04||T.popup.open)return;
        write('reading-position-'+id,info.value);
      };
      const saveLater=()=>{clearTimeout(hold);hold=setTimeout(record,550);};
      const exit=()=>{if(document.hidden)record();};
      window.addEventListener('scroll',saveLater,{passive:true});
      document.addEventListener('visibilitychange',exit);
      window.addEventListener('pagehide',record);
      T.leave=()=>{
        record();
        window.removeEventListener('scroll',saveLater);
        document.removeEventListener('visibilitychange',exit);
        window.removeEventListener('pagehide',record);
      };
    }
  };
  document.addEventListener('click',ev=>{
    const panel=$('#read-options');
    if(!panel || panel.hidden || ev.target.closest('#read-options,[data-act="read-settings"]'))return;
    actions['read-settings']($('[data-act="read-settings"]'));
  });
  document.addEventListener('keydown',ev=>{
    const panel=$('#read-options');
    if(ev.key==='Escape'&&panel&&!panel.hidden)actions['read-settings']($('[data-act="read-settings"]'));
  });
  window.addEventListener('scroll',updateProgress,{passive:true});
  window.addEventListener('resize',updateProgress);
})();
