(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,icon:I,button:B,esc:e,link,photo:P,photoImg:img,pages,actions,read,write,toast,clamp,clock,date}=T;
  const flower=T.file('assets/flower.svg');
  pages.studio=()=>{
    const tiles=[
      ['music','音乐室','Listening room','春日、海面、晚归的灯。四首小曲和两种环境声。','music'],
      ['focus','花时专注钟','Focus timer','写下要做的事，给自己一段安静的时间。','timer'],
      ['postcard','花信明信片','Postcards','选一张风景，写几行字，留给想念的人。','mail'],
      ['fortune','今日花签','A little note','从相册里抽一张风景和一句话。','random'],
      ['watch','追番手帐','Watch journal','记下想看的番、看到第几集和喜欢的片段。','book'],
      ['saved','收藏夹','Favourites','再看一次喜欢的作品、照片、文章和音乐。','heart']
    ];
    const covers={
      music:`<div class="mini-record">${img(P('61814717'))}<span></span></div>`,
      focus:`<div class="studio-clock"><strong>25:00</strong><span>F O C U S</span><img src="${flower}" alt=""></div>`,
      postcard:`<div class="mini-post">${img(P('112897628'))}<span>From the sea</span></div>`,
      fortune:`<div class="mini-ticket">${img(P('131203651'))}<b>花 签</b></div>`,
      saved:`<div class="mini-stack">${['137011945','65155216','134508255'].map(id=>img(P(id))).join('')}</div>`,
      watch:`<div class="mini-book"><span>Anime</span><img src="${flower}" alt=""><i></i></div>`
    };
    const last=T.findPost(read('last-article',''));
    return `<div class="page frame studio-page">
      ${T.pageHeading('小屋','Little studio',link('guide','使用指南')+B('theme','moon','切换深色模式','','theme'))}
      <div class="studio-shelf">${tiles.map(([path,name,en,text,icon])=>`<a href="#${path}" class="room-link">
        <div class="room-visual room-${path}" aria-hidden="true">${covers[path]}</div>
        <div class="room-name"><h2>${name}</h2>${I('arrow-up-right','external')}</div>
        <p>${text}</p>
      </a>`).join('')}</div>
      <a class="desk-shortcut" href="notes/">${I('book')}<span><b>学习区 · 小桃书房</b>AI 与工程第 1～8 课笔记、代码速查手册与离线手机版（支持下载 Android APK）。</span>${I('arrow-up-right')}</a>
      ${T.published?'':`<a class="desk-shortcut" href="#desk">${I('desk')}<span><b>我的书桌</b>写随笔、整理照片，选出首页展示的作品。</span>${I('right')}</a>`}
      ${last?`<div class="next-piece"><span>上次读到</span>${link('journal/'+last.id,last.title)}</div>`:''}
    </div>`;
  };

  pages.guide=()=>{
    const topics=[
      ['albums','在相册里翻一本影集','按方向键或左右滑动翻页。点照片可以放大，再点一次还原。配乐和幻灯片分开控制。','翻开影集'],
      ['postcard','把喜欢的照片做成明信片','选图、调整取景、写下落款。正文旁边能看到可用行数。点「放大预览」检查细节，再保存 PNG。','做明信片'],
      ['focus','给自己留一段专注时间','写好待办再点开始。计时可以跟着你逛其他页面，点右下角的倒计时回到专注钟。关闭浏览器后无法准时响铃。','去专注'],
      ['music','放一首曲子，或听几分钟雨','点右上角的音柱打开迷你播放器。音乐室可以调节环境声和定时关闭，也可以播放这次打开时自己选的本地音乐。','打开音乐室'],
      ['watch','记录追番进度','先填番名和集数。每看完一集点「又看一集」，点番名可以改进度、打分、补上感想。','打开手帐'],
      ['saved','下次接着看','点心形收藏作品、照片、影集、随笔和音乐。文章会单独记住阅读位置，打开随笔列表就能接着读。','看收藏夹']
    ];
    if(!T.published)topics.unshift(
      ['desk/home','改成自己的首页','换一句介绍，再选两件作品、三张照片和三篇随笔。首页下方的栏目和示例文章都能分别关闭。','首页设置'],
      ['desk/photos','整理照片和影集','一起导入的照片可以批量补齐分类、年份、地点和署名。原作链接逐张填写，在「摄影署名」里核对。影集按选图顺序排，第一张放在封面。','管理照片'],
      ['edit-work','展示一件作品','写一句简介，放上作品链接，再挑一张封面。图集中最多放 12 张图片，也可以只写文字。','添加作品'],
      ['write','从几句话开始','可以插入标题、引用、照片和代码。草稿会自动保存在书桌，保存修改才会更新原文。要导入 Markdown 或纯文本，请到书桌的随笔页。','写一篇'],
      ['desk/backup','留给自己，或给朋友看','JSON 备份含私人内容，自己保管。作品、文章和影集用到的照片会一起导出，先点「访客预览」检查。发给朋友用分享版 HTML，准备上线用静态网站 ZIP。','备份与分享']
    );
    return `<div class="page frame guide">
      ${T.pageHeading('使用指南','Site guide',link('studio','回小屋'))}
      <p class="intro-copy">${T.published?'收藏、阅读进度、追番和专注记录仅在当前浏览器中保存。':'新增内容只保存在当前浏览器。固定使用同一个入口，换浏览器、移动文件或清理数据前先备份。'}</p>
      <div class="guide-list">${topics.map(([target,title,describe,action],i)=>`<article>
        <i>${T.pad(i+1)}</i><div><h2>${title}</h2><p>${describe}</p></div>${link(target,action)}
      </article>`).join('')}</div>
      <div class="guide-keys">
        <h2>键盘快捷键</h2>
        <dl>${[['搜索全站','/　或　Ctrl / ⌘ + K'],['切换搜索结果','↑　↓'],['打开搜索结果','Enter'],['翻图或翻页','←　→'],['放大、缩小、还原','+　−　0'],['关闭弹窗或退出沉浸','Esc'],
          ...(!T.published?[['编辑时保存草稿','Ctrl / ⌘ + S']]:[]),['打开使用指南','?']].map(([name,key])=>`<div><dt>${name}</dt><dd>${key}</dd></div>`).join('')}</dl>
      </div>
    </div>`;
  };

  /* Each date has a stable initial card. Drawing again never changes the daily one. */
  const notes=[
    '挑一朵花，记住它今天的颜色。','给晚霞一点时间，不用急着拍下来。','如果今天是一集动画，你会给它起什么名字？',
    '给自己五分钟，什么都不赶。','写下最近喜欢的一种蓝。','下次出门，拐进一条没有走过的小路。',
    '把今天的烦心事写在草稿纸上，再把纸折成船。','从窗户里，给远处的风景取个名字。','去散步吧，只为看一小片天空。',
    '记下一个让房间变得暖和的声音。','想一想，最近收到过哪句温柔的话？','今晚留一点灯光给喜欢的书。',
    '还没想好喜欢什么，也可以慢慢来。','给自己倒杯水，等它安静下来。','写封只有一句话的信。',
    '有些想法，可以先只说给云听。','再听一次，刚才那首歌里最喜欢的三秒。','把想去的地方，悄悄画在纸角。',
    '找一找，身边有没有一抹朱红色。','打开窗户，让风把书翻到任意一页。','给身边的小事拍一张特写。',
    '想象一艘小船，今晚会在哪里靠岸？','等云慢慢走过一座山。','今天就写到这里，给明天留一行空白。'
  ];
  const daily=()=>Math.floor(Date.parse(date()+'T00:00:00Z')/86400000)%T.photos.length;
  let leaf=daily(), lastDate=date();
  function slip(){
    const p=T.photos[leaf], today=leaf===daily();
    return `<div class="fortune-card">
        <button class="fortune-photo art-link" data-act="photo" data-id="${p.id}" aria-label="查看大图，${e(p.title)}">${img(p,'',false,false)}</button>
        <section>
          <div class="fortune-date"><img alt="" src="${flower}" width="25" height="25">${date().replaceAll('-',' . ')}<span>Nº ${T.pad(leaf+1)}</span></div>
          <div class="fortune-words"><h2>${e(p.title)}</h2><p>${e(p.caption)}</p><p>${e(notes[leaf])}</p></div>
          <div class="between">${T.credit(p,true)}${T.love('gallery/'+p.id)}</div>
        </section>
      </div>
      <div class="fortune-actions actions">
        <button data-act="another" class="btn primary">${I('random')}再抽一张</button>
        ${link('postcard/'+p.id,'做明信片','btn')}
        ${B('copy','copy','复制花签',`data-text="${e(p.title+'\n'+p.caption+'\n'+notes[leaf])}"`)}
        ${today?'':'<button data-act="daily" class="text-link">回到今日花签</button>'}
      </div>`;
  }
  pages.fortune=()=>{
    if(lastDate!==date()){lastDate=date();leaf=daily();}
    return `<div class="page frame fortune">${T.pageHeading('今日花签','A little note',link('studio','回小屋'))}
      <div id="fortune" aria-live="polite">${slip()}</div>
    </div>`;
  };
  actions.another=()=>{leaf=(leaf+1+Math.floor(Math.random()*(T.photos.length-1)))%T.photos.length;$('#fortune').innerHTML=slip();};
  actions.daily=()=>{leaf=daily();$('#fortune').innerHTML=slip();};

  /* Countdown based on the wall clock, so a throttled background tab stays accurate. */
  const names={study:'专注',short:'短休息',long:'长休息'};
  const defaults={study:25,short:5,long:15};
  const minutes=v=>Math.round(clamp(v,1,180));
  const stored=read('durations',defaults);
  const durations=Object.fromEntries(Object.keys(names).map(k=>[k,minutes(stored?.[k]||defaults[k])]));
  const reset=(mode='study')=>({mode,total:durations[mode]*60,remain:durations[mode]*60,deadline:0,run:''});
  function getTimer(){
    const state=read('timer',null);
    if(!state || !Object.hasOwn(names,state.mode)||!Number.isFinite(state.total)||state.total>10800||state.total<60||
      !Number.isFinite(state.remain)||!Number.isFinite(state.deadline))return reset();
    return state;
  }
  let timer=getTimer(), bell=read('bell',true), active=read('current-task',''), full=false;
  const tasks=()=>{const data=read('tasks',[]);return Array.isArray(data)?data:[];};
  const log=()=>{const data=read('focus-log',[]);return Array.isArray(data)?data:[];};
  const currentTask=()=>tasks().find(t=>t.id===active&&!t.done);
  const exactLeft=()=>timer.deadline?clamp((timer.deadline-Date.now())/1000,0,timer.total):timer.remain;
  const remaining=()=>Math.ceil(exactLeft());
  const changed=()=>timer.deadline>0||timer.remain!==timer.total;
  function taskItems(){
    const list=tasks();
    if(!list.length)return '<p class="empty-tasks">写下一件想完成的小事，开始第一段专注。</p>';
    return list.sort((a,b)=>Number(a.done)-Number(b.done)).map(t=>`<div data-task="${e(t.id)}" class="task-row ${t.done?'done':''} ${t.id===active?'active':''}">
      ${B('task-done','check',t.done?'标为未完成':'标为已完成',`aria-pressed="${Boolean(t.done)}"`,'task-check')}
      <button data-act="task-current" class="task-text" aria-pressed="${t.id===active}" title="${t.id===active?'取消当前任务':'设为当前任务'}" ${t.done?'disabled':''}>${e(t.name)}</button>
      ${t.id===active?'<small>当前</small>':''}
      ${B('task-edit','pen','修改任务')}${B('task-delete','trash','删除任务')}
    </div>`).join('');
  }
  function stats(){
    const list=log(), days=[];
    for(let i=6;i>=0;i--){
      const d=new Date();
      d.setDate(d.getDate()-i);
      const key=date(d), entries=list.filter(v=>v.day===key);
      days.push({key,stamp:i===0?'今天':(d.getMonth()+1)+'/'+d.getDate(),amount:entries.reduce((sum,v)=>sum+v.minutes,0),count:entries.length});
    }
    const most=Math.max(...days.map(d=>d.amount),1),today=days[6],sum=days.reduce((s,d)=>s+d.amount,0);
    return `<div class="report-summary">
      <div><span>今日专注</span><b>${today.amount}<small> 分钟</small></b></div>
      <div><span>今日完成</span><b>${today.count}<small> 次</small></b></div>
      <div><span>近七天</span><b>${sum}<small> 分钟</small></b></div>
    </div>
    <div class="report-chart" aria-label="最近七天的专注时长">${days.map(d=>`<div title="${d.key} · ${d.amount} 分钟">
      <b>${d.amount||''}</b><div><i style="height:${d.amount/most*100}%"></i></div><span>${d.stamp}</span>
    </div>`).join('')}</div>`;
  }
  pages.focus=()=>`<div class="page frame focus-page">
    ${T.pageHeading('花时专注钟','Focus timer',`${B('timer-settings','settings','计时设置')}${B('immerse','expand','沉浸模式')}`)}
    <div class="focus-grid">
      <div class="timer-block">
        ${B('immerse','shrink','退出沉浸模式','','exit-immersive')}
        ${T.filters(Object.entries(names),timer.mode,'timer-mode','计时类型')}
        <div class="clock-face">
          <svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="160" r="152" fill="none" stroke="var(--rule)"/>
            <circle id="time-progress" cx="160" cy="160" r="152" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" fill="none" stroke="var(--rose)" stroke-width="2.5" stroke-linecap="round" transform="rotate(-90 160 160)"/></svg>
          <img src="${flower}" width="32" height="32" alt="">
          <strong role="timer" id="time-readout">${clock(remaining())}</strong>
          <span id="now-task"></span>
        </div>
        <div class="timer-controls">${B('timer-reset','reset','重新计时')}
          <button id="timer-action" class="btn primary" data-act="timer-action">开始</button>
          ${B('bell','volume','完成提示音')}
        </div>
        ${T.ambientControls()}
        ${link('music','打开音乐室')}
      </div>
      <div class="study-desk">
        <div class="between"><h2>待办清单</h2><button class="text-link" data-act="clear-done">清除已完成</button></div>
        <form id="add-task"><input type="text" name="task" placeholder="今天想完成什么？" aria-label="新任务" maxlength="90" required autocomplete="off"><button class="bare" title="添加任务" aria-label="添加任务" type="submit">${I('plus')}</button></form>
        <div id="task-list">${taskItems()}</div>
        <div class="between"><h2>专注记录</h2></div>
        <div id="focus-report">${stats()}</div>
      </div>
    </div>
  </div>`;
  const pill=$('#focus-pill');
  pill.innerHTML=`<a href="#focus">${I('timer')}<span></span></a>${B('timer-action','pause','暂停计时')}`;
  function drawTasks(){
    if(!$('#task-list'))return;
    $('#task-list').innerHTML=taskItems();
    $('[data-act="clear-done"]').hidden=!tasks().some(t=>t.done);
  }
  function updateFocus(){
    if(timer.deadline&&remaining()===0){finish();return;}
    const running=timer.deadline>0, left=remaining(), label=clock(left), task=currentTask();
    const showPill=T.route!=='focus'&&changed();
    pill.hidden=!showPill;
    document.body.classList.toggle('has-timer',showPill);
    if(showPill){
      $('span',pill).textContent=names[timer.mode]+' '+label;
      const b=$('button',pill);
      if(b.dataset.running!==String(running)){
        b.dataset.running=String(running);
        b.innerHTML=I(running?'pause':'play');b.setAttribute('aria-label',b.title=running?'暂停计时':'继续计时');
      }
    }
    if(!$('#time-readout'))return;
    $('#time-readout').textContent=label;
    $('#time-progress').setAttribute('stroke-dashoffset',String(left/timer.total));
    const current=$('#now-task');
    current.textContent=timer.mode==='study'&&task?task.name:names[timer.mode];
    current.title=current.textContent;
    $$('.timer-block .filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===timer.mode));
    const start=$('#timer-action');
    const buttonText=running?'暂停':timer.remain<timer.total?'继续':'开始';
    if(start.dataset.label!==buttonText){
      start.dataset.label=buttonText;
      start.innerHTML=I(running?'pause':'play')+buttonText;
    }
    const bellBtn=$('[data-act="bell"]');
    bellBtn.setAttribute('aria-label',bellBtn.title=bell?'关闭完成提示音':'开启完成提示音');
    bellBtn.setAttribute('aria-pressed',String(bell));
    if(bellBtn.dataset.bell!==String(bell)){
      bellBtn.dataset.bell=String(bell);
      bellBtn.innerHTML=I(bell?'volume':'mute');
    }
  }
  T.updateFocus=updateFocus;
  let tick;
  function schedule(){
    clearInterval(tick);
    if(timer.deadline)tick=setInterval(updateFocus,500);
  }
  function commitTimer(){
    write('timer',timer);schedule();updateFocus();
  }
  function finish(){
    const finished=timer;
    const latest=read('timer',timer);
    if(latest.run!==finished.run||latest.deadline!==finished.deadline){timer=getTimer();schedule();updateFocus();return;}
    const recent=log();
    const study=finished.mode==='study';
    if(study&&!recent.some(r=>r.id===finished.run)){
      recent.push({id:finished.run,day:date(finished.deadline),minutes:Math.round(finished.total/60)});
      write('focus-log',recent.slice(-2000));
    }
    timer=reset(study?'short':'study');
    commitTimer();
    if($('#focus-report'))$('#focus-report').innerHTML=stats();
    if(bell&&Math.abs(Date.now()-finished.deadline)<15000)T.chime();
    toast(study?'完成了 '+Math.round(finished.total/60)+' 分钟专注，休息一下吧。':'休息结束，可以开始下一段专注了。');
  }
  actions['timer-action']=()=>{
    if(!remaining()){finish();return;}
    if(timer.deadline){
      timer.remain=exactLeft();
      timer.deadline=0;
    } else {
      if(bell)T.unlockAudio();
      if(!timer.run)timer.run=T.uid();
      timer.deadline=Date.now()+Math.round(timer.remain*1000);
    }
    commitTimer();
  };
  actions['timer-mode']=async el=>{
    const target=el.dataset.value;
    if(target===timer.mode)return;
    if(changed()&&!await T.ask('切换到'+names[target]+'？','当前一段计时会清零，未完成的时间不计入记录。','切换'))return;
    timer=reset(target);commitTimer();
  };
  actions['timer-reset']=async()=>{
    if(changed()&&!await T.ask('重新计时？','仅清除这一段进度，已完成的记录会保留。','重新计时'))return;
    timer=reset(timer.mode);commitTimer();
  };
  actions.bell=()=>{bell=!bell;write('bell',bell);if(bell)T.chime();updateFocus();};
  actions['timer-settings']=()=>{
    const pop=T.modal(`<div class="sheet-top"><h2 id="dialog-title">计时设置</h2>${B('close','close','关闭设置')}</div>
      <form id="clock-settings" class="fields">
        <div class="minutes-grid">${Object.entries(names).map(([key,name])=>`<label>${name}（分钟）<input name="${key}" type="number" min="1" max="180" step="1" required value="${durations[key]}"></label>`).join('')}</div>
        <p class="source-note">单段可设为 1 到 180 分钟。进行中的一段会保持原来的时长。</p>
        <div class="between"><button type="button" data-act="restore-clock" class="text-link">恢复默认</button>
          <button type="submit" class="btn primary">保存设置</button></div>
      </form>`,'settings-dialog');
    const form=$('form',pop);
    actions['restore-clock']=()=>{for(const k of Object.keys(names))form.elements[k].value=defaults[k];};
    form.addEventListener('submit',ev=>{
      ev.preventDefault();
      for(const k of Object.keys(names))durations[k]=minutes(form.elements[k].value);
      write('durations',durations);
      if(!changed()){timer=reset(timer.mode);commitTimer();}
      T.close();toast('计时设置已保存');
    });
  };
  function immerse(on) {
    full=on;document.body.classList.toggle('immersive',full);
    if(on){
      $('.exit-immersive')?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
  }
  actions.immerse=()=>immerse(!full);
  function setTasks(data,selected=active) {
    active=data.some(t=>t.id===selected&&!t.done)?selected:'';
    write('tasks',data);write('current-task',active);
    drawTasks();updateFocus();
  }
  const taskFromButton=el=>tasks().find(t=>t.id===el.closest('[data-task]').dataset.task);
  actions['task-current']=el=>{
    const task=taskFromButton(el);
    if(task)setTasks(tasks(),active===task.id?'':task.id);
  };
  actions['task-done']=el=>{
    const task=taskFromButton(el);
    if(task)setTasks(tasks().map(t=>t.id===task.id?{...t,done:!t.done}:t));
  };
  actions['task-delete']=async el=>{
    const task=taskFromButton(el);
    if(task&&await T.ask('删除这项任务？',task.name,'删除',true))setTasks(tasks().filter(t=>t.id!==task.id));
  };
  actions['clear-done']=async()=>{
    if(await T.ask('清除已完成的任务？','专注记录会保留。','清除',true))setTasks(tasks().filter(t=>!t.done));
  };
  actions['task-edit']=el=>{
    const task=taskFromButton(el);
    if(!task)return;
    const pop=T.modal(`<div class="sheet-top"><h2 id="dialog-title">修改任务</h2>${B('close','close','关闭')}</div>
      <form class="fields"><label>任务内容<input required autofocus maxlength="90" type="text" value="${e(task.name)}"></label>
      <button class="btn primary" type="submit">保存任务</button></form>`);
    $('form',pop).addEventListener('submit',ev=>{
      ev.preventDefault();
      const name=$('input',pop).value.trim();
      if(!name){toast('请填写任务内容');return;}
      setTasks(tasks().map(t=>t.id===task.id?{...t,name}:t));T.close();
    });
  };
  T.afterFocus=()=>{
    drawTasks();
    $('#add-task').addEventListener('submit',ev=>{
      ev.preventDefault();
      const input=ev.target.elements.task;
      const name=input.value.trim();
      if(!name){toast('请先写下任务');return;}
      if(tasks().length>=300){toast('请先整理一下任务清单');return;}
      const task={id:T.uid(),name,done:false};
      setTasks([...tasks(),task],currentTask()?active:task.id);
      input.value='';input.focus();
    });
    const escape=ev=>{if(ev.key==='Escape'&&full&&!T.popup.open&&!$('#ask').open)immerse(false);};
    document.addEventListener('keydown',escape);
    T.leave=()=>{document.removeEventListener('keydown',escape);immerse(false);};
  };
  window.addEventListener('storage',event=>{
    if(!['timer','tasks','focus-log','current-task','bell','durations'].some(k=>event.key===T.prefix+k))return;
    const next=read('durations',defaults);
    for(const k of Object.keys(names))durations[k]=minutes(next[k]||defaults[k]);
    timer=getTimer();active=read('current-task','');bell=read('bell',true);
    if($('#focus-report'))$('#focus-report').innerHTML=stats();
    schedule();drawTasks();updateFocus();
  });
  T.syncTasks=()=>{active=read('current-task','');drawTasks();updateFocus();};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateFocus();});
  schedule();
})();
