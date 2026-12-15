/* A private, device-local anime log. No series, viewing history or ratings are assumed. */
(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,esc:e,icon:I,button:B,link,actions,pages,read,write,toast}=T;
  const types={plan:'想看',doing:'在看',done:'看完'};
  const state={type:'all',query:'',sort:'recent'};
  const number=(v,max=9999)=>Math.round(T.clamp(v,0,max));
  const truncate=(s,max)=>typeof s==='string'?s.trim().slice(0,max):'';
  const covers=['137011945','131203651','179962435','65155216','83047725','61814717'];
  const coverFor=id=>covers[Array.from(id).reduce((v,c)=>v+c.codePointAt(0),0)%covers.length];
  T.cleanShow=raw=>{
    if(!raw||typeof raw.id!=='string'||!/^x[a-z0-9]{8,36}$/.test(raw.id)||!truncate(raw.title,80))return null;
    const show={id:raw.id,title:truncate(raw.title,80),type:Object.hasOwn(types,raw.type)?raw.type:'plan',
      total:number(raw.total),seen:number(raw.seen),rating:number(raw.rating,5),notes:truncate(raw.notes,1500),
      updated:Number.isSafeInteger(raw.updated)&&raw.updated>0&&raw.updated<9000000000000?raw.updated:Date.now()};
    if(show.type==='plan')show.seen=0;
    if(show.type==='done'&&show.total)show.seen=show.total;
    if(show.total&&show.seen>=show.total){show.seen=show.total;show.type='done';}
    return show;
  };
  T.watchlist=()=>{
    const list=read('watch',[]);
    return Array.isArray(list)?list.map(T.cleanShow).filter(Boolean).sort((a,b)=>b.updated-a.updated):[];
  };
  const find=id=>T.watchlist().find(s=>s.id===id);
  function counts(){
    const list=T.watchlist();
    return T.filters([['all','全部 '+list.length],...Object.entries(types).map(([key,label])=>[key,label+' '+list.filter(s=>s.type===key).length])],
      state.type,'watch-filter','观看状态');
  }
  const add=`<button data-act="add-show" class="btn">${I('plus')}记一部番</button>`;
  function emptyList(){
    const preview=T.photo('137011945');
    return `<div class="no-show">
      <figure><a href="#gallery/137011945" class="film-strip">${T.photoImg(preview,'',false,false)}</a><figcaption>${T.credit(preview)}</figcaption></figure>
      <div><i>Episode 01</i><h2>从第一集开始</h2><p>会是哪一部呢？<br>先写个名字，下次就知道从哪集接着看了。</p>${add}</div>
    </div>`;
  }
  function rows(){
    let list=T.watchlist();
    if(!list.length)return emptyList();
    const query=state.query.trim().toLowerCase();
    list=list.filter(s=>(state.type==='all'||s.type===state.type)&&(s.title+' '+s.notes).toLowerCase().includes(query));
    if(state.sort==='rating')list.sort((a,b)=>b.rating-a.rating);
    if(state.sort==='name')list.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
    if(!list.length)return T.empty('这一页暂时空着','可以换个状态，或者搜索另一部。','<button class="btn" data-act="restore-shows">查看全部</button>');
    return `<div class="show-list">${list.map(item=>{
      const finished=item.type==='done', canAdvance=!finished&&item.seen<9999;
      const fraction=finished?1:item.total?item.seen/item.total:0;
      return `<article class="show-item" data-show="${item.id}">
        <button data-act="edit-show" class="show-art" title="编辑${e(item.title)}">${T.photoImg(T.photo(coverFor(item.id)))}<span>${types[item.type]}</span></button>
        <div class="show-body">
          <div class="between"><h2><button data-act="edit-show">${e(item.title)}</button></h2>
            <div class="actions">${B('edit-show','pen','编辑记录')}${B('delete-show','trash','删除记录')}</div></div>
          <div class="show-info">
            <span>${item.type==='plan'?'还没开始':finished?'已看完':'看到第 '+item.seen+' 集'}${item.total?'　/　共 '+item.total+' 集':''}</span>
            ${item.rating?`<span aria-label="评分 ${item.rating} 星">${I('star')} ${item.rating} / 5</span>`:''}
            <span>${T.date(item.updated)}</span>
          </div>
          ${item.total||finished?`<div class="episode-track"><i style="width:${fraction*100}%"></i></div>`:''}
          ${item.notes?`<p>${e(item.notes)}</p>`:''}
          <div class="actions">
            ${canAdvance?`<button class="btn" data-act="next-episode">${I('plus')}${item.type==='plan'?'看了第一集':'又看一集'}</button>`:''}
            ${item.seen>0?B('undo-episode','minus','少记一集'):''}
            ${!finished?'<button data-act="finish-show" class="text-link">标为看完</button>':''}
          </div>
        </div>
      </article>`;
    }).join('')}</div>`;
  }
  pages.watch=()=>`<div class="page frame watch-page">
    ${T.pageHeading('追番手帐','Anime journal',T.watchlist().length?add:link('studio','回小屋'))}
    <div class="toolbar watch-tools" ${T.watchlist().length?'':'hidden'}>
      <div id="shows-tabs">${counts()}</div>
      <label class="inline-search">${I('search')}<input type="search" id="show-search" aria-label="搜索番名或感想" placeholder="番名或感想" value="${e(state.query)}"></label>
      <div class="sort"><select id="show-sort" aria-label="追番排序">${[['recent','最近更新'],['rating','我的评分'],['name','按名称']].map(([v,n])=>
        `<option ${state.sort===v?'selected':''} value="${v}">${n}</option>`).join('')}</select>${I('down')}</div>
    </div>
    <div id="shows">${rows()}</div>
    <p class="footnote">番名、进度和感想保存在当前浏览器。配图来自相册。${T.published?'':link('desk/backup','备份记录')}</p>
  </div>`;
  function draw(){
    if(!$('#shows'))return;
    $('#shows-tabs').innerHTML=counts();$('#shows').innerHTML=rows();
  }
  function save(item){
    const next=T.cleanShow({...item,updated:Date.now()});
    if(!next)return false;
    return write('watch',[next,...T.watchlist().filter(s=>s.id!==next.id)]);
  }
  T.afterWatch=()=>{
    $('#show-search').addEventListener('input',ev=>{state.query=ev.target.value;draw();});
    $('#show-sort').addEventListener('change',ev=>{state.sort=ev.target.value;draw();});
  };
  const showFrom=el=>find(el.closest('[data-show]')?.dataset.show);
  function edit(show){
    const item=show||{id:T.uid(),title:'',type:'plan',total:0,seen:0,notes:'',rating:0};
    const dialog=T.modal(`<div class="sheet-top"><h2 id="dialog-title">${show?'编辑追番记录':'记一部番'}</h2>${B('close','close','关闭')}</div>
      <form class="fields" id="write-show" autocomplete="off">
        <label>番名<input name="title" type="text" value="${e(item.title)}" placeholder="写下名字" required maxlength="80" autofocus></label>
        <div class="two-fields">
          <label>状态<select name="type">${Object.entries(types).map(([k,label])=>`<option value="${k}" ${k===item.type?'selected':''}>${label}</option>`).join('')}</select></label>
          <label>我的评分<select name="rating">${[0,5,4,3,2,1].map(r=>`<option value="${r}" ${r===item.rating?'selected':''}>${r?r+' 星':'暂不评分'}</option>`).join('')}</select></label>
        </div>
        <div class="two-fields">
          <label>已看集数<input name="seen" min="0" max="9999" type="number" inputmode="numeric" value="${item.seen}"></label>
          <label>总集数<input name="total" min="1" max="9999" type="number" inputmode="numeric" placeholder="未定可留空" value="${item.total||''}"></label>
        </div>
        <label>感想<textarea rows="3" name="notes" maxlength="1500" placeholder="想留下的画面或一句感想">${e(item.notes)}</textarea></label>
        <button class="btn primary" type="submit">保存记录</button>
      </form>`,'watch-modal');
    const form=$('#write-show',dialog), inputs=form.elements;
    inputs.namedItem('type').addEventListener('change',ev=>{
      if(ev.target.value==='plan')inputs.seen.value=0;
      if(ev.target.value==='done'&&inputs.total.value)inputs.seen.value=inputs.total.value;
    });
    inputs.seen.addEventListener('input',()=>{
      if(Number(inputs.seen.value)>0&&inputs.namedItem('type').value==='plan')inputs.namedItem('type').value='doing';
      if(Number(inputs.seen.value)<Number(inputs.total.value)&&inputs.namedItem('type').value==='done')inputs.namedItem('type').value='doing';
    });
    inputs.total.addEventListener('input',()=>{
      if(inputs.namedItem('type').value==='done'&&inputs.total.value)inputs.seen.value=inputs.total.value;
    });
    form.addEventListener('submit',ev=>{
      ev.preventDefault();
      const values=Object.fromEntries(new FormData(form));
      if(!values.title.trim()){toast('请写下番名');return;}
      if(values.total&&Number(values.seen)>Number(values.total)){toast('已看集数超过了总集数，请确认一下。');return;}
      const ok=save({...values,id:item.id});
      state.query='';state.type='all';
      T.close();T.refresh();if(ok)toast('已记在追番手帐。');
    });
  }
  actions['add-show']=()=>edit();
  actions['edit-show']=el=>edit(showFrom(el));
  actions['watch-filter']=el=>{state.type=el.dataset.value;draw();};
  actions['restore-shows']=()=>{state.type='all';state.query='';$('#show-search').value='';draw();};
  actions['next-episode']=el=>{
    const record=showFrom(el);
    if(!record)return;
    const done=record.total===record.seen+1;
    save({...record,type:done?'done':'doing',seen:record.seen+1});draw();
    if(done)toast('最后一集，已移到「看完」。');
  };
  actions['undo-episode']=el=>{
    const record=showFrom(el);if(!record)return;
    save({...record,type:'doing',seen:record.seen-1});draw();
  };
  actions['finish-show']=el=>{const item=showFrom(el);if(item){save({...item,type:'done'});draw();}};
  actions['delete-show']=async el=>{
    const item=showFrom(el);
    if(!item||!await T.ask('删除「'+item.title+'」？','进度、评分和感想将一起移除。','删除',true))return;
    write('watch',T.watchlist().filter(s=>s.id!==item.id));
    if(!T.watchlist().length){state.type='all';state.query='';}
    T.refresh();
  };
})();
