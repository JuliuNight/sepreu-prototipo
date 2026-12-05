(() => {
  'use strict';
  const data=window.SePreuExamData, A=()=>window.app, db=()=>A().db(), me=()=>A().student(), e=v=>A().esc(String(v??'')), plan=()=>A().activePlan();
  const byId=(db,id)=>db.questions.find(q=>q.id===id), exam=id=>db().exams.find(x=>x.id===id);
  const lbl=['A','B','C','D','E'], kindNames={weekly:'Oficial',practice:'Práctica semanal',custom:'Personalizado',history:'Archivo histórico',final:'Concurso final'};
  const num=n=>Number(n||0).toLocaleString('es-PE',{maximumFractionDigits:2}),date=s=>s?new Date(s.length===10?s+'T12:00:00':s).toLocaleDateString('es-PE',{day:'numeric',month:'short'}):'Por definir';
  const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const tag=(t,tone='')=>'<span class="ex-tag '+tone+'">'+e(t)+'</span>';
  const btn=(title,action,id='',ghost=false)=>'<button class="ex-btn '+(ghost?'ex-ghost':'')+'" data-ex="'+action+'" data-id="'+e(id)+'">'+e(title)+'</button>';
  const head=(k,t,p)=>'<header class="ex-head"><div class="ex-k">'+k+'</div><h1>'+t+'</h1><p>'+p+'</p></header>';
  const sheet=(title,body)=>'<div class="ex-sheet"><h2>'+title+'</h2>'+body+'</div>';
  const empty=txt=>'<p class="ex-empty">'+txt+'</p>';
  const opts=(values,sel,all='Todos')=>(all?'<option value="">'+all+'</option>':'')+values.map(v=>'<option '+(String(sel)===String(v)?'selected ':'')+'value="'+e(v)+'">'+e(v)+'</option>').join('');
  const lock=(level,copy)=>'<div class="ex-lock">'+tag('PLAN '+['','BÁSICO','PREMIUM','INTEGRAL'][level])+'<h2>Activa este espacio de preparación</h2><p>'+copy+'</p>'+btn('Comparar planes','go','subscription')+'</div>';
  const studentAttempts=()=>db().attempts.filter(a=>a.studentId===me().id).sort((a,b)=>String(b.endedAt).localeCompare(String(a.endedAt)));
  function localDay(){const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
  const weekly=x=>x.kind==='weekly'&&x.published!==false;
  function weekState(x){
    const a=studentAttempts().find(a=>a.kind==='weekly'&&a.week===x.week&&a.cycle===x.cycle),today=localDay();
    if(x.opens&&x.opens.slice(0,10)>today)return {label:'Próximamente',disabled:true};
    const old=x.closes&&x.closes.slice(0,10)<today;
    if(a)return {label:'Completada',cta:'Practicar otra vez',a,old};
    if(old&&x.allowRecovery===false)return {label:'Cerrada',disabled:true};
    return {label:old?'Por recuperar':'Disponible',cta:old?'Recuperar semana':'Iniciar simulacro',old};
  }
  let root,route,timer,active,filters={},inspectId=null,historyId=null,promptFinish=false;
  const key=()=> 'sepreu.assessment.v1.'+me().id;
  function saved(){try{return JSON.parse(localStorage.getItem(key())||'null')}catch{return null}}
  function persist(){localStorage.setItem(key(),JSON.stringify(active))}
  function settle(){if(!active)return;const now=Math.min(Date.now(),active.deadline),q=active.snapshot[active.index];active.ms[q.id]=(active.ms[q.id]||0)+Math.max(0,now-active.tick);active.tick=now}
  function saveDraft(){if(active){settle();persist()}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)saveDraft()});
  window.addEventListener('pagehide',saveDraft);
  function stop(){clearInterval(timer);timer=undefined}
  function frame(markup){root.innerHTML='<section class="ex-area">'+markup+'</section>'}
  function currentLock(level,text){if(plan()<level){frame(lock(level,text));return true}return false}
  function currentRank(a){if(a.kind!=='weekly'||a.validation!=='Válido')return '';const r=data.ranked(db(),{cycle:a.cycle,week:a.week}).find(r=>r.studentId===a.studentId);return r?' · Puesto '+r.position:''}
  function examList(){
    const d=db(),list=d.exams.filter(weekly).sort((a,b)=>b.week-a.week),featured=list.find(x=>weekState(x).label==='Disponible')||list.find(x=>!weekState(x).disabled)||list[0];
    const dft=saved();
    let out=head('Evaluaciones / Simulacros','Simulacros semanales','Pon a prueba lo aprendido y sigue tu evolución con una evaluación por semana.');
    if(dft)out+=sheet('Tienes una evaluación en curso','<p>'+e(dft.title)+'</p>'+btn('Continuar evaluación','resume'));
    if(featured){
      const st=weekState(featured),qs=featured.questionIds.map(id=>byId(d,id)).filter(Boolean);
      out+='<div class="ex-banner"><div><div class="ex-k">SEMANA '+String(featured.week).padStart(2,'0')+' · '+e(featured.cycle)+'</div><h2>'+e(featured.title)+'</h2><p>'+qs.length+' preguntas <b>·</b> '+data.duration(qs,d.examTiming)+' minutos <b>·</b> '+e(featured.modality||'Multicurso')+'</p>'+(!st.disabled?btn(plan()?st.cta:'Ver Plan Básico',plan()?'start':'go',plan()?featured.id:'subscription'):'')+'</div><div class="ex-banner-art" aria-hidden="true"><span>Σ</span></div></div>';
    }
    out+='<div class="ex-tools">'+btn('Generador personalizado','go','custom',true)+btn('Historial de resultados','go','results',true)+btn('Exámenes históricos','go','history',true)+'</div><h2>Calendario de evaluaciones</h2><div class="ex-list">';
    for(const x of list){
      const s=weekState(x),qs=x.questionIds.map(id=>byId(d,id)).filter(Boolean);
      out+='<article class="ex-row"><div class="ex-week"><small>SEM</small><strong>'+String(x.week).padStart(2,'0')+'</strong></div><div class="ex-grow">'+tag(s.label,s.a?'ok':'')+'<h3>'+e(x.title)+'</h3><p>'+date(x.opens)+' – '+date(x.closes)+' · '+qs.length+' preguntas · '+data.duration(qs,d.examTiming)+' min</p><small>'+e([...new Set(qs.map(q=>q.course))].join(' · '))+'</small>'+(s.a?'<p>'+num(s.a.score)+'/20 · '+e(s.a.validation)+e(currentRank(s.a))+' · '+s.a.correct+' correctas, '+s.a.wrong+' incorrectas y '+s.a.blank+' en blanco</p>':'')+'</div>'+(!s.disabled?btn(s.cta,'start',x.id,true):'')+'</article>';
    }
    frame(out+'</div>');
  }
  function createDraft(x,kind,qs,minutes){
    if(!qs.length||!Number.isFinite(minutes)||minutes<=0){A().notify('Esta evaluación aún no tiene preguntas disponibles.');return}
    if(saved()){resume();return}
    active={id:'AT-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),studentId:me().id,examId:x.id,contestId:x.contestId||'',title:x.title,kind,week:x.week||0,cycle:x.cycle||me().cycle||'2027-I',startedAt:new Date().toISOString(),deadline:Date.now()+minutes*60000,index:0,snapshot:JSON.parse(JSON.stringify(qs)),answers:{},marks:{},events:[],ms:{},tick:Date.now(),minutes,pointsCorrect:Number(x.pointsCorrect)||1,pointsWrong:Number(x.pointsWrong)||0,pointsBlank:Number(x.pointsBlank)||0};promptFinish=false;persist();runner();
  }
  function start(id,contestId=''){
    const x=exam(id),d=db();if(!x||x.published===false)return;
    let kind=x.kind,ids=x.questionIds;
    if(kind==='weekly'){
      if(currentLock(1,'El Plan Básico incluye cada semana oficial y la recuperación de evaluaciones anteriores.'))return;
      const st=weekState(x);if(st.disabled)return; if(st.a)kind='practice';
      if(st.old&&x.recoveryIds?.length)ids=x.recoveryIds;
    }
    if(kind==='history'&&currentLock(3,'Explora el archivo en modo estudio o resuelve el mismo examen con cronómetro.'))return;
    let qs=ids.map(id=>byId(d,id)).filter(q=>q&&q.status==='Publicado'&&!q.annulled);
    createDraft({...x,contestId},kind,qs,kind==='history'?Number(x.minutes)||Math.ceil(1.8*qs.length):data.duration(qs,d.examTiming));
  }
  function resume(){active=saved();if(!active){examList();return}promptFinish=false;runner()}
  function clock(){
    if(!active)return; const remaining=Math.max(0,Math.ceil((active.deadline-Date.now())/1000));
    if(remaining===0){finish(!!root.querySelector('[data-clock]'));return}
    const node=root.querySelector('[data-clock]');if(node)node.textContent=time(remaining);else {saveDraft();active=null;stop()}
  }
  function runner(){
    const a=active,q=a.snapshot[a.index],completed=Object.keys(a.answers).length;
    let out='<div class="ex-runhead"><div>'+tag(kindNames[a.kind]||a.kind)+'<h2>'+e(a.title)+'</h2></div><div class="ex-clock"><small>Tiempo restante</small><strong data-clock>--:--</strong></div></div><div class="ex-meter"><i style="width:'+completed/a.snapshot.length*100+'%"></i></div><div class="ex-runlayout"><div class="ex-sheet"><div class="ex-k">PREGUNTA '+String(a.index+1).padStart(2,'0')+' / '+a.snapshot.length+'</div><small>'+e(q.course)+' · '+e(q.topic)+'</small><h2 class="ex-question">'+A().mathText(q.prompt)+'</h2>'+figure(q)+'<div class="ex-choices">';
    q.options.forEach((v,i)=>{out+='<button class="ex-choice '+(a.answers[q.id]===i?'selected':'')+'" data-ex="answer" data-id="'+i+'" aria-pressed="'+(a.answers[q.id]===i)+'"><b>'+lbl[i]+'</b>'+A().mathText(v)+'</button>'});
    out+='</div><div class="ex-tools">'+btn(a.marks[q.id]?'Quitar marca':'Marcar para revisar','mark','',true)+(a.answers[q.id]!=null?btn('Borrar respuesta','erase','',true):'')+'</div><div class="ex-nav">'+(a.index?btn('Anterior','index',a.index-1,true):'<span></span>')+(a.index<a.snapshot.length-1?btn('Siguiente','index',a.index+1):btn('Revisar entrega','confirm'))+'</div></div><aside class="ex-side"><details open><summary>Panel de preguntas</summary><div class="ex-palette">';
    a.snapshot.forEach((q,i)=>out+='<button data-ex="index" data-id="'+i+'" aria-label="Pregunta '+(i+1)+(a.answers[q.id]!=null?', respondida':'')+(a.marks[q.id]?', marcada':'')+'" class="'+(a.answers[q.id]!=null?'answered ':'')+(a.marks[q.id]?'marked ':'')+(a.index===i?'here':'')+'">'+(i+1)+'</button>');
    out+='</div><p>'+completed+' respondidas · '+(a.snapshot.length-completed)+' pendientes</p></details>'+btn('Finalizar evaluación','confirm')+'</aside></div>';
    if(promptFinish)out+='<div class="ex-overlay"><div role="dialog" aria-modal="true" aria-labelledby="finish-title" class="ex-modal"><h2 id="finish-title">¿Entregar tu evaluación?</h2><p>Has respondido '+completed+' de '+a.snapshot.length+' preguntas. Al entregar podrás consultar tu resultado.</p><div class="ex-tools">'+btn('Seguir resolviendo','cancel','',true)+btn('Entregar ahora','finish')+'</div></div></div>';
    frame(out);if(promptFinish)root.querySelector('[data-ex="cancel"]').focus();stop();clock();if(active)timer=setInterval(clock,500);
  }
  function figure(q){return q.figure&&/^(\.\.\/)?assets\/[\w./-]+$/.test(q.figure)?'<img class="ex-figure" src="'+e(q.figure)+'" alt="Figura de la pregunta">':''}
  function grade(a,qs){
    let correct=0,wrong=0,blank=0;for(const q of qs){if(q.annulled)continue;if(a.answers[q.id]==null)blank++;else if(a.answers[q.id]===q.answer)correct++;else wrong++}
    const n=correct+wrong+blank,pc=Number(a.pointsCorrect)||1;
    const score=n?Math.round((pc*correct+(Number(a.pointsWrong)||0)*wrong+(Number(a.pointsBlank)||0)*blank)*2000/(n*pc))/100:0;
    return {correct,wrong,blank,score};
  }
  data.regrade=(d,a)=>{const qs=(a.snapshot||a.questionIds.map(id=>byId(d,id)).filter(Boolean)).map(q=>{const current=byId(d,q.id);return current?{...q,answer:current.answer,solution:current.solution,annulled:!!current.annulled}:q});Object.assign(a,grade(a,qs),{snapshot:qs});return a};
  function finish(showResult=true){
    if(!active)return;
    settle();stop();const a=active,d=db(),end=Math.min(Date.now(),a.deadline),seconds=Math.max(0,Math.round((end-Date.parse(a.startedAt))/1000));
    if(a.kind==='weekly'&&d.attempts.some(x=>x.studentId===a.studentId&&x.kind==='weekly'&&x.week===a.week&&x.cycle===a.cycle))a.kind='practice';
    const incidents=[];const first=new Map();a.events.forEach(ev=>{if(!first.has(ev.qid)&&ev.to!=null)first.set(ev.qid,Date.parse(ev.at))});
    let fast=0,prev=Date.parse(a.startedAt);for(const t of first.values()){fast=t-prev<1500?fast+1:0;prev=t;if(fast>=3){incidents.push('Tres respuestas consecutivas seleccionadas en intervalos menores a 1,5 s. Revisar el contexto.');break}}
    if(Date.now()>=a.deadline)incidents.push('Entrega automática al agotarse el tiempo.');
    const attempt={id:a.id,studentId:a.studentId,examId:a.examId,contestId:a.contestId,title:a.title,kind:a.kind,week:a.week,cycle:a.cycle,startedAt:a.startedAt,endedAt:new Date(end).toISOString(),seconds,questionIds:a.snapshot.map(q=>q.id),snapshot:a.snapshot,answers:a.answers,secondsByQuestion:Object.fromEntries(Object.entries(a.ms).map(([k,v])=>[k,Math.round(v/1000)])),events:a.events,incidents,validation:a.kind==='weekly'&&fast>=3?'Pendiente de revisión':'Válido',pointsCorrect:a.pointsCorrect,pointsWrong:a.pointsWrong,pointsBlank:a.pointsBlank,...grade(a,a.snapshot)};
    if(!d.attempts.some(x=>x.id===a.id)){d.attempts.push(attempt);A().save(d)}
    active=null;localStorage.removeItem(key());promptFinish=false;inspectId=attempt.id;if(showResult)renderResults();
  }
  function custom(){
    let out=head('Evaluaciones / Generador','Tu simulacro personalizado','Arma una práctica con preguntas publicadas del banco. Cada pregunta aparece una sola vez.');
    if(plan()<2){frame(out+lock(2,'El Plan Premium permite practicar por curso, semana, dificultad y errores anteriores.'));return}
    const d=db(),qs=d.questions.filter(q=>q.status==='Publicado'&&!q.annulled),unique=k=>[...new Set(qs.map(q=>q[k]))].sort();
    const f=filters.custom||{count:5,courses:[]};filters.custom=f;
    const attempts=studentAttempts(),answered=new Set(),errors=new Set();
    for(const a of attempts)for(const [qid,v] of Object.entries(a.answers||{})){answered.add(qid);if((a.snapshot||d.questions).find(q=>q.id===qid)?.answer!==v)errors.add(qid)}
    const pool=qs.filter(q=>(!f.courses.length||f.courses.includes(q.course))&&(!f.week||String(q.week)===f.week)&&(!f.topic||q.topic===f.topic)&&(!f.difficulty||q.difficulty===f.difficulty)&&(!f.modality||q.modality===f.modality)&&(!f.yearFrom||q.year>=Number(f.yearFrom))&&(!f.yearTo||q.year<=Number(f.yearTo))&&(f.selection==='Mis errores'?errors.has(q.id):f.selection==='Aún no respondidas'?!answered.has(q.id):f.selection==='Mayor frecuencia (demo)'?q.frequency>=3:true));
    filters.pool=pool;
    const select=(k,label,vs)=>'<label>'+label+'<select data-filter="'+k+'">'+opts(vs,f[k])+'</select></label>';
    out+='<div class="ex-custom"><div class="ex-sheet"><h2>Configura tu práctica</h2><details open><summary>Cursos</summary><div class="ex-checks">'+unique('course').map(c=>'<label><input type="checkbox" data-course="'+e(c)+'" '+(f.courses.includes(c)?'checked':'')+'>'+e(c)+'</label>').join('')+'</div></details><div class="ex-form">'+select('week','Semana',unique('week'))+select('topic','Tema',unique('topic'))+select('difficulty','Dificultad',unique('difficulty'))+select('modality','Modalidad',unique('modality'))+select('yearFrom','Desde el año',unique('year'))+select('yearTo','Hasta el año',unique('year'))+select('selection','Selección',['Mayor frecuencia (demo)','Mis errores','Aún no respondidas'])+'<label>Cantidad de preguntas<input type="number" data-filter="count" min="1" max="500" value="'+e(f.count)+'"></label></div></div><aside class="ex-side">'+tag('PLAN PREMIUM')+'<h2>'+pool.length+' disponibles</h2><p>Tiempo automático según la composición del intento. Cada pregunta de cálculo recibe '+num(d.examTiming?.calculation||2.4)+' min y cada conceptual '+num(d.examTiming?.conceptual||1.2)+' min.</p>';
    const count=Number(f.count);
    if(!Number.isInteger(count)||count<1)out+=empty('Ingresa una cantidad entera mayor que cero.');
    else if(!pool.length)out+=empty('Ninguna pregunta coincide. Amplía los filtros.');
    else if(count>pool.length)out+=empty('El banco contiene menos preguntas que las solicitadas.')+btn('Usar '+pool.length+' preguntas','fit');
    else out+=btn('Generar práctica','generate');
    frame(out+'<p class="ex-note">Frecuencias y años de procedencia ilustrativos.</p></aside></div>');
  }
  function generate(){
    if(plan()<2)return custom();
    const pool=[...filters.pool],n=Number(filters.custom.count);if(!Number.isInteger(n)||n<1||n>pool.length)return;
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    const qs=pool.slice(0,n),minutes=data.duration(qs,db().examTiming);
    filters.generated=qs;frame(head('Evaluaciones / Generador','Tu práctica está lista','El tiempo se calcula antes de iniciar.')+sheet('Composición del simulacro','<div class="ex-stats">'+stat(qs.length,'Preguntas')+stat(qs.filter(q=>q.type==='cálculo').length,'De cálculo')+stat(minutes+' min','Duración')+'</div><p>'+e([...new Set(qs.map(q=>q.course))].join(' · '))+'</p><div class="ex-tools">'+btn('Comenzar práctica','generated')+btn('Ajustar filtros','returncustom','',true)+'</div>'));
  }
  const stat=(v,t)=>'<div><strong>'+e(v)+'</strong><small>'+e(t)+'</small></div>';
  function history(){
    let out=head('Biblioteca / Archivo','Exámenes históricos','Explora el formato de los procesos de admisión. Las fichas de este archivo son muestras originales de SePreU.');
    if(plan()<3){frame(out+lock(3,'El Plan Integral incluye el archivo por modalidad y proceso, con modos de estudio y examen.'));return}
    const list=db().exams.filter(x=>x.kind==='history'&&x.published!==false), f=filters.history||{};filters.history=f;
    const select=(k,t,values)=>'<label>'+t+'<select data-hf="'+k+'">'+opts(values,f[k])+'</select></label>';
    out+='<div class="ex-form ex-sheet">'+select('year','Año',[...new Set(list.map(x=>x.year))])+select('modality','Modalidad',[...new Set(list.map(x=>x.modality))])+select('process','Proceso',[...new Set(list.map(x=>x.process))])+select('solved','Solucionario',['Disponible','Pendiente'])+select('count','Preguntas',[...new Set(list.map(x=>x.questionIds.length))])+select('state','Estado',['Publicado'])+'</div><div class="ex-archive">';
    const hits=list.filter(x=>(!f.year||String(x.year)===f.year)&&(!f.modality||x.modality===f.modality)&&(!f.process||x.process===f.process)&&(!f.count||String(x.questionIds.length)===f.count)&&(!f.solved||(x.solved!==false?'Disponible':'Pendiente')===f.solved));
    for(const x of hits)out+='<article class="ex-book"><div class="ex-bookcover"><span>ARCHIVO DE PRÁCTICA</span><strong>'+e(x.year)+'</strong><i>'+e(x.modality)+'</i></div><div class="ex-bookbody">'+tag('Muestra académica')+'<h3>'+e(x.title)+'</h3><p>'+x.questionIds.length+' preguntas · '+(x.minutes||Math.ceil(1.8*x.questionIds.length))+' min</p><div class="ex-tools">'+btn('Modo estudio','study',x.id,true)+btn('Modo examen','start',x.id)+'</div></div></article>';
    frame(out+(hits.length?'':empty('No hay exámenes para estos filtros.'))+'</div>');
  }
  function qa(q,i,answer,withActions=false){
    let out='<article class="ex-sheet ex-review"><div class="ex-k">PREGUNTA '+String(i).padStart(2,'0')+' · '+e(q.course)+'</div><h3>'+A().mathText(q.prompt)+'</h3>'+figure(q)+'<ol type="A">'+q.options.map((o,k)=>'<li class="'+(answer===k?'ex-yours':'')+'">'+A().mathText(o)+(answer===k?' · Tu respuesta':'')+'</li>').join('')+'</ol><details><summary>Ver / ocultar resolución</summary><div class="ex-solution"><b>'+(q.annulled?'Pregunta anulada':'Clave '+lbl[q.answer]+' · '+A().mathText(q.options[q.answer]))+'</b><p>'+A().mathText(q.solution)+'</p>'+(q.video?'<small>Video asociado: '+e(q.video)+'</small>':'')+'</div></details>';
    if(withActions)out+='<div class="ex-tools">'+btn((me().favoriteQuestionIds||[]).includes(q.id)?'Quitar de favoritos':'Guardar en favoritos','fav',q.id,true)+btn('Reportar un error','report',q.id,true)+'</div>';
    return out+'</article>';
  }
  function study(id){
    const x=exam(id);if(plan()<3||!x||x.published===false)return history();
    historyId=id;let out=head('Archivo / Modo estudio',e(x.title),'Muestra de demostración · lectura libre con resoluciones.');out+=btn('Volver al archivo','returnhistory','',true);
    for(const [i,qid] of x.questionIds.entries()){const q=byId(db(),qid);if(q?.status==='Publicado')out+=qa(q,i+1,null,true)}
    frame(out);
  }
  function renderResults(){
    const list=studentAttempts(),a=list.find(a=>a.id===inspectId);
    if(!a){
      let out=head('Mi actividad / Evaluaciones','Historial de resultados','Revisa tus entregas, puntajes y soluciones.');for(const a of list)out+='<article class="ex-row"><div class="ex-grow">'+tag(kindNames[a.kind]||a.kind)+'<h3>'+e(a.title)+'</h3><p>'+date(a.endedAt)+' · '+e(a.validation)+'</p></div><strong>'+num(a.score)+'/20</strong>'+btn('Ver detalle','result',a.id,true)+'</article>';
      frame(out+(list.length?'':empty('Tu primera entrega aparecerá aquí.')));return;
    }
    const qs=a.snapshot||a.questionIds.map(id=>byId(db(),id)).filter(Boolean),byCourse={};
    for(const q of qs){if(q.annulled)continue;const c=byCourse[q.course]||[0,0];c[1]++;if(a.answers[q.id]===q.answer)c[0]++;byCourse[q.course]=c}
    let out=head('Evaluaciones / Resultado',e(a.title),'Entrega del '+date(a.endedAt)+' · '+e(kindNames[a.kind]||a.kind))+'<div class="ex-banner ex-score"><div><div class="ex-k">PUNTAJE OBTENIDO</div><h2>'+num(a.score)+'<small> / 20</small></h2>'+tag(a.validation)+'</div><div><p>'+e(currentRank(a).replace(/^ · /,''))+'</p><p>'+time(a.seconds||0)+' de evaluación</p></div></div><div class="ex-stats">'+stat(a.correct,'Correctas')+stat(a.wrong,'Incorrectas')+stat(a.blank,'En blanco')+'</div><div class="ex-tools">'+btn('Ver todos mis resultados','allresults','',true)+btn('Ir a rankings','go','rankings',true)+'</div><h2>Rendimiento por curso</h2><div class="ex-sheet">';
    for(const [c,[correct,total]] of Object.entries(byCourse))out+='<div class="ex-performance"><span>'+e(c)+'</span><div class="ex-meter"><i style="width:'+correct/total*100+'%"></i></div><b>'+correct+'/'+total+'</b></div>';
    out+='</div><h2>Revisa tus respuestas</h2>';qs.forEach((q,i)=>out+=qa(q,i+1,a.answers[q.id]));frame(out);
  }
  function errors(){
    const issues=new Map();for(const a of studentAttempts())for(const q of a.snapshot||a.questionIds.map(id=>byId(db(),id)).filter(Boolean)){
      if(!q.annulled&&a.answers[q.id]!=null&&a.answers[q.id]!==q.answer&&!issues.has(q.id))issues.set(q.id,{q,answer:a.answers[q.id]})}
    const lessons=me().lessonErrors||[];let out=head('Mi aprendizaje / Repaso','Cuaderno de errores','Recupera los procedimientos de las preguntas que necesitas practicar.');
    if(plan()<1){frame(out+lock(1,'El Plan Básico reúne las preguntas que fallaste para repasar sus soluciones.'));return}
    for(const l of lessons)out+=sheet(e(l.course)+' · '+e(l.topic),'<h3>'+A().mathText(l.prompt)+'</h3><p>'+A().mathText(l.explanation)+'</p>');
    for(const [i,{q,answer}] of [...issues.values()].entries())out+=qa(q,i+1,answer);
    frame(out+(issues.size||lessons.length?'':empty('Tus errores aparecerán aquí al completar una práctica.')));
  }
  const publicName=s=>s.publicName?[s.name,s.surname].filter(Boolean).join(' '):s.alias||'Estudiante';
  function rankings(){
    const d=db(),f=filters.rank||{};filters.rank=f;
    const cycles=[...new Set([...d.exams.map(x=>x.cycle),...d.attempts.map(x=>x.cycle)].filter(Boolean))];
    const careers=[...new Set(d.students.map(x=>x.career).filter(Boolean))].sort();
    const conf={minimum:d.rankConfig?.minimum||0,tie:d.rankConfig?.tie||'correct',...f},rs=data.ranked(d,conf);
    const ws=[...new Set(d.exams.filter(weekly).map(x=>x.week))].sort((a,b)=>a-b);
    let out=head('Competencia / Clasificación','Ranking académico','Solo suman los simulacros semanales oficiales válidos, incluidas las recuperaciones. Puntajes de demostración.');
    out+='<div class="ex-form ex-sheet"><label>Escuela profesional<select data-rf="career">'+opts(careers,f.career,'Ranking general')+'</select></label><label>Semana<select data-rf="week">'+opts(ws,f.week,'Ranking acumulado')+'</select></label><label>Ciclo<select data-rf="cycle">'+opts(cycles,f.cycle,'Todos los ciclos')+'</select></label></div>';
    const own=rs.find(r=>r.studentId===me().id);out+='<div class="ex-rankintro">'+tag('MI POSICIÓN','gold')+'<strong>'+(own?'#'+own.position:'Sin posición')+'</strong><p>'+(own?num(own.score)+' puntos oficiales · '+own.weeks+' semana(s)':'Completa un simulacro oficial y espera su validación.')+'</p></div>';
    if(rs.length){
      const weeks=d.attempts.filter(a=>a.kind==='weekly'&&a.validation==='Válido'&&(!f.cycle||a.cycle===f.cycle)).map(a=>a.week),cutoff=Number(f.week)||Math.max(...weeks,0);
      const prev=data.ranked({...d,attempts:d.attempts.filter(a=>a.week<cutoff)}, {...conf,week:f.week?cutoff-1:''});
      out+='<div class="ex-ranktable"><div class="ex-rankline top"><span>Puesto</span><span>Estudiante</span><span>Sem.</span><span>Puntos</span><span>Cambio</span></div>';
      for(const r of rs){const s=r.student,p=prev.find(x=>x.studentId===s.id),diff=p?p.position-r.position:null;
        out+='<div class="ex-rankline '+(r.studentId===me().id?'mine':'')+'"><strong class="'+(r.position<=3?'ex-medal':'')+'">'+String(r.position).padStart(2,'0')+'</strong><div class="ex-player"><span class="ex-avatar" aria-hidden="true">'+(A().avatar?A().avatar(s):e((s.alias||'A').slice(0,1)))+'</span><div><b>'+e(publicName(s))+(r.studentId===me().id?' · Tú':'')+'</b><small>'+e(s.career)+'</small></div></div><span>'+r.weeks+'</span><b>'+num(r.score)+'</b><span aria-label="Cambio de posición">'+(diff==null?'—':diff>0?'↑ '+diff:diff<0?'↓ '+Math.abs(diff):'=')+'</span></div>'}
      out+='</div>';
    }else out+=empty('Aún no hay resultados válidos para esta selección.');
    const ownAttempts=studentAttempts(),total=ownAttempts.reduce((n,a)=>n+a.correct+a.wrong,0);
    out+='<h2>Mi actividad personal</h2><div class="ex-stats">'+stat(ownAttempts.length,'Evaluaciones')+stat(ownAttempts.filter(a=>a.kind==='history').length,'Históricos')+stat(total?Math.round(ownAttempts.reduce((n,a)=>n+a.correct,0)*100/total)+'%':'—','Precisión')+stat(Math.round(ownAttempts.reduce((n,a)=>n+(a.seconds||0),0)/60)+' min','Práctica')+'</div>'+btn('Ver concursos','go','contests');frame(out);
  }
  function contests(){
    const d=db(),conf=d.rankConfig||{},qualified=data.qualifiers(d,conf.general??30,conf.perCareer??1,conf),id=me().id;
    let out=head('Oportunidades / Convocatorias','Concursos y becas','Consulta las etapas y revisa tu clasificación. Cada beneficio depende del concurso final, la validación y el presupuesto disponible.');
    const list=(d.contests||[]).filter(c=>!c.status||['Abierto','Publicado','Cerrado'].includes(c.status));
    const final=d.exams.find(x=>x.kind==='final'&&x.published!==false);
    for(const c of list.length?list:[{title:'Apoyo al derecho de inscripción',status:'Abierto',description:'Convocatoria de demostración. Preselección según rankings de simulacros semanales.',date:''}]){
      const ids=c.qualifiedIds||qualified.map(r=>r.studentId),included=ids.includes(id);
      out+=sheet(e(c.title),tag(c.status+' · demo','gold')+'<p>'+e(c.description||'Programa de apoyo a postulantes.')+'</p><p><b>'+ids.length+' clasificados</b> · '+(included?'Estás en la lista de clasificados.':'Tu estado: pendiente de clasificación.')+' · '+date(c.date)+'</p><details><summary>Ver clasificados y resultados</summary>'+(ids.map(sid=>{const s=d.students.find(s=>s.id===sid);return s?'<p>'+e(publicName(s))+' · '+e(s.career)+'</p>':''}).join('')||'<p>Lista por publicar.</p>')+(c.winners||[]).map(w=>{const s=d.students.find(s=>s.id===w.studentId);return s?'<p>Beneficio aprobado · '+e(publicName(s))+' · S/ '+num(w.amount)+'</p>':''}).join('')+'</details>'+(final&&included&&c.status!=='Cerrado'?btn('Resolver evaluación final','startfinal',JSON.stringify([final.id,c.id||''])):''));
    }
    out+='<h2>Programa de becas</h2>';
    const scholarships=(d.scholarships||[]).filter(x=>x.status!=='Borrador');
    for(const s of scholarships.length?scholarships:[{title:'Becas de preparación en San Juan Bautista',district:'San Juan Bautista',minScore:10,requirements:'Convocatoria ilustrativa para postulantes del distrito.'}])out+=sheet(e(s.title),tag('Alianza propuesta')+'<p>'+e(s.requirements||s.description||'Beca de acceso académico.')+'</p><p>'+e(s.district)+' · Nota mínima: '+e(s.minScore??10)+'/20</p>'+(s.beneficiaries?.some(b=>b.studentId===id)?'<p>Beca asignada a tu perfil.</p>':''));
    frame(out);
  }
  function dispatch(action,id){
    if(active&&Date.now()>=active.deadline){finish();return}
    if(action==='go'){A().go(id);return}
    if(action==='resume'){resume();return}
    if(action==='start'){start(id);return}
    if(action==='startfinal'){const [examId,contestId]=JSON.parse(id);start(examId,contestId);return}
    if(action==='index'&&active){settle();active.index=Number(id);persist();runner();return}
    if((action==='answer'||action==='erase')&&active){
      const q=active.snapshot[active.index],from=active.answers[q.id]??null,to=action==='erase'?null:Number(id);
      if(from!==to){settle();active.events.push({at:new Date().toISOString(),qid:q.id,from,to});if(to==null)delete active.answers[q.id];else active.answers[q.id]=to;persist()}runner();return;
    }
    if(action==='mark'&&active){const q=active.snapshot[active.index];active.marks[q.id]=!active.marks[q.id];persist();runner();return}
    if(action==='confirm'&&active){promptFinish=true;runner();return}if(action==='cancel'&&active){promptFinish=false;runner();return}if(action==='finish'&&active){finish();return}
    if(action==='fit'){filters.custom.count=filters.pool.length;custom();return}
    if(action==='generate'){generate();return}if(action==='generated'&&plan()>=2){createDraft({id:'CUSTOM',title:'Práctica personalizada'},'custom',filters.generated,data.duration(filters.generated,db().examTiming));return}
    if(action==='returncustom'){custom();return}if(action==='returnhistory'){historyId=null;history();return}
    if(action==='study'){study(id);return}if(action==='result'){inspectId=id;renderResults();return}if(action==='allresults'){inspectId=null;renderResults();return}
    if(action==='fav'){const d=db(),s=d.students.find(x=>x.id===me().id),ids=new Set(s.favoriteQuestionIds||[]);ids.has(id)?ids.delete(id):ids.add(id);s.favoriteQuestionIds=[...ids];A().save(d);study(historyId);A().notify(ids.has(id)?'Pregunta guardada en favoritos.':'Pregunta retirada de favoritos.');return}
    if(action==='report'){frame(sheet('Reportar una pregunta','<form data-report="'+e(id)+'"><label>Describe el error<textarea name="detail" rows="4" required maxlength="600"></textarea></label><div class="ex-tools"><button class="ex-btn">Enviar reporte</button>'+btn('Cancelar','study',historyId,true).replace('<button','<button type="button"')+'</div></form>'));return}
  }
  function onClick(ev){const b=ev.target.closest('[data-ex]');if(b&&root.contains(b)){ev.preventDefault();dispatch(b.dataset.ex,b.dataset.id)}}
  function onChange(ev){const t=ev.target,d=t.dataset;
    if(d.course){const f=filters.custom;f.courses=t.checked?[...new Set([...f.courses,d.course])]:f.courses.filter(c=>c!==d.course);custom()}
    if(d.filter){filters.custom[d.filter]=t.value;custom()}if(d.hf){filters.history[d.hf]=t.value;history()}if(d.rf){filters.rank[d.rf]=t.value;rankings()}
  }
  function onSubmit(ev){const f=ev.target;if(!f.matches('[data-report]'))return;ev.preventDefault();const detail=new FormData(f).get('detail').trim();if(!detail)return;const d=db();(d.questionReports||=[]).push({questionId:f.dataset.report,studentId:me().id,detail,at:new Date().toISOString()});A().save(d);study(historyId);A().notify('Reporte registrado para revisión.')}
  function clearView(){stop();if(active)saveDraft();active=null;if(root){root.removeEventListener('click',onClick);root.removeEventListener('change',onChange);root.removeEventListener('submit',onSubmit)}}
  window.examView=(r,node)=>{clearView();root=node;route=r;inspectId=null;historyId=null;root.addEventListener('click',onClick);root.addEventListener('change',onChange);root.addEventListener('submit',onSubmit);
    const interrupted=saved();if(interrupted&&Date.now()>=interrupted.deadline){active=interrupted;finish(false);inspectId=null}
    const fn={exams:examList,custom,history,rankings,contests,results:renderResults,errors}[route];if(fn)fn();
  };
})();
