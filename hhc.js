/* PHC37 PWA — hhc.js (HHC-UI-1.0.0 · 24/12/2569) : ระบบดูแลสุขภาพที่บ้าน (HHC)
 * โหลดหลัง ltc_visit2.js · เพิ่มหน้า งานของฉัน / เยี่ยมบ้านคุณภาพ / รายงาน 6 เดือน และแท็บ "คุณภาพ" ในแฟ้ม
 * ใช้ทะเบียน นัด และผลเยี่ยมชุดเดียวกับ LTC เดิม · เซิร์ฟเวอร์: ltcsrc/HhcService.gs
 */
(function(){
'use strict';
const short=i=>hhcCfg('HHC'+i).short;
const CRIT=['ปัญหาสุขภาพซับซ้อนหรือมีภาวะพึ่งพิง (ADL ไม่เกิน 11)','เสี่ยงภาวะแทรกซ้อนหรือกลับเข้าโรงพยาบาล เช่น แผลกดทับ ใส่สายให้อาหาร สายสวนปัสสาวะ ควบคุมโรคได้ไม่ดี เสี่ยงหกล้ม','ผู้ดูแลต้องการการสนับสนุน เช่น ขาดความรู้และทักษะ หรือผู้ดูแลเป็นผู้สูงอายุ','สภาพแวดล้อมไม่เหมาะสม ขาดอุปกรณ์ที่จำเป็น หรือผู้ป่วยอยู่คนเดียว'];
const ST=[['ดีขึ้น','g'],['คงที่','b'],['แย่ลง','y'],['ภาวะแทรกซ้อน','r']],MO=['ต.ค.','พ.ย.','ธ.ค.','ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.'],QN=['ต.ค.–ธ.ค.','ม.ค.–มี.ค.','เม.ย.–มิ.ย.','ก.ค.–ก.ย.'];
const FEED=['กินเอง','มีคนป้อน','สายให้อาหาร (NG)','สายหน้าท้อง (PEG)'],TAI=['B5','B4','B3','C4','C3','C2','I3','I2','I1'],REASONS=['พ้นเกณฑ์','ย้ายที่อยู่','เสียชีวิต','ผู้ป่วยหรือญาติไม่ประสงค์','อื่น ๆ'];
const H={staff:null,user:'',who:null,home:null,ql:null,qf:'all',rep:null,rt:'quality',rh:0,cs:null,csFor:''};
const adlG=a=>a===''||a==null?'':(+a<=4?'ติดเตียง':+a<=11?'ติดบ้าน':'ติดสังคม');
const num=n=>Number(n||0).toLocaleString('th-TH'),q1=s=>esc(String(s==null?'':s).replace(/[^A-Za-z0-9_.\-]/g,''));
const stTag=s=>{const x=ST.find(v=>v[0]===s);return x?'<span class="hx-tag '+x[1]+'">'+esc(s)+'</span>':''};
const opts=(a,v)=>a.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(v==null?'':v)?' selected':'')+'>'+esc(o[1])+'</option>').join('');
const canEdit=()=>canDo('edit');
window.hhcTags=c=>(c.IsQuality?'<span class="hx-tag g">⭐ คุณภาพ</span> ':'')+(c.IsLTC?'<span class="hx-tag b">LTC</span>':'');

document.head.insertAdjacentHTML('beforeend','<style id="hhcCss">'+`
.hx-tag{display:inline-flex;align-items:center;border-radius:999px;padding:3px 10px;font-size:14px;font-weight:600;background:#F1F4F2;color:#3E4A44;white-space:nowrap}
.hx-tag.g{background:#E6F5EA;color:#14532D}.hx-tag.b{background:#E8F0FC;color:#1B4F9C}.hx-tag.y{background:#FFF3DF;color:#8A4B00}.hx-tag.r{background:#FDECEB;color:#A61B13}
.hx-kp{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-bottom:16px}
.hx-kp>*{background:#fff;border:1px solid var(--line,#dfe6e1);border-radius:14px;padding:14px 16px;text-align:left;font-size:15px;color:#3E4A44;min-height:78px;line-height:1.35}
.hx-kp b{display:block;font-size:28px;line-height:1.15;color:#1F2A24;font-variant-numeric:tabular-nums}.hx-kp .r b{color:#B42318}.hx-kp .y b{color:#8A4B00}.hx-kp .g b{color:#15703A}
.hx-kp button:hover,.hx-kp button:focus-visible{border-color:#15703A}
.hx-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}
.hx-card{margin-bottom:16px}.hx-card h2{font-size:18px;margin:0}.hx-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.hx-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0;border-top:1px solid #EDF1EE}.hx-row:first-of-type{border-top:0}
.hx-row small{display:block;font-size:14px;color:#55615B;line-height:1.5}.hx-nm{background:none;border:0;padding:0;text-align:left;font-weight:700;font-size:16px;color:#14532D;overflow-wrap:anywhere}.hx-nm:hover{text-decoration:underline}
.hx-qt b,.hx-qt .nw{white-space:nowrap}.hx-late{color:#B42318;font-weight:600}.hx-bar{height:8px;border-radius:9px;background:#E8EEEA;overflow:hidden;margin-top:6px}.hx-bar i{display:block;height:100%;background:#15703A;border-radius:9px}
.hx-qs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.hx-q{border:1px solid #DDE5E0;border-radius:12px;padding:13px;font-size:15px;line-height:1.65}.hx-q.now{border:2px solid #15703A}.hx-q.w{background:#FAFBFA;color:#55615B}.hx-q h3{font-size:15px;margin:0 0 6px;color:#1F2A24}
.hx-mo{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.hx-mo>div{border:1px dashed #D5DDD8;border-radius:10px;min-height:92px;padding:8px 10px;font-size:14px;line-height:1.5;color:#55615B}.hx-mo>div.v{border:1px solid #BBDDC5;background:#F3FAF5;color:#1F2A24}.hx-mo>div.now{border-color:#15703A;border-width:2px}.hx-mo b{display:block}
.hx-ch{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.hx-ch h3{font-size:15px;margin:0 0 4px}.hx-ch svg{width:100%;height:auto;display:block}
.hx-sec{font-weight:700;font-size:16px;margin:18px 0 6px;padding-top:14px;border-top:1px solid #E6ECE8}.hx-sec:first-child{margin-top:0;padding-top:0;border-top:0}
.hx-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.hx-f3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.hx-f small,.hx-f3 small{font-size:14px;color:#55615B}
.hx-yn{display:inline-flex;flex:none;border:1px solid #C9D4CD;border-radius:10px;overflow:hidden}.hx-yn button{border:0;background:#fff;min-height:44px;min-width:68px;font-size:15px}.hx-yn button+button{border-left:1px solid #C9D4CD}.hx-yn button[aria-pressed=true]{background:#14532D;color:#fff;font-weight:700}
.hx-ck{display:flex;gap:10px;align-items:flex-start;padding:10px 0;font-size:15px;line-height:1.5;min-height:44px}.hx-ck input{width:20px;height:20px;margin-top:2px;flex:none;accent-color:#15703A}
.hx-rs{margin-top:10px;border-radius:10px;padding:10px 13px;font-weight:600;font-size:15px;background:#E6F5EA;color:#14532D}.hx-rs.y{background:#FFF3DF;color:#8A4B00}
.hx-st{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}.hx-st button{min-height:46px;border:1px solid #C9D4CD;background:#fff;border-radius:10px;font-size:15px}.hx-st button[aria-pressed=true]{background:#14532D;border-color:#14532D;color:#fff;font-weight:700}
.hx-cmp{display:flex;gap:18px;align-items:center;font-size:15px}.hx-cmp b{display:block;font-size:24px}
.hx-err{color:#B42318;font-weight:600;font-size:15px;min-height:22px;margin-top:10px}
.hx-rp{width:100%;border-collapse:collapse;font-size:14px;min-width:980px}.hx-rp th,.hx-rp td{border:1px solid #D8E0DB;padding:7px 6px;text-align:center;font-variant-numeric:tabular-nums}.hx-rp th{background:#F1F5F2;font-weight:700}.hx-rp td:first-child,.hx-rp th.l{text-align:left}.hx-rp tr.t td{font-weight:700;background:#F7FAF8}
.hx-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
@media(max-width:1100px){.hx-kp{grid-template-columns:repeat(3,minmax(0,1fr))}.hx-qs{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){.hx-2,.hx-ch{grid-template-columns:1fr}.hx-mo{grid-template-columns:repeat(3,minmax(0,1fr))}.hx-kp{gap:8px}.hx-kp>*{padding:11px 12px;font-size:14px}.hx-kp b{font-size:24px}
.hx-qt{min-width:0!important}.hx-qt thead{display:none}.hx-qt,.hx-qt tbody{display:block}.hx-qt tr{display:block;padding:12px 0;border-top:1px solid #EDF1EE}.hx-qt td{display:block;border:0!important;padding:3px 0!important}}
@media(max-width:820px){.hx-nav{position:fixed;left:0;right:0;bottom:0;z-index:60;display:grid;grid-template-columns:repeat(4,1fr);background:#fff;border-top:1px solid #D8DED9;padding:4px 4px calc(4px + env(safe-area-inset-bottom))}.hx-nav button{border:0;background:none;min-height:54px;font-size:14px;color:#4A5550;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:12px}.hx-nav button.on{color:#14532D;font-weight:700;background:#EAF6EC}.content{padding-bottom:86px!important}}
@media(min-width:821px){.hx-nav{display:none}}
@media(max-width:560px){.hx-qs,.hx-f,.hx-f3{grid-template-columns:1fr}.hx-st{grid-template-columns:repeat(2,minmax(0,1fr))}.hx-row.yn{flex-wrap:wrap}}
`+'</style>');

