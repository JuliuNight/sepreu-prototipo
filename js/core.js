(() => {
  'use strict';
  const key='sepreu.campus.v1', user='sepreu.profile';
  const iso=(days)=>new Date(Date.now()+days*86400000).toISOString();
  function seed(){
    const names=[['Valeria','Quispe','Killa','Ingeniería de Sistemas'],['Gabriel','Rojas','Inti','Medicina Humana'],['Amelia','Soto','Luna','Derecho'],['Luis','Vega','Wayra','Ingeniería Civil'],['Elena','Prado','Sumaq','Ingeniería de Sistemas'],['Mateo','Ramos','Apu','Educación Física'],['Lucía','Pérez','Chaska','Enfermería'],['David','Torres','Yaku','Derecho']];
    const students=names.map(([name,surname,alias,career],i)=>({id:'demo-'+i,name,surname,alias,career,modality:['Ordinario','CEPRE','Exonerados'][i%3],cycle:'2027-I',dni:'0000000'+i,email:'demo'+i+'@example.test',status:'Activo',publicName:false,plan:[3,2,1,1,0,2,1,0][i],expires:iso(30),createdAt:iso(-25+i),avatarColor:['#F498AE','#75C9BC','#AF9BE0','#F8BC82'][i%4],avatarAccessory:i%2?'Clásico':'Birrete',avatarGlasses:'Redondos',completedLessons:[],learning:{}}));
    const {questions,exams}=window.SePreuExamData,attempts=[];
    students.filter(s=>s.plan).forEach((s,i)=>{
      for(const week of (i===0?[4]:[1,2,3,4].slice(0,1+i%4))){
        const x=exams.find(x=>x.kind==='weekly'&&x.week===week),ids=x.questionIds,answers={},secondsByQuestion={};let correct=0;
        ids.forEach((id,j)=>{const q=questions.find(q=>q.id===id);answers[id]=(q.answer+((j+i+week)%4===0?1:0))%5;correct+=Number(answers[id]===q.answer);secondsByQuestion[id]=45+j*8;});
        const seconds=Object.values(secondsByQuestion).reduce((a,b)=>a+b,0),end=new Date(iso((week-4)*7-1)).getTime();
        attempts.push({id:'sim-'+s.id+'-'+week,studentId:s.id,examId:x.id,title:x.title,kind:'weekly',week,cycle:x.cycle,questionIds:[...ids],answers,score:20*correct/ids.length,correct,wrong:ids.length-correct,blank:0,validation:'Válido',startedAt:new Date(end-seconds*1000).toISOString(),endedAt:new Date(end).toISOString(),seconds,secondsByQuestion,events:[],incidents:[]});
      }
    });
    return {students,attempts,questions,exams,courses:window.SePreUCourses,transactions:[],audit:[],planPrices:[0,10,15,20]};
  }
  const save=db=>localStorage.setItem(key,JSON.stringify(db));
  function db(){const raw=localStorage.getItem(key);if(raw)return JSON.parse(raw);const d=seed();save(d);return d;}
  const student=()=>{const ss=db().students;return ss.find(s=>s.id===sessionStorage.getItem(user))||ss[0]};
  const activePlan=(s=student())=>Number(s.plan)>0&&s.expires&&new Date(s.expires)>new Date()?Number(s.plan):0;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let timer;
  function notify(msg){let box=document.querySelector('.app-toast');if(!box){box=document.createElement('div');box.className='app-toast';box.setAttribute('role','status');document.body.append(box)}box.textContent=msg;box.hidden=false;clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,3200)}
  function avatar(s={}){let svg=mascot.replaceAll('#F498AE',/^#[a-f0-9]{6}$/i.test(s.avatarColor)?s.avatarColor:'#F498AE');
    if(s.avatarAccessory!=='Birrete')svg=svg.replace('<g class="cap">','<g class="cap" opacity="0">');
    if(s.avatarAccessory==='Lazo')svg=svg.replace('</svg>','<path fill="#137784" stroke="#203848" stroke-width="3" d="M133 64l-17-12v22l17-8 15 8V52z"/></svg>');
    if(s.avatarGlasses==='Sin lentes')svg=svg.replace('class="specs"','class="specs" opacity="0"');
    if(s.avatarGlasses==='Cuadrados')svg=svg.replace('<circle cx="124" cy="129" r="24"/>','<rect x="100" y="107" width="48" height="44" rx="9"/>').replace('<circle cx="195" cy="129" r="24"/>','<rect x="171" y="107" width="48" height="44" rx="9"/>');
    return svg;}
  const mascot="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 280\" role=\"img\" aria-label=\"Ajolote rosado con lentes y un libro abierto\">\n<g stroke=\"#563c51\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n<path fill=\"#ed9bb0\" d=\"M205 216q46 4 65-32 15 29-5 48-19 19-54 12z\"/>\n<path fill=\"#F498AE\" d=\"M109 189q-22 28-14 61 7 17 61 17 57 0 68-16 4-39-18-64z\"/>\n<g fill=\"#f77f9c\"><path d=\"M78 141Q43 151 21 132q17-16 39-8Q26 109 19 82q31 0 51 24Q48 72 54 49q31 16 42 55z\"/><path d=\"M242 141q35 10 57-9-17-16-39-8 34-15 41-42-31 0-51 24 22-34 16-57-31 16-42 55z\"/></g>\n<path fill=\"#F498AE\" d=\"M71 130c0-47 38-79 87-79s89 27 93 79c5 49-30 75-90 76-60 1-94-29-90-76z\"/>\n<path fill=\"#ffc0cb\" stroke=\"none\" d=\"M85 157q70 31 151-1-12 39-76 40-51 0-75-39z\"/>\n<g fill=\"#de738c\" stroke=\"none\"><ellipse cx=\"100\" cy=\"157\" rx=\"12\" ry=\"5\"/><ellipse cx=\"220\" cy=\"157\" rx=\"12\" ry=\"5\"/></g>\n<g class=\"specs\" fill=\"#ffe1dc\" fill-opacity=\".42\" stroke=\"#193f51\" stroke-width=\"6\"><circle cx=\"124\" cy=\"129\" r=\"24\"/><circle cx=\"195\" cy=\"129\" r=\"24\"/><path fill=\"none\" d=\"M149 126q11-8 21 0m-71 0-17-6m137 6 17-6\"/></g>\n<g fill=\"#393442\" stroke=\"none\"><ellipse cx=\"126\" cy=\"131\" rx=\"5\" ry=\"7\"/><ellipse cx=\"193\" cy=\"131\" rx=\"5\" ry=\"7\"/></g><path fill=\"none\" d=\"M150 156q10 10 20-1\"/>\n<g class=\"cap\"><path fill=\"#073950\" d=\"M109 66l4-22 72-7 7 25q-45-7-83 4z\"/><path fill=\"#0a5768\" d=\"M83 42l60-33 68 14-58 32z\"/><path stroke=\"#e4ae47\" d=\"M152 33l43-2 4 25m-3 5 3-8 5 8\"/></g>\n<path fill=\"#056f7b\" d=\"M86 199q37-3 73 19 37-22 75-26l-5 54q-35 6-70 24-34-20-70-23z\"/>\n<path fill=\"#ffedcb\" d=\"M93 194q35 0 66 22 30-24 66-29v49q-34 6-66 28-32-21-66-24z\"/><path stroke=\"#c5a27c\" fill=\"none\" d=\"M159 216v48m-53-56q20 3 37 15m35-2q17-13 34-16\"/>\n<g fill=\"#F498AE\"><ellipse cx=\"92\" cy=\"221\" rx=\"13\" ry=\"10\" transform=\"rotate(20 92 221)\"/><ellipse cx=\"228\" cy=\"215\" rx=\"13\" ry=\"10\" transform=\"rotate(-22 228 215)\"/></g></g></svg>\n";
  // Native MathML, escaped input. Currency S/ and date-like chains remain literal.
  function mathText(value){
    const supers={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','ᵐ':'m','ⁿ':'n','⁺':'+','⁻':'−'};
    const token=v=>/^\d+$/.test(v)?'<mn>'+v+'</mn>':/^[a-zA-Z]$/.test(v)?'<mi>'+v+'</mi>':'<mtext>'+v+'</mtext>';
    const power=v=>Array.from(v,c=>supers[c]||c).join('');
    const atom=v=>{const m=v.match(/^(\([a-zA-Z0-9⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ]+\)|[0-9]+|[a-zA-Zπ]+)([⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ⁺⁻]+)$/);return m?'<msup>'+token(m[1])+token(power(m[2]))+'</msup>':token(v);};
    const math=body=>'<math class="sp-math" displaystyle="true" xmlns="http://www.w3.org/1998/Math/MathML">'+body+'</math>';
    return esc(value).replace(/([0-9]+|[a-zA-Z])([⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ]+)ᐟ([⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ]+)|(?<![\w/])([−-]?\d+(?:[.,]\d+)?|(?:\([a-zA-Z0-9⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ]+\)|[a-zA-Zπáéíóú]+)(?:[⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ]+)?)\s*\/\s*([−-]?\d+(?:[.,]\d+)?|(?:\([a-zA-Z0-9⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ]+\)|[a-zA-Zπáéíóú]+)(?:[⁰¹²³⁴⁵⁶⁷⁸⁹ᵐⁿ]+)?)(?![\w/])/gu,(whole,b,n,d,a,c)=>{
      if(b)return math('<msup>'+token(b)+'<mfrac>'+token(power(n))+token(power(d))+'</mfrac></msup>');
      if(a==='S'||a==='s'||/^(m\/s²?|g\/mol)$/i.test(whole))return whole;
      return math('<mfrac>'+atom(a)+atom(c)+'</mfrac>');
    });
  }
  const dayKey=(value=new Date())=>{const d=new Date(value);return Number.isFinite(+d)?[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'):'';};
  const shiftDay=(key,n)=>{const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);return dayKey(d);};
  function activity(s=student(),d=db()){
    const attempts=(d.attempts||[]).filter(a=>a.studentId===s.id),learning=Object.values(s.learning||{});
    const days=new Set([...(s.activityDays||[]),...attempts.map(a=>dayKey(a.endedAt)),...learning.flatMap(v=>[v.updated,v.lastReview].filter(Boolean).map(dayKey))].filter(Boolean));
    const today=dayKey(),yesterday=shiftDay(today,-1);let cursor=days.has(today)?today:yesterday,streak=0,best=0,run=0,prev='';
    while(days.has(cursor)){streak++;cursor=shiftDay(cursor,-1);}
    [...days].sort().forEach(k=>{run=prev&&shiftDay(prev,1)===k?run+1:1;best=Math.max(best,run);prev=k;});
    const hits=attempts.reduce((n,a)=>n+(a.correct||0),0),answered=attempts.reduce((n,a)=>n+(a.correct||0)+(a.wrong||0),0),seconds=attempts.reduce((n,a)=>n+(a.seconds||0),0)+learning.reduce((n,a)=>n+(a.seconds||0),0);
    return {streak,best,days:days.size,week:Array.from({length:7},(_,i)=>{const k=shiftDay(today,i-6);return {key:k,label:new Date(k+'T12:00:00').toLocaleDateString('es-PE',{weekday:'short'}),active:days.has(k),today:k===today};}),attempts:attempts.length,completed:(s.completedLessons||[]).length,accuracy:answered?Math.round(hits/answered*100):null,minutes:Math.round(seconds/60),goal:s.weeklyGoal||3,recent:learning.filter(v=>v.done&&v.updated&&dayKey(v.updated)>=shiftDay(today,-6)).length};
  }
  function markActivity(s){s.activityDays=[...new Set([...(s.activityDays||[]),dayKey()])];}
  window.app={mathText,activity,markActivity,db,save,student,activePlan,esc,notify,avatar,setUser:id=>sessionStorage.setItem(user,id),go:route=>{location.hash=route;}};
})();
