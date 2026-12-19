'use strict';
const {notes,stages}=window.TAO_NOTES_DATA;
const lessons=notes.filter(n=>n.lesson), findNote=id=>notes.find(n=>n.id===id);
const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>[...root.querySelectorAll(s)];
const main=$('main'), dialog=$('dialog'), root=document.documentElement;
const embedded=location.protocol==='file:' || new URLSearchParams(location.search).get('app')==='1' || location.hostname==='appassets.androidplatform.net';
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths={
  book:'M12 6C9 3.8 5 3.5 2 4.5v14c3-1 7-.7 10 1.5 3-2.2 7-2.5 10-1.5v-14c-3-1-7-.7-10 1.5v14',
  code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  star:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  moon:'M20.8 14.3A9 9 0 0 1 9.7 3.2a9 9 0 1 0 11.1 11.1Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  right:'M3 12h17m-7-7 7 7-7 7', left:'M21 12H4m7-7-7 7 7 7', close:'M5 5l14 14m0-14L5 19',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1',
  pen:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
  external:'M5 19 19 5M6 5h13v13', copy:'M9 8h11v13H9zM15 5V3H4v13h2',
  font:'M2 19 8 4l6 15M4 14h8m4-3q6-3 6 2v6m0-5q-7-1-6 3t6 0',
  down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', up:'M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5'
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
const tool=(act,label,img=act,extra='')=>`<button class="tool" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${icon(img)}</button>`;
const key='tao-notes-v1';
function validate(s){
  if(!s||s.version!==1||!['light','dark'].includes(s.theme)||!['serif','sans'].includes(s.font)||
    ![0,1,2].includes(s.size)||!['grid','list'].includes(s.view)||
    ![s.saved,s.done].every(a=>Array.isArray(a)&&a.every(id=>findNote(id))&&new Set(a).size===a.length)||
    !s.done.every(id=>findNote(id).lesson)||!(s.last===null||findNote(s.last))) throw Error();
  for(const field of ['memo','positions']){
    const obj=s[field];
    if(!obj||typeof obj!=='object'||Array.isArray(obj)) throw Error();
    for(const [id,value] of Object.entries(obj)){
      if(!findNote(id)||(field==='memo'?typeof value!=='string':!(Number.isFinite(value)&&value>=0&&value<=1))) throw Error();
    }
  }
  return s;
}
let state={version:1,theme:'light',font:'serif',size:1,view:'grid',last:null,positions:{},saved:[],done:[],memo:{}};
let current,stage=-1,savedTab=0,timer,persistTimer,restoreToken=0,storing=true;
try{
  const raw=localStorage.getItem(key);
  if(raw) state=validate(JSON.parse(raw));
  else if(localStorage.getItem('tao-theme')==='"dark"') state.theme='dark';
}catch{storing=false}
function save(){
  clearTimeout(persistTimer);
  try{localStorage.setItem(key,JSON.stringify(state));storing=true}
  catch{storing=false}
  return storing;
}
function toast(message){
  const box=$('#toast');
  (dialog.open?dialog:document.body).append(box);
  box.textContent=message;
  box.hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>box.hidden=true,2300);
}
function applySettings(){
  root.dataset.theme=state.theme;
  root.dataset.font=state.font;
  root.style.setProperty('--reading',[15,17,20][state.size]+'px');
  $('meta[name=theme-color]').content=state.theme==='dark'?'#211f20':'#fbf9f5';
}
function header(page){
  const nav=[['home','书架','book'],['quick','速查','code'],['saved','收藏','star'],['me','我的','user']];
  $('.bar').innerHTML=`<a href="#home" class="brand"><img src="./assets/flower.svg" width="32" height="32" alt="">小桃书房</a>
  <nav aria-label="主导航">${nav.map(([id,text,img])=>`<a href="#${id}" ${page===id?'aria-current="page"':''}>${icon(img)}${text}</a>`).join('')}</nav>
  <div class="tools">${tool('search','全站搜索') }<i></i>${tool('theme',state.theme==='dark'?'切换日间模式':'切换夜间模式',state.theme==='dark'?'sun':'moon')}</div>`;
}
const marked=(kind,id)=>state[kind].includes(id);
function bookmark(n){
  const on=marked('saved',n.id);
  return tool('bookmark',on?'取消收藏':'收藏笔记','star',`data-id="${n.id}" aria-pressed="${on}"`);
}
function master(n){
  if(!n.lesson)return '';
  const on=marked('done',n.id);
  return `<button data-act="master" data-id="${n.id}" aria-pressed="${on}">${icon('check')}${on?'已掌握':'标记已掌握'}</button>`;
}
const stageName=n=>n.lesson?`阶段 ${n.stage} · ${stages[n.stage]}`:'工具书';
function card(n,withMemo=false){
  return `<article class="card">
    <div class="meta"><i>${n.lesson?n.id:icon('book')}</i>${stageName(n)}${bookmark(n)}</div>
    <h2><a href="#read/${n.id}${withMemo?'/memo':''}">${esc(n.title)}</a></h2>
    <p>${esc(withMemo?state.memo[n.id]:n.summary)}</p>
    <div class="card-foot">${icon('clock')}${n.minutes} 分钟${n.code?`<span>${icon('code')} Python</span>`:''}${master(n)}</div>
  </article>`;
}
function progress(){
  return `<div class="stats"><span>已掌握 <b>${state.done.length}</b> / ${lessons.length} 课</span><div class="track"><i style="width:${100*state.done.length/lessons.length}%"></i></div></div>`;
}
function filters(labels,selected,act){
  return `<div class="filters">${labels.map((label,i)=>`<button data-act="${act}" data-value="${i}" aria-pressed="${i===selected}" aria-label="${label}">${act==='stage'&&i>0&&i<4?`<span class="long">${label}</span><span class="short">${['','工程','机器学习','大模型'][i]}</span>`:label}</button>`).join('')}</div>`;
}
function shelf(){
  const n=findNote(state.last)||lessons[0];
  return `<section class="hero">
    <div class="branch" aria-hidden="true"><img class="spray" src="./assets/art/peach.webp" alt="" width="1440" height="1300">
    <img class="petal p1" src="./assets/art/petal.svg" alt=""><img class="petal p2" src="./assets/art/petal.svg" alt=""><img class="petal p3" src="./assets/art/petal.svg" alt=""></div>
    <div class="intro"><div class="script" lang="en">Study Notes</div>
    <h1>AI 学习笔记<span>。</span></h1>
    ${progress()}
    <div class="start"><a class="primary" href="#read/${n.id}">${state.last?'接着读':'开始阅读'} ${icon('right')}</a>
    ${state.last?`<a class="resume" href="#read/${n.id}"><span>${esc(n.title)}</span><small>${n.lesson?'第 '+n.lesson+' 课 · ':''}已读 ${Math.round(100*(state.positions[n.id]||0))}%</small></a>`:
    `<a class="guide" href="#read/guide">${icon('list')} 学习总览</a>`}</div></div>
    </section>
    <div class="toolbar">${filters(['全部',...stages],stage+1,'stage')}
      <div class="modes">${['grid','list'].map((m,i)=>tool(m,i?'列表视图':'卡片视图',m,`aria-pressed="${state.view===m}"`)).join('')}</div></div>
    <div id="cards" class="cards ${state.view}">${notes.filter(n=>stage===-1||n.stage===stage).map(n=>card(n)).join('')}</div>`;
}
const title=(zh,en)=>`<div class="title"><h1>${zh}</h1><em>${en}</em></div>`;
const memoNotes=()=>notes.filter(n=>state.memo[n.id]?.trim());
function favorites(){
  const list=savedTab?memoNotes():notes.filter(n=>marked('saved',n.id));
  return `<section>${title('我的收藏','Favorites')}<div class="toolbar">${filters([`书签 · ${state.saved.length}`,`随手记 · ${memoNotes().length}`],savedTab,'savedTab')}</div>
  ${list.length?`<div class="cards">${list.map(n=>card(n,!!savedTab)).join('')}</div>`:
    `<div class="empty">${icon(savedTab?'pen':'star')}<h2>${savedTab?'还没有随手记':'还没有书签'}</h2><p>${savedTab?'在笔记末尾写下想法，随时回来重读。':'点一下笔记右上角的书签，就能收藏到这里。'}</p><a class="btn" href="#home">去书架 ${icon('right')}</a></div>`}</section>`;
}
function settings(){
  return `<div class="row">正文字号 ${filters(['小','中','大'],state.size,'size')}</div>
    <div class="row">阅读字体 ${filters(['宋体','无衬线'],state.font==='serif'?0:1,'font')}</div>`;
}
function profile(){
  return `<section class="narrow">${title('我的书房','My study')}
    <h2>学习进度</h2>${progress()}
    ${stages.slice(0,3).map((s,i)=>{
      const group=lessons.filter(n=>n.stage===i);
      return `<a class="row" href="#home" data-filter="${i}">${s}<span>${group.filter(n=>marked('done',n.id)).length} / ${group.length} 课 ${icon('right')}</span></a>`;
    }).join('')}
    <a class="row" href="#saved" data-memos>随手记<span>${memoNotes().length} 篇 ${icon('right')}</span></a>
    <h2>阅读设置</h2><div class="settings">${settings()}</div>
    <button class="row" data-act="theme">夜间模式<span>${state.theme==='dark'?'已开启':'已关闭'} ${icon(state.theme==='dark'?'moon':'sun')}</span></button>
    <h2>本地备份</h2><p>${storing?'学习进度、书签、随手记和设置保存在本机。':'本机存储不可用，关闭前请导出备份。'}换设备或清除浏览器数据前，请导出 JSON 文件。</p>
    <div class="actions"><button class="btn" data-act="export">${icon('down')}导出备份</button><button class="btn" data-act="import">${icon('up')}导入备份</button><input type="file" id="backup" accept=".json,application/json" hidden></div>
    ${embedded?'':`<a class="row" href="../">回到小桃主页 ${icon('external')}</a>`}
  </section>`;
}
function reader(n){
  const i=lessons.indexOf(n),prev=lessons[i-1],next=lessons[i+1];
  return `<article class="reader">
    <div class="read-head"><a href="#home">${icon('left')} 书架</a>
    ${n.code?tool('source','查看配套 Python 源码','code'):''}${tool('options','阅读设置','font')}${bookmark(n)}${tool('memo','本课随手记','pen')}</div>
    <div class="read-title"><small>${n.lesson?'第 '+n.lesson+' 课　·　':''}${stages[n.stage]}</small>
    <h1>${esc(n.heading.replace(/^第\s*\d+\s*课[：:]\s*/,''))}</h1><p>${n.words} 字　·　约 ${n.minutes} 分钟</p></div>
    <div class="prose">${n.html}</div>
    <div class="after">${n.code?`<button class="btn" data-act="source">${icon('code')}查看配套 Python 源码</button>`:''}${master(n)}</div>
    <div id="memo"><label for="thought">${icon('pen')} ${n.lesson?'本课':''}随手记</label><small>${storing?'自动保存到本机':'仅本次可用'}</small>
    <textarea id="thought" placeholder="写下理解、疑问或下次想试的想法…" rows="5">${esc(state.memo[n.id]||'')}</textarea></div>
    <div class="pager">${prev?`<a href="#read/${prev.id}">${icon('left')}上一课</a>`:'<a href="#home">回到书架</a>'}
    ${next?`<a href="#read/${next.id}">下一课${icon('right')}</a>`:'<a href="#quick">代码速查</a>'}</div>
    <button class="toc-btn" data-act="toc">${icon('list')}目录</button>
  </article>`;
}

