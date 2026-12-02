/* Watershell Media: shared header, footer, background and scroll effects */
(function(){
  document.documentElement.classList.add('js');
  const root=document.body.dataset.root||'';
  const page=document.body.dataset.page||'';
  const BOOKING='https://calendar.app.google/1UcWvwjwaLjuqKN36';
  window.WS_BOOKING=BOOKING;

  // Language: English pages live at the site root, Spanish pages under /es/ (neutral Latin American Spanish)
  const ES=document.documentElement.lang==='es';
  window.WS_LANG=ES?'es':'en';
  const PAGES={
    home:['index.html','es/index.html'],
    social:['social-media/index.html','es/redes-sociales/index.html'],
    socialStart:['social-media/start.html','es/redes-sociales/empezar.html'],
    events:['events-production/index.html','es/eventos-y-produccion/index.html'],
    eventsStart:['events-production/start.html','es/eventos-y-produccion/empezar.html'],
    weddings:['weddings/index.html','es/bodas/index.html'],
    corporate:['corporate-events/index.html','es/eventos-corporativos/index.html'],
    studio:['studio/index.html','es/estudio/index.html'],
    mixing:['mixing-mastering/index.html','es/mezcla-y-masterizacion/index.html'],
    brand:['brand-videos/index.html','es/videos-de-marca/index.html'],
    boca:['boca-raton/index.html','es/boca-raton/index.html'],
    work:['work/index.html','es/portafolio/index.html'],
    about:['about/index.html','es/nosotros/index.html'],
    accessibility:['accessibility/index.html','es/accesibilidad/index.html'],
    privacy:['privacy/index.html','es/privacidad/index.html']
  };
  const P=k=>root+PAGES[k][ES?1:0];
  const T=ES?{
    home:'Inicio de Watershell Media', social:'Redes Sociales', events:'Eventos y Producción', work:'Portafolio', about:'Nosotros',
    start:'Comenzar', s1:'Manejo de redes sociales', s1d:'Estrategia, contenido y comunidad', s2:'Eventos y producción', s2d:'Video, foto, audio y música',
    menu:'Abrir menú', lang:'Idioma',
    blurb:'Un equipo de medios formado por esposos que cuenta las historias detrás de marcas, eventos y música. Orlando y Boca Raton, al servicio del sur y el centro de Florida.',
    fSocial:'Redes sociales', packages:'Paquetes', socialInq:'Iniciar consulta de redes sociales',
    fEvents:'Eventos y producción', services:'Servicios', weddings:'Bodas', corporate:'Eventos corporativos', studio:'Estudio de grabación',
    mixing:'Mezcla y masterización', brand:'Videos de marca', eventsInq:'Iniciar consulta de eventos', ourWork:'Nuestro trabajo',
    contact:'Contacto', travel:'Disponibles para viajar', a11y:'Accesibilidad', privacy:'Privacidad'
  }:{
    home:'Watershell Media home', social:'Social Media', events:'Events &amp; Production', work:'Work', about:'About',
    start:'Get started', s1:'Social media management', s1d:'Strategy, content and community', s2:'Events &amp; production', s2d:'Video, photo, audio and music',
    menu:'Open menu', lang:'Language',
    blurb:'A husband-and-wife media team telling the stories behind brands, events and music. Orlando &amp; Boca Raton, serving South and Central Florida.',
    fSocial:'Social media', packages:'Packages', socialInq:'Start a social inquiry',
    fEvents:'Events &amp; production', services:'Services', weddings:'Weddings', corporate:'Corporate events', studio:'Recording studio',
    mixing:'Mixing &amp; mastering', brand:'Brand videos', eventsInq:'Start an event inquiry', ourWork:'Our work',
    contact:'Contact', travel:'Travel available', a11y:'Accessibility', privacy:'Privacy'
  };
  window.WS_T=T;

  // Language switch: data-alt on <body> is the same page in the other language
  const alt=document.body.dataset.alt;
  const LKEY='ws_lang';
  const store={get(){try{return localStorage.getItem(LKEY)}catch(e){return null}},set(v){try{localStorage.setItem(LKEY,v)}catch(e){}}};
  const pref=store.get();
  if(alt&&pref&&pref!==window.WS_LANG&&!/[?&]lang=/.test(location.search)){location.replace(root+alt);return}
  const langSwitch=alt?`<div class="lang-switch" role="group" aria-label="${T.lang}">
      <a href="${ES?root+alt+location.search:'#'}" lang="en" hreflang="en" aria-label="English" data-lang="en"${ES?'':' aria-current="true"'}>EN</a><a href="${ES?'#':root+alt+location.search}" lang="es" hreflang="es" aria-label="Español" data-lang="es"${ES?' aria-current="true"':''}>ES</a></div>`:'';

  // Header
  const nav=document.createElement('header');
  nav.className='nav';
  const link=(key,label)=>`<a href="${P(key)}"${page===key?' aria-current="page"':''}>${label}</a>`;
  nav.innerHTML=`
    <a class="logo" href="${P('home')}" aria-label="${T.home}"><img src="${root}assets/brand/watershell-mark.svg" alt="" width="38" height="38"><span>Watershell Media</span></a>
    <nav class="links" id="links" aria-label="Main">
      ${link('social',T.social)}
      ${link('events',T.events)}
      ${link('work',T.work)}
      ${link('about',T.about)}
    </nav>
    <div class="nav-right">
      ${langSwitch}
      <div class="start" id="start">
        <button class="btn solid" aria-expanded="false" aria-controls="start-menu">${T.start}</button>
        <div class="start-menu" id="start-menu">
          <a href="${P('socialStart')}"><b>${T.s1}</b><small>${T.s1d}</small></a>
          <a href="${P('eventsStart')}"><b>${T.s2}</b><small>${T.s2d}</small></a>
        </div>
      </div>
      <button class="menu-btn" id="menu-btn" aria-label="${T.menu}" aria-expanded="false"><span></span><span></span></button>
    </div>`;
  document.body.prepend(nav);
  const mainEl=document.querySelector('main');if(mainEl&&!mainEl.id)mainEl.id='main';
  if(mainEl)mainEl.setAttribute('tabindex','-1');
  const skip=document.createElement('a');skip.className='skip-link';skip.href='#main';
  skip.textContent=ES?'Saltar al contenido principal':'Skip to main content';
  document.body.prepend(skip);
  nav.querySelectorAll('.lang-switch a').forEach(a=>a.addEventListener('click',e=>{
    const want=a.dataset.lang;store.set(want);
    if(want===window.WS_LANG){e.preventDefault()}
  }));
  const start=document.getElementById('start'),sb=start.querySelector('button');
  sb.addEventListener('click',e=>{e.stopPropagation();const o=start.classList.toggle('open');sb.setAttribute('aria-expanded',o)});
  document.addEventListener('click',e=>{if(!start.contains(e.target)){start.classList.remove('open');sb.setAttribute('aria-expanded',false)}});
  const mb=document.getElementById('menu-btn'),links=document.getElementById('links');
  mb.addEventListener('click',()=>{const o=links.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){start.classList.remove('open');links.classList.remove('open')}});

  // Footer
  const foot=document.createElement('footer');
  foot.className='footer';
  foot.innerHTML=`
    <div class="foot-grid">
      <div><a class="logo" href="${P('home')}"><img src="${root}assets/brand/watershell-mark.svg" alt="" width="38" height="38"><span>Watershell Media</span></a>
        <p class="blurb">${T.blurb}</p></div>
      <div><h2 class="foot-h">${T.fSocial}</h2><ul>
        <li><a href="${P('social')}">${T.packages}</a></li>
        <li><a href="${P('socialStart')}">${T.socialInq}</a></li></ul></div>
      <div><h2 class="foot-h">${T.fEvents}</h2><ul>
        <li><a href="${P('events')}">${T.services}</a></li>
        <li><a href="${P('weddings')}">${T.weddings}</a></li>
        <li><a href="${P('corporate')}">${T.corporate}</a></li>
        <li><a href="${P('brand')}">${T.brand}</a></li>
        <li><a href="${P('studio')}">${T.studio}</a></li>
        <li><a href="${P('mixing')}">${T.mixing}</a></li>
        <li><a href="${P('eventsStart')}">${T.eventsInq}</a></li>
        <li><a href="${P('work')}">${T.ourWork}</a></li></ul></div>
      <div><h2 class="foot-h">${T.contact}</h2><ul>
        <li><a href="mailto:info@watershellmedia.com">info@watershellmedia.com</a></li>
        <li><a href="tel:+14072889235">(407) 288-9235</a></li>
        <li><a href="https://www.instagram.com/watershellmedia" target="_blank" rel="noopener">Instagram</a></li>
        <li><a href="https://www.facebook.com/profile.php?id=61597032063157" target="_blank" rel="noopener">Facebook</a></li></ul></div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} Watershell Media LLC</span><span>Orlando · <a href="${P('boca')}">Boca Raton</a> · ${T.travel} · <a href="${P('accessibility')}">${T.a11y}</a> · <a href="${P('privacy')}">${T.privacy}</a></span></div>`;
  document.body.append(foot);

  // Background effect: data-bg="water" | "wave" | "both"
  const mode=document.body.dataset.bg||'water';
  const C={blue:'77,124,255',gold:'255,178,30'};
  const c=document.createElement('canvas');c.id='bgfx';c.setAttribute('aria-hidden','true');
  const g=document.createElement('div');g.className='grain';
  document.body.prepend(g);document.body.prepend(c);
  const x=c.getContext('2d');let w,h,dpr,t=0,mx=-999,my=-999,tx=-999,ty=-999,amp=0,tamp=0;
  function size(){dpr=Math.min(devicePixelRatio||1,2);w=c.width=innerWidth*dpr;h=c.height=innerHeight*dpr}
  size();addEventListener('resize',size);
  addEventListener('pointermove',e=>{tx=e.clientX*dpr;ty=e.clientY*dpr;tamp=1});
  document.addEventListener('pointerleave',()=>tamp=0);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Motion can be paused site-wide (WCAG 2.2.2). Remembered per visitor; off by default for
  // people whose device asks for reduced motion.
  const MKEY='ws_motion';
  const mget=()=>{try{return localStorage.getItem(MKEY)}catch(e){return null}};
  const mset=v=>{try{localStorage.setItem(MKEY,v)}catch(e){}};
  let motionOff=mget()==='off'||(mget()!=='on'&&reduce);
  if(motionOff)document.documentElement.classList.add('motion-off');
  function water(alpha){
    const lines=34,gap=h/lines;
    for(let i=0;i<lines;i++){
      const base=i*gap+gap/2,a=(.05+.2*Math.sin(i/lines*Math.PI))*alpha;
      x.beginPath();
      for(let px=0;px<=w;px+=12*dpr){
        let y=base+Math.sin(px*.003/dpr+t*2+i*.35)*14*dpr+Math.sin(px*.0011/dpr-t+i*.2)*22*dpr;
        const dx=px-mx,dy=y-my,d=Math.sqrt(dx*dx+dy*dy),r=220*dpr;
        if(d<r){const f=1-d/r;y+=Math.sin(d*.04/dpr-t*12)*f*28*dpr}
        px?x.lineTo(px,y):x.moveTo(px,y);
      }
      x.strokeStyle=`rgba(${i%5===0?C.gold:C.blue},${a})`;x.lineWidth=dpr;x.stroke();
    }
  }
  // Waveform: medium brightness everywhere, dimmed only where bars pass behind text or cards
  const TEXT_SEL='h1,h2,h3,h4,p,blockquote,cite,.eyebrow,.btn,li,summary,small,.box,.card,.tier,.tree-cat,.f-panel,.step,.chiprow span,.tags span';
  let rects=[],dirty=true,dim=[];
  const markDirty=()=>dirty=true;
  addEventListener('scroll',markDirty,{passive:true});addEventListener('resize',markDirty);
  if(window.ResizeObserver)new ResizeObserver(markDirty).observe(document.body);
  function textRects(){
    const pad=10;rects=[];
    document.querySelectorAll(TEXT_SEL).forEach(el=>{
      const r=el.getBoundingClientRect();
      if(!r.width||!r.height||r.bottom<0||r.top>innerHeight)return;
      if(getComputedStyle(el).visibility==='hidden')return;
      rects.push([(r.left-pad)*dpr,(r.top-pad)*dpr,(r.right+pad)*dpr,(r.bottom+pad)*dpr]);
    });
    dirty=false;
  }
  const BASE=.65,BEHIND=.15; // brightness in open space / behind text
  function wave(){
    if(dirty)textRects();
    const step=7*dpr,bars=Math.floor(w/step),mid=h*.5,mp=mx/w;
    for(let i=0;i<bars;i++){
      const p=i/bars,near=Math.exp(-Math.pow((p-mp)*5,2));
      const n=Math.abs(Math.sin(i*.37+t*3.2)*Math.sin(i*.11-t*1.7)+Math.sin(i*.05+t)*.4);
      const bh=18*dpr+n*h*.12+near*amp*h*.24*(.6+.4*Math.sin(i*.9+t*15));
      const bx=i*step,top=mid-bh/2,bot=mid+bh/2;
      let hit=0;
      for(const r of rects){if(bx+2*dpr>r[0]&&bx<r[2]&&bot>r[1]&&top<r[3]){hit=1;break}}
      dim[i]=(dim[i]||0)+(hit-(dim[i]||0))*(reduce?1:.12);
      const alpha=BASE-(BASE-BEHIND)*dim[i];
      const hot=near*amp>.3;
      x.fillStyle=hot?`rgba(${C.gold},${(.3+near*.6)*alpha})`:`rgba(${C.blue},${(.1+n*.14)*alpha})`;
      x.fillRect(bx,top,2*dpr,bh);
    }
  }
  let drawing=false;
  function draw(){
    if(!reduce&&!motionOff)t+=.006;
    mx+=(tx-mx)*.08;my+=(ty-my)*.08;amp+=(tamp-amp)*.04;
    x.clearRect(0,0,w,h);
    if(mode==='wave')wave();else water(1);
    drawing=!reduce&&!motionOff;
    if(drawing)requestAnimationFrame(draw);
  }
  draw();
  const startDraw=()=>{if(!drawing){draw()}};

  // Headline reveal + fade-in on scroll
  document.querySelectorAll('.reveal span').forEach((s,i)=>s.style.animationDelay=(.15+i*.12)+'s');
  // Safety net: if the browser pauses animations, show the headline anyway
  setTimeout(()=>document.querySelectorAll('.reveal').forEach(r=>r.classList.add('done')),2500);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.fade').forEach(el=>io.observe(el));

  // Rack focus (home): the blurred PRODUCT in front gives way to a sharp "story" behind it as you scroll
  const rack=document.querySelector('.rack');
  if(rack){
    const f=rack.querySelector('.rack-front'),b=rack.querySelector('.rack-back');
    const set=e=>{
      f.style.filter=`blur(${e*16}px)`;f.style.opacity=1-e*.85;f.style.transform=`scale(${1+e*.25})`;
      b.style.filter=`blur(${(1-e)*16}px)`;b.style.opacity=.15+e*.85;b.style.transform=`scale(${.85+e*.15})`;
    };
    if(reduce)set(1);else{
      const upd=()=>{const r=rack.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));set(Math.min(1,p*1.25))};
      addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
    }
  }

  // Scroll story (About): the beat crossing the middle of the screen picks the photo or video
  document.querySelectorAll('[data-scrolly]').forEach(sc=>{
    const reelEl=sc.querySelector('.reel'),slides=[...sc.querySelectorAll('.slide')],beats=[...sc.querySelectorAll('.beat')];
    const cap=sc.querySelector('.reel-cap'),dots=sc.querySelector('.reel-dots'),beatsCol=sc.querySelector('.beats');
    dots.innerHTML=slides.map(()=>'<i></i>').join('');
    slides.forEach(s=>{const v=s.querySelector('video');if(v){s.classList.add('has-video');if(v.poster)s.style.setProperty('--poster',`url("${v.getAttribute('poster')}")`)}});
    const dotEls=[...dots.children];
    const thread=document.createElement('span');thread.className='thread';beatsCol.prepend(thread);
    let cur=-1;
    function show(i){
      if(i===cur)return;const first=cur<0;cur=i;
      slides.forEach((s,k)=>{
        s.classList.toggle('on',k===i);s.classList.toggle('past',k<i);
        const v=s.querySelector('video');if(v){if(k===i&&!motionOff){const pr=v.play();pr&&pr.catch(()=>{})}else v.pause()}
      });
      dotEls.forEach((d,k)=>d.classList.toggle('on',k===i));
      if(!first)reelEl.classList.toggle('flip');
      cap.classList.add('swap');
      setTimeout(()=>{cap.textContent=slides[i].dataset.cap||'';cap.classList.remove('swap')},reduce||first?0:250);
    }
    function onScroll(){
      const mid=innerHeight*(innerWidth<=900?.8:.5);let pick=0;
      beats.forEach((b,k)=>{if(b.getBoundingClientRect().top<mid)pick=k});
      beats.forEach((b,k)=>b.classList.toggle('on',k===pick));
      show(+beats[pick].dataset.slide||0);
      const r=beatsCol.getBoundingClientRect();
      thread.style.height=Math.max(0,Math.min(r.height,mid-r.top))+'px';
    }
    addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
  });

  // Videos marked data-auto play (muted) only while on screen; the sound button unmutes one at a time
  const autoVids=[...document.querySelectorAll('video[data-auto]')];
  const playSafe=v=>{const p=v.play();p&&p.catch(()=>{})};
  // Blurred poster fills the frame around each video, so the full video shows without cropping
  document.querySelectorAll('.vid video[poster]').forEach(v=>v.parentElement.style.setProperty('--poster',`url("${v.getAttribute('poster')}")`));
  const canPlay=v=>!motionOff&&!v.dataset.userPaused;
  if(autoVids.length){
    autoVids.forEach(v=>{if(canPlay(v))playSafe(v);else v.pause()});
    // Always autoplay (Brooke's choice); only pause while scrolled out of view to save battery
    const vio=new IntersectionObserver(es=>es.forEach(e=>{
      const v=e.target;
      if(e.isIntersecting&&canPlay(v))playSafe(v);else v.pause();
    }),{threshold:.1});
    autoVids.forEach(v=>vio.observe(v));
  }
  const sndBtns=[...document.querySelectorAll('.snd')];
  sndBtns.forEach(btn=>btn.addEventListener('click',()=>{
    const v=btn.parentElement.querySelector('video'),on=v.muted;
    sndBtns.forEach(b=>{if(b!==btn){b.parentElement.querySelector('video').muted=true;b.setAttribute('aria-pressed','false');b.textContent=ES?'Toca para escuchar':'Tap for sound'}});
    v.muted=!on;btn.setAttribute('aria-pressed',on);btn.textContent=on?(ES?'Sonido activado':'Sound on'):(ES?'Toca para escuchar':'Tap for sound');
    if(on){delete v.dataset.userPaused;if(v.paused)playSafe(v);setCaptions(v,true)}
    syncPP(v);
  }));

  // Every video gets its own play/pause button, and a CC button when it has captions
  const TX=ES?{pause:'Pausar video',play:'Reproducir video',cc:'Subtítulos',motionOff:'Pausar movimiento',motionOn:'Reanudar movimiento'}
             :{pause:'Pause video',play:'Play video',cc:'Captions',motionOff:'Pause motion',motionOn:'Resume motion'};
  function setCaptions(v,on){
    const tr=[...v.textTracks];if(!tr.length)return;
    const want=tr.find(t=>t.language===window.WS_LANG)||tr[0];
    tr.forEach(t=>t.mode=(on&&t===want)?'showing':'hidden');
    const b=v.parentElement.querySelector('.vid-cc');if(b)b.setAttribute('aria-pressed',on);
  }
  function syncPP(v){
    const b=v.parentElement.querySelector('.vid-pp');if(!b)return;
    const paused=v.paused;b.setAttribute('aria-label',paused?TX.play:TX.pause);b.dataset.state=paused?'play':'pause';
  }
  document.querySelectorAll('.vid').forEach(box=>{
    const v=box.querySelector('video');if(!v||box.closest('a'))return; // previews inside links: the site-wide motion switch covers them
    const pp=document.createElement('button');pp.type='button';pp.className='vid-pp';
    pp.addEventListener('click',()=>{
      if(v.paused){delete v.dataset.userPaused;playSafe(v)}else{v.dataset.userPaused='1';v.pause()}
    });
    box.appendChild(pp);
    ['play','pause'].forEach(ev=>v.addEventListener(ev,()=>syncPP(v)));syncPP(v);
    if(v.querySelector('track')){
      const cc=document.createElement('button');cc.type='button';cc.className='vid-cc';cc.textContent='CC';
      cc.setAttribute('aria-label',TX.cc);cc.setAttribute('aria-pressed','false');
      cc.addEventListener('click',()=>setCaptions(v,cc.getAttribute('aria-pressed')!=='true'));
      box.appendChild(cc);
      v.addEventListener('loadedmetadata',()=>setCaptions(v,cc.getAttribute('aria-pressed')==='true'));
    }
  });

  // Site-wide motion switch: pauses the animated background, every video and decorative animation
  const mt=document.createElement('button');mt.type='button';mt.className='motion-toggle';
  function syncMotion(){
    mt.setAttribute('aria-pressed',motionOff);mt.textContent=motionOff?TX.motionOn:TX.motionOff;
    document.documentElement.classList.toggle('motion-off',motionOff);
  }
  mt.addEventListener('click',()=>{
    motionOff=!motionOff;mset(motionOff?'off':'on');syncMotion();
    if(motionOff){document.querySelectorAll('video').forEach(v=>v.pause())}
    else{
      startDraw();
      autoVids.forEach(v=>{const r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&canPlay(v))playSafe(v)});
      document.querySelectorAll('.slide.on video').forEach(playSafe);
    }
  });
  syncMotion();document.body.appendChild(mt);

  // Portfolio filters
  const filters=document.querySelectorAll('.filters button');
  filters.forEach(b=>b.addEventListener('click',()=>{
    filters.forEach(x=>x.classList.toggle('on',x===b));
    const f=b.dataset.f;
    document.querySelectorAll('.work').forEach(wk=>wk.hidden=!(f==='all'||wk.dataset.cat.split(' ').includes(f)));
  }));
})();

