/* Public content. No drafts or browser records are bundled with the site. */
(() => {
  'use strict';
  const T = window.Tao;
  T.groups=['花','海','山野','街巷'];
  T.works=[
    {
      id:'md3music', title:'md3Music', group:'应用', label:'Music player', year:'2026',
      cover:'phone', tags:['Flutter','Rust','Material 3'],
      blurb:'从发现页到播放队列，看看一首歌的旅程。',
      description:'基于 Flutter 和 Rust 的第三方酷狗音乐播放器。这里展示的是我 GitHub 公开仓库里收录的项目，界面截图来自仓库的手机端预览。',
      source:T.github+'/md3Music',
      reference:'https://github.com/zzyoxml/md3Music',
      mediaSource:T.github+'/md3Music/tree/rust-local-force/img/phone/md3',
      media:['md-screen0','md-screen1','md-screen2'],
      mediaLabels:['发现页','快捷入口','听书频道'],
      details:[
        ['从哪里开始听','从发现页找一首歌、打开一个歌单，或从本地曲库继续听。快捷入口把收藏、历史记录、歌单和搜索放到同一屏。'],
        ['换一块屏幕','项目支持手机、平板、Windows 桌面与 Android TV。界面可切换不同播放页样式，也支持动态取色、逐字歌词和深色模式。'],
        ['代码与来源','Flutter 负责界面，Rust 在设备上提供本地服务。本站展示的是公开仓库版本，原项目和说明见下方链接。']
      ],
      related:'music', relatedText:'试听本站的器乐曲'
    },
    {
      id:'postcard', title:'花信明信片', group:'互动', label:'Postcard atelier', year:'2026',
      cover:'postcard', tags:['Canvas','排版','PNG'],
      blurb:'挑一张喜欢的风景，把想说的话印在纸上。',
      description:'小屋里的一张可定制明信片。从相册选一张照片，换上纸色，写下称呼、正文和落款，就能生成一张可以保存的图片。',
      details:[
        ['先选一张风景','花和海适合留白，山与街巷适合讲故事。既可以从相册里的照片出发，也可以选择刚导入的本机照片。'],
        ['把字排好','每一次输入都会更新预览。画布根据字宽换行，保留手动分行，导出时会检查正文是否完整。'],
        ['收件人由你决定','明信片保存在浏览器里。只有点击下载才会生成图片，网页不会替你发送。使用摄影选集时，画面会带上摄影署名和来源。']
      ],
      demo:'postcard', demoText:'制作一张明信片'
    },
    {
      id:'personalweb', title:'personalweb', group:'网站', label:'Web archive', year:'2026',
      cover:'site', tags:['HTML','CSS','JavaScript'],
      blurb:'「桃」的另一版作品集，一次关于图像与文字的尝试。',
      description:'一个静态的单页网站。它把插画、摄影、音乐与文字放进同一座小展厅，点开一件作品就能单独看它。',
      source:T.github+'/personalweb', media:['personalweb'],mediaLabels:['深色主题 · 首页'],
      details:[
        ['一页里的展览','旧版页面把作品放在一起，用分类按钮重新排列。点开作品会出现大图和说明，关掉之后可以回到刚才的位置。'],
        ['两种阅读光线','明暗主题分别使用两套颜色变量，切换时保留原来的排版。这一页展示了根据仓库中 HTML 和样式渲染的深色版首屏。'],
        ['留一点空白','现在的首页把背景换成暖白色，让一枝桃花从右侧伸进来。照片、随笔和作品各有一页，想看什么就翻到哪里。']
      ],
      related:'journal/white-space',relatedText:'读一读首页的设计笔记'
    },
    {
      id:'focus', title:'花时专注钟', group:'互动', label:'Focus timer', year:'2026',
      cover:'timer', tags:['计时','本地记录','环境声'],
      blurb:'一段不被打扰的时间，一件今天想完成的小事。',
      description:'小屋里的专注工具。为一项任务设定时长，打开一段雨声，再把界面收成一个安静的倒计时。',
      details:[
        ['先做一件事','写下一件今天想完成的小事，把它选作当前任务。专注、短休息和长休息可以分别设置时长。'],
        ['让时钟跟着你','计时根据预定结束时间更新。可以去相册和随笔页转一转，回到这里时进度仍会保留。'],
        ['看见完成的时间','走完一段专注，今天与最近七天的记录就会多上一笔。任务和记录只在当前浏览器保存。']
      ],
      demo:'focus',demoText:'开始一段专注'
    }
  ];
  T.articles=[];
  T.tracks=[
    {id:'spring',title:'春日来信',en:'A Letter in Spring',style:'柔音钢琴',cover:'61814717',duration:81},
    {id:'train',title:'电车经过夏天',en:'The Summer Local',style:'拨弦与钢琴',cover:'137011945',duration:89},
    {id:'sea',title:'海面慢慢安静',en:'Still Water',style:'钟琴与合成器',cover:'112897628',duration:77},
    {id:'lamp',title:'留一盏小灯',en:'One Light On',style:'钢琴小夜曲',cover:'130543481',duration:90}
  ];
  // A book points to its photographs, so the image, attribution and license stay together.
  T.books=[
    {
      id:'passing-train',title:'电车经过夏天',cover:'137011945',tone:'moss',track:'train',
      intro:'从镰仓的平交道出发，在京都绕一个弯，赶上东京亮灯的时刻。',
      images:['137011945','83047725','197053060','81034484','65155216','130543481','179962435']
    },
    {
      id:'petals',title:'花开有时',cover:'134508255',tone:'rose',track:'spring',
      intro:'顺着一枝桃花往下看。花瓣上有一滴水，草丛里还藏着一小片天。',
      images:['134508255','71359074','61809895','61814717','165454497','131203651']
    },
    {
      id:'waterline',title:'山的那边是海',cover:'79576933',tone:'blue',track:'sea',
      intro:'从湖水倒映的山尖，到傍晚的小帆船，循着深浅不同的蓝走一段路。',
      images:['79576933','148237599','58798173','92988609','135295157','102119646','183260115','68480729','84344099','142989591','112897628']
    }
  ];
  T.bookTones={moss:'松绿',rose:'浅桃',blue:'雾蓝',sand:'麦色'};
  T.maxBookSize=48;
  T.allBooks=()=>[...T.items('book').filter(b=>b.images.some(T.photo)),...T.books];
  T.findBook=id=>T.allBooks().find(b=>b.id===id);
  T.allWorks=()=>[...T.items('work'),...T.works];
  T.samplesVisible=()=>T.published?T.articles.length>0:T.read('profile',null)?.samples!==false;
  T.allPosts=(samples=T.samplesVisible())=>[...T.items('post').filter(p=>!p.draft),...(samples?T.articles:[])];
  T.findWork=id=>T.allWorks().find(w=>w.id===id);
  T.findPost=id=>T.allPosts().find(p=>p.id===id);
  T.getCover=item=>T.photo(item.cover);
  T.photoGroups=()=>[...new Set([...T.groups,...T.items('photo').map(p=>p.group)])];
  T.totalChars = text => Array.from((T.plainText?T.plainText(text):text).replace(/\s|[#>`]/g,'')).length;
})();
