/* Watershell Media: multi-step questionnaire engine.
   Usage: WSForm.mount(element, { steps, endpoint, toPayload, preselect, successTitle }) */
(function(){
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ES=document.documentElement.lang==='es';
  const T=ES?{
    hp:'Deja esto vacío', step:(i,n)=>`Paso ${i} de ${n}`, back:'← Atrás', next:'Continuar →', submit:'Enviar mi consulta',
    thanks:'¡Gracias!', doneLead:'¡Recibimos tus respuestas! Ahora elige un horario para tu llamada de descubrimiento gratuita de 30 minutos por Google Meet.',
    book:'Agendar mi llamada →', redirect:'Te llevaremos a la página de reservas en unos segundos…', optional:'opcional', choose:'Elige una opción',
    yes:'Sí', no:'No', any:'(elige las que quieras)', question:(a,b,n)=>`Pregunta ${a}${b?'–'+b:''} de ${n}`,
    oneService:'Elige al menos un servicio.', answer:(c,g)=>`${c}: responde "${g}"`, pick:'Elige una opción.', required:'Este campo es obligatorio.',
    email:'Ingresa un correo electrónico válido.', url:'Ingresa un enlace completo, como tunegocio.com', max:m=>`Usa menos de ${m} caracteres.`,
    notConnected:'Lo sentimos, este formulario aún no está conectado. Escríbenos a', sending:'Enviando…',
    rate:'Acabas de enviar una consulta. Espera un minuto antes de enviar otra.', checkThis:'Revisa esta respuesta.',
    fewAnswers:'Algunas respuestas necesitan revisión.', wrong:'Algo salió mal al enviar tu consulta.', keepsHappening:' Si sigue pasando, escríbenos a'
  }:{
    hp:'Leave this empty', step:(i,n)=>`Step ${i} of ${n}`, back:'← Back', next:'Continue →', submit:'Submit My Inquiry',
    thanks:'Thank you!', doneLead:'Your answers are in. Now pick a time for your free 30-minute discovery call on Google Meet.',
    book:'Book my discovery call →', redirect:'Taking you to the booking page in a few seconds…', optional:'optional', choose:'Choose one',
    yes:'Yes', no:'No', any:'(choose any)', question:(a,b,n)=>`Question ${a}${b?'–'+b:''} of ${n}`,
    oneService:'Choose at least one service.', answer:(c,g)=>`${c}: please answer "${g}"`, pick:'Please choose an option.', required:'This one is required.',
    email:'Please enter a valid email address.', url:'Please enter a full link, like yourbusiness.com', max:m=>`Please keep this under ${m} characters.`,
    notConnected:"Sorry, this form isn't connected yet. Please email us at", sending:'Sending…',
    rate:'You just sent an inquiry. Please wait a minute before sending another.', checkThis:'Please check this answer.',
    fewAnswers:'A few answers need another look.', wrong:'Something went wrong sending your inquiry.', keepsHappening:' If it keeps happening, email'
  };
  const EMAIL=/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

  function mount(root,opt){
    const steps=opt.steps, s={}, fieldIndex={};
    let cur=0, busy=false;
    steps.forEach((st,si)=>st.fields.forEach(f=>{fieldIndex[f.name]={f,si};
      if(f.type==='checks')s[f.name]=[];else if(f.type==='tree')s[f.name]={};else s[f.name]=''}));
    const params=new URLSearchParams(location.search);
    if(opt.preselect)opt.preselect(s,params);

    root.innerHTML=`
      <div class="f-head">
        <div class="f-meta"><span id="f-stepname"></span><span id="f-count"></span></div>
        <div class="f-bar"><i id="f-fill"></i></div>
        <ol class="f-dots" id="f-dots">${steps.map((st,i)=>`<li data-i="${i}"><span>${i+1}</span><em>${esc(st.title)}</em></li>`).join('')}</ol>
      </div>
      <form class="f-form" novalidate>
        <div class="hp" aria-hidden="true"><label>${T.hp}<input name="website_hp" tabindex="-1" autocomplete="off"></label></div>
        ${steps.map((st,i)=>`<fieldset class="f-step" data-i="${i}" ${i?'hidden':''}>
          <legend><span class="eyebrow">${T.step(i+1,steps.length)}</span><h2>${st.heading||esc(st.title)}</h2>${st.intro?`<p class="lead">${st.intro}</p>`:''}</legend>
          ${st.fields.map(renderField).join('')}
        </fieldset>`).join('')}
        <div class="f-error" id="f-error" role="alert" hidden></div>
        <div class="f-nav">
          <button type="button" class="btn ghost" id="f-back">${T.back}</button>
          <button type="button" class="btn solid" id="f-next">${T.next}</button>
          <button type="submit" class="btn gold" id="f-submit" hidden>${T.submit}</button>
        </div>
      </form>
      <div class="f-done" id="f-done" hidden>
        <div class="f-check">✓</div>
        <h2>${opt.successTitle||T.thanks}</h2>
        <p class="lead">${T.doneLead}</p>
        <a class="btn gold" id="f-book" href="${esc(window.WS_CONFIG.booking)}">${T.book}</a>
        <p class="muted" id="f-redirect" style="margin-top:16px;font-size:14px">${T.redirect}</p>
      </div>`;

    function renderField(f){
      const req=f.required?'<b class="req" aria-hidden="true">*</b>':`<small class="opt">${T.optional}</small>`;
      const group=['radio','yesno','checks','tree'].includes(f.type);
      const labInner=`<span class="qn"></span>${esc(f.label)} ${req}`;
      const lab=(group?`<div class="f-label" id="l-${f.name}">${labInner}</div>`:`<label class="f-label" id="l-${f.name}" for="f-${f.name}">${labInner}</label>`)+(f.hint?`<p class="f-hint" id="h-${f.name}">${esc(f.hint)}</p>`:'');
      const desc=`aria-describedby="${f.hint?'h-'+f.name+' ':''}m-${f.name}"${f.required?' aria-required="true"':''}`;
      const grp=role=>`role="${role}" aria-labelledby="l-${f.name}" ${desc}`;
      let input='';
      const v=s[f.name];
      const common=`id="f-${f.name}" name="${f.name}" ${desc} ${f.max?`maxlength="${f.max}"`:''} ${f.placeholder?`placeholder="${esc(f.placeholder)}"`:''}`;
      switch(f.type){
        case 'textarea': input=`<textarea ${common} rows="${f.rows||4}">${esc(v)}</textarea>${f.max?`<span class="f-len" data-for="${f.name}"></span>`:''}`;break;
        case 'select': input=`<select ${common}><option value="">${T.choose}</option>${f.options.map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${esc(l)}</option>`).join('')}</select>`;break;
        case 'radio': case 'yesno': {
          const o=f.type==='yesno'?[['yes',T.yes],['no',T.no]]:f.options;
          input=`<div class="f-cards ${f.type==='yesno'?'two':''}" ${grp('radiogroup')} id="f-${f.name}">${o.map(([k,l,d])=>`<label class="f-card"><input type="radio" name="${f.name}" value="${k}" ${v===k?'checked':''}><span><b>${esc(l)}</b>${d?`<small>${esc(d)}</small>`:''}</span></label>`).join('')}</div>`;break;}
        case 'checks': input=`<div class="f-chips" ${grp('group')} id="f-${f.name}">${f.options.map(([k,l])=>`<label class="f-chip"><input type="checkbox" name="${f.name}" value="${k}" ${v.includes(k)?'checked':''}><span>${esc(l)}</span></label>`).join('')}</div>`;break;
        case 'tree': input=renderTree(f).replace('<div class="tree"',`<div class="tree" ${grp('group')}`);break;
        default: input=`<input type="${f.type||'text'}" ${common} value="${esc(v)}" ${f.type==='email'?'autocomplete="email"':''}${f.type==='tel'?'autocomplete="tel"':''}${f.auto?` autocomplete="${f.auto}"`:''}>`;
      }
      return `<div class="f-field" data-name="${f.name}">${lab}${input}<p class="f-msg" id="m-${f.name}" aria-live="polite"></p></div>`;
    }

    function renderTree(f){
      const sel=s[f.name];
      return `<div class="tree" id="f-${f.name}">${window.WS_SERVICE_TREE.map(c=>{
        const on=!!sel[c.key];
        return `<div class="tree-cat ${on?'open':''}" data-cat="${c.key}">
          <button type="button" class="tree-head" aria-expanded="${on}"><span class="tree-ico" aria-hidden="true">${c.icon}</span><span><b>${esc(c.label)}</b><small>${esc(c.blurb)}</small></span><span class="tree-tick"></span></button>
          <div class="tree-body"><div class="tree-inner">${c.groups.map(g=>`<div class="tree-group"><p>${esc(g.label)}${g.multi?` <small>${T.any}</small>`:''}</p><div class="f-chips">${g.options.map(([k,l])=>{
            const chk=on&&(sel[c.key][g.key]||[]).includes(k);
            return `<label class="f-chip"><input type="${g.multi?'checkbox':'radio'}" name="t-${c.key}-${g.key}" value="${k}" data-cat="${c.key}" data-group="${g.key}" ${chk?'checked':''}><span>${esc(l)}</span></label>`}).join('')}</div></div>`).join('')}</div></div>
        </div>`}).join('')}</div>`;
    }

    const form=root.querySelector('form'),$=id=>root.querySelector('#'+id);
    const visible=f=>!f.showIf||f.showIf(s);

    // Input handling
    form.addEventListener('input',e=>{
      const t=e.target,name=t.name;if(!name||name==='website_hp')return;
      if(name.startsWith('t-'))return treeInput(t);
      const f=fieldIndex[name]&&fieldIndex[name].f;if(!f)return;
      if(f.type==='checks')s[name]=[...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i=>i.value);
      else s[name]=t.value;
      clearMsg(name);refresh();
    });
    function treeInput(t){
      const tf=steps.flatMap(x=>x.fields).find(f=>f.type==='tree');const sel=s[tf.name];
      const c=t.dataset.cat,g=t.dataset.group;sel[c]=sel[c]||{};
      sel[c][g]=[...form.querySelectorAll(`input[name="t-${c}-${g}"]:checked`)].map(i=>i.value);
      clearMsg(tf.name);refresh();
    }
    root.querySelectorAll('.tree-head').forEach(b=>b.addEventListener('click',()=>{
      const cat=b.parentElement,key=cat.dataset.cat,tf=steps.flatMap(x=>x.fields).find(f=>f.type==='tree');
      const open=!cat.classList.contains('open');cat.classList.toggle('open',open);b.setAttribute('aria-expanded',open);
      if(open)s[tf.name][key]=s[tf.name][key]||{};
      else{delete s[tf.name][key];cat.querySelectorAll('input').forEach(i=>i.checked=false)}
      clearMsg(tf.name);refresh();
    }));

    function refresh(){
      // conditional fields + numbering
      let n=0;const range={};
      steps.forEach((st,si)=>st.fields.forEach(f=>{
        const el=form.querySelector(`.f-field[data-name="${f.name}"]`),vis=visible(f);
        el.hidden=!vis;
        if(vis){n++;el.querySelector('.qn').textContent=n+'. ';(range[si]=range[si]||[]).push(n)}
      }));
      const r=range[cur]||[0];
      $('f-count').textContent=T.question(r[0],r.length>1?r[r.length-1]:0,n);
      $('f-stepname').textContent=steps[cur].title;
      $('f-fill').style.width=((cur+1)/steps.length*100)+'%';
      root.querySelectorAll('#f-dots li').forEach((li,i)=>{li.classList.toggle('on',i===cur);li.classList.toggle('done',i<cur)});
      root.querySelectorAll('.tree-cat').forEach(c=>c.querySelector('.tree-tick').textContent=c.classList.contains('open')?'✓':'+');
      root.querySelectorAll('.f-len').forEach(l=>{const f=fieldIndex[l.dataset.for].f;l.textContent=`${s[f.name].length}/${f.max}`});
      $('f-back').style.visibility=cur?'visible':'hidden';
      $('f-next').hidden=cur===steps.length-1;$('f-submit').hidden=cur!==steps.length-1;
    }

    const markInvalid=(name,bad)=>{const box=root.querySelector(`.f-field[data-name="${name}"]`);if(!box)return;
      box.querySelectorAll('input,select,textarea,[role="radiogroup"],[role="group"]').forEach(el=>{if(bad)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')})};
    function setMsg(name,msg){const m=$('m-'+name);if(m){m.textContent=msg;m.closest('.f-field').classList.add('bad');markInvalid(name,true)}}
    function clearMsg(name){const m=$('m-'+name);if(m){m.textContent='';m.closest('.f-field').classList.remove('bad');markInvalid(name,false)}}

    function check(f){
      const v=s[f.name];
      if(f.type==='tree'){
        const cats=Object.keys(v);if(!cats.length)return T.oneService;
        for(const c of cats){const def=window.WS_SERVICE_TREE.find(x=>x.key===c);
          for(const g of def.groups)if(!(v[c][g.key]&&v[c][g.key].length))return T.answer(def.label,g.label);}
        return '';
      }
      const empty=Array.isArray(v)?!v.length:!String(v).trim();
      if(f.required&&empty)return f.type==='checks'||f.type==='radio'||f.type==='yesno'||f.type==='select'?T.pick:T.required;
      if(empty)return '';
      if(f.type==='email'&&!EMAIL.test(v.trim()))return T.email;
      if(f.type==='url'&&!/^(https?:\/\/)?[^\s\/]+\.[^\s\/]+/i.test(v.trim()))return T.url;
      if(f.max&&String(v).length>f.max)return T.max(f.max);
      return '';
    }
    function validateStep(i){
      let first=null;
      steps[i].fields.forEach(f=>{if(!visible(f))return clearMsg(f.name);const m=check(f);if(m){setMsg(f.name,m);first=first||f}else clearMsg(f.name)});
      if(first){const el=form.querySelector(`.f-field[data-name="${first.name}"]`);el.scrollIntoView({behavior:'smooth',block:'center'});const inp=el.querySelector('input,textarea,select,button');inp&&inp.focus({preventScroll:true})}
      return !first;
    }
    function go(i){
      root.querySelectorAll('.f-step').forEach((st,k)=>st.hidden=k!==i);cur=i;$('f-error').hidden=true;refresh();
      root.scrollIntoView({behavior:'smooth',block:'start'});
      const first=root.querySelector(`.f-step[data-i="${i}"] .f-field:not([hidden]) input:not([type=radio]):not([type=checkbox]),.f-step[data-i="${i}"] .f-field:not([hidden]) textarea`);
      if(first)setTimeout(()=>first.focus({preventScroll:true}),350);
    }
    $('f-next').addEventListener('click',()=>{if(validateStep(cur))go(cur+1)});
    $('f-back').addEventListener('click',()=>go(Math.max(0,cur-1)));
    form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&cur<steps.length-1){e.preventDefault();$('f-next').click()}});

    form.addEventListener('submit',async e=>{
      e.preventDefault();if(busy)return;
      for(let i=0;i<steps.length;i++)if(!validateStep(i)){go(i);validateStep(i);return}
      const payload=opt.toPayload(s,visible,fieldIndex);
      payload.website_hp=form.website_hp.value;
      payload.lang=ES?'es':'en';
      const err=$('f-error'),btn=$('f-submit');
      const endpoint=typeof opt.endpoint==='function'?opt.endpoint():opt.endpoint;
      if(!endpoint){err.innerHTML=`${T.notConnected} <a href="mailto:${window.WS_CONFIG.email}">${window.WS_CONFIG.email}</a>.`;err.hidden=false;return}
      busy=true;btn.disabled=true;btn.textContent=T.sending;err.hidden=true;
      try{
        const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
        const out=await res.json();
        if(out.ok)return done();
        if(out.error==='rate_limited')throw new Error(T.rate);
        if(out.error==='invalid'&&out.fields&&out.fields.length){
          const bad=out.fields.find(n=>fieldIndex[n]);
          if(bad){go(fieldIndex[bad].si);out.fields.forEach(n=>fieldIndex[n]&&setMsg(n,T.checkThis))}
          throw new Error(T.fewAnswers);
        }
        throw new Error('');
      }catch(x){
        err.innerHTML=(x.message||T.wrong)+`${T.keepsHappening} <a href="mailto:${window.WS_CONFIG.email}">${window.WS_CONFIG.email}</a>.`;
        err.hidden=false;
      }finally{busy=false;btn.disabled=false;btn.textContent=T.submit}
    });

    function done(){
      window.wsTrack&&wsTrack('generate_lead',{form:formName});
      root.querySelector('.f-head').hidden=true;form.hidden=true;$('f-done').hidden=false;
      root.scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(()=>{location.href=window.WS_CONFIG.booking},6000);
    }

    // analytics: which questionnaire this is, and the first answer given
    const formName=/social/.test(root.id)?'social':'events';
    form.addEventListener('input',()=>{window.wsTrack&&wsTrack('questionnaire_start',{form:formName})},{once:true});

    // open preselected tree categories
    root.querySelectorAll('.tree-cat').forEach(c=>{if(s.services&&s.services[c.dataset.cat])c.classList.add('open')});
    refresh();
    window.__wsFormState=s;
  }
  window.WSForm={mount};
})();
