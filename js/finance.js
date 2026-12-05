/* Finanzas y concursos. Todas las operaciones son demostraciones locales. */
(() => {
  'use strict';
  const plans=['Gratuito','Básico','Premium','Integral'];
  const basePrices=[0,10,15,20];
  const benefits=['Diagnóstico, muestra de lecciones y consulta de rankings','Lecciones, refuerzos y simulacros oficiales','Generador de simulacros personalizados','Exámenes históricos y biblioteca completa'];
  const members=['Julio César','Yordi','Elías'];
  const categories=['Ingreso por convenio','Otro ingreso','Material académico','Publicidad','Herramientas tecnológicas','Hosting y dominio','Operación','Administración','Aporte de integrante','Reembolso','Beneficio entregado'];
  const incomeTypes=['Ingreso por convenio','Otro ingreso','Aporte de integrante'];
  const defaults={basic:40,premium:15,integral:8,agreements:0,other:0,operating:160,admin:40,ads:60,refunds:40,fund:450,percentage:25,cost:150,general:30,perCareer:1};
  const defaultScholarship={id:'beca-sjb-demo',title:'Beca de preparación San Juan Bautista',institution:'Municipalidad de San Juan Bautista · ejemplo',district:'San Juan Bautista',requirements:'Acreditar residencia en el distrito y rendir la evaluación de selección.',evaluation:'Evaluación distrital simulada sobre 20 puntos',minScore:10,plan:1,months:3,budget:300,status:'Abierto',beneficiaries:[]};
  const sampleContest={id:'concurso-final-demo',title:'Apoyo para el derecho de admisión',description:'Evaluación final independiente y supervisada de los postulantes clasificados.',date:plusDays(14).slice(0,10),status:'Abierto',qualifiedIds:[],winners:[]};
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=v=>'S/ '+Number(v||0).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const today=()=>new Date().toISOString();
  function plusDays(days,from=new Date()){const d=new Date(from);d.setDate(d.getDate()+days);return d.toISOString()}
  const uuid=()=>globalThis.crypto?.randomUUID?.()||'id-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
  const pretty=s=>s?new Date(s.length===10?s+'T12:00:00':s).toLocaleDateString('es-PE'):'—';
  const getPrices=db=>db.planPrices||basePrices;
  const getCfg=db=>({...defaults,...db.awardBudget});
  const getRank=db=>({minimum:1,tie:'correct',general:30,perCareer:1,cycle:'',...db.rankConfig});
  const add=(x,y)=>Math.round((Number(x)+Number(y))*100)/100;
  const sum=(items,fn)=>items.reduce((n,r)=>add(n,fn(r)),0);
  const canFinance=()=>!window.SeAdmin||SeAdmin.hasRole('Administrador financiero');
  const sensitive=()=>window.SeAdmin?.canSensitive?.()??false;
  const name=s=>s?.alias||'Estudiante';
  const rank=(db,filter={})=>window.SePreuExamData?.ranked?.(db,{...getRank(db),...filter})||[];
  const qualify=(db,cfg=getRank(db))=>window.SePreuExamData?.qualifiers?.(db,cfg.general,cfg.perCareer,cfg)||[];
  const paidAwards=db=>sum((db.contests||[]).flatMap(c=>c.winners||[]),w=>w.amount);
  const getContest=(db,id)=>db.contests?.find(c=>c.id===id);
  function financialModel(config,prices,spent=0,factor=1){
    const n=(key)=>Math.max(0,Number(config[key])||0);
    const gross=add([1,2,3].reduce((t,i)=>t+Math.floor(n(['','basic','premium','integral'][i])*factor)*prices[i],0),n('agreements')+n('other'));
    const costs=add(n('operating')+n('admin')+n('ads'),n('refunds'));
    const surplus=add(gross,-costs);
    const contribution=Math.round(Math.max(0,surplus)*Math.min(n('percentage'),100))/100;
    const total=add(n('fund'),contribution);
    const available=Math.max(0,add(total,-spent));
    const places=n('cost')?Math.floor(available/n('cost')):0;
    return {gross,costs,surplus,contribution,total,available,places,left:add(available,-places*n('cost'))};
  }
  const option=(value,label,chosen)=>'<option value="'+esc(value)+'"'+(String(chosen)===String(value)?' selected':'')+'>'+esc(label)+'</option>';
  const options=(values,current)=>values.map(x=>Array.isArray(x)?option(x[0],x[1],current):option(x,x,current)).join('');
  const field=(label,key,control,wide=false)=>'<label class="fn-field'+(wide?' fn-wide':'')+'"><span>'+esc(label)+'</span>'+control+'</label>';
  const input=(label,key,value,type='text',attrs='',wide=false)=>field(label,key,'<input name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'>',wide);
  const select=(label,key,values,value,wide=false)=>field(label,key,'<select name="'+key+'">'+options(values,value)+'</select>',wide);
  const number=(label,key,value,max='',step='0.01',min=0)=>input(label,key,value,'number','required min="'+min+'" step="'+step+'" '+(max!==''?'max="'+max+'"':''));
  const btn=(text,action,extra='')=>'<button type="button" data-act="'+action+'" '+extra+'>'+esc(text)+'</button>';
  const submit=text=>'<div class="fn-wide"><button class="fn-primary" type="submit">'+esc(text)+'</button></div>';
  const head=(k,title,sub)=>'<header class="fn-head"><span class="fn-label">'+esc(k)+'</span><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></header>';
  const table=(headers,rows,empty='Aún no hay registros.')=>rows.length?'<div class="fn-scroll" role="region" aria-label="Tabla desplazable" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="fn-empty">'+esc(empty)+'</p>';
  const metric=(label,value,sub='')=>'<div class="fn-kpi"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong><small>'+esc(sub)+'</small></div>';
  const line=(k,v)=>'<div class="fn-line"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
  const formData=form=>Object.fromEntries(new FormData(form));
  const newForm=(id,content,button)=>'<form class="fn-form" data-form="'+id+'">'+content+submit(button)+'</form>';
  const actionStatus=(root,msg)=>{let spot=root.querySelector('.fn-status');if(spot)spot.textContent=msg;app.notify?.(msg)};
  function commit(db,action,detail){window.SeAdmin?.audit?.(db,action,detail);app.save(db)}
  function boot(db){
    let changed=false;
    if(!db.scholarships){db.scholarships=[structuredClone(defaultScholarship)];changed=true}
    if(!db.contests){db.contests=[structuredClone(sampleContest)];changed=true}
    if(!db.ledger){
      const t=today();
      db.ledger=[
        {id:'mov-1',date:t.slice(0,10),category:'Hosting y dominio',concept:'Dominio del aula · ejemplo',amount:48,member:'Julio César',advance:true,receipt:'DEMO-001'},
        {id:'mov-2',date:t.slice(0,10),category:'Material académico',concept:'Material de referencia · ejemplo',amount:35,member:'Yordi',advance:true,receipt:'DEMO-002'},
        {id:'mov-3',date:t.slice(0,10),category:'Publicidad',concept:'Difusión de convocatoria · ejemplo',amount:25,member:'Elías',advance:true,receipt:'DEMO-003'}
      ];changed=true
    }
    if(changed)app.save(db);
  }
  function outstanding(db,id){
    const expense=db.ledger.find(r=>r.id===id);
    if(!expense?.advance)return 0;
    return Math.max(0,add(expense.amount,-sum(db.ledger.filter(r=>r.expenseId===id),r=>r.amount)));
  }
  function report(name,headers,rows){
    if(window.SeAdmin?.csv)return SeAdmin.csv(name,headers,rows);
    const safe=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
    const url=URL.createObjectURL(new Blob(['\ufeff'+[headers,...rows].map(row=>row.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),300);
  }
  const objNums=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,Number(obj[k]||0)]));
  const memberField=()=>select('Quién realizó el pago','member',[['','Caja SePreU'],...members],'');
  function ledgerView(db){
    const rows=db.ledger.slice().reverse(), tx=db.transactions||[];
    const inCash=sum(rows.filter(r=>incomeTypes.includes(r.category)),r=>r.amount)+sum(tx.filter(r=>r.kind!=='Devolución'),r=>r.amount);
    const outCash=sum(rows.filter(r=>!incomeTypes.includes(r.category)&&!r.advance),r=>r.amount)+sum(tx.filter(r=>r.kind==='Devolución'),r=>Math.abs(r.amount))+paidAwards(db);
    return head('Administración · Tesorería','Finanzas internas','Movimientos de caja, aportes del equipo y saldos por reembolsar. Datos de demostración.')+
    '<div class="fn-kpis">'+metric('Entradas de caja',money(inCash),'Incluye cobros simulados')+metric('Salidas de caja',money(outCash),'Incluye reembolsos y premios')+metric('Saldo de caja',money(inCash-outCash),'Entradas menos salidas')+'</div>'+
    '<div class="fn-grid"><section class="fn-box"><h2>Registrar movimiento</h2>'+newForm('movement',select('Categoría','category',categories.filter(c=>!['Reembolso','Beneficio entregado'].includes(c)),'Operación')+input('Fecha','date',today().slice(0,10),'date','required')+input('Concepto','concept','','text','required maxlength="140"',true)+number('Importe (S/)','amount','', '', '0.01',0.01)+memberField()+input('Comprobante o referencia','receipt','','text','maxlength="120"',true),'Registrar movimiento')+'</section><section class="fn-box"><h2>Reembolsos por integrante</h2><p>Los gastos pagados por un integrante generan un saldo a su favor.</p>'+
    members.map(m=>line(m,money(sum(rows.filter(r=>r.member===m&&r.advance),r=>outstanding(db,r.id))))).join('')+
    newForm('refundExpense',select('Gasto pendiente','expenseId',rows.filter(r=>outstanding(db,r.id)>0).map(r=>[r.id,r.member+' · '+r.concept+' · '+money(outstanding(db,r.id))]),'',true)+number('Importe a reembolsar (S/)','amount','','','0.01',0.01),'Registrar reembolso')+'</section></div>'+
    '<section class="fn-box"><h2>Historial financiero</h2><div class="fn-actions">'+btn('Exportar movimientos','ledgerCsv')+'<a class="fn-link" href="#awards">Fondo de premios</a></div>'+table(['Fecha','Concepto','Categoría','Responsable','Importe','Pendiente','Comprobante'],ledgerRows(db).map(r=>r.map(esc)))+'</section>';
  }
  function ledgerRows(db){
    const a=db.ledger.map(r=>[r.date,r.concept,r.category,r.member||'Caja SePreU',money(r.amount),r.advance?money(outstanding(db,r.id)):'—',r.receipt||'—']);
    (db.transactions||[]).forEach(t=>a.push([String(t.date||'').slice(0,10),plans[t.plan]||'Suscripción',t.kind,t.method||'Demo',money(t.amount),'—','—']));
    (db.contests||[]).forEach(c=>(c.winners||[]).forEach(w=>a.push([w.date.slice(0,10),c.title,'Beneficio entregado','Fondo de concursos',money(w.amount),'—','—'])));
    return a.sort((x,y)=>String(y[0]).localeCompare(String(x[0])));
  }
  const budgetFields=[
    ['basic','Suscriptores básicos',1],['premium','Suscriptores premium',1],['integral','Suscriptores integrales',1],
    ['agreements','Convenios (S/)'],['other','Otros ingresos (S/)'],['operating','Costos operativos (S/)'],['admin','Administración (S/)'],['ads','Publicidad (S/)'],['refunds','Reembolsos pendientes (S/)'],['fund','Fondo disponible confirmado (S/)'],['percentage','Excedente para premios (%)'],['cost','Inscripción por beneficiario (S/)'],['perCareer','Cupos por carrera',1],['general','Cupos generales',1]
  ];
  function budgetView(db){
    const cfg=getCfg(db);
    return head('Administración · Concursos','Presupuesto de premios','Explora escenarios mensuales y comprueba cuántas inscripciones permite financiar el fondo.')+
    '<div class="fn-grid"><section class="fn-box"><h2>Supuestos del escenario</h2><div class="fn-actions">'+(canFinance()?btn('Usar suscriptores activos','loadCounts'):'')+'</div><form class="fn-form" data-form="budget"><fieldset class="fn-wide fn-form" style="border:0;padding:0;margin:0" '+(canFinance()?'':'disabled')+'>'+budgetFields.map(([k,l,int])=>number(l,k,cfg[k],k==='percentage'?100:'',int?'1':'0.01',k==='cost'?0.01:0)).join('')+'</fieldset>'+(canFinance()?submit('Guardar escenario'):'')+'</form></section><div id="fn-estimate" aria-live="polite"></div></div>';
  }
  function updateEstimate(root,db){
    const form=root.querySelector('[data-form=budget]');if(!form)return;
    const cfg={...getCfg(db),...Object.fromEntries([...form.elements].filter(e=>e.name).map(e=>[e.name,Math.max(0,Number(e.value)||0)]))};
    const spent=paidAwards(db), model=financialModel(cfg,getPrices(db),spent), forecasts=[.75,1,1.25].map(v=>financialModel(cfg,getPrices(db),spent,v));
    const participants=qualify(db,{...getRank(db),general:cfg.general,perCareer:cfg.perCareer}).length;
    root.querySelector('#fn-estimate').innerHTML='<section class="fn-dark"><small>Fondo proyectado después de beneficios entregados</small><strong class="fn-number">'+money(model.available)+'</strong><p>'+model.places+' inscripciones de '+money(cfg.cost)+' · remanente '+money(model.left)+'</p></section><section class="fn-box"><h2>Distribución mensual</h2>'+
    line('Ingreso mensual bruto',money(model.gross))+line('Egresos',money(model.costs))+line('Excedente',money(model.surplus))+line('Aporte mensual al fondo',money(model.contribution))+line('Fondo total acumulado',money(model.total))+line('Fondo confirmado para entregas',money(Math.max(0,add(cfg.fund,-spent))))+line('Beneficios entregados',money(spent))+line('Clasificados únicos',participants)+'</section><section class="fn-box"><h2>Escenarios de financiamiento</h2><p>Variación de suscriptores de −25 %, 0 % y +25 %. Cada barra muestra el fondo disponible.</p>'+
    forecasts.map((m,i)=>'<div class="fn-chartrow"><div><span>'+['Conservador','Intermedio','Optimista'][i]+'</span><strong>'+money(m.available)+'</strong></div><i><b style="width:'+(100*m.available/Math.max(1,...forecasts.map(f=>f.available)))+'%"></b></i></div>').join('')+'</section>';
  }
  function rankFilters(db,state){
    const tries=(db.attempts||[]).filter(a=>a.kind==='weekly');
    const unique=(key,from)=>[...new Set(from.map(s=>s[key]).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'es',{numeric:true}));
    return '<form class="fn-form" data-form="rankFilter">'+select('Ciclo','cycle',[['','Todos'],...unique('cycle',tries)],state.cycle)+select('Semana','week',[['','Acumulado'],...unique('week',tries).map(w=>[w,'Semana '+w])],state.week)+select('Escuela profesional','career',[['','Ranking general'],...unique('career',db.students)],state.career)+submit('Aplicar filtros')+'</form>';
  }
  function rankingView(db,state){
    const cfg=getRank(db), people=rank(db,{cycle:state.cycle||cfg.cycle,week:state.week,career:state.career});
    const pending=(db.attempts||[]).filter(a=>a.kind==='weekly'&&a.validation==='Pendiente de revisión');
    const ids=new Set(), duplicates=[];
    (db.attempts||[]).filter(a=>a.kind==='weekly'&&a.validation==='Válido').forEach(a=>{const id=JSON.stringify([a.studentId,a.cycle,a.week]);if(ids.has(id))duplicates.push(a);ids.add(id)});
    return head('Administración · Resultados','Ranking competitivo','Los simulacros semanales válidos alimentan el acumulado y la clasificación por carrera.')+
    '<div class="fn-kpis">'+metric('Estudiantes en vista',people.length)+metric('Intentos por revisar',pending.length)+metric('Duplicidades oficiales',duplicates.length)+'</div>'+
    '<section class="fn-box"><h2>Tabla de posiciones</h2>'+rankFilters(db,state)+'<div class="fn-actions">'+btn('Exportar ranking','rankCsv')+'</div>'+
    table(['Puesto','Alias',...(sensitive()?['Identidad autorizada']:[]),'Carrera','Semanas','Puntaje'],people.map(p=>[p.position,esc(name(p.student)),...(sensitive()?[esc([p.student.name,p.student.surname].filter(Boolean).join(' '))]:[]),esc(p.student.career),p.weeks,Number(p.score).toFixed(2)]),'Ningún intento válido coincide con los criterios.')+'</section>'+
    '<div class="fn-grid"><section class="fn-box"><h2>Reglas competitivas</h2>'+newForm('rankConfig',number('Participación mínima (semanas)','minimum',cfg.minimum,52,1,1)+select('Primer desempate','tie',[['correct','Más respuestas correctas'],['time','Menor tiempo total']],cfg.tie)+number('Primeros del ranking general','general',cfg.general,10000,1)+number('Primeros por escuela','perCareer',cfg.perCareer,10000,1)+select('Ciclo de clasificación','cycle',[['','Todos'],...[...new Set((db.attempts||[]).map(a=>a.cycle).filter(Boolean))]],cfg.cycle,true),'Guardar criterios')+'</section><section class="fn-box"><h2>Control de intentos</h2>'+
    table(['Alias','Semana','Señal'],[...pending.map(a=>[esc(name(db.students.find(s=>s.id===a.studentId))),esc(a.week),'Pendiente de revisión']),...duplicates.map(a=>[esc(name(db.students.find(s=>s.id===a.studentId))),esc(a.week),'Registro semanal duplicado'])],'Sin incidencias pendientes.')+'<div class="fn-actions"><a href="#contests" class="fn-link">Ver selección de clasificados</a></div></section></div>';
  }
  function contestsView(db,state){
    const c=getContest(db,state.contest)||db.contests[0], cfg=getRank(db), people=qualify(db,cfg), spent=paidAwards(db);
    const confirmedCash=Math.max(0,add(getCfg(db).fund,-spent));
    const shortlist=c?.qualifiedIds||[], winners=c?.winners||[], status=['Borrador','Abierto','Cerrado','Publicado'];
    const events=db.contests.map(c=>[esc(c.title),pretty(c.date),esc(c.status),String((c.qualifiedIds||[]).length),btn('Gestionar','openContest','data-id="'+esc(c.id)+'" class="fn-inline"')]);
    const finals=(db.attempts||[]).filter(a=>a.kind==='final'&&a.validation==='Válido'&&(a.contestId===c?.id||(!a.contestId&&db.contests.length===1)));
    const selected=c?db.students.filter(s=>shortlist.includes(s.id)):[];
    const candidateOptions=selected.filter(s=>!winners.some(w=>w.studentId===s.id)).map(s=>[s.id,name(s)]);
    return head('Administración · Concursos','Convocatorias y clasificados','La preselección da acceso a una evaluación final independiente. Cada beneficio requiere validación y fondos disponibles.')+
    '<section class="fn-box"><h2>Convocatorias de demostración</h2>'+table(['Convocatoria','Fecha','Estado','Clasificados','Acción'],events)+
    '<details><summary>Nueva convocatoria</summary>'+newForm('newContest',input('Nombre','title','','text','required maxlength="110"',true)+input('Fecha','date',plusDays(14).slice(0,10),'date','required')+select('Estado','status',status,'Borrador')+input('Descripción y requisitos','description','','text','required maxlength="400"',true),'Crear convocatoria')+'</details></section>'+
    (c?'<section class="fn-box"><span class="fn-label">Selección actual</span><h2>'+esc(c.title)+'</h2><p>'+esc(c.description)+'</p>'+newForm('contestStatus',select('Estado de convocatoria','status',status,c.status)+input('Fecha de evaluación','date',c.date,'date','required'),'Actualizar convocatoria')+
    '<h3 style="margin-top:20px">Preselección automática</h3><p>'+esc(cfg.general)+' cupos generales y '+esc(cfg.perCareer)+' por escuela · '+esc(people.length)+' personas sin duplicados.</p><div class="fn-actions">'+btn('Confirmar lista de clasificados','shortlist','class="fn-primary"')+btn('Exportar lista confirmada','contestCsv')+'</div>'+
    table(['Alias','Carrera',...(sensitive()?['Identidad autorizada']:[]),'Clasificación'],selected.map(s=>[esc(name(s)),esc(s.career),...(sensitive()?[esc([s.name,s.surname].filter(Boolean).join(' '))]:[]),'Clasificado']),'La lista se publicará al confirmar los clasificados.')+'</section>'+
    '<div class="fn-grid"><section class="fn-box"><h2>Validar evaluación y asignar beneficio</h2><p>Registra la nota del acta supervisada y una referencia de verificación. Fondo confirmado '+money(confirmedCash)+'.</p>'+
    (candidateOptions.length?newForm('award',select('Clasificado','studentId',candidateOptions,'',true)+number('Nota del acta (0–20)','score','',20,'0.01')+number('Beneficio (S/)','amount',Math.min(getCfg(db).cost,confirmedCash),confirmedCash,'0.01',0.01)+input('Referencia del acta supervisada','evidence','','text','required maxlength="100"',true),'Validar y registrar entrega'):'<p class="fn-empty">Se requiere un clasificado sin beneficio asignado.</p>')+
    (finals.length?table(['Evaluación final','Nota en plataforma'],finals.filter(a=>shortlist.includes(a.studentId)).map(a=>[esc(name(db.students.find(s=>s.id===a.studentId))),esc(a.score)])):'')+'</section><section class="fn-box"><h2>Beneficios entregados</h2>'+
    table(['Ganador','Nota','Beneficio','Acta'],winners.map(w=>[esc(name(db.students.find(s=>s.id===w.studentId))),esc(w.score),money(w.amount),esc(w.evidence)]),'Aún no se han entregado beneficios.')+'</section></div>':'');
  }
  const active=s=>!!s.plan&&(!s.expires||new Date(s.expires).getTime()>Date.now());
  function scholarshipsView(db,state){
    const list=db.scholarships||[],sch=list.find(x=>x.id===state.scholarship)||list[0];
    const fields=(s={})=>input('Convocatoria','title',s.title,'text','required maxlength="110"',true)+input('Institución','institution',s.institution,'text','required maxlength="100"')+input('Distrito o ámbito','district',s.district,'text','required maxlength="90"')+input('Requisitos','requirements',s.requirements,'text','required maxlength="300"',true)+input('Evaluación','evaluation',s.evaluation,'text','required maxlength="160"',true)+number('Nota mínima (0–20)','minScore',s.minScore??10,20,'0.01')+select('Acceso gratuito','plan',plans.slice(1).map((v,i)=>[i+1,v]),s.plan||1)+number('Duración (meses)','months',s.months||3,36,1,1)+number('Presupuesto total (S/)','budget',s.budget??300)+select('Estado','status',['Borrador','Abierto','Cerrado'],s.status||'Borrador');
    const recipients=sch?.beneficiaries||[], spent=sum(recipients,r=>r.cost);
    return head('Administración · Impacto educativo','Becas y convenios','Convocatorias de ejemplo para explorar alianzas y seguimiento de beneficiarios.')+
    '<section class="fn-box"><h2>Programas de acceso</h2>'+table(['Convocatoria','Ámbito','Estado','Acción'],list.map(s=>[esc(s.title),esc(s.district),esc(s.status),btn('Gestionar','openScholarship','class="fn-inline" data-id="'+esc(s.id)+'"')]))+
    '<details><summary>Crear programa</summary>'+newForm('newScholarship',fields(),'Crear convocatoria de becas')+'</details></section>'+
    (sch?'<section class="fn-box"><span class="fn-label">Convenio de demostración</span><h2>'+esc(sch.title)+'</h2><p>'+esc(sch.institution)+' · '+esc(sch.district)+'</p><div class="fn-kpis" style="margin-top:16px">'+metric('Beneficiarios',recipients.length)+metric('Acceso',plans[sch.plan],sch.months+' meses')+metric('Disponible',money(sch.budget-spent),'Presupuesto menos becas otorgadas')+'</div><p>'+esc(sch.requirements)+' '+esc(sch.evaluation)+'. Nota mínima '+esc(sch.minScore)+'/20.</p><details><summary>Editar condiciones</summary>'+newForm('editScholarship',fields(sch),'Guardar condiciones')+'</details></section>'+
    '<div class="fn-grid"><section class="fn-box"><h2>Otorgar beca</h2>'+newForm('grantScholarship',select('Postulante','studentId',db.students.filter(s=>!recipients.some(b=>b.studentId===s.id)).map(s=>[s.id,name(s)+' · '+s.career]),'',true)+number('Nota obtenida','score','',20,'0.01')+input('Distrito verificado','district','','text','required maxlength="90"')+input('Referencia de evaluación','reference','','text','required maxlength="100"',true),'Otorgar acceso gratuito')+'</section><section class="fn-box"><h2>Seguimiento académico</h2><div class="fn-actions">'+btn('Exportar resultados','scholarCsv')+'</div>'+
    table(['Beneficiario','Nota','Fin de acceso','Evaluaciones'],recipients.map(b=>[esc(name(db.students.find(s=>s.id===b.studentId))),esc(b.score),pretty(b.expires),String((db.attempts||[]).filter(a=>a.studentId===b.studentId).length)]),'Aún no se han adjudicado becas.')+'</section></div>':'');
  }
  function subscriptionsView(db,state){
    const prices=getPrices(db), desc=db.planBenefits||benefits;
    const matches=db.students.filter(s=>(name(s)+' '+s.career).toLowerCase().includes((state.search||'').toLowerCase()));
    const selected=db.students.find(s=>s.id===state.student)||matches[0];
    return head('Administración · Acceso','Suscripciones','Gestiona accesos, vencimientos y movimientos de pago simulados.')+
    '<div class="fn-kpis">'+plans.map((p,i)=>metric(p,money(prices[i]),db.students.filter(s=>(active(s)?Number(s.plan):0)===i).length+' usuarios con acceso')).join('')+'</div>'+
    '<section class="fn-box"><h2>Planes y beneficios</h2>'+plans.map((p,i)=>'<details><summary>'+p+' · '+money(prices[i])+'</summary>'+newForm('planEdit','<input type="hidden" name="index" value="'+i+'">'+(i?number('Precio mensual (S/)','price',prices[i]):'<input type="hidden" name="price" value="0">')+input('Descripción de beneficios','description',desc[i]||benefits[i],'text','required maxlength="300"',true),'Guardar plan')+'</details>').join('')+'</section>'+
    '<section class="fn-box"><h2>Cuentas</h2>'+newForm('subSearch',input('Buscar por alias o carrera','search',state.search||'','search','','fn-wide'),'Buscar')+
    table(['Alias','Plan registrado','Acceso','Vencimiento','Acción'],matches.map(s=>[esc(name(s)),plans[s.plan]||plans[0],s.plan?(active(s)?'Activo':'Vencido'):'Gratuito',pretty(s.expires),btn('Gestionar','openSub','class="fn-inline" data-id="'+esc(s.id)+'"')]))+'</section>'+
    (selected?'<div class="fn-grid"><section class="fn-box"><h2>Gestionar a '+esc(name(selected))+'</h2>'+newForm('subscription',select('Operación','kind',['Activación','Renovación','Beca'],'Activación')+select('Plan','plan',plans.slice(1).map((v,i)=>[i+1,v]),selected.plan||1)+number('Meses de acceso','months',1,36,1,1)+number('Descuento (%)','discount',0,100,'0.01')+select('Medio de cobro','method',['Yape','Plin','Transferencia','Demo'],'Yape')+input('Referencia simulada','reference','','text','maxlength="100"'),'Aplicar operación')+'</section><section class="fn-box"><h2>Historial de la cuenta</h2>'+
    table(['Fecha','Operación','Importe','Medio','Acción'],(db.transactions||[]).filter(t=>t.studentId===selected.id).slice().reverse().map(t=>[pretty(t.date),esc(t.kind),money(t.amount),esc(t.method),t.kind!=='Devolución'&&t.amount>0&&!t.refunded?btn('Devolver','returnSub','data-id="'+esc(t.id)+'" class="fn-inline"'):'—']),'Sin movimientos de suscripción.')+'</section></div>':'');
  }
  const screens={finance:ledgerView,awards:budgetView,rankings:rankingView,contests:contestsView,scholarships:scholarshipsView,subscriptions:subscriptionsView};
  function applySubscription(db,student,values){
    const plan=Number(values.plan),months=Number(values.months),discount=Number(values.discount)||0;
    if(!student||!plans[plan]||plan===0||!Number.isInteger(months)||months<1||months>36||discount<0||discount>100)throw Error('Revisa el plan, la duración y el descuento.');
    if(values.kind==='Renovación'&&Number(student.plan)!==plan)throw Error('Selecciona el plan actual para renovarlo; para cambiar de plan, elige Activación.');
    const prior={previousPlan:student.plan,previousExpires:student.expires||''};
    const since=values.kind==='Renovación'&&active(student)?new Date(student.expires||today()):new Date();
    const date=new Date(since),day=date.getDate();date.setDate(1);date.setMonth(date.getMonth()+months);
    const lastDay=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();date.setDate(Math.min(day,lastDay));
    const expires=date.toISOString();
    student.plan=plan;student.expires=expires;
    const tx={id:uuid(),studentId:student.id,plan,months,discount:values.kind==='Beca'?100:discount,amount:values.kind==='Beca'?0:Math.round(getPrices(db)[plan]*months*(100-discount))/100,date:today(),expires,kind:values.kind,method:values.kind==='Beca'?'Beca':values.method,reference:values.reference||'',...prior};
    (db.transactions??=[]).push(tx);return tx;
  }
  function normalized(s){return String(s||'').trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
  const numCheck=(value,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(Number(value))&&Number(value)>=min&&Number(value)<=max;
  function render(route,root,state={}){
    if(!screens[route])return;
    const db=app.db();boot(db);
    root.innerHTML='<div class="fn">'+screens[route](db,state)+'<p class="fn-status" role="status" aria-live="polite"></p></div>';
    if(route==='awards')updateEstimate(root,db);
    const container=root.querySelector('.fn');
    const fresh=()=>app.db();
    const redraw=(message)=>{render(route,root,state);if(message)actionStatus(root,message)};
    function selectedContest(d){return getContest(d,state.contest)||d.contests[0]}
    function selectedScholarship(d){return d.scholarships.find(s=>s.id===state.scholarship)||d.scholarships[0]}
    function selectedStudent(d){return d.students.find(s=>s.id===state.student)||d.students.find(s=>(name(s)+' '+s.career).toLowerCase().includes((state.search||'').toLowerCase()))}
    const save=(d,action,detail)=>{commit(d,action,detail);redraw(action)};
    container.addEventListener('input',ev=>{if(ev.target.closest('[data-form=budget]'))updateEstimate(root,fresh())});
    container.addEventListener('submit',ev=>{
      const f=ev.target.closest('form[data-form]');if(!f)return;ev.preventDefault();ev.stopPropagation();
      if(!f.reportValidity())return;
      const v=formData(f),d=fresh(),sch=selectedScholarship(d),c=selectedContest(d);
      try{
        switch(f.dataset.form){
          case 'budget':{
            if(!canFinance())throw Error('Este rol tiene acceso de consulta.');
            const cfg=objNums(v,Object.keys(defaults)),model=financialModel(cfg,getPrices(d),paidAwards(d));
            if(cfg.fund<paidAwards(d))throw Error('El escenario debe respaldar los beneficios ya entregados.');
            d.awardBudget=cfg;d.rankConfig={...getRank(d),general:cfg.general,perCareer:cfg.perCareer};
            return save(d,'Escenario financiero guardado','Fondo disponible '+money(model.available));
          }
          case 'rankFilter':Object.assign(state,v);return redraw();
          case 'rankConfig':{
            const vals=objNums(v,['minimum','general','perCareer']);
            d.rankConfig={...getRank(d),...vals,tie:v.tie,cycle:v.cycle};d.awardBudget={...getCfg(d),general:vals.general,perCareer:vals.perCareer};
            return save(d,'Reglas de clasificación actualizadas',v.tie+' · '+vals.minimum+' semanas');
          }
          case 'movement':{
            const amount=Number(v.amount), isExpense=!incomeTypes.includes(v.category);
            if(!v.concept.trim()||!numCheck(amount,0.01))throw Error('Ingresa un concepto y un importe válido.');
            if(v.category==='Aporte de integrante'&&!v.member)throw Error('Selecciona al integrante que realizó el aporte.');
            d.ledger.push({...v,id:uuid(),amount,advance:isExpense&&!!v.member});
            return save(d,'Movimiento registrado',v.category+' · '+money(amount));
          }
          case 'refundExpense':{
            const expense=d.ledger.find(r=>r.id===v.expenseId),amount=Number(v.amount);
            if(!expense||!numCheck(amount,0.01,outstanding(d,expense.id)))throw Error('El importe debe estar dentro del saldo pendiente del gasto seleccionado.');
            d.ledger.push({id:uuid(),date:today().slice(0,10),category:'Reembolso',concept:'Reembolso de '+expense.concept,member:expense.member,expenseId:expense.id,amount,receipt:''});
            return save(d,'Reembolso registrado',expense.member+' · '+money(amount));
          }
          case 'newContest':{
            const record={...v,id:uuid(),qualifiedIds:[],winners:[]};d.contests.push(record);state.contest=record.id;
            return save(d,'Convocatoria creada',v.title);
          }
          case 'contestStatus':Object.assign(c,{status:v.status,date:v.date});return save(d,'Convocatoria actualizada',c.title);
          case 'award':{
            if(!c||!['Abierto','Publicado'].includes(c.status))throw Error('Abre o publica la convocatoria para registrar la entrega.');
            const amount=Number(v.amount),score=Number(v.score),allowed=c.qualifiedIds?.includes(v.studentId),duplicate=c.winners?.some(w=>w.studentId===v.studentId);
            const available=Math.max(0,add(getCfg(d).fund,-paidAwards(d)));
            if(!allowed||duplicate||!v.evidence.trim()||!numCheck(amount,.01,available)||!numCheck(score,0,20))throw Error('Verifica el acta, el clasificado y el saldo disponible antes de continuar.');
            (c.winners??=[]).push({...v,score,amount,date:today()});return save(d,'Beneficio registrado',c.title+' · '+money(amount));
          }
          case 'newScholarship':
          case 'editScholarship':{
            const values={...v,...objNums(v,['minScore','plan','months','budget'])};let record;
            if(f.dataset.form==='editScholarship'){
              if(values.budget<sum(sch.beneficiaries||[],r=>r.cost))throw Error('El presupuesto debe cubrir las becas ya otorgadas.');
              Object.assign(sch,values);record=sch;
            }else{record={...values,id:uuid(),beneficiaries:[]};d.scholarships.push(record)}
            state.scholarship=record.id;return save(d,'Programa de becas guardado',record.title);
          }
          case 'grantScholarship':{
            const s=d.students.find(x=>x.id===v.studentId),cost=Math.round(getPrices(d)[sch.plan]*sch.months*100)/100;
            if(sch.status!=='Abierto'||!s||sch.beneficiaries.some(b=>b.studentId===s.id))throw Error('Se necesita una convocatoria abierta y un postulante sin esta beca.');
            if(!numCheck(v.score,sch.minScore,20)||normalized(v.district)!==normalized(sch.district)||!v.reference.trim())throw Error('Verifica la nota mínima, el ámbito y la referencia de evaluación.');
            if(add(sch.budget,-sum(sch.beneficiaries,b=>b.cost))<cost)throw Error('El presupuesto disponible es insuficiente para financiar esta beca.');
            if(active(s)&&Number(s.plan)>Number(sch.plan))throw Error('Este postulante ya dispone de un plan de mayor alcance. Ajusta el acceso del programa.');
            const t=applySubscription(d,s,{kind:'Beca',plan:sch.plan,months:sch.months,reference:v.reference});
            sch.beneficiaries.push({studentId:s.id,score:Number(v.score),cost,date:today(),expires:t.expires,reference:v.reference});
            return save(d,'Acceso de beca otorgado',sch.title+' · '+name(s));
          }
          case 'planEdit':{
            const i=Number(v.index);if(!plans[i]||!numCheck(v.price)||!v.description.trim())throw Error('Completa el precio y los beneficios del plan.');
            d.planPrices=[...getPrices(d)];d.planBenefits=[...(d.planBenefits||benefits)];d.planPrices[i]=i?Number(v.price):0;d.planBenefits[i]=v.description.trim();
            return save(d,'Plan actualizado',plans[i]+' · '+money(d.planPrices[i]));
          }
          case 'subSearch':state.search=v.search.trim();delete state.student;return redraw();
          case 'subscription':{const s=selectedStudent(d);const t=applySubscription(d,s,v);return save(d,'Suscripción actualizada',name(s)+' · '+t.kind+' · '+money(t.amount))}
        }
      }catch(error){actionStatus(root,error.message)}
    });
    container.addEventListener('click',ev=>{
      const button=ev.target.closest('button[data-act]');if(!button)return;ev.stopPropagation();const d=fresh(),c=selectedContest(d),sch=selectedScholarship(d);
      try{
        switch(button.dataset.act){
          case 'loadCounts':{
            if(!canFinance())return;
            const f=root.querySelector('[data-form=budget]');
            ['basic','premium','integral'].forEach((key,i)=>f.elements[key].value=d.students.filter(s=>active(s)&&Number(s.plan)===i+1).length);
            updateEstimate(root,d);return;
          }
          case 'rankCsv':{
            const people=rank(d,{cycle:state.cycle||getRank(d).cycle,week:state.week,career:state.career});
            return report('SePreU_ranking.csv',['Posición','Alias','Escuela','Semanas','Puntaje'],people.map(p=>[p.position,name(p.student),p.student.career,p.weeks,p.score]));
          }
          case 'ledgerCsv':return report('SePreU_movimientos.csv',['Fecha','Concepto','Categoría','Responsable','Importe','Pendiente','Comprobante'],ledgerRows(d));
          case 'openContest':state.contest=button.dataset.id;return redraw();
          case 'openScholarship':state.scholarship=button.dataset.id;return redraw();
          case 'openSub':state.student=button.dataset.id;return redraw();
          case 'contestCsv':return report('SePreU_clasificados.csv',['Alias','Carrera',...(sensitive()?['Nombres','Apellidos']:[])],d.students.filter(s=>c.qualifiedIds?.includes(s.id)).map(s=>[name(s),s.career,...(sensitive()?[s.name,s.surname]:[])]));
          case 'scholarCsv':return report('SePreU_beneficiarios.csv',['Alias','Nota','Costo','Inicio','Vencimiento','Evaluaciones'],sch.beneficiaries.map(b=>[name(d.students.find(s=>s.id===b.studentId)),b.score,b.cost,b.date,b.expires,(d.attempts||[]).filter(a=>a.studentId===b.studentId).length]));
          case 'shortlist':{
            if(c.status==='Cerrado')throw Error('La convocatoria está cerrada.');
            const selected=qualify(d).map(r=>r.studentId);
            // Mantener el historial de quienes ya recibieron un beneficio.
            c.qualifiedIds=[...new Set([...selected,...(c.winners||[]).map(w=>w.studentId)])];c.selectedAt=today();
            return save(d,'Clasificados confirmados',c.title+' · '+c.qualifiedIds.length+' participantes únicos');
          }
          case 'returnSub':{
            const list=d.transactions||[],t=list.find(x=>x.id===button.dataset.id),s=d.students.find(x=>x.id===t?.studentId);
            if(!t||!s||t.refunded||t.kind==='Devolución'||!(t.amount>0))throw Error('La operación ya no admite devolución.');
            const account=list.filter(x=>x.studentId===s.id&&x.kind!=='Devolución'&&!x.refunded);
            const latest=account.at(-1),next=account[account.indexOf(t)+1];
            if(next){next.previousPlan=t.previousPlan;next.previousExpires=t.previousExpires}
            t.refunded=true;t.refundedAt=today();
            if(latest.id===t.id&&Number(s.plan)===Number(t.plan)){
              s.plan=Number(t.previousPlan)||0;s.expires=t.previousExpires||'';
            }
            list.push({id:uuid(),date:today(),kind:'Devolución',method:t.method,amount:-Math.abs(t.amount),plan:t.plan,studentId:s.id,sourceId:t.id});
            return save(d,'Devolución simulada registrada',name(s)+' · '+money(t.amount));
          }
        }
      }catch(error){actionStatus(root,error.message)}
    });
  }
  window.financeView=render;
  window.SePreuFinance={financialModel,summary:db=>financialModel(getCfg(db),getPrices(db),paidAwards(db)),applySubscription};
})();