// 从手册的已排版内容生成场景与可独立筛选的条目。
function manualGroups(){
  const fragment=document.createElement('template');
  fragment.innerHTML=findNote('manual').html;
  const groups=[];
  let group,subtitle='';
  for(const node of fragment.content.children){
    if(node.matches('h2')){
      group={heading:node.textContent,entries:[]};
      groups.push(group);
      subtitle='';
    }else if(group && node.matches('h3')) subtitle=node.textContent;
    else if(group && node.matches('.table-wrap')){
      const headers=all('th',node);
      for(const row of all('tbody tr',node)){
        const html=all('td',row).map((cell,i)=>{
          if(i===0||headers.length===4&&[1,2].includes(i)||group===groups[0]&&i===2){
            for(const code of all('code',cell)) {
              code.outerHTML=`<button data-act="inlineCopy" title="复制写法">${code.outerHTML}${icon('copy')}</button>`;
            }
          }
          return `<div>${headers.length===4&&i?`<small>${headers[i].textContent}</small>`:''}${cell.innerHTML}</div>`;
        }).join('');
        group.entries.push({html,subtitle,text:row.textContent});
      }
    }else if(group&&!node.matches('hr')){
      if(node.matches('ul')) for(const code of all('code',node)) code.outerHTML=`<button data-act="inlineCopy">${code.outerHTML}${icon('copy')}</button>`;
      group.entries.push({html:node.outerHTML,subtitle,text:node.textContent});
    }
  }
  return groups;
}
const groups=manualGroups();
const includes=(text,q)=>text.toLowerCase().includes(q.toLowerCase());
const searchBox=(id,label)=>`<label class="search">${icon('search')}<input id="${id}" type="search" autocomplete="off" placeholder="${label}" aria-label="${label}"></label>`;
function quick(){
  const names=['Python','数据生成','张量形状','数学运算','神经网络','训练与推理','绘图'];
  return `<section class="narrow quick">${title('代码速查','Cheatsheet')}
    <a class="full" href="#read/manual">阅读完整手册 ${icon('right')}</a>
    <div class="quick-tools">${searchBox('filter','搜索写法、用途或示例')}
    <div class="tags">${groups.map((g,i)=>`<button data-act="jump" data-value="${i}">${names[i]||esc(g.heading)}</button>`).join('')}</div></div>
    <div id="entries">${entries('')}</div></section>`;
}
function entries(q){
  return groups.map((group,i)=>{
    let last='',content='';
    group.entries.forEach((e,j)=>{
      if(!includes(group.heading+e.subtitle+e.text,q))return;
      if(e.subtitle!==last)content+=`<h3>${esc(e.subtitle)}</h3>`;
      last=e.subtitle;
      content+=`<div class="entry" id="q${i}-${j}">${e.html}</div>`;
    });
    return content?`<section id="g${i}"><h2>${esc(group.heading)}</h2>${content}</section>`:'';
  }).join('')||'<p class="empty">没有匹配的写法，试试其他关键词。</p>';
}
function show(title,html,kind=''){
  document.body.append($('#toast'));
  dialog.className=kind;
  dialog.innerHTML=`<div class="sheet-head"><h2 id="modal-title">${esc(title)}</h2>${tool('close','关闭')}</div>${html}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function source(n,query){
  show(n.source,n.codeHtml,'source');
  if(query){
    const pre=$('pre',dialog),lines=n.code.split('\n');
    const line=lines.findIndex(s=>includes(s,query));
    pre.scrollTop=Math.max(0,(line-2)*parseFloat(getComputedStyle(pre).lineHeight));
  }
}
function snippet(text,q){
  const pos=text.toLowerCase().indexOf(q.toLowerCase());
  return (pos>22?'…':'')+esc(text.slice(Math.max(pos-22,0),pos))+'<mark>'+esc(text.slice(pos,pos+q.length))+'</mark>'+esc(text.slice(pos+q.length,pos+q.length+48))+(text.length>pos+q.length+48?'…':'');
}
let sourceQuery='';
function search(q){
  sourceQuery=q;
  const matches=[];
  function add(url,label,text){
    matches.push(`<a class="hit" href="#${url}"><small>${esc(label)}</small><span>${snippet(text,q)}</span></a>`);
  }
  if(q){
    for(const n of notes){
      const label=(n.lesson?'第 '+n.lesson+' 课 · ':'')+n.title;
      const body=n.markdown.replace(/!?\[(.+?)\]\(.+?\)/g,'$1').replace(/[`$]/g,'');
      const list=[n.title,n.summary,...body.split(/^##+ /m)];
      const index=list.findIndex(t=>includes(t,q));
      if(index!==-1)add('read/'+n.id+'/'+(index>2?'s'+(index-2):'top'),label,list[index]);
      if(n.code&&(includes(n.code,q)||includes(n.source,q)))add('read/'+n.id+'/source',n.source,includes(n.code,q)?n.code:n.source);
    }
    groups.forEach((group,i)=>group.entries.forEach((e,j)=>{
      if(includes(e.text,q))add(`quick/q${i}-${j}`,'速查 · '+group.heading.split('（')[0],e.text);
    }));
  }
  $('#results').innerHTML=!q?'<p>输入关键词查找笔记、源码和速查条目</p>':matches.join('')||'<p>没有找到相关内容</p>';
}
function scrollRatio(){
  return Math.min(1,Math.max(0,scrollY/Math.max(1,root.scrollHeight-innerHeight)));
}
let restoring=false;
function record(){
  if(!current||restoring)return;
  state.positions[current.id]=scrollRatio();
  $('#progress').style.transform='scaleX('+state.positions[current.id]+')';
  clearTimeout(persistTimer);
  persistTimer=setTimeout(save,180);
}
function jump(target){
  if(target) target.scrollIntoView({block:'start'});
}
function route(){
  const [page,id,anchor]=location.hash.slice(1).split('/');
  if(dialog.open)dialog.close();
  if(current){record();save()}
  const token=++restoreToken;
  current=page==='read'&&findNote(id);
  const tab=['quick','me','saved'].includes(page)?page:'home';
  applySettings();
  header(tab);
  root.classList.toggle('reading',!!current);
  $('#progress').style.transform='scaleX(0)';
  document.title=(current?.title||({quick:'代码速查',me:'我的',saved:'收藏',home:'AI 学习笔记'})[tab])+' · 小桃书房';
  restoring=true;
  main.innerHTML=current?reader(current):({home:shelf,quick,me:profile,saved:favorites})[tab]();
  scrollTo(0,0);
  if(current){state.last=id;save()}
  // 先触发布局，等本地字体就绪后再还原滚动位置。图片已有固有尺寸。
  void main.offsetHeight;
  document.fonts.ready.then(()=>{
    if(token!==restoreToken)return;
    if(current){
      if(anchor==='memo'||/^s\d+$/.test(anchor))jump(document.getElementById(anchor));
      else if(anchor!=='top')scrollTo(0,(state.positions[id]||0)*(root.scrollHeight-innerHeight));
      if(anchor==='source'&&current.code){source(current,sourceQuery);sourceQuery=''}
    }else if(page==='quick'&&/^q\d+-\d+$/.test(id))jump(document.getElementById(id));
    restoring=false;
    record();
  });
}
async function copy(text){
  let ok=false;
  try {await navigator.clipboard.writeText(text);ok=true}
  catch{
    const temp=document.createElement('textarea');
    temp.value=text;
    temp.style.cssText='position:fixed;left:0;top:0;opacity:0';
    (dialog.open?dialog:document.body).append(temp);
    temp.select();
    try {ok=document.execCommand('copy')}catch{}
    temp.remove();
  }
  toast(ok?'已复制到剪贴板':'复制失败，请长按文字手动复制');
}
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link){
    if(!link.closest('.hit'))sourceQuery='';
    if(link.hasAttribute('data-memos'))savedTab=1;
    if(link.dataset.filter)stage=+link.dataset.filter;
    if(link.hash==='#home'&&link.closest('header'))stage=-1;
    if(link.hash&&link.hash===location.hash){e.preventDefault();route()}
    return;
  }
  const b=e.target.closest('button');
  if(!b)return;
  const {act,id,value}=b.dataset;
  switch(act){
    case 'stage':case 'grid':case 'list':case 'savedTab':{
      const x=$('.filters').scrollLeft;
      if(act==='stage')stage=+value-1;
      else if(act==='savedTab')savedTab=+value;
      else {state.view=act;save()}
      main.innerHTML=act==='savedTab'?favorites():shelf();
      $('.filters').scrollLeft=x;
      break;
    }
    case 'theme':
      state.theme=state.theme==='dark'?'light':'dark';
      save();applySettings();header($('nav [aria-current]').hash.slice(1));
      if($('.narrow .settings'))main.innerHTML=profile();
      break;
    case 'size':case 'font':{
      const ratio=scrollRatio();
      if(act==='size')state.size=+value;
      else state.font=+value?'sans':'serif';
      save();applySettings();$('.settings').innerHTML=settings();
      if(current)scrollTo(0,ratio*(root.scrollHeight-innerHeight));
      break;
    }
    case 'master':case 'bookmark':{
      const kind=act==='master'?'done':'saved', off=marked(kind,id);
      state[kind]=off?state[kind].filter(x=>x!==id):[...state[kind],id];
      const n=findNote(id);
      b.outerHTML=act==='master'?master(n):bookmark(n);
      if($('.stats'))$('.stats').outerHTML=progress();
      if(!current&&location.hash==='#saved'&&kind==='saved')main.innerHTML=favorites();
      toast(save()?(act==='master'?(off?'已取消掌握标记':'已标记为掌握'):(off?'已取消收藏':'已加入收藏')):'本机存储不可用，请及时导出备份');
      break;
    }
    case 'search':
      show('全站搜索',searchBox('query','搜索笔记、速查和代码')+'<div id="results"></div>','finder');
      search('');$('#query').focus();break;
    case 'close':dialog.close();break;
    case 'options':show('阅读设置',`<div class="settings">${settings()}</div>`);break;
    case 'source':source(current);break;
    case 'memo':jump($('#memo'));$('#thought').focus({preventScroll:true});break;
    case 'toc':
      show('本篇目录',`<div class="toc"><button data-act="go" data-value="top">篇首</button>${all('.prose :is(h2,h3,h4,h5,h6)').map(h=>`<button data-act="go" class="${h.localName}" data-value="${h.id}">${h.innerHTML}</button>`).join('')}<button data-act="go" data-value="memo">随手记</button></div>`,'drawer');
      break;
    case 'go':dialog.close();if(value==='top')scrollTo(0,0);else jump(document.getElementById(value));break;
    case 'zoom':{
      const image=$('img',b);
      show(image.alt,`<div class="lightbox"><button data-act="enlarge" aria-label="切换原始尺寸">${image.outerHTML}</button></div>`,'light');
      break;
    }
    case 'enlarge':b.classList.toggle('large');break;
    case 'copy':copy($('code',b.closest('.snippet')).textContent);break;
    case 'inlineCopy':copy($('code',b).textContent);break;
    case 'jump':
      if(!$('#g'+value)){$('#filter').value='';$('#entries').innerHTML=entries('')}
      jump($('#g'+value));break;
    case 'export':{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
      a.download='tao-notes-'+new Date().toISOString().slice(0,10)+'.json';
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);break;
    }
    case 'import':$('#backup').click();break;
  }
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.id==='query')search(el.value.trim());
  if(el.id==='filter'){
    $('#entries').innerHTML=entries(el.value.trim());
    if(scrollY>$('.quick-tools').offsetTop) scrollTo(0,0);
  }
  if(el.id==='thought'){
    state.memo[current.id]=el.value;
    $('#memo small').textContent=save()?'已保存到本机':'保存失败，请导出备份';
  }
});
document.addEventListener('change',async e=>{
  if(e.target.id!=='backup'||!e.target.files.length)return;
  try{
    const data=validate(JSON.parse(await e.target.files[0].text()));
    show('导入备份',`<p>备份包含 ${data.done.length} 课进度、${data.saved.length} 个书签和 ${Object.values(data.memo).filter(v=>v.trim()).length} 篇随手记。导入将覆盖本机现有记录和设置。</p><div class="actions"><button class="btn" data-act="close">取消</button><button class="primary" id="confirm">确认覆盖</button></div>`);
    $('#confirm').onclick=()=>{
      const before=state;
      state=data;
      if(!save()){state=before;toast('空间不足，未覆盖原记录');return}
      route();toast('备份已导入');
    };
  }catch{toast('备份格式无效，未更改本机记录')}
  e.target.value='';
});
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();$('[data-act=search]').click();
  }
});
history.scrollRestoration='manual';
addEventListener('hashchange',route);
addEventListener('scroll',record,{passive:true});
addEventListener('pagehide',()=>{if(current){record();save()}});
route();
if(!storing)toast('本机存储不可用，请及时备份');
if(/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator&&location.hostname!=='appassets.androidplatform.net'){
  navigator.serviceWorker.register('./sw.js').catch(()=>toast('离线缓存未安装，请联网后重试'));
}
