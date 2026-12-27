(function(){
const D=window.DATA, P=D.places, CATS=D.cats, CNT=D.counts;
const AREAS=[
 {k:'الحي 16',t:'الحي 16',s:'البستان والروضة',m:['البستان','الروضة','الحي 16']},
 {k:'الحي 15',t:'الحي 15',s:'الصفا والمروة والندى والنور',m:['الصفا','المروة','الندى','النور','الحي 15']},
 {k:'المجد',t:'المجد',s:'',m:['المجد']},
 {k:'عرابي',t:'عرابي',s:'',m:['عرابي']},
 {k:'الحرية',t:'الحرية',s:'',m:['الحرية']},
 {k:'الكرامة',t:'الكرامة',s:'',m:['الكرامة']},
 {k:'الظهير',t:'الظهير الصحراوي',s:'',m:['الظهير']},
 {k:'سكن مصر',t:'سكن مصر',s:'',m:['سكن مصر']},
 {k:'الحي الثامن',t:'الحي الثامن',s:'',m:['الحي الثامن']},
 {k:'الياقوت',t:'الياقوت',s:'',m:['الياقوت']},
 {k:'الشباب',t:'الشباب',s:'',m:['الشباب']},
 {k:'العبور الجديدة',t:'العبور الجديدة',s:'',m:['العبور الجديدة']},
 {k:'العبور',t:'العبور',s:'الأحياء والمنطقة الصناعية',m:['العبور','الحي الأول','الحي الثاني','الحي الثالث','المنطقة الصناعية']}
];
function groupOf(p){for(const a of AREAS){if(a.m.indexOf(p.a)>=0) return a.k;} return p.a;}
const AC={}; AREAS.forEach(a=>AC[a.k]=0); P.forEach(p=>{const g=groupOf(p); AC[g]=(AC[g]||0)+1;});
const AREA_BY={}; AREAS.forEach(a=>AREA_BY[a.k]=a);
const LABEL={}; CATS.forEach(c=>LABEL[c[0]]=c[1]);
const ICON={market:'market',bread:'bread',pharmacy:'pharmacy',clinic:'clinic',restaurants:'grill',coffee:'coffee',veg:'veg',meat:'meat',laundry:'laundry',workshops:'tools',transport:'bus',school:'school',gym:'gym',home:'home',gov:'gov',fuel:'fuel',barber:'barber',gas:'fuel',tutoring:'school',electrician:'tools',plumber:'tools'};
const WA='https://wa.me/201149649698';
const $=(s,r)=>(r||document).querySelector(s);
const saved=new Set(JSON.parse(localStorage.getItem('ob_saved')||'[]'));
const state={area:'',view:'home',cat:null,q:'',sort:'near'};
const storeSaved=()=>localStorage.setItem('ob_saved',JSON.stringify([...saved]));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dist=d=> d==null?'':(d<1000? d+' م' : (d/1000).toFixed(1)+' كم');
const icat=k=>'img/cat/'+(ICON[k]||'market')+'.webp';
const inArea=p=>!state.area||groupOf(p)===state.area;
const catPlaces=k=>P.filter(p=>(!k||p.c===k)&&inArea(p));
const searchList=q=>{q=q.trim(); if(!q) return []; const t=q.toLowerCase(); return P.filter(p=>inArea(p)&&((p.n+' '+(p.ad||'')+' '+(p.note||'')+' '+LABEL[p.c]).toLowerCase().includes(t)));};
const phone=p=>(p.ph||'').replace(/\D/g,'');
const waLink=p=>{const ph=phone(p);return ph?('https://wa.me/2'+ph):null;};
const mapsLink=p=>p.m||('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.n+' '+(p.ad||'')+' العبور'));
const isNew=p=>/^2026-12/.test(String(p.seen||''));
function rateHTML(p){
  if(!p.r) return '';
  return '<span class="star">★</span> <b style="color:var(--ink)">'+esc(p.r)+'</b>'+(p.rv?' <span style="color:var(--ink3)">('+esc(p.rv)+')</span>':'');
}
function pcard(p){
  return '<a class="pcard" href="#" data-place="'+esc(p.id)+'">'
   +'<div class="ph"><img data-src="'+esc(p.img)+'" alt="'+esc(p.n)+'">'
   +(isNew(p)?'<span class="pill new">جديد</span>':'')
   +(p.r?'<span class="pill">★ '+esc(p.r)+'</span>':'')+'</div>'
   +'<div class="pc"><h3>'+esc(p.n)+'</h3>'
   +'<div class="meta">'+esc(LABEL[p.c])+' · '+esc(p.a)+'</div>'
   +'<div class="foot">'+rateHTML(p)+'<span style="margin-inline-start:auto;color:var(--ink3)">'+(p.d>0?dist(p.d):'')+'</span></div>'
   +'</div></a>';
}
function prow(p){
  return '<a class="prow" href="#" data-place="'+esc(p.id)+'">'
   +'<div class="thumb"><img data-src="'+esc(p.img)+'" alt="'+esc(p.n)+'"></div>'
   +'<div class="body"><h3>'+esc(p.n)+'</h3>'
   +'<div class="meta">'+esc(LABEL[p.c])+' · '+esc(p.a)+'</div>'
   +'<div class="foot">'+rateHTML(p)+((p.d>0)?'<span style="color:var(--ink3)">'+dist(p.d)+'</span>':'')+'</div></div>'
   +'<span class="call"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0-.6.4-1 1-1h3l1.5 4-2 1.5c1 2.5 3 4.5 5.5 5.5L14.5 13 18.5 14.5V18c0 .6-.4 1-1 1C10.6 19 4 12.4 4 5z"/></svg></span>'
   +'</a>';
}
function railHTML(){
  let h='<button class="chip '+(state.area?'':'on')+'" data-area="">كل العبور <b>'+P.length+'</b></button>';
  AREAS.forEach(a=>{const n=AC[a.k]||0;
    h+='<button class="chip '+(state.area===a.k?'on':'')+(n?'':' ghost')+'" data-area="'+esc(a.k)+'">'+esc(a.t)+(a.s?' <span class="sub">'+esc(a.s)+'</span>':'')+' <b>'+(n||'لسه')+'</b></button>';});
  return h;
}
function catsHTML(){
  return CATS.map(c=>{const n=CNT[c[0]]||0;
    return '<a class="cat '+(n?'':'empty')+'" href="#/c/'+c[0]+'">'
      +(n?'':'<span class="badge">ابعت</span>')
      +'<img src="'+icat(c[0])+'" alt="'+esc(c[1])+'"><b>'+esc(c[1])+'</b><i>'+(n?n+' مكان':'فاضي')+'</i></a>';}).join('');
}
function heroHTML(){
  return '<section class="hero"><div class="hero-in"><div class="hero-txt">'
   +'<h1>كل العبور <span>في إيدك</span></h1>'
   +'<p>'+P.length+' مكان حقيقي في '+AREAS.length+' منطقة — سوبر ماركت، مخبز، دكتور، صيدلية، جزار ومطعم. اختار منطقتك واعرف اللي جنبك.</p>'
   +'<form class="searchbar" id="hsearch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
   +'<input type="search" placeholder="بتدور على إيه؟ صيدلية، مخبز، جزار..." id="hq"><button class="go" type="submit">دوّر</button></form>'
   +'<div class="quick">'
   +['pharmacy','bread','meat','market','clinic','coffee'].map(k=>'<button data-go="#/c/'+k+'">'+LABEL[k]+'</button>').join('')
   +'</div></div>'
   +'<div class="hero-side">'
   +'<div class="stat"><b>'+P.length+'</b><span>مكان مسجّل بأرقامه وصوره</span></div>'
   +'<div class="stat"><b>'+CATS.length+'</b><span>قسم خدمة من سوبر ماركت لورشة</span></div>'
   +'<div class="stat"><b>'+AREAS.length+'</b><span>منطقة في العبور والعبور الجديدة</span></div>'
   +'</div></div></section>';
}
function rowHTML(title,sub,list,more){
  if(!list.length) return '';
  return '<section class="sec"><div class="sec-h"><h2>'+title+'</h2>'+(sub?'<span>'+sub+'</span>':'')+(more?'<a href="'+more+'">شوف الكل</a>':'')+'</div>'
   +'<div class="hrow">'+list.map(pcard).join('')+'</div></section>';
}
function viewHome(){
  const all=P.filter(inArea);
  const near=all.filter(p=>p.d>0).sort((a,b)=>a.d-b.d).slice(0,10);
  const fresh=all.filter(isNew).slice(0,10);
  const top=all.filter(p=>p.r&&parseFloat(p.r)>=4.4).sort((a,b)=>parseFloat(b.r)-parseFloat(a.r)).slice(0,10);
  let h=heroHTML();
  h+='<a class="cmpb" href="complaint.html"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v5M12 17.5v.1"/><path d="M10.3 4.2L2.9 17.1A2 2 0 004.6 20h14.8a2 2 0 001.7-2.9L13.7 4.2a2 2 0 00-3.4 0z"/></svg></span><span class="t"><b>عندك شكوى؟</b><i>اختار النوع والمكان، والشكوى تتبعت واتساب لجهاز مدينة العبور الجديدة</i></span><span class="go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span></a>';
  h+='<section class="sec"><div class="sec-h"><h2>الأقسام</h2><span>'+CATS.length+' قسم</span></div><div class="cats">'+catsHTML()+'</div></section>';
  h+=rowHTML('الأقرب ليك','مرتب بالأقرب من البستان',near,'#/c/all');
  h+=rowHTML('جديد في المدينة','اتضاف الشهر ده',fresh,'#/c/all');
  h+=rowHTML('الناس بتقيّمها عالي','',top,'#/c/all');
  h+='<section class="sec"><div class="sec-h"><h2>كل الأماكن</h2><span>'+all.length+' في '+(state.area||'كل العبور')+'</span><a href="#/c/all">شوف الكل</a></div>'
    +'<div class="plist">'+all.slice(0,12).map(prow).join('')+'</div></section>';
  h+='<p class="foot-note">دليل <b>العبور الجديدة</b> — الأماكن والأرقام بتتحدّث من أهل المدينة.<br>لقيت مكان غلط أو ناقص؟ ابعتلنا.</p>';
  return h;
}
function sortList(list){
  const s=state.sort;
  if(s==='near') return list.slice().sort((a,b)=>(a.d==null?9e9:a.d)-(b.d==null?9e9:b.d));
  if(s==='rate') return list.slice().sort((a,b)=>(parseFloat(b.r)||0)-(parseFloat(a.r)||0));
  return list.slice().sort((a,b)=>a.n.localeCompare(b.n,'ar'));
}
function sortsHTML(){
  const o=[['near','الأقرب'],['rate','الأعلى تقييم'],['name','أبجدي']];
  return '<div class="sorts">'+o.map(x=>'<button class="'+(state.sort===x[0]?'on':'')+'" data-sort="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
}
function resultsHTML(list){
  if(!list.length) return '<div class="empty-box"><h3>مفيش نتايج</h3><p>جرّب كلمة تانية أو شوف كل العبور.</p><button class="btn" data-area="">شوف كل العبور</button></div>';
  return '<div class="plist">'+list.map(prow).join('')+'</div>';
}
function emergencyHTML(){
  const n=[['122','شرطة'],['123','إسعاف'],['180','مطافي'],['121','كهرباء'],['125','مياه'],['129','غاز']];
  return '<section class="sec" style="margin-top:0"><div class="sec-h"><h2>أرقام مهمة</h2><span>خدمات حكومية</span></div>'
   +'<div class="emg">'+n.map(x=>'<a href="tel:'+x[0]+'"><b>'+x[0]+'</b><span>'+x[1]+'</span></a>').join('')+'</div></section>';
}
function emptyHTML(k){
  const emg=(k==='gov')?emergencyHTML():'';
  return emg+'<div class="empty-box" style="margin-top:'+(emg?'14px':'0')+'">'
   +'<img src="'+icat(k)+'" alt="">'
   +'<h3>لسه بنجمع '+esc(LABEL[k])+'</h3>'
   +'<p>مفيش أماكن مسجّلة هنا لحد دلوقتي. لو تعرف مكان كويس في العبور، ابعتهولنا بالاسم والرقم وهنضيفه.</p>'
   +'<a class="btn" href="'+WA+'?text='+encodeURIComponent('عايز أضيف مكان في العبور — القسم: '+LABEL[k])+'" target="_blank" rel="noopener">ابعت مكان على واتساب</a>'
   +(state.area?' <button class="btn ghost" data-area="">شوف كل العبور</button>':'')
   +'</div>';
}
function addYourselfHTML(k){
  const lines=['أضف نفسك على العبور أونلاين','١) نوع الإضافة (صنايعي / معلم / دكتور / محل / شغل بيتي / وظيفة / مستعمل):','٢) الاسم:','٣) المهنة أو الشغل:','٤) المنطقة:','٥) التليفون:','٦) لينك صورة (اختياري):','٧) ملاحظة:','','(الإضافة تتراجع قبل النشر)'];
  return '<div class="addyours"><a class="btn" href="'+WA+'?text='+encodeURIComponent(lines.join('\n'))+'" target="_blank" rel="noopener">أضف نفسك</a><span>ابعت بياناتك على واتساب — بنراجعها قبل ما تنزل.</span></div>';
}
function viewCat(){
  const k=state.cat;
  if(k==='all'){
    const list=sortList(P.filter(inArea));
    return '<section class="cathead"><img src="'+icat('market')+'" alt=""><div><h1>كل الأماكن</h1><p>'+list.length+' مكان في '+(state.area?(AREA_BY[state.area]?AREA_BY[state.area].t+(AREA_BY[state.area].s?' — '+AREA_BY[state.area].s:''):state.area):'كل العبور')+'</p></div></section>'+sortsHTML()+resultsHTML(list);
  }
  const list=catPlaces(k);
  let h='<section class="cathead"><img src="'+icat(k)+'" alt=""><div><h1>'+esc(LABEL[k])+'</h1><p>'+(list.length?list.length+' مكان في '+(state.area?(AREA_BY[state.area]?AREA_BY[state.area].t+(AREA_BY[state.area].s?' — '+AREA_BY[state.area].s:''):state.area):'كل العبور'):'مفيش أماكن مسجلة لسه')+'</p></div></section>';
  h+=addYourselfHTML(k);
  if(!list.length) return h+emptyHTML(k);
  return h+sortsHTML()+resultsHTML(sortList(list));
}
function viewSearch(){
  return '<section class="hero" style="padding:14px"><form class="searchbar" id="sform" style="margin:0">'
   +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
   +'<input type="search" id="sq" value="'+esc(state.q)+'" placeholder="اسم المكان أو الخدمة..."></form></section>'
   +'<div id="sres" style="margin-top:14px"></div>';
}
function fillSearch(){
  const el=$('#sres'); if(!el) return;
  if(!state.q.trim()){ el.innerHTML='<div class="empty-box"><h3>اكتب حاجة</h3><p>صيدلية، مخبز، جزار، دكتور أسنان، سوبر ماركت...</p></div>'; return; }
  const list=searchList(state.q);
  el.innerHTML='<div class="sec-h" style="margin-bottom:10px"><h2>نتايج البحث</h2><span>'+list.length+'</span></div>'
    +(list.length? '<div class="plist">'+list.map(prow).join('')+'</div>' : '<div class="empty-box"><h3>مفيش نتايج</h3><p>مفيش مكان بالاسم ده. جرّب كلمة أقصر، أو ابعتهولنا نضيفه.</p></div>');
  lazyObserve();
}
function viewSaved(){
  const list=P.filter(p=>saved.has(p.id));
  let h='<section class="cathead"><img src="'+icat('market')+'" alt=""><div><h1>المحفوظات</h1><p>'+list.length+' مكان</p></div></section>';
  if(!list.length) return h+'<div class="empty-box" style="margin-top:14px"><h3>لسه مفيش حاجة محفوظة</h3><p>دوس على القلب في أي مكان وهتلاقيه هنا.</p><a class="btn" href="#/">شوف الأماكن</a></div>';
  return h+'<div class="plist" style="margin-top:14px">'+list.map(prow).join('')+'</div>';
}
function openSheet(id){
  const p=P.find(x=>x.id===id); if(!p) return;
  const wa=waLink(p), ph=phone(p), on=saved.has(p.id);
  const panel=$('#panel');
  panel.innerHTML='<div class="grab"></div>'
   +'<div class="heroimg"><img src="'+esc(p.img)+'" alt="'+esc(p.n)+'">'
   +'<button class="close" data-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
   +'<button class="savebtn '+(on?'on':'')+'" data-save="'+esc(p.id)+'"><svg viewBox="0 0 24 24" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round"><path d="M12 20s-7-4.5-7-9.5A4 4 0 0112 7a4 4 0 017 3.5C19 15.5 12 20 12 20z"/></svg></button></div>'
   +'<div class="content"><h2>'+esc(p.n)+'</h2>'
   +'<div class="tags"><span class="tag o">'+esc(LABEL[p.c])+'</span><span class="tag">'+esc(p.a)+'</span>'+((p.d>0)?'<span class="tag">'+dist(p.d)+'</span>':'')+'</div>'
   +(p.r?'<div class="rate-line">'+rateHTML(p)+'</div>':'')
   +(p.ad?'<div class="addr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span>'+esc(p.ad)+'</span></div>':'')
   +(p.note?'<div class="note">'+esc(p.note)+'</div>':'')
   +'<div class="acts2">'
   +(ph?'<a class="btn" href="tel:'+ph+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0-.6.4-1 1-1h3l1.5 4-2 1.5c1 2.5 3 4.5 5.5 5.5L14.5 13 18.5 14.5V18c0 .6-.4 1-1 1C10.6 19 4 12.4 4 5z"/></svg>اتصل</a>':'')
   +(wa?'<a class="btn dark" href="'+wa+'" target="_blank" rel="noopener">واتساب</a>':'')
   +'<a class="btn ghost" href="'+esc(mapsLink(p))+'" target="_blank" rel="noopener" style="grid-column:1/-1">الاتجاهات على الخريطة</a>'
   +'</div></div>';
  $('#sheet').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeSheet(){$('#sheet').classList.remove('open');document.body.style.overflow='';}
function addSheet(){
  const panel=$('#panel');
  panel.innerHTML='<div class="grab"></div><div class="content" style="padding-top:18px">'
   +'<h2>أضف مكانك</h2>'
   +'<p style="color:var(--ink2);font-size:13.5px;margin:8px 0 0">صاحب محل أو دكتور أو ورشة؟ ابعتلنا الاسم والرقم وصورة المكان، وهنضيفه على الدليل ببلاش.</p>'
   +'<div class="tags" style="margin-top:12px"><span class="tag o">ببلاش</span><span class="tag">بيوصل لكل العبور</span></div>'
   +'<div class="acts2"><a class="btn" href="'+WA+'?text='+encodeURIComponent('عايز أضيف مكاني على دليل العبور')+'" target="_blank" rel="noopener">ابعت على واتساب</a>'
   +'<button class="btn ghost" data-close>إلغاء</button></div></div>';
  $('#sheet').classList.add('open');
}
function render(){
  $('#rail').innerHTML=railHTML();
  const app=$('#app');
  if(state.view==='home') app.innerHTML=viewHome();
  else if(state.view==='cat') app.innerHTML=viewCat();
  else if(state.view==='search'){ app.innerHTML=viewSearch(); fillSearch(); }
  else if(state.view==='saved') app.innerHTML=viewSaved();
  const tn=[['#/','الرئيسية'],['#/c/all','كل الأماكن'],['#/saved','المحفوظات']];
  $('#topnav').innerHTML=tn.map(x=>'<a href="'+x[0]+'" class="'+(x[0]==='#/'&&state.view==='home'?'on':'')+'">'+x[1]+'</a>').join('');
  const bn=[['home','الرئيسية','M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z'],
            ['cats','الأقسام','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
            ['add','','M12 5v14M5 12h14'],
            ['saved','المحفوظات','M12 20s-7-4.5-7-9.5A4 4 0 0112 7a4 4 0 017 3.5C19 15.5 12 20 12 20z'],
            ['search','بحث','M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-3.5-3.5']];
  $('#bnav').innerHTML=bn.map(x=>{
    if(x[0]==='add') return '<button class="add" data-wa><span class="plus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span class="addlbl">ابعت مكان</span></button>';
    const on=(x[0]==='home'&&state.view==='home')||(x[0]==='saved'&&state.view==='saved')||(x[0]==='search'&&state.view==='search');
    const go=x[0]==='home'?'#/':x[0]==='cats'?'#/c/all':x[0]==='saved'?'#/saved':'#/search';
    return '<button class="'+(on?'on':'')+'" data-go="'+go+'">'
      +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+x[2]+'"/></svg>'
      +'<span>'+x[1]+'</span></button>';
  }).join('');
  lazyObserve();
  window.scrollTo(0,0);
}
let LO=null;
function lazyObserve(){
  if(!('IntersectionObserver' in window)){ document.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.getAttribute('data-src');}); return; }
  if(LO) LO.disconnect();
  LO=new IntersectionObserver((es)=>{es.forEach(e=>{ if(e.isIntersecting){ const i=e.target; i.src=i.getAttribute('data-src'); i.removeAttribute('data-src'); LO.unobserve(i);} });},{rootMargin:'0px'});
  document.querySelectorAll('img[data-src]').forEach(i=>LO.observe(i));
}
function route(){
  const h=location.hash||'#/';
  if(h.indexOf('#/c/')===0){ state.view='cat'; state.cat=h.slice(4); state.q=''; }
  else if(h.indexOf('#/saved')===0){ state.view='saved'; }
  else if(h.indexOf('#/search')===0){ state.view='search'; }
  else if(h.indexOf('#/p/')===0){ state.view='home'; render(); openSheet(h.slice(4)); return; }
  else { state.view='home'; state.cat=null; }
  render();
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');
  if(g){ e.preventDefault(); const t=g.getAttribute('data-go'); if(('#/'+ (location.hash||'').replace('#/',''))===t){ route(); } else { location.hash=t; } return; }
  const pl=e.target.closest('[data-place]');
  if(pl){ e.preventDefault(); openSheet(pl.getAttribute('data-place')); return; }
  const ar=e.target.closest('[data-area]');
  if(ar){ state.area=ar.getAttribute('data-area'); render(); return; }
  const so=e.target.closest('[data-sort]');
  if(so){ state.sort=so.getAttribute('data-sort'); render(); return; }
  const sv=e.target.closest('[data-save]');
  if(sv){ const id=sv.getAttribute('data-save'); if(saved.has(id)) saved.delete(id); else saved.add(id); storeSaved(); openSheet(id); return; }
  if(e.target.closest('[data-close]')||e.target.classList.contains('veil')){ closeSheet(); return; }
  if(e.target.closest('[data-wa]')){ e.preventDefault(); window.open(WA+'?text='+encodeURIComponent('عايز أضيف مكان على دليل العبور'),'_blank'); return; }
  if(e.target.closest('[data-add]')){ e.preventDefault(); addSheet(); return; }
  if(e.target.closest('#btnSearch')){ location.hash='#/search'; if(state.view==='search') route(); return; }
  if(e.target.closest('#btnSaved')){ location.hash='#/saved'; return; }
});
document.addEventListener('submit',e=>{
  if(e.target.id==='hsearch'){ e.preventDefault(); const v=$('#hq').value; state.q=v; location.hash='#/search'; if(state.view==='search'){ route(); } }
  if(e.target.id==='sform'){ e.preventDefault(); }
});
document.addEventListener('input',e=>{ if(e.target.id==='sq'){ state.q=e.target.value; fillSearch(); } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeSheet(); });
window.addEventListener('hashchange',route);
route();
})();
