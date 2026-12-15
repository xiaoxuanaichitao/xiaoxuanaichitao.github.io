/* The player lives outside the page that shows it. Audio starts only on a gesture. */
(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,icon:I,button:B,esc:e,clock,clamp,photo:P,photoImg:img,link,love,tracks,pages,actions,read,write,toast}=T;
  const audio=$('#audio'), dock=$('#player-dock');
  const modes={repeat:'列表循环',once:'单曲循环',shuffle:'随机播放'};
  const preference=read('play-mode','repeat');
  let mode=Object.hasOwn(modes,preference)?preference:'repeat';
  const queue=[...tracks];
  const current=()=>queue[index]||tracks[0];
  let index=Math.max(0,tracks.findIndex(t=>t.id===read('track','spring')));
  let desired=0;
  let onEnd=0;
  audio.volume=clamp(read('volume',.63),0,1);
  const progress=()=>`<input class="song-time" type="range" min="0" max="${current().duration||1}" step="0.1" value="0" aria-label="播放进度">`;
  function controls(compact=false){
    return `<div class="transport">
      ${compact?'':B('play-mode',mode,modes[mode])}
      ${B('prev-song','back','上一曲')}
      ${B('toggle-song','play','播放','','player-play')}
      ${B('next-song','forward','下一曲')}
      ${compact?'':'<span class="song-love">'+trackLike(current())+'</span>'}
    </div>`;
  }
  const trackLike=t=>t.local?B('remove-track','trash','从队列中移除',`data-track="${t.id}"`):love('music/'+t.id);
  const artwork=t=>img(P(t.cover),'',true,false);
  function setLabel(el,label,name){
    if(!el)return;
    if(el.title!==label){
      el.setAttribute('aria-label',el.title=label);
      if(name)el.innerHTML=I(name);
    }
  }
  function setSlider(el,value,max=1){
    if(!el)return;
    el.max=String(max);
    el.value=String(value);
    el.style.setProperty('--amount',clamp(value/Math.max(max,.01)*100,0,100)+'%');
  }
  function updateProgress(){
    if(dock.hidden&&T.route!=='music')return;
    const duration=Number.isFinite(audio.duration)?audio.duration:(current().duration||0);
    const pos=audio.readyState?audio.currentTime:desired;
    $$('.song-time').forEach(slider=>{
      setSlider(slider,pos,duration||1);
      slider.setAttribute('aria-valuetext',clock(pos)+' / '+clock(duration));
      slider.disabled=!duration;
    });
    $$('.elapsed').forEach(el=>el.textContent=clock(pos));
    $$('.song-total').forEach(el=>el.textContent=duration?clock(duration):'--:--');
  }
  function sound(){
    const mute=audio.muted||audio.volume===0;
    setLabel($('[data-act="mute"]'),mute?'打开音乐声音':'音乐静音',mute?'mute':'volume');
    setSlider($('#volume'),audio.muted?0:audio.volume);
  }
  let ambience=null, ctx, bus, source;
  let noiseLevel=clamp(read('ambience-volume',.36),0,1);
  function ensureContext(){
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    if(!AudioContext)return null;
    if(!ctx)ctx=new AudioContext();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    return ctx;
  }
  T.unlockAudio=ensureContext;
  T.chime=()=>{
    const c=ensureContext();
    if(!c)return;
    [523.25,659.26,783.99].forEach((hz,i)=>{
      const t=c.currentTime+i*.19, note=c.createOscillator(), amp=c.createGain();
      note.frequency.value=hz;
      amp.gain.setValueAtTime(.0001,t);
      amp.gain.exponentialRampToValueAtTime(.07,t+.035);
      amp.gain.exponentialRampToValueAtTime(.0001,t+1.6);
      note.connect(amp).connect(c.destination);note.start(t);note.stop(t+1.62);
    });
  };
  const soundscapes={rain:'窗边雨',waves:'海浪声'};
  function paintNoise(){
    $$('[data-act="ambience"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===ambience));
    $$('.ambient-volume').forEach(s=>setSlider(s,noiseLevel));
    const off=$('[data-act="noise-off"]');
    if(off){off.hidden=!ambience;off.textContent=ambience?'关闭'+soundscapes[ambience]:'';}
    $('.sound').dataset.playing=String(!audio.paused||Boolean(ambience));
  }
  // A gently filtered stereo noise bed. Different envelopes give rain and surf their rhythm.
  function noise(kind){
    if(bus&&source){
      const old=source, previous=bus;
      const now=ctx.currentTime;
      previous.gain.setTargetAtTime(0,now,.06);
      old.stop(now+.4);
      old.onended=()=>{old.disconnect();previous.disconnect();};
      source=bus=null;
    }
    if(!kind||kind===ambience){ambience=null;paintNoise();return;}
    const c=ensureContext();
    if(!c){toast('浏览器暂时不支持环境声');return;}
    const len=c.sampleRate*14, samples=c.createBuffer(2,len,c.sampleRate);
    for(let k=0;k<2;k++){
      const data=samples.getChannelData(k);
      let a=0,b=0,d=0;
      for(let i=0;i<len;i++){
        const n=Math.random()*2-1, t=i/len, f=2*Math.PI*t;
        a=.985*a+.045*n;
        b=.85*b+.15*n;
        d=.67*d+.33*n;
        const wave=.46+.25*Math.sin(f*2-.5)+.16*Math.sin(f*3+1.5)+.08*Math.sin(f*5+k*.14);
        data[i]=kind==='rain'?(b*.46+d*.25+n*.067+a*.22)*(.82+.08*Math.sin(f*3+k)):
          (a*.77+b*.35+d*.1+n*.04)*Math.max(.15,wave);
      }
      if(kind==='rain'){
        for(let r=0;r<325;r++){
          const pos=Math.floor(Math.random()*(len-2700)), tone=(880+Math.random()*3800)/c.sampleRate;
          for(let j=0;j<2300;j++){
            const env=Math.min(1,j/55)*Math.exp(-j/520);
            data[pos+j]+=Math.sin(2*Math.PI*tone*j*(1+j/3000))*.065*env;
          }
        }
      }
    }
    const player=source=c.createBufferSource();
    player.buffer=samples;
    player.loop=true;
    bus=c.createGain();bus.gain.value=0;
    bus.gain.setTargetAtTime(noiseLevel,c.currentTime,.17);
    player.connect(bus).connect(c.destination);player.start();
    ambience=kind;
    paintNoise();
  }
  T.ambientControls=()=>`<div class="ambient">
    <span>环境声</span>
    <div class="ambient-options">${Object.entries(soundscapes).map(([kind,label])=>
      `<button data-act="ambience" data-value="${kind}" aria-pressed="${ambience===kind}">${I(kind)}${label}</button>`).join('')}</div>
    <input type="range" class="ambient-volume" aria-label="环境声音量" min="0" max="1" step=".01" value="${noiseLevel}">
  </div>`;
  actions.ambience=el=>noise(el.dataset.value);
  actions['noise-off']=()=>noise(null);
  function paintSound(){
    const isPlaying=!audio.paused;
    $$('.player-play').forEach(b=>setLabel(b,isPlaying?'暂停':'播放',isPlaying?'pause':'play'));
    const accompaniment=$('.book-tune');
    if(accompaniment){
      const active=isPlaying&&current().id===accompaniment.dataset.track;
      accompaniment.setAttribute('aria-pressed',active);
      $('span',accompaniment).innerHTML=I(active?'pause':'play');
    }
    $$('.track').forEach(el=>{
      const selected=el.dataset.track===current().id;
      el.classList.toggle('selected',selected);
      if(selected)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
      const ind=$('.play-mark',el);
      if(ind)ind.innerHTML=selected?I(isPlaying?'pause':'play'):el.dataset.number;
    });
    $('.disc')?.classList.toggle('spinning',isPlaying);
    const button=$('.sound');
    button.setAttribute('aria-expanded',String(!dock.hidden));
    button.title=isPlaying?'正在播放 · '+current().title:'音乐播放器';
    button.setAttribute('aria-label',button.title);
    setLabel($('[data-act="play-mode"]'),modes[mode],mode);
    paintNoise();sound();updateProgress();
  }
  T.paintSound=paintSound;
  function select(i,autoplay=false){
    index=(i+queue.length)%queue.length;
    const t=current();
    desired=0;
    audio.pause();
    audio.src=t.local?t.url:T.file('assets/music/'+t.id+'.mp3');
    audio.load();
    if(!t.local)write('track',t.id);
    if(!dock.hidden)drawDock();
    if(T.route==='music'&&$('#record-player')){
      $('#record-player').innerHTML=playing();
      $('#track-list').innerHTML=trackList();
      if(!t.local&&T.id&&T.id!==t.id){
        T.id=t.id;
        history.replaceState(history.state,'','#music/'+t.id);
      }
    }
    paintSound();
    if(autoplay)play();
  }
  async function play(){
    if(!audio.hasAttribute('src'))select(index);
    try { await audio.play(); }
    catch(err) { if(err.name!=='AbortError') toast('暂时无法播放，请检查音频文件或换一首试试'); }
    paintSound();
  }
  function step(n,ended=false) {
    if(ended&&mode==='once'){audio.currentTime=0;play();return;}
    const offset=mode==='shuffle'&&n===1?1+Math.floor(Math.random()*(queue.length-1)):n;
    select(index+offset,true);
  }
  actions['toggle-song']=()=>audio.paused?play():audio.pause();
  actions['prev-song']=()=>step(-1);
  actions['next-song']=()=>step(1);
  actions['play-mode']=()=>{
    const order=Object.keys(modes);
    mode=order[(order.indexOf(mode)+1)%order.length];write('play-mode',mode);
    paintSound();toast(modes[mode]);
  };
  actions.mute=()=>{
    if(!audio.volume){audio.volume=.55;audio.muted=false;write('volume',audio.volume);}
    else audio.muted=!audio.muted;
    sound();
  };
  actions['choose-track']=el=>{
    const i=queue.findIndex(t=>t.id===el.dataset.track);
    if(i===index)actions['toggle-song']();
    else select(i,true);
  };
  audio.addEventListener('play',paintSound);
  audio.addEventListener('pause',paintSound);
  audio.addEventListener('timeupdate',updateProgress);
  audio.addEventListener('error',()=>{
    if(!audio.hasAttribute('src'))return;
    toast(current().local?'这种音频暂时无法播放，请尝试 MP3 或 WAV。':'音乐加载失败，请检查音频文件。');
    paintSound();
  });
  audio.addEventListener('volumechange',sound);
  audio.addEventListener('loadedmetadata',()=>{
    const t=current();
    if(desired&&Number.isFinite(audio.duration))audio.currentTime=clamp(desired,0,audio.duration);
    desired=0;
    if(t.local&&Number.isFinite(audio.duration)){
      t.duration=audio.duration;
      const tag=$('.track.selected time');if(tag)tag.textContent=clock(t.duration);
    }
    updateProgress();
  });
  audio.addEventListener('ended',()=>{
    if(onEnd){onEnd=0;paintSound();return;}
    step(1,true);
  });
  document.addEventListener('input',ev=>{
    const field=ev.target;
    if(field.matches('.song-time')){
      const pos=Number(field.value);
      if(!audio.hasAttribute('src'))select(index);
      desired=pos;
      if(audio.readyState){audio.currentTime=desired;desired=0;}
      else {audio.preload='metadata';audio.load();}
      updateProgress();
    } else if(field.id==='volume'){
      audio.volume=clamp(field.value,0,1);
      audio.muted=false;write('volume',audio.volume);sound();
    } else if(field.matches('.ambient-volume')){
      noiseLevel=clamp(field.value,0,1);write('ambience-volume',noiseLevel);
      if(bus)bus.gain.setTargetAtTime(noiseLevel,ctx.currentTime,.04);
      paintNoise();
    }
  });
  function drawDock(){
    const t=current();
    dock.innerHTML=`<div class="dock-top"><a class="mini-title" href="#music">${artwork(t)}<div><b>${e(t.title)}</b><small>打开音乐室 ${I('arrow-up-right')}</small></div></a>
      ${B('dock','close','收起播放器')}</div>
      <div class="dock-seek"><span class="elapsed">00:00</span>${progress()}<span class="song-total">${clock(t.duration)}</span></div>
      <div class="between">${trackLike(t)}${controls(true)}<a href="#music" class="bare" aria-label="播放列表">${I('list')}</a></div>
      <button data-act="noise-off" class="text-link" hidden></button>`;
  }
  T.dock=show=>{
    if(show)drawDock();
    dock.hidden=!show;paintSound();
  };
  actions.dock=()=>T.dock(dock.hidden);
  document.addEventListener('click',ev=>{
    if(dock.hidden||ev.target.closest('[data-act="dock"]'))return;
    const path=ev.composedPath();
    if(!path.includes(dock)||ev.target.closest('a'))T.dock(false);
  });
  function playing(){
    const t=current();
    const photo=P(t.cover);
    return `<div class="album-record">
        <div class="disc"><div>${artwork(t)}</div></div>
        <div class="record-cover">${artwork(t)}</div>
      </div>
      <div class="now-line"><div><h2>${e(t.title)}</h2><p>${e(t.en)}</p></div>
        <a class="bare" href="#gallery/${photo.id}" title="封面摄影 · ${e(photo.author)}" aria-label="查看封面摄影">${I('image')}</a>
      </div>
      <div class="play-seek">${progress()}<div class="between"><span class="elapsed">00:00</span><span class="song-total">${clock(t.duration)}</span></div></div>
      ${controls()}
      <div class="music-volume">${B('mute','volume','音乐静音')}<input type="range" id="volume" aria-label="音乐音量" min="0" max="1" step=".01" value="${audio.volume}"></div>`;
  }
  function trackList(){
    return queue.map((t,i)=>`<div class="track" data-number="${T.pad(i+1)}" data-track="${t.id}">
      <button data-act="choose-track" data-track="${t.id}" aria-label="播放或暂停，${e(t.title)}">
        <span class="play-mark">${T.pad(i+1)}</span>${artwork(t)}
        <span><b>${e(t.title)}</b><small>${e(t.style)}</small></span>
        <time>${t.duration?clock(t.duration):'--:--'}</time>
      </button>${trackLike(t)}
    </div>`).join('');
  }
  pages.music=id=>{
    if(id&&current().id!==id){
      const pos=queue.findIndex(t=>t.id===id);
      if(pos!==-1)select(pos,!audio.paused);
    }
    return `<div class="page frame music-page">
      ${T.pageHeading('音乐室','Listening room',link('focus','去专注'))}
      <div class="music-layout">
        <div id="record-player">${playing()}</div>
        <div class="songbook">
          <div class="between"><h2>小屋曲单</h2><button class="text-link" data-act="pick-music">${I('plus')}本地音乐</button>
            <input type="file" hidden multiple accept="audio/*" id="local-songs"></div>
          <div id="track-list">${trackList()}</div>
          ${T.ambientControls()}
          <div class="music-sleep"><label for="sleep">${I('moon')}定时关闭</label>
            <select id="sleep">${[[0,'不开启'],[-1,'本曲结束'],[15,'15 分钟'],[30,'30 分钟'],[60,'60 分钟']].map(([v,label])=>`<option value="${v}">${label}</option>`).join('')}</select>
            <span id="sleep-remain"></span></div>
          <p class="source-note">四首为小屋制作的器乐小品。雨和海浪可独立播放。自选音乐只在本次打开期间保留。</p>
        </div>
      </div>
    </div>`;
  };
  actions['pick-music']=()=>$('#local-songs').click();
  actions['remove-track']=el=>{
    const pos=queue.findIndex(t=>t.local&&t.id===el.dataset.track);
    if(pos<0)return;
    const playing=pos===index;
    const [item]=queue.splice(pos,1);
    if(playing)select(0,false);
    else if(pos<index)index--;
    URL.revokeObjectURL(item.url);
    if($('#track-list'))$('#track-list').innerHTML=trackList();
    paintSound();
  };
  let stopAt=0, waitMinutes=0, sleepInterval;
  function sleepTick(){
    if(stopAt && Date.now()>=stopAt){
      stopAt=waitMinutes=onEnd=0;
      clearInterval(sleepInterval);
      audio.pause();noise(null);
      toast('定时结束，音乐与环境声已关闭');
      if($('#sleep'))$('#sleep').value='0';
    }
    if($('#sleep-remain'))$('#sleep-remain').textContent=stopAt?clock(Math.max(0,Math.ceil((stopAt-Date.now())/1000))):'';
  }
  audio.addEventListener('ended',()=>{
    if(waitMinutes<0){
      waitMinutes=0;noise(null);
      if($('#sleep'))$('#sleep').value='0';
      toast('本曲结束，音乐与环境声已关闭');
    }
  });
  document.addEventListener('visibilitychange',sleepTick);
  T.afterMusic=()=>{
    $('#local-songs').addEventListener('change',ev=>{
      const files=[...ev.target.files].filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|flac|ogg|m4a)$/i.test(f.name));
      if(!files.length)return toast('请选择音乐文件');
      const first=queue.length;
      for(const f of files)queue.push({local:true,id:T.uid(),title:f.name.replace(/\.[^.]+$/,''),style:'本机音乐',en:'Local music',cover:'58798173',url:URL.createObjectURL(f)});
      ev.target.value='';
      select(first,true);
    });
    const timer=$('#sleep');
    timer.value=String(waitMinutes);
    timer.addEventListener('change',()=>{
      clearInterval(sleepInterval);
      waitMinutes=Number(timer.value);
      onEnd=waitMinutes===-1;
      stopAt=waitMinutes>0?Date.now()+waitMinutes*60000:0;
      if(stopAt)sleepInterval=setInterval(sleepTick,1000);
      sleepTick();
    });
    sleepTick();
    paintSound();
  };
})();
