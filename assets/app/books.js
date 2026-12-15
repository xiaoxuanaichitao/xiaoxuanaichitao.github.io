/* The photo books use references, so each photograph has only one credit record. */
(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,esc:e,photo:P,photoImg:img,button:B,icon:I,link,love,actions,pages}=T;
  const photos=book=>book.images.map(P).filter(Boolean);
  const theme=book=>Object.hasOwn(T.bookTones,book.tone)?book.tone:'sand';
  const song=book=>T.tracks.find(t=>t.id===book.track);
  const lastPages=new Map();
  T.jacket=(book,index=0)=>{
    const photo=photos(book)[0];
    return `<div class="cloth">
        <div class="jacket-picture">${photo?img(photo,'',true,index>2):I('image')}</div>
        <div class="jacket-title">${e(book.title||'新的影集')}</div>
        <small>PHOTOGRAPHS　/　${T.pad(index+1)}</small>
      </div>`;
  };
  function bookCard(book,index){
    const list=photos(book), track=song(book);
    return `<article class="book-item">
      <a href="#albums/${book.id}" class="book-jacket" data-tone="${theme(book)}" aria-label="翻开影集，${e(book.title)}">${T.jacket(book,index)}</a>
      <div class="between"><h2><a href="#albums/${book.id}">${e(book.title)} ${I('arrow-up-right','external')}</a></h2>${love('albums/'+book.id)}</div>
      <p>${e(book.intro)}</p>
      <div class="book-metadata"><span>${list.length} 张照片</span>${track?`<span>${I('music')}${e(track.title)}</span>`:''}</div>
    </article>`;
  }
  T.bookCard=bookCard;
  const actionsFor=book=>`<div class="actions">
    ${love('albums/'+book.id)}
    ${book.kind==='book'&&!T.published?`<a class="bare" href="#edit-album/${book.id}" aria-label="编辑影集" title="编辑影集">${I('pen')}</a>`:B('share','link','复制影集链接')}
  </div>`;
  function spread(book,p,index,total){
    const note=book.lines?.[p.id]||p.caption||'';
    const where=[p.place,p.year].filter(Boolean).join('　·　');
    return `<button class="book-print" data-act="book-zoom" aria-label="放大照片，${e(p.title)}">
        ${img(p,'',false,false)}<span>${I('zoom')}</span>
      </button>
      <section class="book-script">
        <div class="leaf-top">
          <div class="leaf-count">${total>1?B('book-prev','prev','上一页'):''}
            <span>${T.pad(index+1)}　/　${T.pad(total)}</span>
            ${total>1?B('book-next','next','下一页'):''}
          </div>
          ${love('gallery/'+p.id)}
        </div>
        <div class="leaf-text">
          <h2>${e(p.title)}</h2>
          ${note?'<p>'+e(note)+'</p>':''}
          ${where?'<small>'+e(where)+'</small>':''}
        </div>
        <div class="leaf-credit">${T.credit(p)}<a href="#postcard/${p.id}" aria-label="用这张照片做明信片" title="做明信片" class="bare">${I('mail')}</a></div>
      </section>`;
  }
  function readBook(book){
    if(!book)return T.empty('没有找到这本影集','',link('albums','回到主题影集'));
    const all=T.allBooks(),list=photos(book),track=song(book);
    const next=all[(all.indexOf(book)+1)%all.length];
    const index=Math.max(0,list.findIndex(p=>p.id===lastPages.get(book.id)));
    return `<article class="page frame reading-book" data-tone="${theme(book)}">
      <div class="between book-top">${T.back('albums','全部影集')}${actionsFor(book)}</div>
      <div class="book-title">
        <div><h1>${e(book.title)}</h1>${book.intro?'<p>'+e(book.intro)+'</p>':''}</div>
        <div class="book-options">
          ${track?`<button class="text-link book-tune" data-act="choose-track" data-track="${track.id}" aria-label="播放或暂停配乐，${e(track.title)}" aria-pressed="false"><span>${I('play')}</span>${e(track.title)}</button>`:''}
          ${list.length>1?`<button class="text-link" data-act="book-play">${I('expand')}幻灯片</button>`:''}
        </div>
      </div>
      <div class="spread" aria-live="polite" aria-atomic="true" id="spread">${spread(book,list[index],index,list.length)}</div>
      ${list.length>1?`<div class="leaf-nav">
        ${B('book-prev','left','上一页')}
        <div class="leaf-strip" role="group" aria-label="跳到影集中的照片">${list.map((p,i)=>`<button data-act="book-jump" data-value="${i}" aria-pressed="${i===index}" aria-label="第 ${i+1} 页，${e(p.title)}">${img(p)}</button>`).join('')}</div>
        ${B('book-next','right','下一页')}
      </div>`:''}
      <div class="next-piece"><span>下一本影集</span>${link('albums/'+next.id,next.title)}</div>
    </article>`;
  }
  pages.albums=id=>{
    if(id)return readBook(T.findBook(id));
    return `<div class="page frame book-index">
      ${T.pageHeading('主题影集','Photo books',T.published?link('gallery','回到相册'):`<a class="btn" href="#edit-album">${I('plus')}新建影集</a>`)}
      <div class="album-intro"><p>按心情挑一本，翻一翻，听一听。</p>${T.published?link('credits','摄影署名'):link('gallery','回到相册')}</div>
      <div class="books-row">${T.allBooks().map(bookCard).join('')}</div>
      <p class="footnote">每张照片的摄影师和来源都在内页。${T.published?link('credits','摄影署名'):link('desk/photos','管理照片和影集')}</p>
    </div>`;
  };
  T.afterAlbums=id=>{
    const book=T.findBook(id);
    if(!book||!$('#spread'))return;
    const pages=photos(book),spreadBox=$('#spread'),strip=$('.leaf-strip');
    let index=Math.max(0,pages.findIndex(p=>p.id===lastPages.get(book.id)));
    function center(){
      if(!strip)return;
      const button=$('button[aria-pressed="true"]',strip);
      const x=button.offsetLeft+(button.clientWidth-strip.clientWidth)/2;
      strip.scrollTo({left:x,behavior:'instant'});
    }
    function show(n){
      const newIndex=(n+pages.length)%pages.length;
      if(newIndex===index||!spreadBox.isConnected)return;
      index=newIndex;
      const p=pages[index];
      lastPages.set(id,p.id);
      // Keep the tapped image attached through touchend when a swipe turns the page.
      const update=document.createElement('template');
      update.innerHTML=spread(book,p,index,pages.length);
      const original=$('.book-print',spreadBox),next=$('.book-print',update.content);
      const current=$('img',original),photo=$('img',next);
      current.src=photo.src;current.alt=photo.alt;
      original.setAttribute('aria-label',next.getAttribute('aria-label'));
      $('.book-script',spreadBox).replaceWith($('.book-script',update.content));
      $$('.leaf-strip button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
      center();
    }
    const open=start=>{
      const leaves=pages.map(p=>book.lines?.[p.id]?{...p,caption:book.lines[p.id]}:p);
      T.openPhoto(pages[index].id,leaves,start,false,p=>show(leaves.indexOf(p)));
    };
    actions['book-zoom']=()=>open(false);
    actions['book-play']=()=>open(true);
    const step=(el,n)=>{
      show(index+n);
      if(!el.isConnected)$('[data-act="'+el.dataset.act+'"]',spreadBox)?.focus({preventScroll:true});
    };
    actions['book-prev']=el=>step(el,-1);
    actions['book-next']=el=>step(el,1);
    actions['book-jump']=el=>show(Number(el.dataset.value));
    const keys=ev=>{
      if(ev.metaKey||ev.ctrlKey||ev.altKey||T.popup.open||$('#ask').open||ev.target.closest('input,textarea,select,#player-dock'))return;
      const step=ev.key==='ArrowRight'?1:ev.key==='ArrowLeft'?-1:0;
      if(!step)return;
      ev.preventDefault();show(index+step);
      if(ev.target.closest('.leaf-strip'))$('[aria-pressed="true"]',strip).focus({preventScroll:true});
    };
    let start=null,swiped=false;
    spreadBox.addEventListener('pointerdown',ev=>{
      swiped=false;
      start=ev.isPrimary&&ev.pointerType==='touch'?{x:ev.clientX,y:ev.clientY,image:!!ev.target.closest('.book-print')}:null;
    });
    spreadBox.addEventListener('pointercancel',()=>{start=null;});
    spreadBox.addEventListener('pointerup',ev=>{
      if(!start)return;
      const dx=ev.clientX-start.x,dy=ev.clientY-start.y,tapped=start.image&&Math.hypot(dx,dy)<9;
      start=null;
      if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy)){
        swiped=true;show(index+(dx<0?1:-1));
      }else if(tapped){
        // Mobile browsers sometimes suppress a click immediately following a swipe.
        swiped=true;
        $('.book-print',spreadBox).focus({preventScroll:true});
        open(false);
      }
    });
    spreadBox.addEventListener('click',ev=>{
      if(swiped&&ev.detail){ev.stopPropagation();ev.preventDefault();}
      swiped=false;
    },true);
    document.addEventListener('keydown',keys);
    window.addEventListener('resize',center);
    center();
    T.leave=()=>{
      document.removeEventListener('keydown',keys);
      window.removeEventListener('resize',center);
      for(const action of ['book-zoom','book-play','book-prev','book-next','book-jump'])delete actions[action];
    };
  };
})();