/* ---------- หน้าใหม่ ---------- */
const page=(id,html)=>$('page-cases').insertAdjacentHTML('beforebegin','<section class="page" id="page-'+id+'" aria-hidden="true">'+html+'</section>');
const nurseSel=(id,fn)=>'<div class="field" style="max-width:320px;margin-bottom:14px"><label for="'+id+'">ผู้รับผิดชอบ</label><select class="select" id="'+id+'" onchange="'+fn+'(this.value)"></select></div>';
page('hhcmy','<div class="page-head"><div><h1>งานของฉัน</h1><p>สิ่งที่ต้องทำวันนี้และเดือนนี้</p></div></div>'+nurseSel('hxWhoMy','hhcSetWho')+'<div id="hxMy"></div>');
page('hhcq','<div class="page-head"><div><h1>เยี่ยมบ้านคุณภาพ</h1><p id="hxQSub"></p></div><div class="head-actions"><button class="btn primary" id="hxAdd" onclick="hhcEnrollOpen()">＋ คัดเข้าคุณภาพ</button></div></div>'+nurseSel('hxWhoQ','hhcSetWho')+'<div id="hxQ"></div>');
page('hhcrep','<div class="report-switch" role="tablist" aria-label="รายงาน"><button class="report-switch-tab active" role="tab" aria-selected="true">🏠 รายงาน HHC 6 เดือน</button><button class="report-switch-tab" role="tab" aria-selected="false" onclick="showPage(\'dashboard\')">📊 ผลการดำเนินงาน</button><button class="report-switch-tab" role="tab" aria-selected="false" onclick="showPage(\'reports\')">📄 เอกสาร PDF</button></div><div class="page-head"><div><h1>รายงาน HHC</h1><p>นับจากผลเยี่ยมและทะเบียนในระบบ</p></div><div class="head-actions"><button class="btn navy" onclick="hhcPrintReport()">🖨️ ดูก่อนพิมพ์</button></div></div><div class="hx-f3" style="max-width:760px;margin-bottom:14px"><div class="field"><label for="hxRt">ชุดข้อมูล</label><select class="select" id="hxRt" onchange="hhcRep()">'+opts([['quality','เยี่ยมบ้านคุณภาพ'],['area','ตามพื้นที่']])+'</select></div><div class="field"><label for="hxRy">ปีงบประมาณ</label><select class="select" id="hxRy" onchange="hhcRep()"></select></div><div class="field"><label for="hxRh">ช่วง</label><select class="select" id="hxRh" onchange="hhcRep()">'+opts([['1','ต.ค. – มี.ค.'],['2','เม.ย. – ก.ย.']])+'</select></div></div><div id="hxRep"></div>');
Object.assign(pageMeta,{hhcmy:['งานของฉัน',''],hhcq:['เยี่ยมบ้านคุณภาพ',''],hhcrep:['รายงาน','รายงาน HHC 6 เดือน']});
(function(){const n=new Date(),fy=n.getFullYear()+543+(n.getMonth()>=9?1:0),m=n.getMonth();$('hxRy').innerHTML=opts([fy,fy-1,fy-2].map(y=>[y,'ปี '+y]),fy);$('hxRh').value=m>=9||m<3?'1':'2'})();
document.querySelectorAll('#page-dashboard .report-switch,#page-reports .report-switch').forEach(b=>b.insertAdjacentHTML('afterbegin','<button class="report-switch-tab" role="tab" aria-selected="false" onclick="showPage(\'hhcrep\')">🏠 รายงาน HHC 6 เดือน</button>'));

