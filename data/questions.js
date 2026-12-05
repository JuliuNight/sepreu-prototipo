(() => {
  'use strict';
  // Material original de demostración; los años y modalidades son etiquetas de catálogo ficticias.
  const rows = [
    ['Álgebra','Potenciación','cálculo','Calcula 27 elevado a 2/3.',['3','6','9','18','81'],2,'La raíz cúbica de 27 es 3. Al elevarla al cuadrado se obtiene 9.'],
    ['Aritmética','Divisibilidad','cálculo','¿Cuántos múltiplos de 12 hay entre 100 y 200?',['7','8','9','10','11'],1,'Los múltiplos van de 108 = 12 × 9 a 192 = 12 × 16. Hay 16 − 9 + 1 = 8.'],
    ['Física','Movimiento uniforme','cálculo','Un móvil avanza a 6 m/s durante 25 segundos. ¿Qué distancia recorre?',['31 m','120 m','125 m','150 m','180 m'],3,'En movimiento uniforme d = v × t = 6 × 25 = 150 m.'],
    ['Lenguaje','Acentuación','conceptual','¿Qué palabra lleva tilde por hiato entre una vocal abierta y una cerrada tónica?',['Árbol','Canción','País','Rápido','Después'],2,'En pa-ís, la í tónica forma una sílaba separada de la vocal abierta a.'],
    ['Biología','Organelos','conceptual','¿Qué organelo se encarga de traducir la información del ARN mensajero en una cadena de aminoácidos?',['Lisosoma','Vacuola','Ribosoma','Peroxisoma','Aparato de Golgi'],2,'Los ribosomas leen los codones del ARN mensajero y participan en el ensamblaje de proteínas.'],
    ['Razonamiento Matemático','Sucesiones','cálculo','Una sucesión aritmética inicia con 4 y tiene diferencia 3. ¿Cuál es el octavo término?',['21','22','24','25','28'],3,'El octavo término es 4 + (8 − 1) × 3 = 25.'],
    ['Geometría','Triángulos','cálculo','En un triángulo, dos ángulos interiores miden 48° y 67°. ¿Cuánto mide el tercero?',['55°','60°','65°','70°','75°'],2,'Los ángulos interiores suman 180°. El tercero mide 180° − 48° − 67° = 65°.'],
    ['Economía','Costo de oportunidad','conceptual','Una estudiante puede asistir a una práctica o trabajar esa tarde por S/ 45. Si asiste a la práctica, ¿cuál es su costo de oportunidad monetario?',['El pasaje de ida','El costo del examen','S/ 45','El costo de su cuaderno','Cero'],2,'Renuncia a ganar S/ 45, valor monetario de la mejor alternativa descartada.'],
    ['Química','Cantidad de sustancia','cálculo','La masa molar del agua es 18 g/mol. ¿Cuántos moles hay en 54 g de agua?',['1 mol','2 mol','3 mol','4 mol','6 mol'],2,'El cociente masa/masa molar es 54/18 = 3 mol.'],
    ['Razonamiento Verbal','Inferencia','conceptual','«Al llegar, Inés cerró su paraguas empapado y dejó huellas húmedas». ¿Qué inferencia cuenta con mayor respaldo?',['Salió del desierto','Acababa de atravesar un lugar mojado','Vive lejos','Era de noche','Había perdido su abrigo'],1,'El paraguas empapado y las huellas húmedas respaldan que atravesó un lugar mojado.'],
    ['Trigonometría','Razones trigonométricas','cálculo','Respecto de un ángulo agudo, el cateto opuesto mide 5 y la hipotenusa 13. Calcula su seno.',['5/12','12/13','13/5','5/13','12/5'],3,'El seno es cateto opuesto dividido entre hipotenusa: 5/13.'],
    ['Historia del Perú','Sociedades andinas','conceptual','¿Qué sociedad prehispánica tuvo su principal centro político cerca de la actual Ayacucho?',['Chimú','Moche','Wari','Chancay','Caral'],2,'Wari desarrolló su centro político principal en la zona de Ayacucho.'],
    ['Álgebra','Ecuaciones','cálculo','Resuelve 3(x − 2) + 4 = 19.',['5','6','7','8','9'],2,'3x − 6 + 4 = 19, por tanto 3x = 21 y x = 7.'],
    ['Aritmética','Porcentajes','cálculo','Una mochila cuesta S/ 80. Se aplica un descuento del 15 %. ¿Cuál es su precio final?',['S/ 60','S/ 65','S/ 68','S/ 70','S/ 72'],2,'El descuento es 80 × 0,15 = 12. El precio final es S/ 68.'],
    ['Física','Inercia','conceptual','Un pasajero tiende a desplazarse hacia adelante cuando un bus frena. ¿Qué propiedad explica esta tendencia?',['Presión','Inercia','Densidad','Viscosidad','Elasticidad'],1,'Por inercia, el cuerpo tiende a conservar su estado de movimiento.'],
    ['Literatura','Recursos expresivos','conceptual','¿Qué recurso predomina en la expresión «el viento susurró mi nombre»?',['Hipérbaton','Hipérbole','Personificación','Elipsis','Aliteración'],2,'Se atribuye al viento la acción humana de susurrar un nombre.'],
    ['Anatomía y Fisiología','Circulación','conceptual','¿Qué cavidad cardíaca impulsa la sangre hacia la aorta?',['Aurícula derecha','Aurícula izquierda','Ventrículo derecho','Ventrículo izquierdo','Seno coronario'],3,'La sangre sale del ventrículo izquierdo hacia la aorta y continúa por la circulación sistémica.'],
    ['Formación Cívica','Participación','conceptual','¿Qué acción ejemplifica una deliberación ciudadana?',['Imponer una decisión sin escuchar','Comparar propuestas en una asamblea vecinal','Difundir un rumor','Anular todas las opiniones','Excluir a quienes discrepan'],1,'La deliberación implica intercambiar razones y examinar propuestas para tomar decisiones colectivas.'],
    ['Geografía y Ambiente','Escala','cálculo','Un mapa usa una escala de 1 : 50 000. ¿A qué distancia real equivalen 4 cm?',['200 m','500 m','1 km','2 km','20 km'],3,'4 × 50 000 cm = 200 000 cm, que equivalen a 2 km.'],
    ['Historia Universal','Revolución Industrial','conceptual','¿Qué cambio se asocia con la primera Revolución Industrial?',['Reemplazo de las fábricas por talleres domésticos','Mayor uso de máquinas de vapor en la producción','Abandono de la minería','Aparición de internet','Desaparición de la industria textil'],1,'Las máquinas de vapor impulsaron la mecanización y el sistema fabril.'],
    ['Actualidad','Lectura de fuentes','conceptual','Dos noticias discrepan sobre una cifra. ¿Qué acción permite contrastarla con mayor rigor?',['Escoger el titular más repetido','Contar las reacciones','Revisar la fuente primaria, fecha y metodología','Elegir la publicación más corta','Promediar ambas cifras'],2,'Examinar la fuente primaria y su método permite interpretar correctamente la cifra y su fecha.'],
    ['Razonamiento Matemático','Conteo','cálculo','Hay 3 polos diferentes y 4 pantalones diferentes. ¿Cuántos conjuntos de un polo y un pantalón se pueden formar?',['7','9','10','12','16'],3,'Por el principio multiplicativo hay 3 × 4 = 12 conjuntos.'],
    ['Química','Enlace químico','conceptual','¿Qué caracteriza a un enlace covalente?',['La transferencia completa de protones','La compartición de pares de electrones','La fusión de núcleos','La desaparición de neutrones','La formación exclusiva de metales'],1,'En un enlace covalente los átomos comparten pares de electrones.'],
    ['Lenguaje','Concordancia','conceptual','Elige la oración con concordancia correcta.',['Las alumna estudian.','El docentes explica.','Los mapas muestran el relieve.','Las montañas es alta.','La fuentes registran el hecho.'],2,'El sujeto plural «los mapas» concuerda con el verbo plural «muestran».'],
    ['Álgebra','Potenciación','cálculo','Si x ≠ 0, simplifica (x³)⁴ / x⁵.',['x²','x⁵','x⁷','x⁹','x¹²'],2,'Al elevar una potencia se multiplican exponentes. Al dividir, se restan: 3 × 4 − 5 = 7.'],
    ['Geometría','Áreas','cálculo','Un trapecio tiene bases de 7 cm y 13 cm, y altura de 4 cm. Calcula su área.',['20 cm²','26 cm²','36 cm²','40 cm²','80 cm²'],3,'El área es (7 + 13) × 4 / 2 = 40 cm².'],
    ['Biología','Ecología','conceptual','¿Qué organismo actúa como productor en una cadena alimentaria?',['Un cóndor','Un hongo descomponedor','Una planta de quinua','Un ratón','Una lombriz'],2,'La planta de quinua transforma energía luminosa en materia orgánica mediante la fotosíntesis.'],
    ['Aritmética','Fracciones','cálculo','Una estudiante ha leído 3/8 de un libro de 160 páginas. ¿Cuántas páginas le quedan?',['40','60','80','100','120'],3,'Ha leído 160 × 3/8 = 60 páginas. Le quedan 160 − 60 = 100.'],
    ['Física','Presión','cálculo','Una fuerza perpendicular de 60 N se reparte uniformemente sobre 0,2 m². ¿Cuál es la presión media?',['12 Pa','30 Pa','120 Pa','300 Pa','600 Pa'],3,'La presión media es fuerza/área = 60/0,2 = 300 Pa.'],
    ['Trigonometría','Ángulos notables','cálculo','Calcula 2 sen 30° + cos 60°.',['1/2','1','3/2','2','5/2'],2,'Como sen 30° = cos 60° = 1/2, se obtiene 2 × 1/2 + 1/2 = 3/2.']
  ];
  const modes=['Ordinario','CEPRE','Exonerados'];
  const questions=rows.map(([course,topic,type,prompt,options,answer,solution],i)=>({
    id:'Q'+String(i+1).padStart(3,'0'),university:'UNSCH · muestra SePreU',year:2024+i%3,modality:modes[i%3],process:(2024+i%3)+'-I',number:i+1,
    course,week:1+Math.floor(i/6)%4,topic,subtopic:topic,difficulty:['Básica','Intermedia','Intermedia'][i%3],type,prompt,figure:'',options,answer,solution,video:'',status:'Publicado',reviewer:'Equipo SePreU · demo',frequency:i%4+1
  }));
  const ids=ns=>ns.map(n=>questions[n-1].id);
  const stages=[[1,2,4,5,6],[7,8,9,10,11],[12,13,14,15,16],[17,18,19,20,21],[22,23,24,25,26]];
  function day(offset){const d=new Date(); d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10)}
  const exams=stages.map((ns,i)=>({id:'W'+(i+1),kind:'weekly',week:i+1,cycle:'2027-I',title:['Bases para comenzar','Relaciones y magnitudes','Lectura y análisis','Conecta tus conocimientos','Aplicación integrada'][i],questionIds:ids(ns),recoveryIds:ids([[25,28,24,27,22],[26,8,29,10,30],[12,25,28,15,24],[17,18,3,20,21],[22,23,24,25,26]][i]),published:true,allowRecovery:true,opens:day((i-3)*7-2),closes:day((i-3)*7+4),year:2026,modality:'Multimodal',process:'2027-I'}));
  modes.forEach((modality,i)=>exams.push({id:'H'+i,kind:'history',year:2024+i,modality,process:(2024+i)+'-I',cycle:'2027-I',week:0,title:modality+' '+(2024+i)+'-I',published:true,solved:true,questionIds:ids(Array.from({length:8+i},(_,j)=>1+i*8+j)),minutes:Math.ceil((8+i)*1.8)}));
  exams.push({id:'F1',kind:'final',week:0,cycle:'2027-I',title:'Concurso de apoyo · ensayo final',questionIds:ids([2,10,18,21,26]),published:true});
  function duration(qs,settings={}){return Math.ceil(qs.reduce((n,q)=>n+Math.round(100*(q.type==='cálculo'?(Number(settings.calculation)||2.4):(Number(settings.conceptual)||1.2))),0)/100)}
  function ranked(db,{week='',cycle='',career='',minimum=0,tie='correct'}={}){
    const grouped=new Map(),used=new Set();
    const entries=(db.attempts||[]).filter(a=>a.kind==='weekly'&&a.validation==='Válido').slice().sort((a,b)=>String(a.endedAt).localeCompare(String(b.endedAt)));
    for(const a of entries){
      const s=db.students.find(s=>s.id===a.studentId), key=[a.studentId,a.week,a.cycle].join('|');
      if(!s||used.has(key)||(week&&Number(a.week)!==Number(week))||(cycle&&a.cycle!==cycle)||(career&&s.career!==career))continue;
      used.add(key);
      const r=grouped.get(s.id)||{student:s,studentId:s.id,score:0,correct:0,weeks:0,seconds:0};
      r.score+=Number(a.score)||0; r.correct+=Number(a.correct)||0; r.seconds+=Number(a.seconds)||0;r.weeks++;grouped.set(s.id,r);
    }
    return [...grouped.values()].filter(r=>r.weeks>=minimum).sort((a,b)=>b.score-a.score||(tie==='time'?a.seconds-b.seconds:b.correct-a.correct)||b.weeks-a.weeks||String(a.studentId).localeCompare(String(b.studentId))).map((r,i)=>({...r,position:i+1}));
  }
  function qualifiers(db,general=30,perCareer=1,filters={}){
    const ranking=ranked(db,filters), list=new Map(), add=(r,via)=>{const entry=list.get(r.studentId)||{...r,via:[]};entry.via.push(via);list.set(r.studentId,entry)};
    ranking.slice(0,Math.max(0,general)).forEach(r=>add(r,'General'));
    for(const career of new Set(ranking.map(r=>r.student.career)))ranking.filter(r=>r.student.career===career).slice(0,Math.max(0,perCareer)).forEach(r=>add(r,'Carrera'));
    return [...list.values()];
  }
  window.SePreuExamData={questions,exams,duration,ranked,qualifiers};
})();
