/* A photo picker shared by the journal, projects and postcard editor. */
(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,icon:I,button:B,esc:e,link,photo:P,decorativeThumb:img,pages,actions,read,write,clamp,toast}=T;
  T.choosePhoto=(selected,pick,{allowNone=false,limit=T.maxBookSize}={})=>{
    const multi=Array.isArray(selected), chosen=new Set(multi?selected:[selected]);
    const groups=['全部',...T.photoGroups().map(group=>group==='街巷'?['街巷','日系街景']:group),'已收藏'];
    if(T.items('photo').length)groups.push(['本机',T.published?'小桃选图':'本机']);
    if(multi)groups.push('已选');
    let current='全部';
    const box=T.modal(`<div class="sheet-top"><h2 id="dialog-title">${multi?'挑选影集照片':'挑一张照片'}</h2>${B('close','close','关闭相册')}</div>
      <div class="toolbar">${T.filters(groups,'全部','choose-category','照片分类')}
        ${allowNone?'<button class="text-link" type="button" data-act="cover-none">不用封面</button>':''}
      </div>
      <div class="photo-choices"></div>
      ${multi?`<div class="between pick-end"><small role="status"></small><button class="btn primary" data-act="choose-done" type="button">确认选择</button></div>`:''}`,
      multi?'photo-picker multi-picker':'photo-picker',()=>{
        for(const name of ['choose-category','choose-cover','cover-none','choose-done'])delete actions[name];
      });
    function paintSelection(){
      if(!multi)return;
      const ids=[...chosen];
      $('.pick-end small',box).textContent='已选 '+chosen.size+' / '+limit+' 张';
      $$('.photo-choices button',box).forEach(b=>{
        const id=b.dataset.id;
        b.setAttribute('aria-pressed',chosen.has(id));
        b.dataset.order=String(ids.indexOf(id)+1);
      });
    }
    function setChoices(group){
      current=group;
      const list=group==='已选'?[...chosen].map(P).filter(Boolean):T.photoList().filter(p=>group==='全部'||(group==='本机'?p.kind==='photo':group==='已收藏'?T.isSaved('gallery/'+p.id):p.group===group));
      $$('.filters button',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===group));
      $('.photo-choices',box).innerHTML=list.length?list.map(p=>`<button data-act="choose-cover" data-id="${p.id}" aria-pressed="${chosen.has(p.id)}">${img(p)}<span>${e(p.title)}</span></button>`).join(''):T.empty(group==='已选'?'还没有选中照片':'还没有收藏的照片');
      $('.photo-choices',box).scrollTop=0;
      paintSelection();
    }
    actions['choose-category']=el=>setChoices(el.dataset.value);
    actions['choose-cover']=el=>{
      const id=el.dataset.id;
      if(!multi){T.close();pick(id);return;}
      if(chosen.has(id))chosen.delete(id);
      else if(chosen.size<limit)chosen.add(id);
      else {toast('一本影集最多放 '+limit+' 张照片');return;}
      if(current==='已选'){
        const top=$('.photo-choices',box).scrollTop;
        setChoices(current);$('.photo-choices',box).scrollTop=top;
      }else paintSelection();
    };
    actions['choose-done']=()=>{T.close();pick([...chosen]);};
    actions['cover-none']=()=>{T.close();pick('');};
    setChoices('全部');
  };

  const papers={
    cream:['米白','#fffaf0','#37322d','#b56858','#8c7967'],
    petal:['胭粉','#f9e8e4','#463130','#ad564c','#8d716d'],
    leaf:['茶绿','#edf0e7','#26382e','#6e8565','#6a7d70'],
    ink:['青墨','#252d36','#fbf6e9','#f0b393','#cec9bf']
  };
  const presets={portrait:'竖笺',wide:'横笺'};
  const fresh=id=>({cover:id||'112897628',title:P(id||'112897628')?.title||'',to:'亲爱的你',body:'路上看见这片风景，\n忍不住想寄给你。\n\n愿你的今天，也有片刻的好天气。',from:'小桃',paper:'cream',format:'portrait',scale:1,position:50,dated:true});
  let draft,paintCard;
  const safe=(value,len)=>typeof value==='string'?Array.from(value).slice(0,len).join(''):'';
  T.normalizePostcard=data=>{
    const card=fresh(P(data?.cover)?.id);
    if(!data||typeof data!=='object')return card;
    for(const [name,max] of Object.entries({title:22,to:20,body:300,from:20})){
      if(typeof data[name]==='string')card[name]=safe(data[name],max);
    }
    card.paper=Object.hasOwn(papers,data.paper)?data.paper:'cream';
    card.format=Object.hasOwn(presets,data.format)?data.format:'portrait';
    card.dated=data.dated!==false;
    card.scale=clamp(data.scale||1,.76,1.22);
    card.position=clamp(data.position??50,0,100);
    return card;
  };
  function formText(key,title,max){
    return `<label>${title}<input type="text" name="${key}" autocomplete="off" maxlength="${max}" value="${e(draft[key])}"></label>`;
  }
  pages.postcard=id=>{
    draft=T.normalizePostcard(read('card',null));
    if(P(id)&&id!==draft.cover){
      if(!draft.title||draft.title===P(draft.cover)?.title)draft.title=P(id).title.slice(0,22);
      draft.cover=id;draft.position=50;
    }
    return `<div class="page frame card-page">
      ${T.pageHeading('花信明信片','Postcards',link('studio','回小屋'))}
      <div class="card-layout">
        <section class="preview-side">
          <button type="button" id="card-easel" data-act="card-proof" aria-label="放大预览明信片" aria-haspopup="dialog" disabled>
            <canvas id="postcard" role="img" aria-label="明信片预览"></canvas><span>${I('zoom')}</span>
          </button>
          <div class="card-caption" id="card-caption"></div>
        </section>
        <form id="card-editor" class="fields">
          <div class="between"><button class="btn" type="button" data-act="pick-card-photo">${I('image')}挑选照片</button>
            <button type="button" data-act="mix-card" class="text-link">${I('random')}随机风景</button></div>
          <label class="slide-line">取景位置<input type="range" name="position" min="0" max="100" step="1" value="${draft.position}"></label>
          <div class="paper-choices"><div>${Object.entries(papers).map(([k,[name,color]])=>`<button type="button" class="color-sample" title="${name}" aria-label="${name}纸" style="--swatch:${color}" data-act="set-paper" data-value="${k}" aria-pressed="${draft.paper===k}"></button>`).join('')}</div>
            ${T.filters(Object.entries(presets),draft.format,'card-format','明信片版式')}</div>
          ${formText('title','题名',22)}
          <div class="two-fields">${formText('to','写给',20)}${formText('from','落款',20)}</div>
          <label><span class="between">正文<small id="card-lines" aria-hidden="true"></small></span>
            <textarea rows="5" name="body" maxlength="300" aria-label="正文" aria-describedby="card-alert">${e(draft.body)}</textarea></label>
          <div class="between"><label class="slide-line">字号<input type="range" name="scale" min=".76" max="1.22" step=".02" value="${draft.scale}"></label>
            <label class="check-field"><input type="checkbox" name="dated" ${draft.dated?'checked':''}>印上日期</label></div>
          <p id="card-alert" class="card-error" role="status"></p>
          <div class="actions output-card">
            <button class="btn primary" type="button" data-act="card-png" disabled>${I('download')}保存 PNG</button>
            <button class="btn" type="button" data-act="card-proof" aria-haspopup="dialog" disabled>${I('zoom')}放大预览</button>
          </div>
          <div class="between card-status"><small id="card-saved">草稿会保存在当前浏览器。</small>
            <button class="text-link" type="button" data-act="card-reset">重置明信片</button></div>
        </form>
      </div>
    </div>`;
  };
  function wrapped(ctx,text,width) {
    const out=[];
    const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-CN',{granularity:'grapheme'}):null;
    for(const part of text.split(/\r?\n/)){
      let line='';
      const list=graphemes?Array.from(graphemes.segment(part),p=>p.segment):Array.from(part);
      for(const letter of list){
        if(line&&ctx.measureText(line+letter).width>width){
          out.push(line);line='';
        }
        line+=letter;
      }
      out.push(line);
    }
    return out;
  }
  function crop(ctx,image,x,y,w,h,focus){
    const {naturalWidth:iw,naturalHeight:ih}=image;
    const factor=Math.max(w/iw,h/ih), ww=w/factor,hh=h/factor;
    ctx.drawImage(image,(iw-ww)*focus,(ih-hh)*focus,ww,hh,x,y,w,h);
  }
  function stamp(ctx,x,y,accent){
    ctx.save();ctx.translate(x,y);ctx.rotate(-.25);
    ctx.strokeStyle=ctx.fillStyle=accent;
    ctx.lineWidth=2.5;ctx.globalAlpha=.8;
    for(const r of [60,52]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();}
    for(let n=0;n<5;n++){
      ctx.rotate(Math.PI*2/5);
      ctx.beginPath();ctx.ellipse(0,-21,13,19,0,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=.6;
    for(let i=-1;i<=1;i++){
      ctx.beginPath();ctx.moveTo(-160,15*i);ctx.bezierCurveTo(-120,15*i-15,-95,15*i+13,-54,15*i);ctx.stroke();
    }
    ctx.restore();
  }
  // Draw the same canvas that is offered for download. Long copy is never silently cut off.
  function render(canvas,image,card,p){
    const portrait=card.format==='portrait';
    const width=canvas.width=portrait?1500:2120;
    const height=canvas.height=portrait?2030:1360;
    const ctx=canvas.getContext('2d');
    const [,paper,ink,accent,muted]=papers[card.paper];
    ctx.fillStyle=paper;ctx.fillRect(0,0,width,height);
    const serif=' "Tao Song", "Songti SC", "SimSun", serif';
    const sans=' "DM Sans", "Microsoft YaHei", sans-serif';
    ctx.textAlign='left';ctx.textBaseline='alphabetic';
    const margin=portrait?70:76;
    const x=portrait?102:1120,r=width-(portrait?102:92),y=portrait?1064:193;
    const col=r-x;
    const draw=(value,font,color,left,bottom,max,align='left')=>{
      ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;
      if(value)ctx.fillText(value,left,bottom,max);
    };
    crop(ctx,image,margin,margin,portrait?1360:966,portrait?842:1125,card.position/100);
    draw('POST  CARD',`500 26px${sans}`,accent,x,y-74,col-260);
    draw(card.title,`500 58px${serif}`,ink,x,y+12,col-176);
    stamp(ctx,r-58,y-38,accent);
    ctx.strokeStyle=muted;ctx.globalAlpha=.35;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(x,y+68);ctx.lineTo(r,y+68);ctx.stroke();ctx.globalAlpha=1;
    const font=Math.round((portrait?43:41)*card.scale);
    draw(card.to,`500 ${font}px${serif}`,ink,x,y+156,col);
    ctx.font=`500 ${font}px${serif}`;
    const body=wrapped(ctx,card.body,col-10);
    const first=y+(card.to?257:159);
    const lineHeight=Math.round(font*1.72);
    const limit=height-337;
    const max=Math.floor((limit-first)/lineHeight)+1;
    for(let i=0;i<Math.min(body.length,max);i++)draw(body[i],`500 ${font}px${serif}`,ink,x,first+i*lineHeight,col);
    draw(card.from,`500 43px${serif}`,ink,r,height-222,col*.63,'right');
    if(card.dated)draw(T.date().replaceAll('-',' . '),`500 28px${sans}`,muted,x,height-220,col*.35);
    ctx.strokeStyle=muted;ctx.globalAlpha=.3;
    ctx.beginPath();ctx.moveTo(margin,height-148);ctx.lineTo(width-margin,height-148);ctx.stroke();ctx.globalAlpha=1;
    const attribution=p.kind==='photo'?[p.author||(T.published?'小桃选图':'本机照片'),p.source].filter(Boolean).join('   ·   '):
      `${p.author}   ·   commons.wikimedia.org/?curid=${p.id}   ·   ${p.license}`;
    const license=p.licenseUrl?.includes('creativecommons.org')?p.licenseUrl.replace(/^https?:\/\//,''):'';
    draw('摄影  '+attribution,`500 26px${sans}`,muted,margin,height-93,width-2*margin);
    draw([p.original,license,'已裁切排版'].filter(Boolean).join('   /   '),`500 22px${sans}`,muted,margin,height-50,width-2*margin);
    return {max,total:body.length};
  }
  // Inspect the exported pixels without reflowing text or decoding the photo again.
  function proof(original){
    const {width,height}=original;
    const box=T.modal(`<div class="proof-tools">
      <h2 id="dialog-title">明信片预览</h2>
      <span>${width} × ${height} px</span>${B('close','close','关闭预览','autofocus')}
    </div>
    <div class="proof-area" tabindex="0" role="region" aria-label="明信片成品，放大后可滚动查看">
      <canvas width="${width}" height="${height}" role="img" aria-label="${e(original.getAttribute('aria-label'))}"></canvas>
    </div>
    <div class="proof-tools">
      <div class="proof-scale">
        ${B('proof-out','minusZoom','缩小预览')}
        <button type="button" data-act="proof-fit" aria-label="适应窗口" title="适应窗口"></button>
        ${B('proof-in','zoom','放大预览')}
        ${B('proof-pixels','expand','按原始尺寸查看')}
      </div>
      <button class="btn primary" type="button" data-act="card-png">${I('download')}保存 PNG</button>
    </div>`,'card-proof',()=>{
      observer.disconnect();
      document.removeEventListener('keydown',key);
      for(const act of ['proof-out','proof-in','proof-fit','proof-pixels'])delete actions[act];
    });
    const area=$('.proof-area',box),preview=$('canvas',area);
    preview.getContext('2d').drawImage(original,0,0);
    const out=$('[data-act="proof-out"]',box),into=$('[data-act="proof-in"]',box);
    const fitButton=$('[data-act="proof-fit"]',box),pixels=$('[data-act="proof-pixels"]',box);
    let scale=1,fit=1;
    function zoom(value,fx=.5,fy=.5){
      const before=preview.getBoundingClientRect(),frame=area.getBoundingClientRect();
      const x=(frame.left+area.clientWidth*fx-before.left)/before.width;
      const y=(frame.top+area.clientHeight*fy-before.top)/before.height;
      scale=clamp(value,fit,1);
      preview.style.width=Math.round(width*scale)+'px';
      area.scrollLeft=x*preview.clientWidth-area.clientWidth*fx;
      area.scrollTop=y*preview.clientHeight-area.clientHeight*fy;
      fitButton.textContent=Math.round(scale*100)+'%';
      out.disabled=scale<=fit;
      into.disabled=scale>=1;
      pixels.setAttribute('aria-pressed',scale>=1);
      pixels.innerHTML=I(scale>=1?'shrink':'expand');
      pixels.setAttribute('aria-label',pixels.title=scale>=1?'适应窗口':'按原始尺寸查看');
      area.classList.toggle('magnified',scale>fit);
    }
    function reset(){
      fit=Math.min(1,(area.offsetWidth-24)/width,(area.offsetHeight-24)/height);
      zoom(fit);
    }
    const observer=new ResizeObserver(reset);
    observer.observe(box);
    reset();
    actions['proof-in']=()=>zoom(scale*1.55);
    actions['proof-out']=()=>zoom(scale/1.55);
    actions['proof-fit']=reset;
    actions['proof-pixels']=()=>zoom(scale===1?fit:1);
    function key(ev){
      if(ev.metaKey||ev.ctrlKey||ev.altKey)return;
      const name=({'+':'in','=':'in','-':'out','0':'fit','1':'pixels'})[ev.key];
      if(name){ev.preventDefault();actions['proof-'+name]();}
    }
    document.addEventListener('keydown',key);
    let start;
    preview.addEventListener('pointerdown',ev=>{
      if(ev.button!==0||ev.pointerType==='touch')return;
      start={x:ev.clientX,y:ev.clientY,left:area.scrollLeft,top:area.scrollTop};
      preview.setPointerCapture(ev.pointerId);
    });
    preview.addEventListener('pointermove',ev=>{
      if(!start||!preview.hasPointerCapture(ev.pointerId))return;
      area.scrollTo(start.left+start.x-ev.clientX,start.top+start.y-ev.clientY);
    });
    preview.addEventListener('pointercancel',()=>{start=null;});
    preview.addEventListener('click',ev=>{
      const moved=start&&Math.hypot(ev.clientX-start.x,ev.clientY-start.y)>6;
      start=null;
      if(moved)return;
      const frame=area.getBoundingClientRect();
      zoom(scale===1?fit:1,(ev.clientX-frame.left)/area.clientWidth,(ev.clientY-frame.top)/area.clientHeight);
    });
  }
  T.afterPostcard=()=>{
    const canvas=$('#postcard'), editor=$('#card-editor'), info=$('#card-alert'), submit=$('[data-act="card-png"]');
    const photoInfo=$('#card-caption'),lines=$('#card-lines'),proofs=$$('[data-act="card-proof"]');
    let picture=null,request=0,frame=0,copyable=false;
    const enable=ok=>{
      copyable=ok;
      submit.disabled=!ok;
      proofs.forEach(button=>button.disabled=!ok);
    };
    const refresh=()=>{
      cancelAnimationFrame(frame);enable(false);
      frame=requestAnimationFrame(()=>{
        if(!picture||!canvas.isConnected)return;
        const p=P(draft.cover);
        const {total,max}=render(canvas,picture,draft,p);
        const warning=total>max?`正文超出 ${total-max} 行。请缩小字号、减少空行或精简文字。`:'';
        if(info.textContent!==warning)info.textContent=warning;
        editor.elements.body.setAttribute('aria-invalid',total>max);
        lines.textContent=`${draft.body?total:0} / ${max} 行`;
        canvas.setAttribute('aria-label',[draft.title,p.alt,draft.to,draft.body,draft.from].filter(Boolean).join('，'));
        for(const field of $$('input[type="range"]',editor)){
          field.style.setProperty('--amount',(Number(field.value)-Number(field.min))/(Number(field.max)-Number(field.min))*100+'%');
        }
        enable(total<=max);
      });
    };
    const store=()=>{
      const ok=write('card',draft);
      $('#card-saved').textContent=ok?'草稿已保存在当前浏览器。':'草稿只在当前页面有效，请及时下载。';
      refresh();
    };
    const load=async()=>{
      const seq=++request;
      const p=P(draft.cover);
      photoInfo.innerHTML=`<button data-act="photo" data-id="${p.id}" class="text-link">${I('zoom')}${e(p.title)}</button>${T.credit(p)}`;
      picture=null;enable(false);
      info.textContent='';lines.textContent='';
      canvas.style.opacity='.4';
      const image=new Image();
      try {
        image.src=await T.canvasSource(p);
        await image.decode();
        await Promise.allSettled([document.fonts.load('500 43px "Tao Song"'),document.fonts.load('500 26px "DM Sans"')]);
        if(seq!==request||!canvas.isConnected)return;
        picture=image;canvas.style.opacity='1';refresh();
      }catch{
        if(seq===request){info.textContent='这张照片无法打开，请换一张。';canvas.style.opacity='0';}
      }
    };
    paintCard=id=>{
      if(!P(id))return;
      if(draft.title===P(draft.cover)?.title.slice(0,22)){
        draft.title=P(id).title.slice(0,22);
        editor.elements.title.value=draft.title;
      }
      draft.cover=id;draft.position=50;editor.elements.position.value='50';load();store();
    };
    editor.addEventListener('submit',ev=>ev.preventDefault());
    editor.addEventListener('input',ev=>{
      const field=ev.target;
      if(!field.name)return;
      draft[field.name]=field.type==='checkbox'?field.checked:field.type==='range'?Number(field.value):field.value;store();
    });
    actions['set-paper']=el=>{
      draft.paper=el.dataset.value;
      $$('.color-sample').forEach(b=>b.setAttribute('aria-pressed',b===el));store();
    };
    actions['card-format']=el=>{
      draft.format=el.dataset.value;
      $$('.paper-choices .filters button').forEach(b=>b.setAttribute('aria-pressed',b===el));store();
    };
    actions['card-proof']=()=>{if(picture&&copyable)proof(canvas);};
    actions['card-png']=button=>{
      if(!picture||!copyable||submit.disabled)return;
      const restore=document.activeElement===button;
      submit.disabled=button.disabled=true;
      const complete=()=>{
        if(!canvas.isConnected)return;
        submit.disabled=button.disabled=!copyable;
        if(restore&&document.activeElement===document.body)button.focus({preventScroll:true});
      };
      const name='花信明信片-'+T.date()+'.png';
      try{
        canvas.toBlob(blob=>{
          if(blob)T.download(blob,name);
          else toast('图片生成失败，请稍后重试。');
          complete();
        },'image/png');
      }catch{
        complete();toast('浏览器限制了本地图片导出，请打开单文件版或本机预览。');
      }
    };
    actions['card-reset']=async()=>{
      if(!await T.ask('重置明信片？','正文、纸色和版式将回到最初的样子。','重置'))return;
      write('card',fresh(draft.cover));
      if(T.id&&T.id!==draft.cover)T.go('postcard/'+draft.cover,true);
      else T.refresh();
    };
    load();
    T.leave=()=>{request++;cancelAnimationFrame(frame);paintCard=null;};
  };
  actions['pick-card-photo']=()=>T.choosePhoto(draft.cover,id=>paintCard?.(id));
  actions['mix-card']=()=>paintCard?.(T.pick(T.photoList().filter(p=>p.id!==draft.cover)).id);

  // File URLs in some browsers mark a canvas as cross-origin. A compact, local fallback
  // contains the same previews encoded as WebP data URIs and runs only in that case.
  let cached;
  T.canvasSource=async p=>{
    if(location.protocol!=='file:'||window.TAO_FILES||T.photoURL(p).startsWith('data:'))return T.photoURL(p);
    cached??=new Promise(resolve=>{
      const tag=document.createElement('script');
      tag.src='assets/app/offline-previews.js';
      tag.onload=tag.onerror=()=>resolve(window.TAO_PREVIEWS||{});
      document.head.append(tag);
    });
    return (await cached)[p.id]||T.photoURL(p);
  };
})();
