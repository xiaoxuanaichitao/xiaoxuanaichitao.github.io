(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,clamp,esc:e,icon:I,button:B,photo:P,photoList,photoURL,photoImg,credit,love,link,actions,pages,filters,empty,read,write} = T;
  const state={group:'全部', layout:read('gallery-layout','wall'), query:'', sort:'精选'};
  const more = p=>[p.title,p.group,p.group==='街巷'?'日系街景':'',p.alt,p.author,p.place,p.year,p.caption].join(' ').toLowerCase();
  function visible() {
    const query=state.query.trim().toLowerCase();
    let list=photoList().filter(p=>{
      if(state.group==='已收藏') return T.isSaved('gallery/'+p.id);
      if(state.group==='本机') return p.kind==='photo';
      return state.group==='全部'||p.group===state.group;
    });
    if(query)list=list.filter(p=>more(p).includes(query));
    if(state.sort==='年份') list.sort((a,b)=>((b.year||0)-(a.year||0)));
    if(state.sort==='名称') list.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
    return list;
  }
  function tile(p,i) {
    const extras=p.kind==='photo'&&!T.published ? B('edit-photo','pen','编辑照片','data-id="'+p.id+'"','on-art edit-on-art'):'';
    return `<figure class="photo-tile" style="--photo-ratio:${p.width}/${p.height}">
      <button type="button" data-act="photo" data-id="${p.id}" aria-label="查看照片，${e(p.title)}" class="photo-opener art-link">
        ${photoImg(p,'',true,i>5)}
        <span class="photo-view">${I('expand')}</span>
      </button>
      ${love('gallery/'+p.id,'on-art')}${extras}
      <figcaption>
        <button type="button" data-act="photo" data-id="${p.id}" title="${e(p.title)}">${e(p.title)}</button>
        ${credit(p,true)}
      </figcaption>
    </figure>`;
  }
  function tiles(list,mode=state.layout) {
    if(!list.length)return empty('这里还没有照片','换一个分类或搜索词试试。','<button class="btn" data-act="reset-gallery">看全部照片</button>');
    return `<div class="photo-grid ${mode==='wall'?'wall':'square'}">${list.map(tile).join('')}</div>`;
  }
  T.photoTiles=tiles;
  T.visiblePhotos=visible;
  // Keep the first row in reading order; the next photograph fills the shortest column.
  let stopLayout=()=>{};
  function layoutWall(){
    stopLayout();
    const wall=$('#photos .wall');
    if(!wall || !window.ResizeObserver)return;
    const figures=$$('.photo-tile',wall);
    let frame=0;
    wall.classList.add('arranged');
    function arrange(){
      if(!wall.isConnected)return;
      const style=getComputedStyle(wall);
      const count=parseInt(style.getPropertyValue('--columns'),10)||3;
      const unit=parseFloat(style.gridAutoRows);
      const space=parseFloat(style.columnGap)*1.52;
      const heights=figures.map(f=>f.getBoundingClientRect().height);
      const tops=Array(count).fill(1);
      figures.forEach((f,i)=>{
        const col=tops.indexOf(Math.min(...tops));
        const rows=Math.max(1,Math.ceil((heights[i]+space)/unit));
        f.style.gridColumn=String(col+1);
        f.style.gridRow=tops[col]+' / span '+rows;
        tops[col]+=rows;
      });
    }
    function queue(){cancelAnimationFrame(frame);frame=requestAnimationFrame(arrange);}
    const observer=new ResizeObserver(queue);
    for(const figure of figures)observer.observe(figure);
    window.addEventListener('resize',queue);
    stopLayout=()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize',queue);
      stopLayout=()=>{};
    };
    arrange();
  }
  function filterRow(){
    const groups=['全部',...T.photoGroups().map(g=>[g,g==='街巷'?'日系街景':g]),'已收藏'];
    if(T.items('photo').length)groups.push(['本机',T.published?'小桃选图':'本机']);
    if(!groups.some(g=>(typeof g==='string'?g:g[0])===state.group))state.group='全部';
    return filters(groups,state.group,'gallery-filter','相册分类');
  }
  const modes=()=>['wall','grid'].map((v,i)=>B('gallery-mode',i?'grid':'wall',i?'方格视图':'原比例视图',`data-value="${v}" aria-pressed="${state.layout===v}"`)).join('');
  function renderList() {
    if(!$('#photos'))return;
    const list=visible();
    $('#photos').innerHTML=tiles(list);
    $('#photo-count').textContent=list.length+' 张';
    $('[data-act="slideshow"]').disabled=!list.length;
    $$('.gallery-view').forEach(view=>view.innerHTML=modes());
    $('#photo-tabs').innerHTML=filterRow();
    layoutWall();
  }
  pages.gallery = id=>{
    if(id&&!visible().some(p=>p.id===id)){state.group='全部';state.query='';}
    const tabs=filterRow(), list=visible();
    return `<div class="page frame gallery">
      ${T.pageHeading('相册','Photo album',T.published?link('saved','收藏夹'):`<button class="btn" data-act="import-photo">${I('plus')}导入照片</button>`)}
      <div class="album-intro"><p>收集一点花、海风和巷子里的光。</p>
        <div class="album-links"><a class="text-link" href="#albums">${I('book')}主题影集</a>${link('credits','摄影署名')}</div>
      </div>
      <div class="toolbar album-tabs">
        <div id="photo-tabs">${tabs}</div>
        <div class="modes gallery-view" id="gallery-view">${modes()}</div>
      </div>
      <div class="album-tools">
        <label class="inline-search">${I('search')}<input type="search" id="photo-search" value="${e(state.query)}" placeholder="${matchMedia('(max-width:600px)').matches?'搜索相册':'搜照片、地点或摄影师'}" aria-label="搜索相册"></label>
        <span id="photo-count" role="status">${list.length} 张</span>
        <label class="sort"><select id="photo-sort" aria-label="照片排序">
          ${['精选','年份','名称'].map((v,i)=>`<option ${v===state.sort?'selected':''} value="${v}">${['精选顺序','年份从新到旧','按名称'][i]}</option>`).join('')}
        </select>${I('down')}</label>
        <button type="button" class="text-link show-slides" data-act="slideshow" ${list.length?'':'disabled'}>${I('play')}幻灯片</button>
        <div class="modes gallery-view tiny-view">${modes()}</div>
      </div>
      <div id="photos">${tiles(list)}</div>
      <p class="footnote">精选照片来自 Wikimedia Commons，原作者和许可见每张大图。${T.published?'':'自己导入的照片默认只存在这台设备的浏览器里。'+link('desk/photos','管理照片')}</p>
    </div>`;
  };
  T.afterGallery = id=>{
    layoutWall();
    const small=matchMedia('(max-width:600px)');
    const label=()=>{if($('#photo-search'))$('#photo-search').placeholder=small.matches?'搜索相册':'搜照片、地点或摄影师';};
    small.addEventListener?.('change',label);
    T.leave=()=>{stopLayout();small.removeEventListener?.('change',label);};
    $('#photo-search').addEventListener('input', ev=>{state.query=ev.target.value;renderList();});
    $('#photo-sort').addEventListener('change', ev=>{state.sort=ev.target.value;renderList();});
    if(id) {
      if(P(id)) openPhoto(id,visible(),false,true);
      else T.toast('这张照片不在当前相册里');
    }
  };
  actions['gallery-filter']=el=>{state.group=el.dataset.value;renderList();};
  actions['gallery-mode']=el=>{state.layout=el.dataset.value;write('gallery-layout',state.layout);renderList();};
  actions['reset-gallery']=()=>{
    state.group='全部';state.query='';$('#photo-search').value='';renderList();
  };
  actions.photo=el=>{
    if(el.closest('.reading')){
      const article=T.findPost(T.id);
      if(article){openPhoto(el.dataset.id,T.imageRefs(article).map(P).filter(Boolean));return;}
    }
    const fromSaved=T.route==='saved';
    const list=fromSaved?photoList().filter(p=>T.isSaved('gallery/'+p.id)):T.route==='gallery'?visible():photoList();
    openPhoto(el.dataset.id,list,false,T.beginViewer(el.dataset.id));
  };
  actions.slideshow=()=>{const list=visible();if(list.length)openPhoto(list[0].id,list,true,T.beginViewer(list[0].id));};
  T.openPhoto=openPhoto;
  function openPhoto(id,photos=photoList(),play=false,viaRoute=false,onViewed) {
    if(!P(id))return;
    if(!photos.some(p=>p.id===id))photos=[P(id)];
    let index=photos.findIndex(p=>p.id===id);
    let interval,zoom=1,x=0,y=0,pointer=null,auto=play,moved=false;
    const points=new Map();
    let pinch;
    const dialog=T.modal(`<div class="viewer-shell">
      <div class="viewer-top">
        <span id="photo-num"></span>
        <div class="viewer-tools">
          ${B('image-play','play','播放幻灯片')}
          ${B('zoom-out','minusZoom','缩小')}
          <button id="zoom-label" data-act="zoom-fit" aria-label="还原大小">100%</button>
          ${B('zoom-in','zoom','放大')}
          <span id="viewer-like"></span>
          ${B('close','close','关闭大图','autofocus')}
        </div>
      </div>
      <div id="stage">
        <div id="pan"><img id="large" draggable="false" alt=""></div>
        ${B('image-prev','prev','上一张照片','','at-left')}
        ${B('image-next','next','下一张照片','','at-right')}
      </div>
      <div class="viewer-details"></div>
    </div>`,'viewer',reason=>{
      clearInterval(interval);
      image.onload=image.onerror=null;
      document.removeEventListener('keydown',keys);
      window.removeEventListener('resize',transform);
      document.removeEventListener('visibilitychange',watch);
      if(viaRoute && reason!=='navigate'&&location.hash.startsWith('#gallery/')) {
        if(history.state?.wall&&reason==='dismiss')history.back();
        else {T.setViewerId('');document.title='相册 · 小桃';}
      }
      if(state.group==='已收藏') renderList();
      if(T.route==='saved'&&reason!=='navigate'&&!location.hash.startsWith('#gallery'))T.refresh?.();
      if(reason==='dismiss')onViewed?.(photos[index]);
    });
    const stage=$('#pan'),image=$('#large');
    const count=photos.length;
    const playButton=$('[data-act="image-play"]');
    for(const btn of $$('[data-act^="image-"]',dialog)) btn.hidden=count===1;
    function watch(){
      clearInterval(interval);
      if(auto&&count>1&&!document.hidden) interval=setInterval(()=>show(index+1),4800);
      playButton.innerHTML=I(auto?'pause':'play');
      playButton.title=auto?'暂停幻灯片':'播放幻灯片';
      playButton.setAttribute('aria-label',playButton.title);
      playButton.setAttribute('aria-pressed',auto);
    }
    function stop(){if(auto){auto=false;watch();}}
    function transform() {
      if(!image.isConnected)return;
      const dx=Math.max(0,(image.offsetWidth*zoom-stage.clientWidth)/2);
      const dy=Math.max(0,(image.offsetHeight*zoom-stage.clientHeight)/2);
      x=clamp(x,-dx,dx);y=clamp(y,-dy,dy);
      image.style.transform=`translate3d(${x}px,${y}px,0) scale(${zoom})`;
      stage.classList.toggle('panned',zoom>1);
      $('#zoom-label').textContent=Math.round(zoom*100)+'%';
      $('[data-act="zoom-in"]').disabled=zoom>=4;
      $('[data-act="zoom-out"]').disabled=zoom<=1;
    }
    function magnify(level,clientX,clientY) {
      stop();
      const next=clamp(level,1,4);
      const box=stage.getBoundingClientRect();
      if(clientX!==undefined){
        const rx=clientX-box.x-box.width/2,ry=clientY-box.y-box.height/2;
        x=rx-(rx-x)*next/zoom;y=ry-(ry-y)*next/zoom;
      }
      zoom=next;
      if(zoom===1){x=0;y=0;}
      transform();
    }
    function show(n) {
      index=(n+count)%count;
      zoom=1;x=0;y=0;pointer=null;points.clear();pinch=null;
      const p=photos[index];
      image.src=photoURL(p);
      image.alt=p.alt || p.title;
      $('#photo-num').textContent=T.pad(index+1)+'  /  '+T.pad(count);
      $('#viewer-like').innerHTML=love('gallery/'+p.id);
      $('.viewer-details',dialog).innerHTML=`<div class="image-meta">
          <div class="photo-title"><h2 id="dialog-title">${e(p.title)}</h2><span>${e([p.place,p.year].filter(Boolean).join(' · '))}</span></div>
          ${p.caption?'<p>'+e(p.caption)+'</p>':''}
        </div>
        <div class="source-side">${credit(p)}
          <div class="viewer-links">
            <a href="#postcard/${p.id}" class="text-link">${I('mail')}做明信片</a>
            ${p.kind==='photo'&&!T.published?B('edit-photo','pen','编辑照片',`data-id="${p.id}"`):B('share','link','复制照片链接',`data-path="gallery/${p.id}"`)}
          </div>
        </div>`;
      if(viaRoute) {
        T.setViewerId(p.id);
        document.title=p.title+' · 相册 · 小桃';
      }
      transform();watch();
    }
    function advance(direction){stop();show(index+direction);}
    function keys(ev) {
      if($('#ask').open||ev.ctrlKey||ev.metaKey||ev.altKey)return;
      if(ev.key==='ArrowLeft')advance(-1);
      else if(ev.key==='ArrowRight')advance(1);
      else if(ev.key==='+'||ev.key==='=')magnify(zoom+.5);
      else if(ev.key==='-')magnify(zoom-.5);
      else if(ev.key==='0')magnify(1);
      else return;
      ev.preventDefault();
    }
    actions['image-play']=()=>{if(zoom!==1)magnify(1);auto=!auto;watch();};
    actions['image-next']=()=>advance(1);
    actions['image-prev']=()=>advance(-1);
    actions['zoom-in']=()=>magnify(zoom+.5);
    actions['zoom-out']=()=>magnify(zoom-.5);
    actions['zoom-fit']=()=>magnify(1);
    image.onload=transform;
    image.onerror=()=>{stop();T.toast('照片加载失败，请检查本地文件');};
    stage.addEventListener('wheel',ev=>{
      ev.preventDefault();
      magnify(Math.round((zoom+(ev.deltaY<0?.25:-.25))*4)/4,ev.clientX,ev.clientY);
    },{passive:false});
    stage.addEventListener('pointerdown',ev=>{
      if(ev.button!==0)return;
      stage.setPointerCapture(ev.pointerId);
      points.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
      if(points.size===2) {
        const [a,b]=[...points.values()];
        pinch={distance:Math.max(5,Math.hypot(a.x-b.x,a.y-b.y)),zoom};
        pointer=null;
        moved=true;
      }else if(points.size===1){
        pointer={startX:ev.clientX,startY:ev.clientY,x,y};
        moved=false;
      }
    });
    stage.addEventListener('pointermove',ev=>{
      if(!points.has(ev.pointerId))return;
      points.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
      if(pinch&&points.size>=2){
        const [a,b]=[...points.values()];
        magnify(pinch.zoom*Math.hypot(a.x-b.x,a.y-b.y)/pinch.distance,(a.x+b.x)/2,(a.y+b.y)/2);
      }else if(pointer){
        const dx=ev.clientX-pointer.startX,dy=ev.clientY-pointer.startY;
        if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
        if(zoom>1){x=pointer.x+dx;y=pointer.y+dy;transform();}
      }
    });
    stage.addEventListener('pointercancel',()=>{points.clear();pointer=null;pinch=null;});
    stage.addEventListener('pointerup',ev=>{
      points.delete(ev.pointerId);
      if(pinch){if(!points.size)pinch=null;return;}
      if(!pointer)return;
      const dx=ev.clientX-pointer.startX,dy=ev.clientY-pointer.startY;
      pointer=null;
      if(zoom===1&&Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.45)advance(dx<0?1:-1);
      else if(!moved) magnify(zoom>1?1:2,ev.clientX,ev.clientY);
    });
    document.addEventListener('keydown',keys);
    window.addEventListener('resize',transform);
    document.addEventListener('visibilitychange',watch);
    show(index);
  }
  document.addEventListener('tao:saved',()=>{
    if(state.group==='已收藏'&&!T.popup.open)renderList();
  });
})();