/* Analytics events. Quietly does nothing if Analytics is blocked or not loaded. */
(function(){
  const track=(name,params)=>{try{if(window.gtag)gtag('event',name,Object.assign({page_language:window.WS_LANG||document.documentElement.lang||'en'},params||{}))}catch(e){}};
  window.wsTrack=track;
  document.addEventListener('click',e=>{
    const snd=e.target.closest('.snd');if(snd){track('video_sound_on');return}
    const a=e.target.closest('a[href]');if(!a)return;
    const h=a.getAttribute('href')||'';
    if(h.startsWith('tel:'))track('click_phone');
    else if(h.startsWith('mailto:'))track('click_email');
    else if(/calendar\.app\.google|calendar\.google\.com/.test(a.href))track('book_call_click');
    else if(/instagram\.com|facebook\.com/.test(a.href))track('social_profile_click',{network:/instagram/.test(a.href)?'instagram':'facebook'});
    else if(/(start|empezar)\.html/.test(h))track('questionnaire_open',{form:/social|redes/.test(h)?'social':'events'});
  },true);
  // Spotify player: the page cannot see inside it, so count the first time focus moves into it
  window.addEventListener('blur',()=>{setTimeout(()=>{const f=document.activeElement;
    if(f&&f.tagName==='IFRAME'&&/spotify/.test(f.src)&&!f.dataset.tracked){f.dataset.tracked='1';track('spotify_play',{track_name:'Night and Day'})}},0)});
})();