const NAV=[['hhcmy','งาน','M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2'],['cases','รายชื่อ','M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6'],['visits','นัด','M4 11l8-7 8 7v9H4zM10 20v-5h4v5'],['','เพิ่มเติม','M4 7h16M4 12h16M4 17h16']];
document.body.insertAdjacentHTML('beforeend','<nav class="hx-nav" id="hxNav" aria-label="เมนูล่าง">'+NAV.map(n=>'<button type="button" data-p="'+n[0]+'" onclick="'+(n[0]?'showPage(\''+n[0]+'\')':'event.stopPropagation();toggleSidebar()')+'"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+n[2]+'"/></svg>'+n[1]+'</button>').join('')+'</nav>');
const oldShow=window.showPage;
window.showPage=function(name){
  if(name==='notifications')name='hhcmy';
  oldShow(name);
  document.querySelectorAll('#hxNav button').forEach(b=>{const on=b.dataset.p===(name==='detail'||name==='newcase'?'cases':name);b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  if(name==='hhcmy')loadHome();if(name==='hhcq')loadQ();if(name==='hhcrep')hhcRep();
};
async function call(fn,args,key){const r=await runRead(fn,[state.sessionToken].concat(args||[]),key);if(!isOk(r))throw new Error(r&&r.message||'โหลดไม่สำเร็จ');return r}
const busy=(id,t)=>{const e=$(id);if(e&&!e.innerHTML)e.innerHTML='<div class="empty">'+esc(t||'กำลังโหลด…')+'</div>'};
const fail=(id,e,fn)=>{$(id).innerHTML='<div class="empty">'+esc(e.message||String(e))+'<br><button class="btn small" style="margin-top:10px" onclick="'+fn+'()">ลองใหม่</button></div>'};
function setStaff(r){
  H.staff=r.staff||[];if(H.who===null)H.who=r.user;
  const me=String(state.user&&state.user.username||'').toLowerCase(),mine=H.staff.some(s=>s.Username===me);
  const o=[['all','พยาบาลทุกคน']].concat(H.staff.map(s=>[s.Username,(s.Username===me?'ของฉัน · ':'')+s.FullName]));
  if(!mine&&H.who===me)H.who='all';
  ['hxWhoMy','hxWhoQ'].forEach(id=>{$(id).innerHTML=opts(o,H.who)});
  const c=$('caseNurse');if(c&&!c.options.length){c.innerHTML=opts([['','พยาบาลทุกคน']].concat(o.slice(1)),mine?me:'')}
}
window.hhcSetWho=function(v){H.who=v;H.home=H.ql=null;$('hxMy').innerHTML=$('hxQ').innerHTML='';if(state.currentPage==='hhcq')loadQ();else loadHome()};

/* ---------- งานของฉัน ---------- */
let seqH=0,seqQ=0;
async function loadHome(){const s=++seqH;busy('hxMy');
  try{const r=await call('ltcUiHhcHome',[{User:H.who===null?'':H.who}]);if(s!==seqH)return;H.home=r;setStaff(r);drawHome()}
  catch(e){if(s===seqH)fail('hxMy',e,'hhcHome')}
  finally{try{window.P37Boot&&P37Boot.hide()}catch(e){}}}
window.hhcHome=loadHome;
const sub=x=>esc((x.CommunityName||'-')+' · '+(x.HHCGroupCode?'HHC '+x.HHCGroupCode.replace('HHC',''):'ยังไม่กำหนดกลุ่ม')+(x.Potential?' · '+x.Potential:''));
function apRow(x){const a=x.NextAppt;return '<div class="hx-row"><div><button class="hx-nm" onclick="openCase(\''+q1(x.CaseID)+'\')">'+esc(x.PatientName)+'</button><small>'+sub(x)+'</small><small>นัด '+esc(a.DateBE)+' '+esc(a.Window||'')+(a.Days<0?' · <span class="hx-late">เลย '+(-a.Days)+' วัน</span>':'')+'</small></div>'+(canDo('add')?'<button class="btn small primary" onclick="hhcVisit(\''+q1(a.ScheduleID)+'\',\''+q1(x.CaseID)+'\')">บันทึกเยี่ยม</button>':'')+'</div>'}
window.hhcVisit=async function(sid,cid){await openCase(cid);showDetailTab('history');return openVisitForm(sid,{caseID:cid})};
function box(id,title,rows,fn,none){const n=rows.length,L=6;return '<section class="card panel hx-card" id="'+id+'"><div class="hx-h"><h2>'+title+'</h2><span class="muted">'+num(n)+' ราย</span></div>'+(n?rows.slice(0,L).map(fn).join('')+(n>L?'<details><summary class="btn small" style="margin-top:8px;display:inline-flex">ดูอีก '+(n-L)+' ราย</summary>'+rows.slice(L).map(fn).join('')+'</details>':''):'<p class="muted">'+none+'</p>')+'</section>'}
function drawHome(){const r=H.home,go=id=>'document.getElementById(\''+id+'\').scrollIntoView({behavior:\'smooth\'})';
  $('hxMy').innerHTML='<div class="hx-kp"><button class="r" onclick="'+go('hxLate')+'"><b>'+num(r.overdue.length)+'</b>เลยนัด</button><button class="y" onclick="'+go('hxToday')+'"><b>'+num(r.today.length)+'</b>นัดวันนี้</button><button onclick="'+go('hxWeek')+'"><b>'+num(r.week.length)+'</b>ภายใน 7 วัน</button><div class="g"><b>'+num(r.visitedThisMonth)+'</b>เยี่ยมแล้วเดือนนี้</div><button onclick="hhcNoAppt()"><b>'+num(r.noAppt)+'</b>ยังไม่มีนัด</button><button onclick="showPage(\'hhcq\')"><b>'+num(r.quality)+(r.user==='all'?'':' / '+r.target)+'</b>เยี่ยมบ้านคุณภาพ</button></div>'+
  '<div class="hx-2"><div>'+box('hxLate','เลยนัด',r.overdue,apRow,'ไม่มีนัดที่เลยกำหนด')+box('hxToday','นัดวันนี้',r.today,apRow,'วันนี้ไม่มีนัด')+'</div><div>'+box('hxWeek','ภายใน 7 วัน',r.week,apRow,'ไม่มีนัดใน 7 วันนี้')+
  box('hxNeed','คุณภาพ: รอประเมินไตรมาส '+r.quarter,r.needQuarter,x=>'<div class="hx-row"><div><button class="hx-nm" onclick="hhcOpenQ(\''+q1(x.CaseID)+'\')">'+esc(x.PatientName)+'</button><small>'+sub(x)+' · ADL '+esc(x.ADL===''?'-':x.ADL)+'</small></div>'+(canEdit()?'<button class="btn small" onclick="hhcOpenQ(\''+q1(x.CaseID)+'\',1)">ประเมิน</button>':'')+'</div>',r.quality?'ประเมินครบแล้ว':'ยังไม่มีผู้รับบริการในกลุ่มคุณภาพ')+'</div></div>'}
window.hhcNoAppt=function(){if($('caseNurse'))$('caseNurse').value=H.who==='all'?'':H.who;state.caseDue='none';state.caseTag='';state.cases=[];showPage('cases')};
window.hhcOpenQ=async function(cid,assess){await openCase(cid);showDetailTab('quality');const r=await loadCase(cid);if(assess&&r)hhcQuarterOpen(r.quarter)};

/* ---------- เยี่ยมบ้านคุณภาพ ---------- */
async function loadQ(){const s=++seqQ;busy('hxQ');
  try{const r=await call('ltcUiHhcQuality',[{User:H.who===null?'':H.who}]);if(s!==seqQ)return;H.ql=r;setStaff(r);drawQ()}
  catch(e){if(s===seqQ)fail('hxQ',e,'hhcQ')}}
window.hhcQ=loadQ;window.hhcQF=function(k){H.qf=k;drawQ()};
function drawQ(){const r=H.ql,cq=r.quarter,stOf=x=>(x.Quarters[cq]||{}).Status||'';
  $('hxAdd').style.display=canEdit()?'':'none';$('hxQSub').textContent='เป้าหมายพยาบาล 1 คน '+r.target+' รายต่อปีงบประมาณ · ปี '+r.fiscalYearBE+' ไตรมาส '+cq;
  const F=[['all','ทั้งหมด']].concat(ST.map(s=>[s[0],s[0]]),[['none','ยังไม่ประเมิน']]),m=k=>r.rows.filter(x=>k==='all'||(k==='none'?!stOf(x):stOf(x)===k)),L=m(H.qf);
  const prog=(r.user==='all'?r.progress:r.progress.filter(p=>p.Username===r.user)).map(p=>'<div class="hx-row"><div style="flex:1;min-width:0"><b>'+esc(p.FullName)+'</b><div class="hx-bar"><i style="width:'+Math.min(100,p.Quality/r.target*100)+'%"></i></div></div><div style="text-align:right;flex:none"><b>'+p.Quality+' / '+r.target+'</b><small>ประเมินแล้ว '+p.Assessed+'</small></div></div>').join('');
  $('hxQ').innerHTML='<section class="card panel hx-card"><div class="hx-h"><h2>ความคืบหน้า</h2></div>'+(prog||'<p class="muted">ยังไม่มีเคสในความรับผิดชอบ</p>')+'</section><section class="card panel hx-card"><div class="hx-chips" role="group" aria-label="กรองตามสถานะ">'+F.map(f=>'<button type="button" class="case-chip'+(H.qf===f[0]?' on':'')+'" aria-pressed="'+(H.qf===f[0])+'" onclick="hhcQF(\''+f[0]+'\')">'+f[1]+' '+m(f[0]).length+'</button>').join('')+'</div>'+
  (L.length?'<table class="table hx-qt"><thead><tr><th>ผู้รับบริการ</th><th>กลุ่ม HHC</th><th>เกณฑ์</th><th>ADL คัดเข้า → ล่าสุด</th><th>เยี่ยมปีนี้</th><th>ไตรมาส '+cq+'</th><th></th></tr></thead><tbody>'+L.map(x=>'<tr><td><button class="hx-nm" onclick="hhcOpenQ(\''+q1(x.CaseID)+'\')">'+esc(x.PatientName)+'</button><br><span class="muted">'+esc(x.CaseSN)+' · '+esc(x.CommunityName||'-')+(r.user==='all'?' · '+esc(x.ResponsibleUserName):'')+'</span></td><td>'+caseHHCChip(x.HHCGroupCode)+'</td><td>'+(x.Criteria.length?'ข้อ '+x.Criteria.join(', '):'<span class="hx-tag y">ยังไม่ระบุเกณฑ์</span>')+'</td><td>ADL '+esc(x.EntryADL)+' → <b>'+esc(x.ADL===''?'-':x.ADL)+'</b> <span class="nw">'+esc(adlG(x.ADL))+'</span></td><td><span class="nw">เยี่ยม '+x.VisitCount+' / '+x.VisitTarget+'</span></td><td>'+(stTag(stOf(x))||'<span class="hx-tag">ยังไม่ประเมิน</span>')+'</td><td class="right">'+(canEdit()?'<button class="btn small" onclick="hhcOpenQ(\''+q1(x.CaseID)+'\',1)">'+(stOf(x)?'แก้ผล':'ประเมิน')+'</button>':'')+'</td></tr>').join('')+'</tbody></table>':'<div class="empty">'+(r.rows.length?'ไม่มีรายการในตัวกรองนี้':'ยังไม่มีผู้รับบริการในกลุ่มคุณภาพ')+'</div>')+'</section>'}

/* ---------- คัดเข้า / นำออก ---------- */
window.hhcEnrollOpen=async function(one){
  let L;try{if(one)L=[one];else{setLoading(true,'กำลังโหลดรายชื่อ…');L=(await call('ltcUiHhcCandidates',[{User:H.who===null?'':H.who}])).rows}}catch(e){toast(e.message,'err');return}finally{if(!one)setLoading(false)}
  if(!L.length){toast('ไม่มีผู้รับบริการที่คัดเข้าเพิ่มได้','err');return}
  const list=(q)=>opts(L.filter(x=>!q||(x.PatientName+' '+x.CaseSN+' '+x.HN).toLowerCase().includes(q)).map(x=>[x.CaseID,x.PatientName+' · '+(x.ADL===''?'ยังไม่มี ADL':'ADL '+x.ADL+' '+adlG(x.ADL))+' · '+(x.CommunityName||'-')]));
  openWorkflowModal('คัดเข้าเยี่ยมบ้านคุณภาพ',(one?'':'<div class="field" style="margin-bottom:10px"><label for="hxEs">ค้นหาชื่อ เลขเคส หรือ HN</label><input class="input" id="hxEs"></div>')+'<div class="field"><label for="hxEp">ผู้รับบริการ'+(one?'':' (เรียง ADL น้อยก่อน)')+'</label><select class="select" id="hxEp">'+list('')+'</select></div><p class="hx-sec">เข้าเกณฑ์ข้อใด (อย่างน้อย 1 ข้อ)</p>'+CRIT.map((t,i)=>'<label class="hx-ck"><input type="checkbox" id="hxC'+(i+1)+'"><span>'+(i+1)+'. '+esc(t)+'</span></label>').join('')+'<div class="hx-err" id="hxErr" role="alert"></div>','<button class="btn" onclick="closeWorkflowModal()">ยกเลิก</button><button class="btn primary" id="hxOk">คัดเข้า</button>');
  const cur=()=>L.find(x=>x.CaseID===$('hxEp').value),u=()=>{const x=cur(),ok=!!x&&x.ADL!==''&&+x.ADL<=11;$('hxC1').checked=ok;$('hxC1').disabled=!ok;$('hxErr').textContent=x&&x.ADL===''?'ยังไม่มีคะแนน ADL ให้กรอกในแฟ้มก่อน':''};
  $('hxEp').onchange=u;if($('hxEs'))$('hxEs').oninput=()=>{$('hxEp').innerHTML=list($('hxEs').value.trim().toLowerCase());u()};u();
  $('hxOk').onclick=()=>save($('hxOk'),async()=>{const k=[1,2,3,4].filter(i=>$('hxC'+i).checked);if(!cur())throw new Error('เลือกผู้รับบริการ');if(!k.length)throw new Error('เลือกเกณฑ์อย่างน้อย 1 ข้อ');
    await post('ltcUiHhcEnroll',[{CaseID:cur().CaseID,Criteria:k}]);toast('คัดเข้าเยี่ยมบ้านคุณภาพแล้ว','ok')});
};
window.hhcCritOpen=function(){const e=H.cs.enroll,cid=H.csFor;openWorkflowModal('แก้เกณฑ์ที่เข้า',CRIT.map((t,i)=>'<label class="hx-ck"><input type="checkbox" id="hxC'+(i+1)+'"'+(e.Criteria.indexOf(i+1)>=0?' checked':'')+(!i&&+e.EntryADL>11?' disabled':'')+'><span>'+(i+1)+'. '+esc(t)+'</span></label>').join('')+'<div class="hx-err" id="hxErr" role="alert"></div>','<button class="btn" onclick="closeWorkflowModal()">ยกเลิก</button><button class="btn primary" id="hxOk">บันทึก</button>');
  $('hxOk').onclick=()=>save($('hxOk'),async()=>{const k=[1,2,3,4].filter(i=>$('hxC'+i).checked);if(!k.length)throw new Error('เลือกเกณฑ์อย่างน้อย 1 ข้อ');await post('ltcUiHhcEnroll',[{CaseID:cid,Criteria:k,EditCriteria:true}]);toast('แก้เกณฑ์แล้ว','ok')})};
window.hhcOutOpen=function(){const cid=H.csFor;openWorkflowModal('นำออกจากกลุ่มคุณภาพ','<p>ผู้รับบริการยังอยู่ในทะเบียนตามปกติ และผลประเมินเดิมยังอยู่ครบ</p><div class="field" style="margin-top:12px"><label for="hxOr">เหตุผล</label><select class="select" id="hxOr">'+opts([['','เลือก']].concat(REASONS.map(x=>[x,x])))+'</select></div><div class="hx-err" id="hxErr" role="alert"></div>','<button class="btn" onclick="closeWorkflowModal()">ยกเลิก</button><button class="btn danger" id="hxOk">นำออก</button>');
  $('hxOk').onclick=()=>save($('hxOk'),async()=>{if(!val('hxOr'))throw new Error('เลือกเหตุผล');await post('ltcUiHhcUnenroll',[{CaseID:cid,Reason:val('hxOr')}]);toast('นำออกจากกลุ่มคุณภาพแล้ว','ok')})};
async function post(fn,args){const r=await run(fn,[state.sessionToken].concat(args));if(!isOk(r))throw new Error(String(r&&r.message||'บันทึกไม่สำเร็จ').replace(/^[^:]{2,30}: /,''));return r}
async function save(b,fn){if(b.disabled)return;const t=b.textContent;b.disabled=true;b.textContent='กำลังบันทึก…';$('hxErr').textContent='';
  try{await fn();ltcClearWorkflowDirty_('workflow');closeWorkflowModal();H.home=H.ql=null;state.cases=[];
    if(state.currentPage==='detail'&&state.currentBundle){const cid=state.currentBundle.case.CaseID;H.csFor='';ltcRefreshAfterSave_(cid);loadCase(cid)}else if(state.currentPage==='hhcq')loadQ();else if(state.currentPage==='hhcmy')loadHome()}
  catch(e){const x=$('hxErr');if(x){x.textContent=e.message||String(e);x.scrollIntoView({block:'nearest'})}b.disabled=false;b.textContent=t}}

/* ---------- แท็บคุณภาพในแฟ้ม ---------- */
const oldDetail=window.renderCaseDetail;
window.renderCaseDetail=function(b){
  oldDetail(b);const c=b.case||{},t=document.querySelector('#caseDetail .tabs');if(!t||!c.CaseID)return;
  t.querySelector('[data-tab=profile]').textContent='ข้อมูลการดูแล';
  t.insertAdjacentHTML('beforeend','<button class="tab-btn" data-tab="quality" onclick="showDetailTab(\'quality\')">คุณภาพ</button>');
  t.append(t.querySelector('[data-tab=house]'));t.insertBefore(t.querySelector('[data-tab=history]'),t.querySelector('[data-tab=quality]'));
  $('tab-house').insertAdjacentHTML('beforebegin','<section class="tab-panel" id="tab-quality"><div class="empty">กำลังโหลด…</div></section>');
  const h=$('caseDetail').querySelector('.detail-stats');if(h&&c.IsLTC!==false)h.insertAdjacentHTML('beforeend','<span class="hx-tag b">LTC</span>');
  const nd=$('detailNextDue'),f=nd&&nd.closest('.field');
  if(f)f.insertAdjacentHTML('afterend','<div class="field span-4"><label for="hxDep">ภาวะพึ่งพิง</label><select class="select" id="hxDep">'+opts([['','ยังไม่เลือก'],['1','กลุ่ม 1'],['2','กลุ่ม 2'],['3','กลุ่ม 3'],['4','กลุ่ม 4']],c.DependencyGroup)+'</select></div><div class="field span-4"><label for="hxTai">TAI</label><select class="select" id="hxTai">'+opts([['','ยังไม่ประเมิน']].concat(TAI.map(x=>[x,x])),c.TAICode)+'</select></div><div class="field span-6"><label for="hxHos">โรงพยาบาลที่รักษา</label><input class="input" id="hxHos" maxlength="120" value="'+esc(c.HospitalName||'')+'"></div><div class="field span-6"><label for="hxVol">อสส. / CG</label><input class="input" id="hxVol" maxlength="120" value="'+esc(c.VolunteerName||'')+'"></div><div class="span-12"><label class="hx-ck"><input type="checkbox" id="hxLtc"'+(c.IsLTC!==false?' checked':'')+'><span>อยู่ในโครงการ LTC</span></label></div>');
  const comp=$('caseHHCCompliance');if(comp)comp.insertAdjacentHTML('afterend','<div id="hxSide"></div>');
  if(H.csFor===c.CaseID&&H.cs)drawCase();else loadCase(c.CaseID);
  if(state.detailTab==='quality')showDetailTab('quality',{skipPersist:true});
};
const oldProfile=window.saveCaseProfile;
window.saveCaseProfile=async function(){const c=state.currentBundle&&state.currentBundle.case;
  if(c&&$('hxDep')){const n={DependencyGroup:val('hxDep'),TAICode:val('hxTai'),HospitalName:val('hxHos'),VolunteerName:val('hxVol'),IsLTC:$('hxLtc').checked};
    if(Object.keys(n).some(k=>k==='IsLTC'?n[k]!==(c.IsLTC!==false):n[k]!==String(c[k]||''))){try{await post('ltcUiHhcSaveCare',[c.CaseID,n]);Object.assign(c,n)}catch(e){toast(e.message,'err');return}}}
  H.csFor='';return oldProfile.apply(this,arguments)};
async function loadCase(cid){try{const r=(await call('ltcUiHhcCase',[cid])).hhc;if(!state.currentBundle||state.currentBundle.case.CaseID!==cid)return null;H.cs=r;H.csFor=cid;drawCase();return r}catch(e){if($('tab-quality'))$('tab-quality').innerHTML='<div class="empty">'+esc(e.message)+'</div>';return null}}
function spark(a,lo,hi){a=a.filter(x=>x[1]!==''&&isFinite(x[1]));if(!a.length)return '<p class="muted" style="padding:16px 0">ยังไม่มีข้อมูล</p>';const y=a.map(x=>+x[1]),mn=lo==null?Math.min(...y)-15:lo,mx=hi==null?Math.max(...y)+15:hi,X=i=>a.length<2?150:34+i*(232/(a.length-1)),Y=v=>98-(v-mn)/(mx-mn||1)*66,sh=a.length>6;
  return '<svg viewBox="0 0 300 128" role="img" aria-label="'+esc(a.map(x=>x.join(' ')).join(', '))+'"><path d="M14 104H286" stroke="#D8DED9"/><path d="'+a.map((x,i)=>(i?'L':'M')+X(i)+' '+Y(+x[1])).join('')+'" fill="none" stroke="#15703A" stroke-width="2.5"/>'+a.map((x,i)=>'<circle cx="'+X(i)+'" cy="'+Y(+x[1])+'" r="4" fill="#15703A"/>'+(sh&&i%2&&i!==a.length-1?'':'<text x="'+X(i)+'" y="'+(Y(+x[1])-9)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#1F2A24">'+esc(x[1])+'</text><text x="'+X(i)+'" y="121" text-anchor="middle" font-size="12" fill="#55615B">'+esc(x[0])+'</text>')).join('')+'</svg>'}
function links(l){const no='<span class="muted">โหลดไม่สำเร็จ</span>',d=l&&l.diaper,be=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+(+s.slice(0,4)+543):'';
  const right=!l?no:l.right?esc([l.right.main,l.right.sub].filter(Boolean).join(' / ')||'ยังไม่ระบุ'):'ไม่พบในเวชระเบียนกลาง';
  const dp=!d?no:d.state==='none'?'ไม่ได้อยู่ในทะเบียน':d.state==='closed'?'ปิดเคสแล้ว':d.state==='reserve'?'<span class="hx-tag y">รายชื่อสำรอง</span>':'<span class="hx-tag g">อยู่ในทะเบียน'+(d.group?' กลุ่ม '+esc(d.group):'')+'</span><small class="muted" style="display:block;font-size:14px;margin-top:4px">'+esc(['ยังไม่มีรอบรับ','เสนอโครงการฯ','ดำเนินการจัดซื้อจัดจ้าง','นัดรับ '+(be(d.date)||'ยังไม่ระบุวันที่')][d.step])+'</small>';
  return '<section class="case-hhc-card" id="hxLinks" style="margin-top:12px"><b>ข้อมูลจากระบบอื่น</b><div class="hx-row"><div><small>สิทธิ์การรักษา</small>'+right+'</div></div><div class="hx-row"><div><small>ผ้าอ้อมผู้ใหญ่</small>'+dp+'</div></div></section>'}
function drawCase(){const r=H.cs,p=$('tab-quality');if(!p||!r)return;const c=state.currentBundle.case,e=r.enroll,cq=r.quarter,has=Object.keys(r.quarters).length;
  const side=$('hxSide');if(side)side.innerHTML='<section class="case-hhc-card" style="margin-top:12px"><b>เยี่ยมบ้านคุณภาพ</b><div style="margin:8px 0">'+(e?(r.quarters[cq]?'ไตรมาส '+cq+': '+stTag(r.quarters[cq].Status):'<span class="hx-tag y">รอประเมินไตรมาส '+cq+'</span>'):'<span class="muted">ยังไม่ได้คัดเข้า'+(r.adl!==''&&r.adl!=null&&+r.adl<=11?' · ADL เข้าเกณฑ์ข้อ 1':'')+'</span>')+'</div><button class="btn small" onclick="showDetailTab(\'quality\')">'+(e?'ดูผลคุณภาพ':'คัดเข้าคุณภาพ')+'</button></section>'+links(r.links);
  if(!e&&!has&&!r.history.length){p.innerHTML='<section class="card panel"><h2>ยังไม่ได้คัดเข้าคุณภาพ</h2><p style="margin:8px 0 12px">'+(r.adl!==''&&r.adl!=null&&+r.adl<=11?'ADL '+esc(r.adl)+' เข้าเกณฑ์ข้อ 1 คัดเข้าได้':'ต้องเข้าเกณฑ์อย่างน้อย 1 ใน 4 ข้อ')+'</p>'+(canEdit()?'<button class="btn primary" onclick="hhcEnrollThis()">คัดเข้าคุณภาพ</button>':'')+'</section>';return}
  const by={};r.visits.forEach(v=>(by[v.Month]=by[v.Month]||[]).push(v));const nowM=(new Date().getMonth()+3)%12,sys=v=>String(v.BP||'').split('/')[0];
  const qh=q=>'<div style="margin-bottom:4px">'+stTag(q.Status)+'</div>ADL '+esc(q.EntryADL)+' → <b>'+esc(q.ADLScore)+'</b> '+esc(adlG(q.ADLScore))+'<br>ภาวะพึ่งพิงกลุ่ม '+esc(q.DependencyGroup)+[['วิธีให้อาหาร',q.FeedingMethod],['โภชนาการ',q.NutritionResult],['หกล้ม',q.FallResult]].filter(x=>x[1]).map(x=>'<br>'+x[0]+': '+esc(x[1])).join('')+(q.MiniCog?'<br>Mini-Cog: '+esc(q.MiniCog)+(/^\d$/.test(q.MiniCog)?(+q.MiniCog<=2?' (ผิดปกติ)':' (ปกติ)'):''):'')+(q.Detail?'<br><b>'+esc(q.Detail)+'</b>':'')+'<br><span class="muted">'+esc(q.AssessDateBE)+' · '+esc(q.AssessedByName)+'</span>';
  p.innerHTML='<section class="card panel hx-card"><div class="hx-h"><h2>ผลรายไตรมาส ปีงบประมาณ '+r.fiscalYearBE+'</h2>'+(e&&canEdit()?'<button class="btn primary" onclick="hhcQuarterOpen('+cq+')">'+(r.quarters[cq]?'แก้ผล':'ประเมิน')+'ไตรมาส '+cq+'</button>':'')+'</div><div class="hx-qs">'+QN.map((t,i)=>{const q=r.quarters[i+1];return '<div class="hx-q'+(q?'':' w')+(i+1===cq?' now':'')+'"><h3>ไตรมาส '+(i+1)+' · '+t+'</h3>'+(q?qh(q):(i+1>cq?'ยังไม่ถึงกำหนด':'ยังไม่ประเมิน')+(i+1<cq&&e&&canEdit()?'<br><button class="btn small" style="margin-top:8px" onclick="hhcQuarterOpen('+(i+1)+')">บันทึกย้อนหลัง</button>':''))+'</div>'}).join('')+'</div></section>'+
  '<section class="card panel hx-card"><div class="hx-h"><h2>การเยี่ยม 12 เดือน</h2><span class="muted">เดือนที่ว่างไม่นับว่าขาด</span></div><div class="hx-mo">'+MO.map((m,i)=>{const v=by[i]&&by[i][by[i].length-1];return '<div class="'+(v?'v':'')+(i===nowM?' now':'')+'"><b>'+m+'</b>'+(v?'วันที่ '+v.Day+(v.BP?'<br>'+esc(v.BP):'')+(v.Sugar?'<br>DTX '+esc(v.Sugar):'')+(by[i].length>1?'<br>'+by[i].length+' ครั้ง':''):'')+'</div>'}).join('')+'</div></section>'+
  '<section class="card panel hx-card"><div class="hx-h"><h2>แนวโน้ม</h2></div><div class="hx-ch"><div><h3>ความดันตัวบน (mmHg)</h3>'+spark(r.visits.map(v=>[v.Day+' '+MO[v.Month],sys(v)]))+'</div><div><h3>น้ำตาล DTX (mg/dL)</h3>'+spark(r.visits.map(v=>[v.Day+' '+MO[v.Month],v.Sugar]))+'</div><div><h3>ADL (0–20)</h3>'+spark((e?[['คัดเข้า',e.EntryADL]]:[]).concat([1,2,3,4].filter(i=>r.quarters[i]).map(i=>['ไตรมาส '+i,r.quarters[i].ADLScore])),0,20)+'</div></div></section>'+
  (e?'<section class="card panel hx-card"><div class="hx-h"><h2>เกณฑ์ที่เข้า</h2><span class="muted">คัดเข้า '+esc(e.EnrolledDateBE)+' · '+esc(e.EnrolledByName)+'</span></div>'+(e.Criteria.length?'':'<p class="hx-rs y">ยังไม่ได้ระบุเกณฑ์</p>')+e.Criteria.map(i=>'<p style="padding:4px 0">✓ ข้อ '+i+' '+esc(CRIT[i-1])+'</p>').join('')+(canEdit()?'<button class="btn small" style="margin:12px 8px 0 0" onclick="hhcCritOpen()">แก้เกณฑ์</button><button class="btn small danger" style="margin-top:12px" onclick="hhcOutOpen()">นำออกจากกลุ่มคุณภาพ</button>':'')+'</section>':'<section class="card panel hx-card"><p>นำออกจากกลุ่มคุณภาพแล้ว</p>'+(canEdit()?'<button class="btn" style="margin-top:10px" onclick="hhcEnrollThis()">คัดเข้าอีกครั้ง</button>':'')+'</section>')+
  (r.history.length?'<details class="card panel hx-card"><summary><b>ผลปีก่อน ('+r.history.length+')</b></summary><div class="hx-qs" style="margin-top:12px">'+r.history.map(q=>'<div class="hx-q"><h3>ไตรมาส '+q.Quarter+'/'+q.FiscalYearBE+'</h3>'+qh(q)+'</div>').join('')+'</div></details>':'');
}
window.hhcEnrollThis=function(){const c=state.currentBundle.case;hhcEnrollOpen({CaseID:c.CaseID,PatientName:c.PatientName,CaseSN:c.CaseSN,HN:c.HN,ADL:c.LatestADLScore==null?'':c.LatestADLScore,CommunityName:c.CommunityName})};

/* ---------- ประเมินไตรมาส ---------- */
window.hhcQuarterOpen=function(qn){
  const r=H.cs;if(!r||!r.enroll){toast('ต้องคัดเข้าคุณภาพก่อน','err');return}
  const c=state.currentBundle.case,o=r.quarters[qn]||{},F=o.Form||{},ff=F.Fall||{},fn=F.Nutrition||{},fc=F.MiniCog||{},full=r.fullQuarters.indexOf(qn)>=0,isNew=!r.quarters[qn],bed=isNew&&r.adl!==''&&r.adl!=null&&+r.adl<=4,A={};
  const b=v=>v===true?'1':v===false?'0':'';
  Object.assign(A,{fell:b(ff.fell),unsteady:b(ff.unsteady),fear:b(ff.fear),loss:b(fn.loss),appetite:b(fn.appetite),clock:b(fc.clock),w1:b(fc.w1),w2:b(fc.w2),w3:b(fc.w3),st:o.Status||'',sex:r.sex||''});
  const yn=(k,t)=>'<div class="hx-row yn"><div>'+t+'</div><div class="hx-yn" role="group" aria-label="'+esc(t)+'"><button type="button" data-k="'+k+'" data-v="1" aria-pressed="'+(A[k]==='1')+'">ใช่</button><button type="button" data-k="'+k+'" data-v="0" aria-pressed="'+(A[k]==='0')+'">ไม่ใช่</button></div></div>';
  const inp=(id,l,v,h)=>'<div class="field"><label for="'+id+'">'+l+'</label><input class="input" id="'+id+'" inputmode="decimal" value="'+esc(v==null?'':v)+'">'+(h?'<small>'+h+'</small>':'')+'</div>',sel=(id,l,os,v,h)=>'<div class="field"><label for="'+id+'">'+l+'</label><select class="select" id="'+id+'">'+opts(os,v)+'</select>'+(h?'<small>'+h+'</small>':'')+'</div>';
  openWorkflowModal('ประเมินไตรมาส '+qn+' · '+(c.PatientName||''),'<div id="hxQf"><p class="hx-sec">ความสามารถและภาวะพึ่งพิง</p><div class="hx-f">'+inp('hxA','ADL (0–20)',o.ADLScore,'<span id="hxAg"></span>')+sel('hxD','ภาวะพึ่งพิง',[['','เลือก'],['1','กลุ่ม 1'],['2','กลุ่ม 2'],['3','กลุ่ม 3'],['4','กลุ่ม 4']],o.DependencyGroup||(isNew?c.DependencyGroup:''),'เจ้าหน้าที่เลือกเอง')+'</div>'+
  (full?(r.sex?'':'<div class="hx-row yn"><div>เพศ (ใช้แปลผล)</div><div class="hx-yn"><button type="button" data-k="sex" data-v="M" aria-pressed="false">ชาย</button><button type="button" data-k="sex" data-v="F" aria-pressed="false">หญิง</button></div></div>')+
  '<p class="hx-sec">หกล้ม</p>'+yn('fell','เคยหกล้มใน 1 ปีที่ผ่านมา')+yn('unsteady','รู้สึกไม่มั่นคงขณะยืนหรือเดิน')+yn('fear','กังวลว่าจะหกล้ม')+'<div id="hxFb" class="hx-f">'+sel('hxFt','การทดสอบ',[['','เลือก'],['TUG','ลุกเดิน (TUG)'],['GRIP','แรงบีบมือ'],['UNABLE_RISK','ทดสอบไม่ได้ · เสี่ยง'],['UNABLE_OK','ทดสอบไม่ได้ · ไม่เสี่ยง']],ff.test)+'<div id="hxFv">'+inp('hxFx','<span id="hxFl"></span>',ff.value,'<span id="hxFh"></span>')+'</div></div><div class="hx-rs" id="hxFr" hidden></div>'+
  '<p class="hx-sec">โภชนาการ</p>'+sel('hxFd','วิธีให้อาหาร',[['','เลือก']].concat(FEED.map(x=>[x,x])),o.FeedingMethod)+'<label class="hx-ck"><input type="checkbox" id="hxNx"'+(fn.unable||bed?' checked':'')+'><span>ชั่งหรือวัดไม่ได้</span></label><div id="hxNb"><div class="hx-f3">'+inp('hxNw','น้ำหนัก (กก.)',fn.weight)+inp('hxNh','ส่วนสูง (ซม.)',fn.height)+inp('hxNd','Demi-span (ซม.)',fn.demi,'กลางอกถึงง่ามนิ้ว')+'</div><div id="hxN2">'+yn('loss','น้ำหนักลดโดยไม่ตั้งใจใน 3 เดือน')+yn('appetite','ความอยากอาหารลดลง')+'</div></div><div class="hx-rs" id="hxNr" hidden></div>'+
  '<p class="hx-sec">ความจำ (Mini-Cog)</p><label class="hx-ck"><input type="checkbox" id="hxMx"'+(fc.unable?' checked':'')+'><span>ประเมินไม่ได้ เช่น ไม่รู้สึกตัว สื่อสารไม่ได้</span></label><div id="hxMb">'+yn('clock','วาดนาฬิกา 11:10 น. ถูกต้อง')+yn('w1','จำคำที่ 1 ได้')+yn('w2','จำคำที่ 2 ได้')+yn('w3','จำคำที่ 3 ได้')+'</div><div class="hx-rs" id="hxMr" hidden></div>':'<p class="muted" style="margin-top:12px">ไตรมาสนี้ไม่ต้องประเมินโภชนาการ หกล้ม และ Mini-Cog</p>')+
  '<p class="hx-sec">สรุปสถานะ</p><div class="hx-cmp"><div>ADL ตอนคัดเข้า<b>'+esc(r.enroll.EntryADL)+'</b></div><span aria-hidden="true">→</span><div>ADL ครั้งนี้<b id="hxAc">–</b></div></div><div class="hx-st">'+ST.map(s=>'<button type="button" data-k="st" data-v="'+s[0]+'" aria-pressed="'+(A.st===s[0])+'">'+s[0]+'</button>').join('')+'</div><div class="field" style="margin-top:12px"><label for="hxDt">รายละเอียดเพิ่มเติม</label><input class="input" id="hxDt" maxlength="500" value="'+esc(o.Detail||'')+'"></div><div class="hx-err" id="hxErr" role="alert"></div></div>','<button class="btn" onclick="closeWorkflowModal()">ยกเลิก</button><button class="btn primary" id="hxOk">บันทึกผลไตรมาส</button>');
  const n=(id,a,z)=>{const v=val(id);return v!==''&&/^\d+(\.\d+)?$/.test(v)&&+v>=a&&+v<=z?+v:null},on=id=>$(id).checked,show=(id,t,bad)=>{const e=$(id);e.hidden=!t;e.textContent=t||'';e.className='hx-rs'+(bad?' y':'')};
  const fall=()=>{if(!A.fell||!A.unsteady||!A.fear)return null;if([A.fell,A.unsteady,A.fear].indexOf('1')<0)return 'ไม่เสี่ยง';const t=val('hxFt');if(t==='UNABLE_RISK')return 'ทดสอบไม่ได้ · เสี่ยง';if(t==='UNABLE_OK')return 'ทดสอบไม่ได้ · ไม่เสี่ยง';if(t==='TUG'){const v=n('hxFx',1,600);return v===null?null:v>=14?'เสี่ยง':'ไม่เสี่ยง'}if(t==='GRIP'){const v=n('hxFx',0,150);return v===null||!A.sex?null:v<(A.sex==='M'?28:18)?'เสี่ยง':'ไม่เสี่ยง'}return null};
  const calc=()=>{const w=n('hxNw',20,300),h=n('hxNh',80,230),d=n('hxNd',30,150);if(w===null||h===null||d===null||!A.sex)return null;const r2=x=>Math.round((x+1e-9)*100)/100,m=A.sex==='M',bm=r2(w/Math.pow(h/100,2)),i=r2(m?w/Math.pow(d/100,2):w/(d/100));return{t:'BMI '+bm+' · '+(m?'Demiquet ':'Mindex ')+i,k:bm<18.5||(m?i<76:i<56)}};
  const nut=()=>{if(on('hxNx'))return 'ชั่งหรือวัดไม่ได้';const x=calc();if(!x)return null;if(!x.k)return 'ไม่เสี่ยง';if(!A.loss||!A.appetite)return null;return A.loss==='1'||A.appetite==='1'?'เสี่ยงขาดสารอาหาร':'ไม่เสี่ยง'},cog=()=>on('hxMx')?'ประเมินไม่ได้':!A.clock||!A.w1||!A.w2||!A.w3?null:(A.clock==='1'?2:0)+[A.w1,A.w2,A.w3].filter(v=>v==='1').length;
  const u=()=>{const a=n('hxA',0,20);$('hxAg').textContent=a===null?'':adlG(a);$('hxAc').textContent=a===null?'–':a;if(!full)return;
    $('hxFb').hidden=[A.fell,A.unsteady,A.fear].indexOf('1')<0;$('hxFb').style.display=$('hxFb').hidden?'none':'';const t=val('hxFt');$('hxFv').style.display=t==='TUG'||t==='GRIP'?'':'none';$('hxFl').textContent=t==='GRIP'?'แรงบีบมือข้างที่มากกว่า (กก.)':'เวลา (วินาที)';$('hxFh').textContent=t==='GRIP'?'ชายต่ำกว่า 28 หญิงต่ำกว่า 18 = เสี่ยง':'ตั้งแต่ 14 วินาที = เสี่ยง';
    const f=fall();show('hxFr',f&&'ผล: '+f,f&&!/ไม่เสี่ยง$/.test(f));$('hxNb').style.display=on('hxNx')?'none':'';const x=on('hxNx')?null:calc();$('hxN2').style.display=x&&x.k?'':'none';const nn=nut();show('hxNr',on('hxNx')?'':(x?x.t+(nn?' · ผล: '+nn:' · ตอบ 2 ข้อด้านบนเพื่อสรุปผล'):''),nn?nn!=='ไม่เสี่ยง':x&&x.k);
    $('hxMb').style.display=on('hxMx')?'none':'';const m=cog();show('hxMr',m===null||on('hxMx')?'':'ผล: '+m+' คะแนน '+(m<=2?'(ผิดปกติ)':'(ปกติ)'),m!==null&&m<=2)};
  $('hxQf').addEventListener('click',e=>{const t=e.target.closest('button[data-k]');if(!t)return;A[t.dataset.k]=t.dataset.v;$('hxQf').querySelectorAll('button[data-k="'+t.dataset.k+'"]').forEach(x=>x.setAttribute('aria-pressed',String(x===t)));u()});
  $('hxQf').addEventListener('input',u);$('hxQf').addEventListener('change',u);u();
  $('hxOk').onclick=()=>save($('hxOk'),async()=>{const bo=k=>A[k]===''?'':A[k]==='1',a=n('hxA',0,20);if(a===null||a%1)throw new Error('กรอก ADL 0–20');if(!val('hxD'))throw new Error('เลือกภาวะพึ่งพิง');
    if(full){if(fall()===null)throw new Error('ประเมินหกล้มให้ครบ');if(!val('hxFd'))throw new Error('เลือกวิธีให้อาหาร');if(nut()===null)throw new Error('ประเมินโภชนาการให้ครบ หรือเลือก "ชั่งหรือวัดไม่ได้"');if(cog()===null)throw new Error('ประเมิน Mini-Cog ให้ครบ หรือเลือก "ประเมินไม่ได้"')}
    if(!A.st)throw new Error('เลือกสรุปสถานะ');if(A.st==='ภาวะแทรกซ้อน'&&!val('hxDt'))throw new Error('พิมพ์ว่ามีภาวะแทรกซ้อนอะไร');
    const p={CaseID:c.CaseID,Quarter:qn,ADLScore:a,DependencyGroup:val('hxD'),Status:A.st,Detail:val('hxDt'),Sex:A.sex};
    if(full)Object.assign(p,{FeedingMethod:val('hxFd'),Fall:{fell:bo('fell'),unsteady:bo('unsteady'),fear:bo('fear'),test:val('hxFt'),value:val('hxFx')},Nutrition:on('hxNx')?{unable:true}:{weight:val('hxNw'),height:val('hxNh'),demi:val('hxNd'),loss:bo('loss'),appetite:bo('appetite')},MiniCog:on('hxMx')?{unable:true}:{clock:bo('clock'),w1:bo('w1'),w2:bo('w2'),w3:bo('w3')}});
    await post('ltcUiHhcSaveQuarter',[p]);toast('บันทึกผลไตรมาส '+qn+' แล้ว: '+A.st,'ok')});
};

/* ---------- รายงาน 6 เดือน ---------- */
let seqR=0;
window.hhcRep=async function(){const s=++seqR;$('hxRep').innerHTML='<div class="empty">กำลังโหลด…</div>';
  try{const r=(await call('ltcUiHhcReport',[{Type:val('hxRt'),FiscalYearBE:val('hxRy'),Half:val('hxRh')}])).report;if(s!==seqR)return;H.rep=r;$('hxRep').innerHTML=repHtml(r)}catch(e){if(s===seqR)fail('hxRep',e,'hhcRep')}};
const repNote=r=>[r.total.NoAge?'ไม่มีวันเกิด '+r.total.NoAge:'',r.total.NoSex?'ไม่ระบุเพศ '+r.total.NoSex:'',r.total.NoHHC?'ไม่กำหนดกลุ่ม HHC '+r.total.NoHHC:'',r.total.NoADL?'ยังไม่มี ADL '+r.total.NoADL:''].filter(Boolean).join(' · ');
function repTable(rows,total,first,target){const cells=x=>[x.Total+(target&&x!==total?' / '+target:''),x.Under60,x.Over60,x.Male,x.Female].concat(x.HHC,[x.Bed,x.Home,x.Social,x.Visits]).map(v=>'<td>'+esc(v)+'</td>').join('');
  return '<table class="hx-rp"><thead><tr><th rowspan="2" class="l">'+first+'</th><th rowspan="2">'+(target?'จำนวน / เป้า':'จำนวน')+'</th><th colspan="2">อายุ</th><th colspan="2">เพศ</th><th colspan="6">กลุ่มผู้ป่วย HHC</th><th colspan="3">กลุ่มศักยภาพ</th><th rowspan="2">ครั้งที่เยี่ยม</th></tr><tr><th>&lt; 60 ปี</th><th>60 ปีขึ้นไป</th><th>ชาย</th><th>หญิง</th>'+[1,2,3,4,5,6].map(i=>'<th title="'+short(i)+'">'+i+'</th>').join('')+'<th>ติดเตียง</th><th>ติดบ้าน</th><th>ติดสังคม</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.Name)+'</td>'+cells(x)+'</tr>').join('')+'<tr class="t"><td>รวม</td>'+cells(total)+'</tr></tbody></table>'}
const qTable=r=>'<table class="hx-rp" style="min-width:0"><thead><tr><th class="l">สถานะ</th>'+QN.map((t,i)=>'<th>ไตรมาส '+(i+1)+'</th>').join('')+'</tr></thead><tbody>'+ST.map(s=>'<tr><td>'+s[0]+'</td>'+r.quarterStatus[s[0]].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
function repHtml(r){if(!r.started)return '<div class="empty">ยังไม่ถึงช่วงเวลานี้</div>';if(!r.total.Total)return '<div class="empty">ยังไม่มีข้อมูลในช่วงนี้</div>';const q=r.type==='quality',n=repNote(r),W='<div class="table-wrap">';
  return '<section class="card panel hx-card"><div class="hx-h"><h2>แยกตามพยาบาล</h2><span class="muted">ข้อมูล ณ '+esc(r.asOfBE)+'</span></div>'+W+repTable(r.rows,r.total,'พยาบาล',q?r.target:0)+'</div><p class="muted" style="margin-top:10px">กลุ่ม HHC: '+[1,2,3,4,5,6].map(i=>i+' '+short(i)).join(' · ')+'</p>'+(n?'<p class="hx-rs y">ข้อมูลที่ยังขาด: '+esc(n)+'</p>':'')+'</section>'+(q?'<section class="card panel hx-card"><div class="hx-h"><h2>สรุปสถานะรายไตรมาส (ราย)</h2></div>'+W+qTable(r)+'</div></section>':'<section class="card panel hx-card"><div class="hx-h"><h2>แยกตามชุมชน</h2></div>'+W+repTable(r.communities,r.total,'ชุมชน',0)+'</div></section>')}
window.hhcPrintReport=function(){const r=H.rep;if(!r||!r.started||!r.total.Total){toast('ยังไม่มีข้อมูลให้พิมพ์','err');return}const q=r.type==='quality',y=r.fiscalYearBE,span=r.half===1?'ตุลาคม '+(y-1)+' – มีนาคม '+y:'เมษายน '+y+' – กันยายน '+y,n=repNote(r);
  PHC37Print.print(PHC37Print.document({title:'สรุปรวมผู้ป่วย HHC '+(q?'คุณภาพ':'ตามพื้นที่'),systemName:'ระบบดูแลสุขภาพที่บ้าน (HHC)',meta:[['ช่วง',span]],printedBy:(state.user||{}).fullName||'',orientation:'landscape',density:'compact',
    bodyHtml:repTable(r.rows,r.total,'พยาบาล',q?r.target:0)+'<p>กลุ่ม HHC: '+[1,2,3,4,5,6].map(i=>i+' '+short(i)).join(' · ')+(n?'<br>ข้อมูลที่ยังขาด: '+esc(n):'')+'</p>'+(q?qTable(r):repTable(r.communities,r.total,'ชุมชน',0)),
    signatures:['ผู้จัดทำ','ผู้อำนวยการศูนย์บริการสาธารณสุข'],extraCss:'.hx-rp{width:100%;border-collapse:collapse;margin-bottom:8px}.hx-rp th,.hx-rp td{border:1px solid #555;padding:3px 4px;text-align:center}.hx-rp td:first-child,.hx-rp th.l{text-align:left}.hx-rp tr.t td{font-weight:700}'}),{onDone:e=>{if(e)toast('เปิดหน้าพิมพ์ไม่สำเร็จ','err')}})};

/* ---------- ทะเบียน: ตัวกรองผู้รับผิดชอบ + ป้าย ---------- */
state.caseTag='';
$('caseCommunity').closest('.field').insertAdjacentHTML('beforebegin','<div class="field"><label for="caseNurse">ผู้รับผิดชอบ</label><select class="select" id="caseNurse" onchange="loadCases(\'browse\')"></select></div>');
const oldBrowse=window.loadCasesBrowse;
window.loadCasesBrowse=async function(o){if(!H.staff){try{setStaff(await call('ltcUiHhcHome',[{User:''}]))}catch(e){}}return oldBrowse(o)};
const oldChips=window.renderCaseChips;
window.renderCaseChips=function(){oldChips();const b=$('caseChips');if(!b||!b.innerHTML)return;const c=(state.caseBrowse||{}).counts||{},t=state.caseTag;
  b.insertAdjacentHTML('beforeend',[['quality','⭐ คุณภาพ',c.quality],['ltc','LTC',c.ltc]].map(x=>'<button type="button" class="case-chip'+(t===x[0]?' on':'')+'" aria-pressed="'+(t===x[0])+'" onclick="hhcTag(\''+x[0]+'\')">'+x[1]+' '+num(x[2])+'</button>').join(''))};
window.hhcTag=function(k){state.caseTag=state.caseTag===k?'':k;loadCasesBrowse(0)};
const oldClear=window.clearCaseFilters;window.clearCaseFilters=function(){setVal('caseNurse','');state.caseTag='';oldClear()};
window.HHC_UI='HHC-UI-1.0.0';
})();
