/* Homepage curation. Missing picks always fall back to a live item. */
(() => {
  'use strict';
  const T=window.Tao;
  const {$,$$,esc:e,icon:I,actions,read,write,toast}=T;
  const slots={work:2,photo:3,post:3};
  const groups={work:'作品',photo:'照片',post:'随笔'};
  const sections={...groups,studio:'小屋'};
  const original={
    lead:$('.lead').textContent,
    about:$$('.about-body > p').map(p=>p.textContent).join('\n'),
    outside:$('[data-voice="outer"]').textContent,
    inside:$('[data-voice="inner"]').textContent
  };
  const leadMarkup=$('.lead').innerHTML;
  const aboutMarkup=$$('.about-body > p').map(p=>p.outerHTML).join('');
  const limits={lead:34,about:600,outside:80,inside:80};
  const selectOptions=(kind,samples)=>kind==='work'?T.allWorks():kind==='post'?T.allPosts(samples):T.photoList();
  const defaults=(kind,available)=>kind==='photo'?[...T.items('photo'),...['137011945','61814717','65155216'].map(T.photo)]:available;
  const profile=()=>T.published?window.TAO_PUBLIC.profile:read('profile',null);
  T.cleanProfile=(raw,available=null)=>{
    if(!raw||typeof raw!=='object')return null;
    const data={samples:raw.samples!==false,hidden:Object.keys(sections).filter(k=>Array.isArray(raw.hidden)&&raw.hidden.includes(k))};
    for(const [key,size] of Object.entries(limits)){
      const value=typeof raw[key]==='string'?raw[key].trim().slice(0,size):'';
      data[key]=value||original[key];
    }
    for(const [key,count] of Object.entries(slots)){
      const ids=Array.isArray(raw[key])?raw[key]:[];
      data[key]=Array.from({length:count},(_,i)=>{
        const id=ids[i];
        if(typeof id!=='string'||!/^[a-z0-9-]{1,50}$/.test(id))return '';
        if(available&&T.records.has(id)&&!available.has(id))return '';
        return id;
      });
    }
    return data;
  };
  T.visibleSections=()=>{
    const hidden=T.cleanProfile(profile())?.hidden||[];
    return Object.keys(sections).filter(k=>!hidden.includes(k)&&(k!=='post'||T.allPosts().length));
  };
  T.applyProfile=()=>{
    const data=T.cleanProfile(profile())||original;
    const lead=$('.lead');
    lead.classList.toggle('custom-lead',data.lead!==original.lead);
    if(data.lead===original.lead)lead.innerHTML=leadMarkup;
    else lead.textContent=data.lead;
    const about=$('.about-body');
    for(const node of $$(':scope > p',about))node.remove();
    const intro=data.about===original.about?aboutMarkup:data.about.split(/\r?\n/).filter(line=>line.trim()).map(line=>'<p>'+e(line)+'</p>').join('');
    about.insertAdjacentHTML('afterbegin',intro);
    $('[data-voice="outer"]').textContent=data.outside;
    $('[data-voice="inner"]').textContent=data.inside;
  };
  T.featured=(kind,source=profile())=>{
    const available=selectOptions(kind,T.published?undefined:source?.samples),selection=T.cleanProfile(source)?.[kind]||[];
    const picked=Array.from({length:slots[kind]},(_,i)=>{
      const id=selection[i];
      return id&&selection.indexOf(id)===i?available.find(p=>p.id===id):null;
    });
    const left=defaults(kind,available).filter(p=>!picked.includes(p));
    return picked.map(value=>value||left.shift()).filter(Boolean);
  };
  const options=(kind,value,samples)=>`<option value="">自动选择</option>
    ${selectOptions(kind,samples).map(p=>`<option value="${p.id}" ${value===p.id?'selected':''}>${e(p.title)}</option>`).join('')}`;
  T.profileForm=()=>{
    const data=T.cleanProfile(profile()||original);
    const textInput=(key,title,rows=0)=>`<label>${title}${rows?
      `<textarea name="${key}" rows="${rows}" maxlength="${limits[key]}">${e(data[key])}</textarea>`:
      `<input type="text" name="${key}" maxlength="${limits[key]}" value="${e(data[key])}">`}</label>`;
    return `<form id="profile-form" autocomplete="off">
      <section class="fields">
        <div class="desk-feature">${I('pen')}<h2>自我介绍</h2></div>
        <p class="source-note">空着的项目会沿用最初的文字。「关于我」每行单独成段。</p>
        ${textInput('lead','首页一句话')}
        ${textInput('about','关于我',6)}
        ${textInput('outside','外 I · 说出口的话')}
        ${textInput('inside','内 E · 内心独白')}
        <fieldset class="profile-vis">
          <legend>首页下方显示</legend>
          <div>${Object.entries(sections).map(([k,label])=>`<label class="check-field"><input type="checkbox" name="show-${k}" ${data.hidden.includes(k)?'':'checked'}>${label}</label>`).join('')}</div>
          <small>都不勾选时，首页只留自我介绍和导航。</small>
        </fieldset>
        <fieldset class="profile-vis">
          <legend>随笔内容</legend>
          <label class="check-field"><input type="checkbox" name="samples" ${data.samples?'checked':''}>展示本站的 ${T.articles.length} 篇示例随笔</label>
          <small>关闭后，随笔页和搜索只显示自己添加的文章。可以随时恢复。</small>
        </fieldset>
      </section>
      <section class="fields">
        <div class="desk-feature">${I('grid')}<h2>首页精选</h2></div>
        <p class="source-note">按首页出现的顺序挑选。自动位置会优先展示最新添加的内容。</p>
        ${Object.keys(slots).map(kind=>`<div class="pick-fields" data-section="${kind}">
          <h3>${groups[kind]}</h3>
          ${Array.from({length:slots[kind]},(_,i)=>{
            const value=data[kind][i];
            return `<div class="picked-row" data-pos="${kind}-${i}">
              <div></div><select name="${kind}-${i}" aria-label="精选${groups[kind]} ${i+1}">
                ${options(kind,value,data.samples)}
              </select>
            </div>`;
          }).join('')}
        </div>`).join('')}
      </section>
      <div class="between profile-save">
        <button type="button" class="text-link" data-act="profile-reset">${I('reset')}恢复初始内容</button>
        <button type="submit" class="btn primary">保存并查看首页 ${I('right')}</button>
      </div>
    </form>`;
  };
  T.bindProfile=()=>{
    const form=$('#profile-form');
    function extract(){
      const data={samples:form.elements.samples.checked,hidden:Object.keys(sections).filter(k=>!form.elements['show-'+k].checked)};
      for(const k of Object.keys(original))data[k]=form.elements[k].value;
      for(const [k,count] of Object.entries(slots)){
        data[k]=Array.from({length:count},(_,i)=>form.elements[k+'-'+i].value);
      }
      return T.cleanProfile(data);
    }
    const redraw=()=>{
      const data=extract();
      for(const kind of Object.keys(slots)){
        const visible=!data.hidden.includes(kind);
        const values=T.featured(kind,data);
        const group=$('[data-section="'+kind+'"]',form);
        group.hidden=!visible;
        for(let i=0;i<slots[kind];i++){
          const item=values[i];
          const pos=$('[data-pos="'+kind+'-'+i+'"]',form);
          $('div',pos).innerHTML=!item?`<div class="desk-placeholder">${I('pen')}</div>`:kind==='work'?T.projectArt(item):kind==='photo'?T.photoImg(item):T.itemThumb(item);
          const choice=$('select',pos);
          choice.disabled=!visible||!values.length;
          choice.options[0].textContent=!item?'有新内容后自动补齐':'自动'+(choice.value?'':' · '+item.title);
        }
      }
    };
    form.addEventListener('change',ev=>{
      if(ev.target.type==='checkbox'){
        if(ev.target.name==='samples')for(const el of $$('[data-section=post] select',form)){
          el.innerHTML=options('post',el.value,ev.target.checked);
        }
        redraw();return;
      }
      if(!ev.target.matches('select'))return;
      const chosen=ev.target;
      if(chosen.value)for(const field of $$('select',form)){
        if(field!==chosen&&field.value===chosen.value)field.value='';
      }
      redraw();
    });
    form.addEventListener('submit',ev=>{
      ev.preventDefault();
      if(write('profile',extract())){
        T.go('home');toast('已保存自我介绍和首页精选。');
      }
    });
    actions['profile-reset']=async()=>{
      if(!await T.ask('恢复最初的首页设置？','自我介绍会恢复默认文字，精选改为自动选择。首页各区和示例随笔会重新显示，本机内容都会保留。','恢复'))return;
      write('profile',null);T.refresh();toast('首页设置已恢复');
    };
    redraw();
  };
})();
