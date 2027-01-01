(function(){
const D=window.DATA, P=D.places, CATS=D.cats, CNT=D.counts, TAX=window.TAX||[];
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
 {k:'العبور',t:'العبور',s:'الأحياء والمنطقة الصناعية',m:['العبور','الحي الأول','الحي الثاني','الحي الثالث','المنطقة الصناعية']},
 {k:'الفيروز',t:'الفيروز',s:'',m:['الفيروز']},
 {k:'اللؤلؤ',t:'اللؤلؤ',s:'',m:['اللؤلؤ']},
 {k:'خط 10',t:'خط 10',s:'',m:['خط 10','خط عشرة','شارع 10']},
 {k:'٢٦٠٠ فدان',t:'٢٦٠٠ فدان',s:'',m:['2600 فدان','٢٦٠٠ فدان']},
 {k:'خط 5 شمال',t:'خط 5 شمال',s:'',m:['خط 5 شمال','خط 5 - شمال']},
 {k:'الأتحاد',t:'الأتحاد',s:'',m:['الأتحاد','الاتحاد']},
 {k:'الإسكان العائلي',t:'الإسكان العائلي',s:'',m:['الإسكان العائلي','الاسكان العائلي']}
];
function groupOf(p){for(const a of AREAS){if(a.m.indexOf(p.a)>=0) return a.k;} return p.a;}
const AC={}; AREAS.forEach(a=>AC[a.k]=0); P.forEach(p=>{const g=groupOf(p); AC[g]=(AC[g]||0)+1;});
const AREA_BY={}; AREAS.forEach(a=>AREA_BY[a.k]=a);
const areaName=k=>{const a=AREA_BY[k];return a?(a.t+(a.s?' — '+a.s:'')):k;};
const areaShort=k=>{const a=AREA_BY[k];return a?a.t:k;};
const LABEL={}; CATS.forEach(c=>LABEL[c[0]]=c[1]);
const ICON={market:'market',bread:'bread',pharmacy:'pharmacy',clinic:'clinic',restaurants:'grill',coffee:'coffee',veg:'veg',meat:'meat',laundry:'laundry',workshops:'tools',transport:'bus',school:'school',gym:'gym',home:'home',gov:'gov',fuel:'fuel',barber:'barber',gas:'fuel',tutoring:'school',electrician:'tools',plumber:'tools'};
const WA='https://wa.me/201149649698';
const $=(s,r)=>(r||document).querySelector(s);
const saved=new Set(JSON.parse(localStorage.getItem('ob_saved')||'[]'));
const state={area:'',view:'home',cat:null,q:'',sort:'near'};
let sheetBase=null, skipHashTo=null;
function placeHash(id){return '#/p/'+encodeURIComponent(id);}
function baseURL(){return location.pathname+location.search;}
const storeSaved=()=>localStorage.setItem('ob_saved',JSON.stringify([...saved]));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dist=d=> d==null?'':(d<1000? d+' م' : (d/1000).toFixed(1)+' كم');
const icat=k=>'img/cat/'+k+'.webp?v=7';
/* مكان من غير صورة حقيقية: بنعرض أيقونة القسم صغيرة جانب الاسم، مش صورة كبيرة مكبّرة */
const CATPIC=/^img\/cat\//;
/* صور مش بتاعة المكان: أوضة نوم على مستشفى التعافي، وصورة سيتي ماركت الظهير نفسها مكررة على المجد */
const BADPIC={p18:1,n37:1};
const hasPhoto=p=>!!p.img&&!CATPIC.test(p.img)&&!BADPIC[p.id];
const picoHTML=p=>'<span class="pico"><img src="'+icat(p.c)+'" alt=""></span>';
const inArea=p=>!state.area||groupOf(p)===state.area;
const catPlaces=k=>P.filter(p=>(!k||p.c===k)&&inArea(p));
/* search-core:start */
const AR_TASHKEEL=/[\u064B-\u0652\u0670\u0640]/g;
function arNorm(s){
  return String(s==null?'':s)
    .replace(AR_TASHKEEL,'')
    .replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627')
    .replace(/\u0649/g,'\u064A')
    .replace(/\u0624/g,'\u0648')
    .replace(/\u0626/g,'\u064A')
    .replace(/\u0621/g,'')
    .replace(/\u0629/g,'\u0647')
    .replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-1632))
    .replace(/[\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)-1776))
    .toLowerCase()
    .replace(/[^0-9a-z\u0621-\u064A\u0660-\u0669\u06F0-\u06F9]+/g,' ')
    .trim().replace(/\s+/g,' ');
}
function arStem(w){
  if(w.length>3&&w.slice(0,2)==='\u0627\u0644') w=w.slice(2);
  if(w.length>3&&w.slice(-1)==='\u0647') w=w.slice(0,-1);
  if(w.length>4&&w.slice(-2)==='\u0627\u062A') w=w.slice(0,-2);
  if(w.length>4&&(w.slice(-2)==='\u0648\u0646'||w.slice(-2)==='\u064A\u0646')) w=w.slice(0,-2);
  return w;
}
function arFold(s){return arNorm(s).split(' ').map(arStem).join(' ');}
const STOP={ '\u0641\u064A':1,'\u0645\u0646':1,'\u0639\u0644\u0649':1,'\u0639\u0646':1,'\u0645\u0639':1,'\u0639\u0646\u062F':1,'\u064A\u0627':1,'\u0627\u0648':1,'\u0648':1,'\u0647\u0648':1,'\u0647\u064A':1,'\u0627\u0646\u0627':1,'\u0639\u0627\u064A\u0632':1,'\u0639\u0627\u0648\u0632':1,'\u0645\u062D\u062A\u0627\u062C':1,'\u0641\u064A\u0646':1,'\u0644\u064A\u0647':1,'\u0627\u064A\u0647':1,'\u0627\u064A\u0647\u061F':1 };
const SEARCH_FIELDS=[['name',100],['kw',60],['cat',40],['area',30],['ad',10],['note',6]];
const GENERIC={'\u062F\u0643\u062A\u0648\u0631':1,'\u062F\u0643\u062A\u0648\u0631\u0647':1,'\u0645\u0647\u0646\u062F\u0633':1,'\u0627\u0633\u062A\u0627\u0630':1,'\u0634\u064A\u062E':1,'\u062D\u0627\u062C':1};
const SIDX=P.map(function(p){
  const g=groupOf(p), ga=AREA_BY[g];
  const areaText=[p.a||'', ga?ga.t:'', ga?ga.s:'', ga?(ga.m||[]).join(' '):''].join(' ');
  const o={p:p};
  o.name=arFold(p.n);
  o.kw=arFold(p.k||'');
  o.cat=arFold(LABEL[p.c]||'');
  o.area=arFold(areaText);
  o.ad=arFold(p.ad||'');
  o.note=arFold(p.note||'');
  o.nameRaw=arNorm(p.n);
  o.nameC=o.name.replace(/ /g,'');
  o.kwC=o.kw.replace(/ /g,'');
  o.catC=o.cat.replace(/ /g,'');
  o.areaC=o.area.replace(/ /g,'');
  o.adC=o.ad.replace(/ /g,'');
  o.noteC=o.note.replace(/ /g,'');
  return o;
});
function qHit(v,vc,t,tc){
  if(!v) return 0;
  if((' '+v+' ').indexOf(' '+t+' ')>=0) return 3;
  if(t.length>=4&&v.split(' ').some(function(x){return x.indexOf(t)===0;})) return 2;
  if(tc.length>=5&&vc&&vc.indexOf(tc)>=0) return 1;
  return 0;
}
function searchScore(o,tokens,phrase,rawPhrase){
  let total=0;
  for(let i=0;i<tokens.length;i++){
    const t=tokens[i], tc=t.replace(/ /g,'');
    let best=0;
    for(let f=0;f<SEARCH_FIELDS.length;f++){
      const key=SEARCH_FIELDS[f][0];
      let w=SEARCH_FIELDS[f][1];
      if(key==='name'&&GENERIC[t]) w=50;
      const q=qHit(o[key],o[key+'C'],t,tc);
      if(q){ const v=w*(q===3?1:(q===2?0.85:0.6)); if(v>best) best=v; }
    }
    if(!best) return 0;
    total+=best;
  }
  if(phrase&&!(tokens.length===1&&GENERIC[tokens[0]])){
    if((' '+o.name+' ').indexOf(' '+phrase+' ')>=0) total+=90;
    else if(o.name.indexOf(phrase)>=0) total+=60;
  }
  if(rawPhrase&&(' '+o.nameRaw+' ').indexOf(' '+rawPhrase+' ')>=0) total+=30;
  if(tokens.length>1){
    let inName=0;
    for(let i=0;i<tokens.length;i++){ if((' '+o.name+' ').indexOf(' '+tokens[i]+' ')>=0) inName++; }
    if(inName===tokens.length) total+=40;
  }
  return total;
}
function searchList(q){
  const phrase=arFold(q);
  if(!phrase) return [];
  let tokens=phrase.split(' ').filter(function(t){return t&&!STOP[t];});
  if(!tokens.length) tokens=phrase.split(' ');
  const out=[];
  for(let i=0;i<SIDX.length;i++){
    const o=SIDX[i];
    if(!inArea(o.p)) continue;
    const s=searchScore(o,tokens,phrase,arNorm(q));
    if(s>0) out.push({p:o.p,s:s});
  }
  out.sort(function(a,b){
    if(b.s!==a.s) return b.s-a.s;
    const da=a.p.d==null?9e9:a.p.d, db=b.p.d==null?9e9:b.p.d;
    if(da!==db) return da-db;
    return String(a.p.n).localeCompare(String(b.p.n),'ar');
  });
  return out.map(function(x){return x.p;});
}
/* search-core:end */
const digitsOf=v=>String(v==null?'':v).replace(/\D/g,'');
/* موبايل مصري = 11 رقم ويبدأ 01. أي رقم تاني (زي الأرضي 02) مش موبايل ومفيش له واتساب */
const isMobileNum=d=>/^01\d{9}$/.test(d);
const phone=p=>digitsOf(p.ph);
/* كل الأرقام اللي في البيانات زي ما هي: الأساسي الأول وبعده الباقي، من غير تكرار */
const allPhones=p=>{const out=[];const add=v=>{const d=digitsOf(v);if(d&&out.indexOf(d)<0)out.push(d);};add(p.ph);(p.tels||[]).forEach(add);return out;};
/* لينك واتساب بس لو فيه رقم موبايل حقيقي — مش بنخترع رقم */
const waLink=p=>{const a=allPhones(p);for(let i=0;i<a.length;i++){if(isMobileNum(a[i]))return 'https://wa.me/2'+a[i];}return null;};
const mapsLink=p=>p.m||('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.n+' '+(p.ad||'')+' العبور'));
const isNew=p=>/^2026-12/.test(String(p.seen||''));
function rateHTML(p){
  if(!p.r) return '';
  return '<span class="star">★</span> <b style="color:var(--ink)">'+esc(p.r)+'</b>'+(p.rv?' <span style="color:var(--ink3)">('+esc(p.rv)+')</span>':'');
}
function pcard(p){
  const ph=hasPhoto(p);
  return '<a class="pcard'+(ph?'':' nopic')+'" href="'+placeHash(p.id)+'" data-place="'+esc(p.id)+'">'
   +(ph?'<div class="ph"><img data-src="'+esc(p.img)+'" alt="'+esc(p.n)+'">'
   +(isNew(p)?'<span class="pill new">جديد</span>':'')
   +(p.r?'<span class="pill">★ '+esc(p.r)+'</span>':'')+'</div>':'')
   +'<div class="pc"><h3>'+(ph?'':picoHTML(p))+esc(p.n)+'</h3>'
   +'<div class="meta">'+esc(LABEL[p.c])+' · '+esc(p.a)+'</div>'
   +'<div class="foot">'+rateHTML(p)+'<span style="margin-inline-start:auto;color:var(--ink3)">'+(p.d>0?dist(p.d):'')+'</span></div>'
   +'</div></a>';
}
function prow(p){
  const ph=hasPhoto(p);
  return '<a class="prow" href="'+placeHash(p.id)+'" data-place="'+esc(p.id)+'">'
   +(ph?'<div class="thumb"><img data-src="'+esc(p.img)+'" alt="'+esc(p.n)+'"></div>'
     :'<div class="thumb nopic"><img src="'+icat(p.c)+'" alt=""></div>')
   +'<div class="body"><h3>'+esc(p.n)+'</h3>'
   +'<div class="meta">'+esc(LABEL[p.c])+' · '+esc(p.a)+'</div>'
   +'<div class="foot">'+rateHTML(p)+((p.d>0)?'<span style="color:var(--ink3)">'+dist(p.d)+'</span>':'')+'</div></div>'
   +(allPhones(p).length?'<span class="call"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0-.6.4-1 1-1h3l1.5 4-2 1.5c1 2.5 3 4.5 5.5 5.5L14.5 13 18.5 14.5V18c0 .6-.4 1-1 1C10.6 19 4 12.4 4 5z"/></svg></span>':'')
   +'</a>';
}
function railHTML(){
  let h='<button class="chip '+(state.area?'':'on')+'" data-area="">كل العبور <b>'+P.length+'</b></button>';
  AREAS.forEach(a=>{const n=AC[a.k]||0;
    h+='<button class="chip '+(state.area===a.k?'on':'')+(n?'':' ghost')+'" data-area="'+esc(a.k)+'">'+esc(a.t)+(a.s?' <span class="sub">'+esc(a.s)+'</span>':'')+' <b>'+(n||'لسه')+'</b></button>';});
  return h;
}
const MAINICON={market:'market',food:'restaurants',cafe:'coffee',fresh:'veg',medical:'pharmacy',maintenance:'workshops',cars:'fuel',education:'school',beauty:'barber',home:'home',transport:'transport',sports:'gym'};
const MAINSVG={electronics:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>',shopping:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 016 0"/></svg>'};
function mainTile(m){
  const ic=MAINICON[m.k];
  if(ic) return '<img src="'+icat(ICON[ic]||ic)+'" alt="">';
  return MAINSVG[m.k]||'';
}
function catsHTML(){
  return CATS.map(c=>{const n=CNT[c[0]]||0;
    return '<a class="cat '+(n?'':'empty')+'" href="#/c/'+c[0]+'">'
      +(n?'':'<span class="badge">ابعت</span>')
      +'<img src="'+icat(c[0])+'" alt="'+esc(c[1])+'"><b>'+esc(c[1])+'</b><i>'+(n?n+' مكان':'فاضي')+'</i></a>';}).join('');
}
function viewTree(){
  const m=TAX.find(x=>x.k===state.tree);
  if(!m) return '<div class="empty-box"><h3>القسم مش موجود</h3><a class="btn" href="#/">رجوع للرئيسية</a></div>';
  const ic=MAINICON[m.k];
  let h='<section class="cathead">'+(ic?'<img src="'+icat(ICON[ic]||ic)+'" alt="">':'')+'<div><h1>'+esc(m.n)+'</h1><p>'+m.subs.length+' قسم فرعي · '+m.c+' مكان</p></div></section>';
  m.subs.forEach(s=>{
    const list=s.p.length?sortList(P.filter(p=>s.p.indexOf(p.id)>-1)):[];
    h+='<section class="tsub"><div class="tsub-h"><h3>'+esc(s.n)+'</h3><span>'+(list.length?list.length+' مكان':'لسه')+'</span></div>'
      +(list.length?'<div class="plist">'+list.map(prow).join('')+'</div>'
        :'<p class="tsub-e">لسه بنجمع '+esc(s.n)+'. لو تعرف حد كويس ابعتلنا اسمه ورقمه.</p>')
      +'</section>';
  });
  return h;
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
  let h='';
  if(state.area&&!all.length){
    h+='<div class="empty-box" style="margin-top:14px"><h3>مفيش أماكن في '+esc(areaShort(state.area))+' لسه</h3>'
      +'<p>الدليل فيه '+P.length+' مكان في العبور، بس مفيش ولا واحد مسجّل في '+esc(areaShort(state.area))+' لحد دلوقتي. اختار منطقة تانية من الشريط فوق، أو شوف كل العبور.</p>'
      +'<button class="btn" data-area="">شوف كل العبور</button></div>';
  }
  /* [معلّق بأمر أحمد - كارت «عندك شكوى؟» - الكود والبيانات زي ما هي، مش ممسوحة. للرجوع: شيل علامات التعليق من السطرين دول]
  h+='<a class="cmpb" href="complaint.html"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v5M12 17.5v.1"/><path d="M10.3 4.2L2.9 17.1A2 2 0 004.6 20h14.8a2 2 0 001.7-2.9L13.7 4.2a2 2 0 00-3.4 0z"/></svg></span><span class="t"><b>عندك شكوى؟</b><i>اختار النوع والمكان، والشكوى تتبعت واتساب لجهاز مدينة العبور الجديدة</i></span><span class="go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span></a>';
  */
  h+='<section class="sec"><div class="sec-h"><h2>الأقسام</h2><span>'+CATS.length+' قسم</span></div><div class="cats">'+catsHTML()+'</div></section>';
  h+=rowHTML('الأقرب ليك','مرتب بالأقرب من البستان',near,'#/c/all');
  h+=rowHTML('جديد في المدينة','اتضاف الشهر ده',fresh,'#/c/all');
  h+=rowHTML('الناس بتقيّمها عالي','',top,'#/c/all');
  if(all.length) h+='<section class="sec"><div class="sec-h"><h2>كل الأماكن</h2><span>'+all.length+' في '+(state.area?areaShort(state.area):'كل العبور')+'</span><a href="#/c/all">شوف الكل</a></div>'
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
function resultsHTML(list,catKey){
  if(!list.length){
    if(state.area){
      const nm=(catKey&&catKey!=='all')?(LABEL[catKey]||'أماكن'):'أماكن';
      return '<div class="empty-box"><h3>مفيش '+esc(nm)+' في '+esc(areaShort(state.area))+'</h3>'
        +'<p>مفيش ولا '+esc(nm==='أماكن'?'مكان':nm)+' مسجّل في '+esc(areaShort(state.area))+' لحد دلوقتي. اختار منطقة تانية من الشريط فوق، أو شوف كل العبور.</p>'
        +'<button class="btn" data-area="">شوف كل العبور</button></div>';
    }
    return '<div class="empty-box"><h3>مفيش نتايج</h3><p>جرّب كلمة تانية أو شوف كل العبور.</p><button class="btn" data-area="">شوف كل العبور</button></div>';
  }
  return '<div class="plist">'+list.map(prow).join('')+'</div>';
}
function emptyHTML(k){
  const nm=LABEL[k]||'';
  const total=P.filter(p=>p.c===k).length;
  if(state.area&&total){
    return '<div class="empty-box" style="margin-top:0">'
     +'<img src="'+icat(k)+'" alt="">'
     +'<h3>مفيش '+esc(nm)+' في '+esc(areaShort(state.area))+'</h3>'
     +'<p>فيه '+total+' '+esc(nm)+' في العبور، بس مفيش ولا واحد منهم في '+esc(areaShort(state.area))+'. شوف كل العبور أو اختار منطقة تانية.</p>'
     +'<button class="btn" data-area="">شوف كل العبور</button>'
     +'</div>';
  }
  return '<div class="empty-box" style="margin-top:0">'
   +'<img src="'+icat(k)+'" alt="">'
   +'<h3>لسه بنجمع '+esc(nm)+'</h3>'
   +'<p>'+(state.area?'مفيش '+esc(nm)+' مسجّلين في '+esc(areaShort(state.area))+' ولا في العبور كلها لحد دلوقتي.':'مفيش أماكن مسجّلة هنا لحد دلوقتي.')+' لو تعرف مكان كويس في العبور، ابعتهولنا بالاسم والرقم وهنضيفه.</p>'
   +'<a class="btn" href="'+WA+'?text='+encodeURIComponent('عايز أضيف مكان في العبور — القسم: '+nm)+'" target="_blank" rel="noopener">ابعت مكان على واتساب</a>'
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
    const an=state.area?areaName(state.area):'كل العبور';
    const ap=list.length?list.length+' مكان في '+an:('مفيش ولا مكان مسجّل في '+areaShort(state.area));
    return '<section class="cathead"><img src="'+icat('market')+'" alt=""><div><h1>كل الأماكن</h1><p>'+ap+'</p></div></section>'+sortsHTML()+resultsHTML(list,'all');
  }
  const list=catPlaces(k);
  const an=state.area?areaName(state.area):'كل العبور';
  const total=P.filter(p=>p.c===k).length;
  const cp=list.length?list.length+' مكان في '+an:(state.area?(total?'فيه '+total+' '+esc(LABEL[k])+' في العبور':'مفيش أماكن مسجلة لسه'):'مفيش أماكن مسجلة لسه');
  let h='<section class="cathead"><img src="'+icat(k)+'" alt=""><div><h1>'+esc(LABEL[k])+'</h1><p>'+cp+'</p></div></section>';
  h+=addYourselfHTML(k);
  if(!list.length) return h+emptyHTML(k);
  return h+sortsHTML()+resultsHTML(sortList(list),k);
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
    +(list.length? '<div class="plist">'+list.map(prow).join('')+'</div>'
      : (state.area
        ? '<div class="empty-box"><h3>مفيش نتايج لـ«'+esc(state.q.trim())+'» في '+esc(areaShort(state.area))+'</h3><p>البحث محصور في '+esc(areaShort(state.area))+' دلوقتي. شيل فلتر المنطقة أو جرّب كلمة تانية.</p><button class="btn" data-area="">شوف كل العبور</button></div>'
        : '<div class="empty-box"><h3>مفيش نتايج لـ«'+esc(state.q.trim())+'»</h3><p>مفيش مكان مسجّل بالكلمة دي. جرّب كلمة تانية، أو ابعتلنا المكان وهنضيفه.</p><a class="btn" href="'+WA+'?text='+encodeURIComponent('عايز أضيف مكان في العبور — بدوّر على: '+state.q.trim())+'" target="_blank" rel="noopener">ابعت مكان على واتساب</a></div>'));
  lazyObserve();
}
function viewSaved(){
  const list=P.filter(p=>saved.has(p.id));
  let h='<section class="cathead"><img src="'+icat('market')+'" alt=""><div><h1>المحفوظات</h1><p>'+list.length+' مكان</p></div></section>';
  if(!list.length) return h+'<div class="empty-box" style="margin-top:14px"><h3>لسه مفيش حاجة محفوظة</h3><p>دوس على القلب في أي مكان وهتلاقيه هنا.</p><a class="btn" href="#/">شوف الأماكن</a></div>';
  return h+'<div class="plist" style="margin-top:14px">'+list.map(prow).join('')+'</div>';
}
function openSheet(id,opts){
  const p=P.find(x=>x.id===id); if(!p) return false;
  const wa=waLink(p), on=saved.has(p.id), phones=allPhones(p), mainPh=phones[0]||'', extraPh=phones.slice(1);
  const askNum='https://wa.me/201149649698?text='+encodeURIComponent('رقم '+p.n+' — '+p.a+': ');
  const panel=$('#panel'), ph=hasPhoto(p);
  const btns='<button class="close" data-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
   +'<button class="savebtn '+(on?'on':'')+'" data-save="'+esc(p.id)+'"><svg viewBox="0 0 24 24" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round"><path d="M12 20s-7-4.5-7-9.5A4 4 0 0112 7a4 4 0 017 3.5C19 15.5 12 20 12 20z"/></svg></button>';
  panel.innerHTML='<div class="grab"></div>'
   +(ph?'<div class="heroimg"><img src="'+esc(p.img)+'" alt="'+esc(p.n)+'">'+btns+'</div>'
     :'<div class="sheettop">'+btns+'</div>')
   +'<div class="content">'
   +(ph?'<h2>'+esc(p.n)+'</h2>'
     :'<h2 class="withico">'+picoHTML(p)+'<span>'+esc(p.n)+'</span></h2>')
   +'<div class="tags"><span class="tag o">'+esc(LABEL[p.c])+'</span><span class="tag">'+esc(p.a)+'</span>'+((p.d>0)?'<span class="tag">'+dist(p.d)+'</span>':'')+'</div>'
   +(p.r?'<div class="rate-line">'+rateHTML(p)+'</div>':'')
   +(p.ad?'<div class="addr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span>'+esc(p.ad)+'</span></div>':'')
   +(p.note?'<div class="note">'+esc(p.note)+'</div>':'')
   +'<div class="pnums">'
   +(mainPh
      ?'<div class="pnum-main"><b dir="ltr">'+esc(mainPh)+'</b><a class="btn" href="tel:'+esc(mainPh)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0-.6.4-1 1-1h3l1.5 4-2 1.5c1 2.5 3 4.5 5.5 5.5L14.5 13 18.5 14.5V18c0 .6-.4 1-1 1C10.6 19 4 12.4 4 5z"/></svg>اتصل</a></div>'
      :'<a class="nonum" href="'+askNum+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 01-12.6 7.5L3 21l2-5.4A8.5 8.5 0 1121 11.5z"/></svg><span>الرقم مش متسجل — ابعتلنا رقمه</span></a>')
   +(extraPh.length?'<div class="pnum-extra"><i>أرقام تانية:</i>'+extraPh.map(n=>'<a href="tel:'+esc(n)+'" dir="ltr">'+esc(n)+'</a>').join('')+'</div>':'')
   +'</div>'
   +'<div class="acts2">'
   +(wa?'<a class="btn dark" href="'+wa+'" target="_blank" rel="noopener">واتساب</a>':'')
   +'<a class="btn ghost" href="'+esc(mapsLink(p))+'" target="_blank" rel="noopener" style="grid-column:1/-1">الاتجاهات على الخريطة</a>'
   +'</div></div>';
  watchFit(panel);
  $('#sheet').classList.add('open');
  document.body.style.overflow='hidden';
  if(!(opts&&opts.silent)){
    if(sheetBase===null){ sheetBase=location.hash||''; try{history.pushState({obSheet:id},'',placeHash(id));}catch(e){} }
    else { try{history.replaceState({obSheet:id},'',placeHash(id));}catch(e){} }
  }
  return true;
}
function closeSheet(fromPop){
  $('#sheet').classList.remove('open');
  document.body.style.overflow='';
  if(sheetBase!==null){
    const b=sheetBase; sheetBase=null; skipHashTo=b;
    if(!fromPop){ try{history.back();}catch(e){} }
  }
}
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
function scrollRail(){
  const rail=$('#rail'); if(!rail) return;
  const on=rail.querySelector('.chip.on'); if(!on) return;
  const rr=rail.getBoundingClientRect(), cr=on.getBoundingClientRect();
  if(!rr.width) return;
  const delta=(cr.left-rr.left)-(rr.width-cr.width)/2;
  if(Math.abs(delta)<2) return;
  const target=rail.scrollLeft+delta;
  try{ rail.scrollTo({left:target,behavior:'smooth'}); }catch(e){ rail.scrollLeft=target; }
}
function filterBarHTML(){
  if(!state.area) return '';
  return '<div class="wrap"><span class="flabel">فلتر</span>'
   +'<button class="fchip" data-area="" aria-label="شيل فلتر المنطقة">'+esc(areaShort(state.area))
   +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
}
function render(){
  $('#rail').innerHTML=railHTML();
  const fb=$('#fbar');
  if(fb){ const fh=filterBarHTML(); fb.innerHTML=fh; fb.hidden=!fh; }
  const tb=$('#topbanner');
  if(tb) tb.innerHTML = state.view==='home' ? '<div class="hban"><img src="img/banner-top.jpg" alt="دكاكنة العبور — كل محلات وخدمات العبور بين إيديك"></div>' : '';
  const app=$('#app');
  if(state.view==='home') app.innerHTML=viewHome();
  else if(state.view==='cat') app.innerHTML=viewCat();
  else if(state.view==='tree'){ app.innerHTML=viewTree(); }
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
  scrollRail();
}
let LO=null;
/* صورة طويلة أوي أو عريضة أوي (زي لوجو) تتعرض كاملة بـ contain بدل ما تتقص */
function fitCheck(i){
  if(!i.naturalWidth||!i.naturalHeight) return;
  const r=i.naturalWidth/i.naturalHeight;
  if(r<0.72||r>2.6) i.classList.add('fit'); else i.classList.remove('fit');
}
function watchFit(root){
  (root||document).querySelectorAll('img').forEach(function(i){
    if(i.dataset.fitw) return; i.dataset.fitw='1';
    if(i.complete&&i.naturalWidth) fitCheck(i);
    else i.addEventListener('load',function(){fitCheck(i);});
  });
}
function lazyObserve(){
  if(!('IntersectionObserver' in window)){ document.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.getAttribute('data-src');}); return; }
  if(LO) LO.disconnect();
  LO=new IntersectionObserver((es)=>{es.forEach(e=>{ if(e.isIntersecting){ const i=e.target; i.src=i.getAttribute('data-src'); i.removeAttribute('data-src'); LO.unobserve(i);} });},{rootMargin:'0px'});
  document.querySelectorAll('img[data-src]').forEach(i=>LO.observe(i));
  watchFit(document);
}
function route(){
  const h=location.hash||'#/';
  if(h.indexOf('#/p/')===0){
    let id=h.slice(4); try{ id=decodeURIComponent(id); }catch(e){}
    const p=P.find(x=>x.id===id);
    state.view='home'; state.cat=null; state.q='';
    render();
    if(!p){ try{history.replaceState({},'',baseURL());}catch(e){} return; }
    if(sheetBase===null){
      try{history.replaceState({obHome:1},'',baseURL());}catch(e){}
      sheetBase='';
      try{history.pushState({obSheet:id},'',placeHash(id));}catch(e){}
    }
    openSheet(id,{silent:true});
    return;
  }
  if(h.indexOf('#/t/')===0){ state.view='tree'; state.tree=h.slice(4); state.q=''; }
  else if(h.indexOf('#/c/')===0){ state.view='cat'; state.cat=h.slice(4); state.q=''; }
  else if(h.indexOf('#/saved')===0){ state.view='saved'; }
  else if(h.indexOf('#/search')===0){ state.view='search'; }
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
window.addEventListener('popstate',function(){ if(sheetBase!==null) closeSheet(true); });
window.addEventListener('hashchange',function(){
  if(skipHashTo!==null){ const s=skipHashTo; skipHashTo=null; if((location.hash||'')===s) return; }
  route();
});
route();
})();
