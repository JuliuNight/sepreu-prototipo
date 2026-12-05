/* Registro, identidad pública y suscripciones del entorno de demostración. */
(() => {
  'use strict';
  const schools = ['Ingeniería Civil','Ingeniería de Sistemas','Medicina Humana','Enfermería','Derecho','Educación','Educación Física','Administración','Contabilidad','Economía','Agronomía','Biología','Otra escuela'];
  const modes = ['Ordinario','CEPRE','Exonerados'];
  const tones = {'#F498AE':'Rosa','#75C9BC':'Menta','#AF9BE0':'Lavanda','#F8BC82':'Durazno'};
  const accessories = ['Clásico','Birrete','Lazo'];
  const glasses = ['Redondos','Cuadrados','Sin lentes'];
  const planNames = ['Gratuito','Básico','Premium','Integral'];
  const benefits = ['Diagnóstico, lecciones de muestra y consulta de rankings.','Temario, refuerzos, simulacros semanales y recuperación de semanas.','Incluye Básico y prácticas personalizadas por tema, dificultad y errores.','Incluye Premium, archivo histórico, solucionarios y recursos de estudio.'];
  const steps = ['Tu cuenta','Datos personales','Meta académica','Identidad pública','Bienvenida'];
  const esc = v => app.esc(String(v ?? ''));
  const uid = () => window.crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
  const field = (label,name,value='',attrs='') => `<label class="au-field">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
  const selection = (label,name,values,current,extra='') => `<label class="au-field">${label}<select name="${name}" ${extra}>${values.map(v=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  const message = '<p class="au-msg" role="alert"></p>';
  const btn = (label,attrs='')=>`<button type="button" class="au-btn sub" ${attrs}>${label}</button>`;
  const submit = label => `<button class="au-btn" type="submit">${label}</button>`;
  const data = f => Object.fromEntries(new FormData(f));
  const normalize = x => String(x||'').trim().toLocaleLowerCase('es');
  const duplicate = (key,value,id) => app.db().students.some(s=>s.id!==id && normalize(s[key])===normalize(value));
  const current = () => app.student();
  const prices = () => app.db().planPrices || [0,10,15,20];
  const money = value => new Intl.NumberFormat('es-PE',{maximumFractionDigits:2}).format(Number(value)||0);
  const dateText = d => d ? new Date(d).toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'}) : '—';
  const session = id => {app.setUser(id); location.href='student.html';};
  const avatar = s => app.avatar(s);
  const isSuspended = s => String(s.status||'').toLowerCase().startsWith('suspend');
  const examplePrivacy = `<details class="au-details"><summary>Condiciones y privacidad de la demo</summary><p>Los datos se conservan en este navegador para mostrar el recorrido. Usa un nombre, DNI, correo y contraseña ficticios. Tu alias se muestra en rankings por defecto. Si eres menor de edad, revisa esta experiencia con tu madre, padre o tutor.</p></details>`;
  function error(root,txt){const p=root.querySelector('.au-msg'); if(p) p.textContent=txt;}
  function schoolsFor(currentValue){
    const catalog = app.db().academicRecords || [];
    const names = Array.isArray(catalog) ? catalog.filter(r=>r.kind==='Escuela profesional' && r.status==='Publicado').map(r=>r.title) : [];
    return [...new Set([...schools,...names,...(currentValue?[currentValue]:[])])];
  }
  function personaFields(s){
    return `<div class="au-row">${field('Nombres completos','name',s.name,'required maxlength="70" autocomplete="off"')}${field('Apellidos completos','surname',s.surname,'required maxlength="90" autocomplete="off"')}</div><div class="au-row">${field('DNI de prueba','dni',s.dni,'required inputmode="numeric" pattern="[0-9]{8}" maxlength="8" minlength="8" placeholder="8 dígitos" title="Ingresa ocho dígitos"')}${field('Celular (opcional)','phone',s.phone,'type="tel" pattern="[0-9]{9}" maxlength="9" inputmode="tel" placeholder="9 dígitos"')}</div>${selection('Sexo (opcional)','sex',['Prefiero omitirlo','Femenino','Masculino','Otro'],s.sex)}`;
  }
  function academicFields(s){
    return `${selection('Escuela profesional','career',schoolsFor(s.career),s.career)}<div class="au-row">${selection('Modalidad','modality',modes,s.modality)}${field('Proceso objetivo','cycle',s.cycle || '2027-I','required maxlength="25"')}</div>`;
  }
  const presets=[['Killa','#F498AE','Birrete','Redondos'],['Inti','#75C9BC','Clásico','Cuadrados'],['Luna','#AF9BE0','Lazo','Redondos'],['Sol','#F8BC82','Clásico','Sin lentes'],['Nube','#F498AE','Lazo','Cuadrados'],['Océano','#75C9BC','Birrete','Redondos'],['Violeta','#AF9BE0','Clásico','Sin lentes'],['Canela','#F8BC82','Birrete','Cuadrados']];
  const presetMatches=(s,p)=>s.avatarColor===p[1]&&s.avatarAccessory===p[2]&&s.avatarGlasses===p[3];
  function gallery(s){return `<fieldset class="sp-avatar-gallery"><legend>Elige tu avatar</legend><div>${presets.map((p,i)=>`<button type="button" data-preset="${i}" aria-pressed="${presetMatches(s,p)}">${avatar({avatarColor:p[1],avatarAccessory:p[2],avatarGlasses:p[3]})}<span>${p[0]}</span></button>`).join('')}</div><small>También puedes personalizar los colores, lentes y accesorios.</small></fieldset>`;}
  function profileStats(p){const a=app.activity(p);return `<section class="sp-profile-dashboard"><div class="sp-home-streak"><div class="sp-flame">🔥</div><div><small>Racha de estudio</small><h2>${a.streak} días</h2><p>Récord: ${a.best} días · ${a.days} días activos</p></div><div class="sp-week">${a.week.map(v=>`<span class="${v.active?'done ':''}${v.today?'today':''}"><i>${v.active?'✓':'·'}</i><small>${esc(v.label)}</small></span>`).join('')}</div></div><div class="sp-profile-stats">${[['✓',a.completed,'Temas completados'],['◎',a.accuracy===null?'—':a.accuracy+'%','Precisión en evaluaciones'],['◷',a.minutes+' min','Tiempo registrado'],['▤',a.attempts,'Evaluaciones terminadas']].map(([i,v,l])=>`<article><span>${i}</span><strong>${v}</strong><small>${l}</small></article>`).join('')}</div><div class="sp-goal"><div><b>Meta semanal</b><span>${a.recent} / ${a.goal} temas</span></div><div class="sp-track" role="progressbar" aria-label="Meta semanal" aria-valuemin="0" aria-valuemax="${a.goal}" aria-valuenow="${Math.min(a.goal,a.recent)}"><i style="width:${Math.min(100,a.recent/a.goal*100)}%"></i></div><a href="#progress">Ver progreso y configurar mi meta →</a><small>Calculado con tu actividad de aprendizaje y evaluaciones guardadas en este navegador.</small></div></section>`;}
  function identityFields(s){
    const color = tones[s.avatarColor]?s.avatarColor:Object.keys(tones)[0];
    return `<div class="au-avatar"><div class="au-avatar-image" data-avatar-preview>${avatar(s)}</div><div><strong data-alias-preview>${esc(s.alias||'Tu ajolote')}</strong><small>Vista pública del avatar</small></div></div>${field('Alias público','alias',s.alias,'required minlength="2" maxlength="30" autocomplete="off" placeholder="Ej. Quilla27"')}
    ${gallery(s)}<div class="au-row"><label class="au-field">Color del ajolote<select name="avatarColor">${Object.entries(tones).map(([k,v])=>`<option value="${k}" ${k===color?'selected':''}>${v}</option>`).join('')}</select></label>${selection('Accesorio','avatarAccessory',accessories,s.avatarAccessory)}</div>${selection('Lentes','avatarGlasses',glasses,s.avatarGlasses)}
    <label class="au-check"><input type="checkbox" name="publicName" ${s.publicName?'checked':''}>Mostrar mi nombre completo en los rankings públicos.</label>`;
  }
  function bindPreview(root,s){
    const f=root.querySelector('form');
    if(!root.querySelector('[data-avatar-preview]'))return;
    const refresh=()=>{const v={...s,...data(f)};root.querySelector('[data-avatar-preview]').innerHTML=avatar(v);root.querySelector('[data-alias-preview]').textContent=v.alias.trim()||'Tu ajolote';root.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',presetMatches(v,presets[+b.dataset.preset])));};f.addEventListener('input',refresh);f.addEventListener('change',refresh);root.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{const p=presets[+b.dataset.preset];f.elements.avatarColor.value=p[1];f.elements.avatarAccessory.value=p[2];f.elements.avatarGlasses.value=p[3];refresh();});
  }
  function plainValues(values){return Object.fromEntries(Object.entries(values).map(([k,v])=>[k,typeof v==='string'?v.trim():v]));}
  async function makeHash(pass,salt){
    const enc=new TextEncoder();
    const key=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']);
    const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:60000,hash:'SHA-256'},key,256);
    return Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('');
  }
  async function credentials(password){const salt=uid();return {salt,hash:await makeHash(password,salt)};}
  const secretFields = () => `${field('Contraseña de prueba','password','','type="password" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="Al menos 8 caracteres"')}${field('Repite la contraseña','confirm','','type="password" required minlength="8" maxlength="128" autocomplete="new-password"')}`;
  function registration(root){
    let step=0, s={id:uid(),name:'',surname:'',email:'',alias:'',career:schools[0],modality:modes[0],avatarColor:Object.keys(tones)[0],avatarAccessory:accessories[0],avatarGlasses:glasses[0],status:'Activo',plan:0,expires:null,publicName:false};
    let secret=null, created=false;
    function show(){
      const lead=['Crea tu cuenta gratuita','Cuéntanos quién eres','Elige tu meta','Dale identidad a tu perfil',`¡Bienvenido, ${esc(s.name.split(' ')[0])}!`];
      const explanation=['Usa datos ficticios para explorar tu campus personal.','El DNI de prueba identifica a los participantes en concursos y reconocimientos.','Tu escuela y modalidad orientan la selección de contenidos.','Así te verán otros estudiantes cuando consulten el ranking.','Tu cuenta gratuita ya está lista. Abre cada paso para conocer tu campus.'];
      const tour=[['Empieza a estudiar','En Cursos, abre una lección gratuita, responde la comprobación inicial y continúa con el tema o su refuerzo.'],['Elige un plan','Tu cuenta comienza en Gratuito. Desde Mi suscripción puedes activar Básico, Premium o Integral con un pago de prueba.'],['Rinde un simulacro','Con Básico o superior, entra a Simulacros y elige la semana. También puedes recuperar una evaluación pendiente.'],['Consulta tu puesto','El ranking muestra el puntaje de los intentos oficiales válidos. Todos los planes de pago compiten bajo las mismas reglas.'],['Participa en concursos','En Concursos revisa los requisitos y la clasificación. Los apoyos dependen de la convocatoria y el presupuesto disponible.']];
      let content='';
      if(step===0) content=`${btn('<span class="au-google-icon" aria-hidden="true">G</span> Continuar con Google de prueba','id="au-google" style="width:100%"')}<div class="au-or">o regístrate con correo</div><form class="au-form">${field('Correo de prueba','email',s.email,'type="email" required maxlength="100" autocomplete="off" placeholder="tualias@example.com"')}${secretFields()}${message}${submit('Continuar →')}</form><p class="au-foot">¿Ya tienes cuenta? <a class="au-link" href="login.html">Inicia sesión</a></p>`;
      if(step===1) content=`<form class="au-form">${personaFields(s)}${field('Correo de registro','email',s.email,'type="email" readonly')}<div class="au-note">La validación de identidad es simulada. Escribe un DNI ficticio de ocho dígitos.</div>${examplePrivacy}<label class="au-check"><input type="checkbox" required name="terms" ${s.terms?'checked':''}>He leído las condiciones de la demo y, si soy menor, cuento con el acompañamiento de mi madre, padre o tutor.</label>${actions('Validar y continuar →')}</form>`;
      if(step===2) content=`<form class="au-form">${academicFields(s)}${actions('Continuar →')}</form>`;
      if(step===3) content=`<form class="au-form">${identityFields(s)}${actions('Crear mi cuenta gratuita')}</form>`;
      if(step===4) content=`<div class="au-tour">${tour.map(([t,b],i)=>`<details class="au-details"${i===0?' open':''}><summary>${t}</summary><p>${b}</p></details>`).join('')}</div><a class="au-btn au-wide" href="student.html">Entrar a mi campus →</a>`;
      root.innerHTML=`<div class="au-phase"><span class="au-step-count">Paso ${step+1} de 5 · ${steps[step]}</span><div class="au-tracks" aria-hidden="true">${steps.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><h2 tabindex="-1">${lead[step]}</h2><p class="au-desc">${explanation[step]}</p>${content}</div>`;
      const f=root.querySelector('form');
      if(step===0)root.querySelector('#au-google').onclick=()=>{s.email='estudiante.'+s.id.slice(0,8)+'@example.com';s.provider='google-demo';secret=null;step++;show();};
      if(f) f.onsubmit=async ev=>{
        ev.preventDefault();
        const values=data(f),v=plainValues(values);error(root,'');
        if(step===0){
          if(duplicate('email',v.email))return error(root,'Este correo ya tiene una cuenta. Puedes iniciar sesión.');
          if(values.password!==values.confirm)return error(root,'Las contraseñas deben coincidir.');
          const b=f.querySelector('[type="submit"]');b.disabled=true;
          try{secret=await credentials(values.password);}catch{b.disabled=false;return error(root,'Abre el prototipo en localhost para habilitar el registro por contraseña. También puedes usar Google de prueba.');}
          s.email=normalize(v.email);s.provider='email-demo';
        }else if(step===1){
          if(!v.name||!v.surname)return error(root,'Escribe tus nombres y apellidos completos.');
          if(duplicate('dni',v.dni))return error(root,'Este DNI de prueba ya está registrado.');
          Object.assign(s,v,{identityValidated:true});
        }else if(step===2){
          if(!v.cycle)return error(root,'Indica el proceso al que deseas postular.');
          Object.assign(s,v);
        }else if(step===3){
          if(v.alias.length<2 || duplicate('alias',v.alias))return error(root,'Elige un alias disponible de al menos dos caracteres.');
          if(duplicate('email',s.email)||duplicate('dni',s.dni))return error(root,'El correo o DNI de prueba ya está registrado. Regresa para cambiarlo.');
          if(created)return;
          Object.assign(s,v,{publicName:f.elements.publicName.checked,createdAt:new Date().toISOString(),credential:secret});
          const db=app.db();db.students.push(s);app.save(db);created=true;app.setUser(s.id);
        }
        step++;show();root.querySelector('h2').focus();
      };
      const back=root.querySelector('[data-back]');
      if(back)back.onclick=()=>{const v=plainValues(data(f));Object.assign(s,v);if(f.elements.publicName)s.publicName=f.elements.publicName.checked;step--;show();};
      if(step===3)bindPreview(root,s);
    }
    function actions(label){return `${message}<div class="au-actions">${btn('Atrás','data-back')}${submit(label)}</div>`;}
    show();
  }
  function login(root){
    let mode='login',recoverId=null,recoverCode='';
    function show(){
      const intro={login:['Vuelve a tu campus','Continúa desde donde dejaste tu preparación.'],google:['Google de prueba','Elige una cuenta creada con Google simulado en este dispositivo.'],recover:['Recupera tu acceso','Escribe el correo de tu cuenta de demostración.'],reset:['Crea otra contraseña','Este recorrido local muestra el código de prueba en pantalla.']};
      let content='';
      if(mode==='login') content=`${btn('<span aria-hidden="true" class="au-google-icon">G</span> Continuar con Google de prueba','data-mode="google" style="width:100%"')}<div class="au-or">o ingresa con correo</div><form class="au-form">${field('Correo de prueba','email','','type="email" required autocomplete="username"')}${field('Contraseña de prueba','password','','type="password" required autocomplete="current-password"')}<button type="button" class="au-text" data-mode="recover">Olvidé mi contraseña</button>${message}${submit('Iniciar sesión →')}</form><p class="au-foot">¿Primera visita? <a class="au-link" href="register.html">Crea tu cuenta gratuita</a></p><div class="au-or">recorrido institucional</div><div class="au-actions">${btn('Explorar como estudiante','data-demo')}<a class="au-link" href="admin.html">Panel administrativo →</a></div>`;
      if(mode==='google'){
        const list=app.db().students.filter(s=>s.provider==='google-demo' && !isSuspended(s));
        content=`<div class="au-form">${list.length?list.map(s=>btn(esc(s.email),`data-google-id="${esc(s.id)}"`)).join(''):'<p class="au-note">Aún no tienes cuentas de Google simuladas en este navegador.</p>'}<a class="au-btn" href="register.html?provider=google">Crear cuenta de Google de prueba</a>${btn('Volver al ingreso','data-mode="login"')}</div>`;
      }
      if(mode==='recover')content=`<form class="au-form">${field('Correo de prueba','email','','type="email" required')}${message}${submit('Obtener código de prueba')}${btn('Volver al ingreso','data-mode="login"')}</form>`;
      if(mode==='reset')content=`<form class="au-form"><p class="au-note">Código de demostración para esta sesión: <strong>${recoverCode}</strong></p>${field('Código de prueba','code','','required inputmode="numeric" pattern="[0-9]{6}" maxlength="6"')}${secretFields()}${message}${submit('Guardar contraseña')}${btn('Cancelar','data-mode="login"')}</form>`;
      root.innerHTML=`<div class="au-phase"><span class="au-step-count">Acceso de demostración</span><h2>${intro[mode][0]}</h2><p class="au-desc">${intro[mode][1]}</p>${content}</div>`;
      root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;show();});
      root.querySelectorAll('[data-google-id]').forEach(b=>b.onclick=()=>session(b.dataset.googleId));
      const demo=root.querySelector('[data-demo]');if(demo)demo.onclick=()=>{const s=app.db().students.find(p=>!p.provider && !isSuspended(p));if(s)session(s.id);else location.href='register.html';};
      const f=root.querySelector('form');
      if(f)f.onsubmit=async e=>{
        e.preventDefault();const v=data(f),db=app.db(),user=db.students.find(s=>normalize(s.email)===normalize(v.email));
        const button=f.querySelector('[type=submit]');button.disabled=true;
        try{
          if(mode==='login'){
            if(!user?.credential || await makeHash(v.password,user.credential.salt)!==user.credential.hash)return error(root,'Revisa tu correo y contraseña de prueba.');
            if(isSuspended(user))return error(root,'La cuenta está suspendida. Consulta a la administración de la demo.');
            session(user.id);
          }else if(mode==='recover'){
            if(!user?.credential)return error(root,'Ingresa el correo de una cuenta creada con contraseña en este navegador.');
            recoverId=user.id;recoverCode=String(100000+(crypto.getRandomValues(new Uint32Array(1))[0]%900000));mode='reset';show();
          }else if(mode==='reset'){
            if(v.code!==recoverCode)return error(root,'El código de prueba no coincide.');
            if(v.password!==v.confirm)return error(root,'Las contraseñas deben coincidir.');
            const target=db.students.find(s=>s.id===recoverId);if(!target)return error(root,'La cuenta ya no está disponible.');
            target.credential=await credentials(v.password);app.save(db);recoverId=null;recoverCode='';mode='login';show();app.notify('Contraseña de prueba actualizada.');
          }
        }catch{error(root,'Abre el prototipo en localhost y vuelve a intentar.');}finally{button.disabled=false;}
      };
    }
    show();
  }
  function head(title,desc){return `<div class="au-module-head"><span class="au-step-count">Mi campus</span><h2>${title}</h2><p class="au-desc">${desc}</p></div>`;}
  function saveStudent(id,values){
    const db=app.db(),s=db.students.find(x=>x.id===id);
    if(!s)throw new Error('Perfil inexistente');
    Object.assign(s,values);app.save(db);return s;
  }
  function editProfile(root){
    const s=current();let tab='public';
    const tabs={public:'Identidad pública',academic:'Meta académica',private:'Datos privados'};
    const admissionStates=['En preparación','Postulante','Examen rendido','Pendiente de resultados','No ingresó','Resultado desconocido'];
    function render(){
      const p=current();
      root.innerHTML=`<section class="au-module">${head('Mi perfil','Personaliza cómo te presentas en el campus y revisa tu actividad académica.')}${profileStats(p)}<div class="au-panes"><aside class="au-card au-summary"><div class="au-avatar-image">${avatar(p)}</div><h3>${esc(p.publicName?[p.name,p.surname].join(' '):p.alias)}</h3><p>${esc(p.career)} · ${esc(p.modality)}</p><span class="au-status">Plan ${planNames[app.activePlan()]}</span></aside><div class="au-card"><div class="au-tabs" aria-label="Secciones del perfil">${Object.entries(tabs).map(([k,label])=>`<button type="button" aria-pressed="${tab===k}" data-tab="${k}">${label}</button>`).join('')}</div><form class="au-form">${tab==='public'?identityFields(p):tab==='academic'?academicFields(p)+(p.admissionStatus==='Ingresante verificado'?'<p class="au-note">Tu ingreso ha sido verificado. ¡Felicitaciones!</p>':selection('Estado de mi postulación','admissionStatus',admissionStates,p.admissionStatus||admissionStates[0])):`${personaFields(p)}${field('Correo de registro','email',p.email,'readonly type="email"')}<p class="au-note">Tu DNI, correo y celular solo aparecen en la ficha privada de la demo.</p>`}${message}${submit('Guardar cambios')}</form></div></div></section>`;
      root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});
      const f=root.querySelector('form');bindPreview(root,p);
      f.onsubmit=e=>{
        e.preventDefault();const v=plainValues(data(f));
        if(tab==='public'){
          if(v.alias.length<2||duplicate('alias',v.alias,s.id))return error(root,'Elige un alias disponible de al menos dos caracteres.');
          v.publicName=f.elements.publicName.checked;
        }
        if(tab==='private'){
          if(!v.name||!v.surname || duplicate('dni',v.dni,s.id))return error(root,'Comprueba tus nombres, apellidos y DNI de prueba.');
          v.identityValidated=true;
        }
        if(tab==='academic' && !v.cycle)return error(root,'Indica un proceso objetivo.');
        saveStudent(s.id,v);render();app.notify('Cambios guardados en tu perfil.');window.dispatchEvent(new CustomEvent('sepreu:profilechange'));
      };
    }
    render();
  }
  function settings(root){
    const s=current(),prefs=s.preferences||{};
    root.innerHTML=`<section class="au-module">${head('Configuración','Administra las preferencias que se guardan en este navegador.')}<div class="au-card"><form class="au-form"><h3>Experiencia de lectura</h3><label class="au-check"><input type="checkbox" name="reducedMotion" ${prefs.reducedMotion?'checked':''}>Reducir animaciones en mi campus.</label><label class="au-check"><input type="checkbox" name="largerType" ${prefs.largerType?'checked':''}>Aumentar el tamaño del texto principal.</label><h3>Participación pública</h3><label class="au-check"><input type="checkbox" name="publicName" ${s.publicName?'checked':''}>Autorizar que los rankings muestren mis nombres y apellidos.</label><label class="au-check"><input type="checkbox" name="allowTestimonial" ${s.allowTestimonial?'checked':''}>Permitir que la administración me contacte para solicitar un testimonio.</label><p class="au-note">Cada publicación individual requiere una autorización específica.</p>${submit('Guardar preferencias')}</form></div></section>`;
    const f=root.querySelector('form');
    f.onsubmit=e=>{e.preventDefault();const x=f.elements;saveStudent(s.id,{preferences:{...prefs,reducedMotion:x.reducedMotion.checked,largerType:x.largerType.checked},publicName:x.publicName.checked,allowTestimonial:x.allowTestimonial.checked});applyPreferences();app.notify('Preferencias guardadas.');};
  }
  function applyPreferences(){
    const p=current()?.preferences||{};document.documentElement.classList.toggle('au-no-motion',!!p.reducedMotion);document.documentElement.classList.toggle('au-large-text',!!p.largerType);
  }
  function subscriptions(root){
    let choice=null;
    function render(){
      const s=current(),active=app.activePlan(),costs=prices(),db=app.db(),log=(db.transactions||[]).filter(x=>x.studentId===s.id).slice().reverse();
      const configured=db.planBenefits||[];
      root.innerHTML=`<section class="au-module">${head('Mi suscripción','Elige las herramientas que necesitas para tu preparación.')}<div class="au-current"><div><span class="au-step-count">Acceso actual</span><h3>Plan ${planNames[active]}</h3></div><span>${active?'Vigente hasta '+dateText(s.expires):'Cuenta gratuita'}</span></div><div class="au-plans">${planNames.map((name,i)=>`<article class="au-plan ${i===active?'selected':''}"><h3>${name}</h3><div class="au-price">S/ ${money(costs[i])} <small>${i?'/ mes':''}</small></div><p>${esc(configured[i]||benefits[i])}</p>${i===active && !i?'<span class="au-status">Plan actual</span>':btn(i===active?'Renovar':i?'Elegir '+name:'Volver al gratuito',`data-plan="${i}"`)}</article>`).join('')}</div><p class="au-note">Básico, Premium e Integral participan con las mismas reglas de clasificación. Los pagos y cambios de acceso de esta demo son simulados.</p><div data-confirm></div><div class="au-card" style="margin-top:20px"><h3>Mis movimientos</h3>${log.length?`<ul class="au-history">${log.map(x=>`<li>${dateText(x.date)} · ${esc(x.kind)} · ${esc(planNames[x.plan]||'')} · S/ ${money(x.amount)} · ${esc(x.method||'Demo')}</li>`).join('')}</ul>`:'<p class="au-help">Aquí aparecerán tus activaciones y renovaciones.</p>'}</div></section>`;
      root.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{choice=Number(b.dataset.plan);confirmForm();});
    }
    function confirmForm(){
      const wrap=root.querySelector('[data-confirm]'),c=choice,paid=c>0,s=current(),renewal=app.activePlan()===c&&paid;
      const cost=Number(prices()[c])||0;
      wrap.innerHTML=`<div class="au-card au-phase" style="margin-top:18px"><form class="au-form"><h3>${renewal?'Renovar':paid?'Activar':'Cambiar a'} Plan ${planNames[c]}</h3><p class="au-help">${paid?`Acceso de 30 días por S/ ${money(cost)}. ${renewal?'Se suman al vencimiento vigente.':'Comienza al confirmar.'}`:'El acceso gratuito comienza al confirmar. Conservas tu historial y progreso.'}</p>${paid?selection('Método de pago de prueba','method',['Yape','Plin','Transferencia'],'Yape'):''}<div class="au-actions">${btn('Cancelar','data-cancel')}${submit(paid?'Confirmar pago simulado':'Confirmar cambio')}</div></form></div>`;
      wrap.querySelector('[data-cancel]').onclick=()=>{choice=null;wrap.innerHTML='';};
      const f=wrap.querySelector('form');f.querySelector('button[type="submit"]').focus();
      f.onsubmit=e=>{
        e.preventDefault();if(choice===null)return;
        const db=app.db(),student=db.students.find(x=>x.id===s.id),previousPlan=student.plan,previousExpires=student.expires;
        const now=new Date(),start=renewal&&new Date(previousExpires)>now?new Date(previousExpires):now;
        student.plan=c;student.expires=paid?new Date(+start+30*86400000).toISOString():null;
        db.transactions ||= [];db.transactions.push({id:uid(),studentId:s.id,plan:c,amount:cost,date:now.toISOString(),method:paid?f.elements.method.value:'Demo',kind:renewal?'Renovación':paid?'Activación':'Cambio a gratuito',previousPlan,previousExpires});
        app.save(db);choice=null;render();app.notify('Plan '+planNames[c]+' actualizado.');window.dispatchEvent(new CustomEvent('sepreu:profilechange'));
      };
    }
    render();
  }
  window.profileView=(route,root)=>({profile:editProfile,settings,subscription:subscriptions}[route]||editProfile)(root);
  const authRoot=document.querySelector('#auth-root');
  if(authRoot){
    if(document.body.dataset.auth==='register'){
      registration(authRoot);
      if(new URLSearchParams(location.search).get('provider')==='google')authRoot.querySelector('#au-google').click();
    }else login(authRoot);
  }else if(location.pathname.endsWith('/student.html'))applyPreferences();
})();
