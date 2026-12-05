/* Aula local. El diagnóstico y el avance se guardan por estudiante y por tema. */
(() => {
  'use strict';
  const esc = value => app.esc(String(value ?? ''));
  const mathText=value=>app.mathText(value);
  const list = () => (app.db().courses || window.SePreUCourses).filter(c => c.lesson && c.status !== 'Borrador' && (!c.status || c.status === 'Publicado'));
  const current = () => app.student();
  const mutate = edit => { const d = app.db(), s = d.students.find(row=>row.id === current().id); if(s){ edit(s); app.save(d); } };
  const groups = {'Matemáticas':['∑','math'],'Ciencia y Tecnología':['⌬','sci'],'Comunicación':['Aa','com'],'Ciencias Sociales':['◎','soc'],'Complementario':['◷','new']};
  const icon = course => groups[course.area] || ['◇','math'];
  const free = course => ['algebra','rv','biologia'].includes(course.id);
  const records = course => (app.db().academicRecords || []).filter(r=>r.status === 'Publicado' && (!course || [course.id, course.name].includes(r.course)));
  const titleOf = r => r.title || r.name;
  const kindOf = r => r.kind || r.type;
  const bodyOf = r => r.body || r.description || r.content;
  const state = {filter:'Todas',query:'',cid:'algebra',week:0,outline:false};
  const ownedKey = key => 'sepreu-aula-' + current().id + '-' + key;
  const keep = (key,value) => sessionStorage.setItem(ownedKey(key),value);
  const recall = (key,def) => sessionStorage.getItem(ownedKey(key)) ?? def;
  function select(id,week=0,outline=false) {
    state.cid=id; state.week=Number(week); state.outline=outline;
    keep('course',id); keep('week',week); keep('outline',outline?'1':'0');
    app.go('lesson'); if(location.hash === '#lesson' && currentRoot?.isConnected) window.academicView('lesson',currentRoot);
  }
  const button = (label, act, soft=false, more='') => '<button type="button" class="ac-btn '+(soft?'ac-secondary':'')+'" data-ac="'+act+'" '+more+'>'+label+'</button>';
  const kicker = text => '<div class="ac-kicker">'+esc(text)+'</div>';
  const header = (over,title,lead='') => '<header class="ac-heading">'+kicker(over)+'<h1>'+esc(title)+'</h1>'+(lead?'<p>'+esc(lead)+'</p>':'')+'</header>';
  const panel = (content,cl='') => '<section class="ac-panel '+cl+'">'+content+'</section>';
  const selectField = (name,label,values,selected) => '<label class="ac-field">'+esc(label)+'<select name="'+name+'">'+values.map(([value,label])=>'<option value="'+esc(value)+'" '+(String(value)===String(selected)?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>';
  const toggleFav = (c,week) => { const key=c.id+':'+week; mutate(s=>{s.lessonFavorites ||= []; const i=s.lessonFavorites.indexOf(key); if(i===-1) s.lessonFavorites.push(key); else s.lessonFavorites.splice(i,1);}); };
  const getCourse = id => list().find(c=>c.id===id) || list()[0];
  const mini = (course,w) => w===0 ? [course.lesson.concepts[0][1],course.lesson.concepts[0][2],course.lesson.practice] : course.extra[w-1];
  const viewRecord = r=>'<details class="ac-record"><summary>'+esc(titleOf(r))+'</summary><span>'+esc(kindOf(r))+' · Semana '+esc(r.week || 1)+'</span><p>'+mathText(bodyOf(r) || titleOf(r))+'</p></details>';
  function courseRows() {
    const profile=current(), priorities = window.coursePriorities(profile.career);
    const data = list().filter(c=>(state.filter==='Todas' || (state.filter==='Prioritarias'?priorities.includes(c.id):c.area===state.filter)) && (c.name+' '+c.topics.join(' ')).toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(state.query.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
    return data.map(c=>{const [glyph,cl]=icon(c), count=c.topics.filter((_,i)=>profile.learning?.[c.id+(i?':'+i:'')]?.done).length;
      return '<button type="button" class="ac-course" data-ac="outline" data-id="'+esc(c.id)+'"><i class="ac-emblem '+cl+'" aria-hidden="true">'+'<img src="../assets/courses/'+esc(c.id)+'.svg" alt="" width="72" height="72" loading="lazy" onerror="this.remove()">'+'</i><div><small>'+esc(c.area)+'</small><strong>'+esc(c.name)+'</strong><span>'+esc(c.topics[0])+'</span></div><div class="ac-end"><small>'+ (count ? count+' de 3 temas' : free(c)? 'Muestra gratuita':'3 temas')+'</small><b aria-hidden="true">↗</b></div></button>';
    }).join('') || '<p class="ac-empty">Ningún curso coincide con tu búsqueda.</p>';
  }
  function courses() {
    return header('Ruta académica','Mis cursos','Elige una asignatura y recorre sus semanas de estudio.')+'<section class="ac-banner"><div>'+kicker('Lección de muestra · Álgebra')+'<h2>Domina las potencias</h2><p>Empieza con una comprobación breve. Si necesitas repasar, encontrarás un refuerzo antes de avanzar.</p>'+button('Abrir la lección →','start',false,'data-id="algebra"')+'</div><div class="ac-equation" aria-hidden="true">∛<strong>27</strong><small>= 3</small></div></section><div class="ac-toolbar"><h2>Catálogo de cursos</h2><label class="ac-search">⌕ <input type="search" placeholder="Buscar curso o tema" aria-label="Buscar curso o tema" value="'+esc(state.query)+'" data-search></label></div><div class="ac-filters">'+['Todas','Prioritarias',...Object.keys(groups)].map(x=>'<button type="button" data-ac="filter" data-id="'+esc(x)+'" aria-pressed="'+(state.filter===x)+'">'+esc(x)+'</button>').join('')+'</div><div class="ac-courses">'+courseRows()+'</div><p class="ac-footnote">Muestras académicas para el prototipo. Las prioridades por carrera son orientativas.</p>';
  }
  function gate(level, text) { return panel(kicker('Disponible con el plan '+level)+'<h2>'+esc(text)+'</h2><p>Activa el acceso de demostración para explorar este material y guardar tu progreso.</p>'+button('Ver planes →','plans'),'ac-gate'); }
  function outline(c) {
    return button('← Mis cursos','catalog',true)+header(c.area,c.name,'Tres semanas de muestra para estudiar conceptos, practicar y revisar tus resultados.')+panel(kicker('Itinerario de estudio')+'<h2>Semanas y temas</h2><ol class="ac-itinerary">'+c.topics.map((t,i)=>'<li><span>'+(i+1)+'</span><div><small>Semana '+(i+1)+'</small><strong>'+esc(t)+'</strong><p>'+esc(i?'Lectura breve y ejercicio de aplicación':'Diagnóstico, ejemplos y práctica guiada')+'</p></div>'+button(current().learning?.[c.id+(i?':'+i:'')]?.done?'Repasar':'Abrir', 'start',true,'data-id="'+esc(c.id)+'" data-week="'+i+'"')+'</li>').join('')+'</ol>')+(app.activePlan()>0 && records(c).length?panel('<h2>Material publicado</h2>'+records(c).map(viewRecord).join('')):'');
  }
  const algebraChecks = [
    {title:'Operaciones con enteros',check:['Calcula −4 + 7.',['−11','3','11'],1,'Desde −4 avanza siete unidades hacia la derecha.'],fix:['Calcula −6 + 10.',['4','−16','16'],0,'Diez unidades a la derecha de −6 llevan a 4.']},
    {title:'Fracciones',check:['Simplifica 6/9.',['3/2','2/3','1/3'],1,'Divide numerador y denominador entre su divisor común 3.'],fix:['Simplifica 8/12.',['4/3','2/3','1/4'],1,'Divide numerador y denominador entre 4.']},
    {title:'Sustitución algebraica',check:['Si x = −2, ¿cuánto vale 3x?',['1','6','−6'],2,'Sustituye x conservando su signo: 3 × (−2) = −6.'],fix:['Si y = −3, ¿cuánto vale 2y?',['−6','−1','6'],0,'2 × (−3) = −6.']}
  ];
  const asQ = ([prompt,options,key,explanation])=>({prompt,options,key,explanation});
  function makeSteps(c,w) {
    const l=c.lesson;
    if(w>0) {const m=mini(c,w); return [{type:'concept',name:'Concepto y ejemplo',content:[c.topics[w],m[0],m[1]]},{type:'question',name:'Aplicación',q:m[2]}];}
    let steps=[{type:'diag',name: c.id==='algebra'?'Ley de signos':'Comprobación inicial',q:l.prerequisite,fix:l.reinforcement}];
    if(c.id==='algebra') steps.push(...algebraChecks.map(x=>({type:'diag',name:x.title,q:asQ(x.check),fix:asQ(x.fix)})));
    return [...steps,{type:'concept',name:l.concepts[0][0],content:l.concepts[0]},{type:'question',name:'Primera práctica',q:l.practice},{type:'concept',name:l.concepts[1][0],content:l.concepts[1]},{type:'question',name:'Segunda práctica',q:l.transfer},{type:'question',name:'Problema tipo admisión',q:l.admission},{type:'question',name:'Evaluación breve',q:l.evaluation}];
  }
  const keyOf = (c,w)=>c.id+(w?':'+w:'');
  const progress = (c,w)=>current().learning?.[keyOf(c,w)] || {step:0,attempts:0,hits:0,correct:false,first:{},reforced:[]};
  let enteredAt=0, visibleSince=0;
  if(typeof document!=='undefined') document.addEventListener('visibilitychange',()=>{visibleSince=document.hidden?0:Date.now();});
  function update(c,w,edit) {
    const now=Date.now(), elapsed=visibleSince?Math.min(300,Math.max(0,Math.round((now-Math.max(enteredAt,visibleSince))/1000))):0;
    mutate(s=>{s.learning ||= {};const key=keyOf(c,w), p=s.learning[key] ||= {step:0,attempts:0,hits:0,correct:false,first:{},reforced:[]}; p.first ||= {}; p.reforced ||= []; edit(p,s);p.seconds=(p.seconds||0)+elapsed;p.updated=new Date().toISOString();app.markActivity(s);});
  }
  function routeMap(steps,p) {
    if(steps.length===2) return '<div class="ac-map"><span class="'+(p.step===0?'now':'past')+'"><i>1</i>Concepto y ejemplo</span><span class="'+(p.done?'past':p.step===1?'now':'')+'"><i>2</i>Aplicación</span></div>';
    const nodes = ['Diagnóstico','Conceptos','Práctica','Evaluación'];
    const idx= p.done?4:steps[p.step]?.type==='diag'?0:steps[p.step]?.type==='concept'?1: p.step===steps.length-1?3:2;
    return '<div class="ac-map">'+nodes.map((v,i)=>'<span class="'+(i<idx?'past':i===idx?'now':'')+'"><i>'+(i<idx?'✓':i+1)+'</i>'+v+'</span>').join('')+'</div>'+(p.fix?'<div class="ac-branch">↳ Refuerzo de '+esc(steps[p.step]?.name)+'</div>':'');
  }
  function prerequisiteDiagram(c,steps,p) {
    if(c.id!=='algebra'||steps.length<4||p.done||p.step>3) return '';
    return '<details class="ac-prereqs"><summary>Ver los conocimientos previos de esta lección</summary><div class="ac-dependencies">'+steps.filter(s=>s.type==='diag').map((s,i)=>'<span class="'+(i<p.step?'passed':i===p.step?'current':'')+'">'+esc(s.name)+'<small>'+(i<p.step?'Comprobado':i===p.step?'En revisión':'Por comprobar')+'</small></span>').join('')+'</div><div class="ac-target">↓<strong>Potenciación</strong></div></details>';
  }
  function visualExample(c,step){
    if(c.id==='anatomia'&&step>1) return '<figure class="ac-science"><figcaption>Recorrido de la circulación pulmonar</figcaption><ol><li>Ventrículo derecho</li><li>Arterias pulmonares</li><li>Capilares pulmonares</li><li>Venas pulmonares</li><li>Aurícula izquierda</li></ol></figure>';
    if(c.id==='biologia'&&step===1) return '<figure class="ac-science"><figcaption>Difusión simple de oxígeno</figcaption><div class="ac-diffusion"><span>● ● ● ● ● ●<small>Mayor concentración</small></span><b aria-label="hacia">→</b><span>● ●<small>Menor concentración</small></span></div></figure>';
    return '';
  }
  function lesson(c,w) {
    if(!free(c) && !app.activePlan() || w>0 && !app.activePlan()) return outline(c)+gate('Básico','Continúa tu itinerario de '+c.name);
    const steps=makeSteps(c,w), p=progress(c,w), node=steps[p.step] || steps[0];
    const fav=current().lessonFavorites?.includes(c.id+':'+w);
    let out='<div class="ac-topline">'+button('← '+esc(c.name),'backoutline',true)+button(fav?'★ Guardado':'☆ Guardar', 'favorite',true)+'</div>'+header(c.name+' / Semana '+(w+1),c.topics[w])+routeMap(steps,p)+prerequisiteDiagram(c,steps,p);
    if(p.done) return out+panel(kicker('Lección completada')+'<h2>Ya completaste este tema</h2><div class="ac-score">'+(Object.values(p.first||{}).filter(Boolean).length)+'<span> / '+Object.keys(p.first||{}).length+' aciertos al primer intento</span></div><p>'+esc(p.reforced?.length?'Repasaste '+p.reforced.join(', ')+'. Revisa estos conceptos en tu próximo estudio.':'Continúa con el siguiente tema o vuelve a practicar para consolidar lo aprendido.')+'</p><div class="ac-actions">'+button('Ver mi progreso','progress')+button('Repetir lección','restart',true)+button('Volver al curso','backoutline',true)+'</div>','ac-result');
    if(node.type==='concept') {
      const [name,body,example]=node.content;
      return out+panel(kicker('Concepto · Paso '+(p.step+1)+' de '+steps.length)+'<h2>'+esc(name)+'</h2><p class="ac-reading">'+mathText(body)+'</p><blockquote><small>Ejemplo resuelto</small>'+mathText(example)+'</blockquote>'+visualExample(c,p.step)+button('Pasar a la práctica →','next')+'<details class="ac-record"><summary>Microclase de demostración</summary><div class="ac-player" data-slide="0">'+kicker('Secuencia visual · 2 escenas')+'<p>'+mathText(body)+'</p>'+button('Reproducir secuencia','play',true)+'</div></details>');
    }
    const question=p.fix?node.fix:node.q;
    const fail=p.choice!==undefined && !p.correct;
    return out+panel(kicker((p.fix?'Microlección de refuerzo':node.type==='diag'?'Diagnóstico breve':'Ejercicio guiado')+' · Paso '+(p.step+1)+' de '+steps.length)+'<h2>'+esc(node.name)+'</h2>'+(p.fix?'<blockquote><small>Repasa esta idea</small>'+mathText(node.q.explanation)+'</blockquote>':'')+'<p class="ac-prompt">'+mathText(question.prompt)+'</p><div class="ac-options" role="group" aria-label="Alternativas">'+question.options.map((opt,i)=>'<button type="button" data-ac="choose" data-index="'+i+'" '+(p.correct?'disabled':'')+' class="'+(p.choice===i?(p.correct?'right':'wrong'):'')+'"><b>'+String.fromCharCode(65+i)+'</b>'+mathText(opt)+'</button>').join('')+'</div>'+(p.correct?'<div class="ac-feedback success" role="status"><strong>Respuesta correcta</strong><p>'+mathText(question.explanation)+'</p></div>'+button(p.fix?'Volver a la ruta →':p.step===steps.length-1?'Ver mi resultado →':'Continuar →','next'):fail?'<div class="ac-feedback" role="status"><strong>Revisa tu respuesta</strong><p>'+mathText(question.explanation)+'</p></div>'+(node.type==='diag'&&!p.fix?button('Abrir microlección de refuerzo','fix'):'<small>Elige otra alternativa para intentarlo de nuevo.</small>'):''));
  }
  const resources=[
    ['algebra',0,'Formulario','Potencias y raíces',[['Producto','aᵐ · aⁿ = aᵐ⁺ⁿ'],['Cociente','aᵐ / aⁿ = aᵐ⁻ⁿ, a ≠ 0'],['Raíz y potencia','aᵐᐟⁿ = (ⁿ√a)ᵐ, a > 0, n ≥ 1']],'Ejemplo: 32²ᐟ⁵ = (⁵√32)² = 2² = 4.'],
    ['anatomia',0,'Lámina','Circuito pulmonar',[['Salida','Ventrículo derecho'],['Trayecto','Arterias pulmonares → capilares pulmonares'],['Retorno','Venas pulmonares → aurícula izquierda']],'Sigue la dirección del flujo. El intercambio de gases ocurre en los capilares que rodean los alvéolos.'],
    ['rv',0,'Mapa conceptual','Construir una inferencia',[['Indicio','Localiza una pista explícita.'],['Relación','Conecta dos pistas mediante una relación razonable.'],['Inferencia','Elige la conclusión mejor respaldada.']],'«Las luces se apagaron. Eva buscó la linterna». Es razonable inferir que Eva necesitaba iluminación.'],
    ['universal',0,'Cuadro comparativo','Contrastar fuentes',[['Fuente primaria','Testimonio o evidencia directa del período estudiado.'],['Fuente secundaria','Análisis posterior que usa otras evidencias.'],['Comprobación','Revisa fecha, propósito y contexto de cada fuente.']],'El diario de una testigo y un estudio histórico posterior pueden complementar la reconstrucción.'],
    ['geografia',1,'Resumen','Leer una coordenada',[['Latitud','Norte o sur del ecuador.'],['Longitud','Este u oeste del meridiano de referencia.'],['Ejemplo','12° S, 75° O indica hemisferios sur y occidental.']],'La posición necesita ambas coordenadas. Una latitud por sí sola describe un paralelo completo.'],
    ['aritmetica',2,'Folleto','Tres reglas de divisibilidad',[['Por 2','Última cifra par.'],['Por 3','Suma de cifras múltiplo de 3.'],['Por 5','Última cifra 0 o 5.']],'El número 630 satisface las tres reglas. Su última cifra es 0 y sus cifras suman 9.']
  ];
  const libFilter={course:'',week:'',type:'',topic:''};
  function library() {
    let out=header('Plan Integral','Biblioteca de recursos','Consulta láminas, formularios y material de consulta por semana.');
    if(app.activePlan()<3) return out+gate('Integral','Abre la biblioteca de estudio');
    const cList=list(), res=resources.filter(([id,w,type])=> cList.some(c=>c.id===id) && (!libFilter.course || libFilter.course===id) && (!libFilter.week||+libFilter.week===w+1) && (!libFilter.type||libFilter.type===type) && (!libFilter.topic || getCourse(id).topics[w]===libFilter.topic));
    const matchingRecords=records().filter(r=>(!libFilter.course||[libFilter.course,getCourse(libFilter.course).name].includes(r.course)) && (!libFilter.week||Number(r.week)===Number(libFilter.week)) && (!libFilter.type||kindOf(r)===libFilter.type) && (!libFilter.topic||r.topic===libFilter.topic));
    const unique=vals=>[...new Set(vals.filter(Boolean))].map(v=>[v,v]);
    const filters=selectField('course','Curso',[['','Todos'],...cList.map(c=>[c.id,c.name])],libFilter.course)+selectField('week','Semana',[['','Todas'],...unique([1,2,3])],libFilter.week)+selectField('topic','Tema',[['','Todos'],...unique((libFilter.course?[getCourse(libFilter.course)]:cList).flatMap(c=>c.topics))],libFilter.topic)+selectField('type','Material',[['','Todos'],...unique([...resources.map(x=>x[2]),...records().map(kindOf)])],libFilter.type);
    out+='<div class="ac-fields" data-library>'+filters+'</div>'+res.map(([id,w,type,name,parts,ex])=>'<details class="ac-resource"><summary><i>'+esc(icon(getCourse(id))[0])+'</i><div><small>'+esc(type)+' · '+esc(getCourse(id).name)+' · Semana '+(w+1)+'</small><strong>'+esc(name)+'</strong></div><b>＋</b></summary><div class="ac-resource-body"><dl>'+parts.map(([term,val])=>'<div><dt>'+esc(term)+'</dt><dd>'+mathText(val)+'</dd></div>').join('')+'</dl><p>'+mathText(ex)+'</p></div></details>').join('')+matchingRecords.map(viewRecord).join('');
    if(!res.length&&!matchingRecords.length) out+='<p class="ac-empty">Sin materiales para estos filtros.</p>';
    return out+panel(kicker('Material complementario')+'<h2>Grupo de estudio</h2><p>Consulta el tablón privado con las consignas y materiales del grupo Integral.</p>'+button('Abrir comunidad →','community',true));
  }
  function favorites(){
    const keys=current().lessonFavorites || [], ids=current().favoriteQuestionIds || current().questionFavorites || current().favorites || [];
    let out=header('Mi colección','Favoritos','Vuelve a los temas y preguntas que guardaste.');
    const saved=keys.map(k=>{const [id,week]=k.split(':'), c=list().find(x=>x.id===id);if(!c)return '';return '<div class="ac-saved"><div><small>'+esc(c.name)+' · Semana '+(Number(week)+1)+'</small><strong>'+esc(c.topics[week])+'</strong></div>'+button('Abrir','start',true,'data-id="'+esc(id)+'" data-week="'+Number(week)+'"')+button('Quitar','unfav',true,'data-id="'+esc(id)+'" data-week="'+Number(week)+'"')+'</div>';}).join('');
    out+=panel('<h2>Mis lecciones</h2>'+(saved||'<p>Guarda una lección con la estrella de su encabezado.</p>'));
    const questions=(app.db().questions||[]).filter(q=>Array.isArray(ids)&&ids.includes(q.id));
    out+=panel('<h2>Preguntas guardadas</h2>'+(questions.map(q=>'<details class="ac-record"><summary>'+mathText(q.text || q.prompt || q.statement)+'</summary><p>'+mathText(q.solution || q.explanation || q.resolution)+'</p>'+button('Quitar de favoritos','unfavquestion',true,'data-id="'+esc(q.id)+'"')+'</details>').join('')||'<p>Las preguntas que marques en el modo estudio aparecerán aquí.</p>'));
    return out;
  }
  let currentRoot, activeRoute, playerTimer;
  window.academicView = (route,root) => {
    activeRoute=route;currentRoot=root;clearTimeout(playerTimer);
    enteredAt=Date.now();visibleSince=(typeof document==='undefined'||!document.hidden)?enteredAt:0;
    const c=getCourse(recall('course','algebra')), w=Math.min(2,Math.max(0,Number(recall('week','0')) || 0));
    const views={courses,lesson:()=>recall('outline','0')==='1'?outline(c):lesson(c,w),library,favorites};
    root.innerHTML='<div class="ac">'+(views[route]||courses)()+'</div>';
    const wrapper=root.querySelector('.ac'), rerender=()=>window.academicView(route,root);
    wrapper.oninput=ev=>{if(ev.target.hasAttribute('data-search')){state.query=ev.target.value;wrapper.querySelector('.ac-courses').innerHTML=courseRows();}};
    wrapper.onchange=ev=>{
      if(ev.target.closest('[data-library]')){libFilter[ev.target.name]=ev.target.value;if(ev.target.name==='course')libFilter.topic='';rerender();}

    };
    wrapper.onclick = ev=>{
      const b=ev.target.closest('[data-ac]');if(!b)return;
      const act=b.dataset.ac, id=b.dataset.id, i=Number(b.dataset.index);
      if(['plans','catalog','progress','community'].includes(act))return app.go(({plans:'subscription',catalog:'courses',progress:'progress',community:'community'})[act]);
      if(act==='filter'){state.filter=id;return rerender();}
      if(act==='start'||act==='outline')return select(id,Number(b.dataset.week)||0,act==='outline');
      if(act==='backoutline')return select(c.id,w,true);
      if(act==='favorite'){toggleFav(c,w);return rerender();}
      if(act==='unfav'){toggleFav(getCourse(id),Number(b.dataset.week));return rerender();}
      if(act==='unfavquestion'){mutate(s=>{for(const k of ['favoriteQuestionIds','favorites','questionFavorites']) if(Array.isArray(s[k])) s[k]=s[k].filter(x=>x!==id);});return rerender();}
      const steps=makeSteps(c,w), p=progress(c,w), node=steps[p.step]; if(!node && act!=='restart')return;
      if(act==='restart'){ update(c,w,(pr)=>{Object.assign(pr,{step:0,done:false,attempts:0,hits:0,correct:false,first:{},reforced:[],fix:false});delete pr.choice;});return rerender(); }
      if(act==='play'){
        const player=b.closest('.ac-player'),msg=player.querySelector('p');b.disabled=true; msg.innerHTML=mathText(node.content[1]);
        playerTimer=setTimeout(()=>{if(player.isConnected){msg.innerHTML=mathText(node.content[2]);b.textContent='Volver a reproducir';b.disabled=false;}},2200);return;
      }
      if(act==='fix' && node.type==='diag'){update(c,w,(pr)=>{pr.fix=true;pr.correct=false;delete pr.choice;});return rerender();}
      if(act==='choose' && !p.correct && node.type!=='concept'){
        const q=p.fix?node.fix:node.q;if(!Number.isInteger(i)||!q.options[i])return;
        update(c,w,(pr,s)=>{const right=i===q.key;pr.choice=i;pr.correct=right;pr.attempts++;if(right)pr.hits++;
          if(!pr.fix && !(pr.step in pr.first))pr.first[pr.step]=right;
          if(!right){s.lessonErrors ||= [];if(!s.lessonErrors.some(e=>e.prompt===q.prompt)){s.lessonErrors.push({course:c.name,topic:c.topics[w],prompt:q.prompt,answer:q.options[q.key],explanation:q.explanation,date:new Date().toISOString()});}}
        });return rerender();
      }
      if(act==='next' && (node.type==='concept'||p.correct)){
        update(c,w,(pr,s)=>{if(pr.fix && !pr.reforced.includes(node.name))pr.reforced.push(node.name);pr.fix=false;pr.correct=false;delete pr.choice;pr.step++;if(pr.step===steps.length){pr.done=true;s.completedLessons ||= [];const key=keyOf(c,w);if(!s.completedLessons.includes(key))s.completedLessons.push(key);}});return rerender();
      }
    };
  };
})();
