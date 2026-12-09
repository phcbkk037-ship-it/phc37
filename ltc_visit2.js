/* ===== LTC-VISIT2-UI-1.0.0 (09/12/2569) บันทึกการเยี่ยมแบบใหม่ (แบบ A) =====
 * แท็บ "การเยี่ยม": รอเยี่ยม (นัดที่ยังเปิด) + เยี่ยมแล้ว · ฟอร์มเดียวกดบันทึกครั้งเดียว (ltcUiSaveVisitOnce)
 * ร่างเก็บในเครื่องอัตโนมัติ · หมุดที่ยืนยันแล้วไม่ต้องติ๊กซ้ำ · นัดครั้งถัดไปท้ายฟอร์ม · ลบรายการเยี่ยม (superadmin / admin)
 * ไฟล์นี้โหลดหลังโค้ดหลักของ ltc.html และแทนที่ฟังก์ชันชื่อเดิม (ปุ่ม/หน้าอื่นที่เรียกชื่อเดิมใช้แบบใหม่ทันที)
 */
(function(){
const V2_DRAFT='ltcVisitDraft:';
try{const st=document.createElement('style');st.id='ltcVisit2Css';st.textContent='.v2-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}\n#visitDraftBar{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}#visitDraftBar.hide{display:none}\n.v2-draft{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:#FFF8E6;border:1px solid #F0D48A;border-radius:12px;padding:10px 14px;font-size:14px}\n.v2-list{display:flex;flex-direction:column}\n.v2-row{display:grid;grid-template-columns:140px minmax(0,1fr) minmax(120px,190px) auto;gap:12px;align-items:center;padding:12px 6px;border-top:1px solid var(--line,#D8DED9)}\n.v2-row:first-child{border-top:0}.v2-row.late{background:#FFF6F5}\n.v2-date b{display:block;font-size:16px}.v2-date span,.v2-main span{display:block;font-size:13px;color:var(--muted,#4A5550)}\n.v2-main b{display:block;font-size:15px}.v2-tags{display:flex;flex-wrap:wrap;gap:6px}.v2-row .action-row{justify-content:flex-end}\n.v2-tag{display:inline-block;font-size:12.5px;font-weight:600;border-radius:999px;padding:2px 10px;background:#EEF1EF;color:#4A5550;white-space:nowrap}\n.v2-tag.bad{background:#FDECEB;color:#B42318}.v2-tag.warn{background:#FFF1D6;color:#8A5A00}.v2-tag.ok{background:#EAF6EC;color:#15703A}.v2-tag.draft{background:#FFF1D6;color:#8A5A00}.v2-tag.info{background:#E6F1FB;color:#1D4E89}\n.v2-closed{margin-top:10px;font-size:14px}.v2-closed summary{cursor:pointer;color:var(--muted,#4A5550);padding:6px 0}.v2-mini{padding:4px 6px;color:var(--muted,#4A5550)}\n.v2-sec{border-top:1px solid var(--line,#D8DED9);padding:16px 0 6px}.v2-sec h3{margin:0 0 12px;font-size:16px;display:flex;align-items:center;gap:8px}\n.v2-sec.need{background:#FFF8F2;margin:0 -8px;padding-left:8px;padding-right:8px;border-radius:10px}\n.v2-n{width:24px;height:24px;border-radius:50%;background:var(--ok,#15703A);color:#fff;font-size:13px;display:inline-flex;align-items:center;justify-content:center;flex:none}\n.v2-opts{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}\n.v2-opt{display:flex;gap:8px;align-items:center;border:1px solid #A9B3AD;border-radius:12px;padding:9px 12px;font-size:15px;cursor:pointer;background:#fff}\n.v2-opt.on{border:2px solid var(--ok,#15703A);background:#EAF6EC}.v2-opt.block{display:flex;flex-direction:column;align-items:stretch;margin-bottom:8px}\n.v2-optline{display:flex;flex-wrap:wrap;gap:8px;align-items:center;cursor:pointer}#v2ApptNote{margin-bottom:10px}#v2DateNote{margin-top:6px}.v2-indent{padding-left:26px;margin-top:8px}.v2-indent.hide,#v2NextWrap.hide{display:none}\n.v2-pin-ok{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:#F4F7F4;border-radius:12px;padding:12px 14px}.v2-okline{color:var(--ok,#15703A);font-size:14px}\n.v2-pin-need{font-weight:600;color:#B42318;margin-bottom:8px}\n.v2-draftnote{background:#FFF8E6;border:1px solid #F0D48A;border-radius:10px;padding:8px 12px;font-size:14px;margin-bottom:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.v2-draftnote.hide{display:none}\n.v2-foot-note{font-size:13px;color:var(--muted,#4A5550);margin-right:auto}\n.v2-delwarn{background:#FFF8E6;border:1px solid #F0D48A;border-radius:10px;padding:10px 14px;margin-bottom:12px;font-size:14px}.v2-delwarn ul{margin:6px 0 0;padding-left:20px}\n.v2-sec .span-5{grid-column:span 5}.v2-sec .span-7{grid-column:span 7}\n@media(max-width:820px){.v2-sec .span-5,.v2-sec .span-7{grid-column:1/-1}.v2-row{grid-template-columns:1fr;gap:6px}.v2-row .action-row{justify-content:flex-start}.v2-indent{padding-left:0}}';document.head.appendChild(st)}catch(e){}
function v2Today0(){const d=new Date();d.setHours(0,0,0,0);return d}
function v2Day(v){if(!v)return null;const d=v instanceof Date?new Date(v.getTime()):new Date(v);if(isNaN(d.getTime()))return null;d.setHours(0,0,0,0);return d}
function v2DaysFrom(v){const d=v2Day(v);if(!d)return null;return Math.round((d.getTime()-v2Today0().getTime())/86400000)}
function v2Status(x){const k=String(x&&x.ScheduleStatus||'').toLowerCase();return k==='visited'?'completed':(k||'planned')}
function v2Open(x){return ['planned','confirmed','in_progress'].indexOf(v2Status(x))>=0}
function v2Pad(n){return String(n).padStart(2,'0')}
function v2BE(d){return v2Pad(d.getDate())+'/'+v2Pad(d.getMonth()+1)+'/'+(d.getFullYear()+543)}
function v2IsAdmin(){const a=state.access||{};const role=String(a.role||(state.user&&state.user.role)||'').toLowerCase();return role==='superadmin'||role==='admin'||!!(a.isSuperadmin)}
function v2Case(){return state.currentBundle&&state.currentBundle.case||null}
function v2Tag(cls,text){return '<span class="v2-tag '+cls+'">'+esc(text)+'</span>'}
function v2DueTag(x){
  const n=v2DaysFrom(x.PlannedVisitDate);if(n===null)return '';
  if(n<0)return v2Tag('bad','เลยนัด '+(-n)+' วัน');if(n===0)return v2Tag('warn','วันนี้');return v2Tag('mute','อีก '+n+' วัน');
}
function v2DraftKey(caseID,scheduleID){return V2_DRAFT+String(caseID||'')+':'+(scheduleID||'free')}
function v2DraftGet(k){try{const t=localStorage.getItem(k);return t?JSON.parse(t):null}catch(e){return null}}
function v2DraftSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function v2DraftDel(k){try{localStorage.removeItem(k)}catch(e){}}
function v2DraftsOf(caseID){
  const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(V2_DRAFT+caseID+':')===0){const d=v2DraftGet(k);if(d)out.push({key:k,d:d})}}}catch(e){}
  return out;
}

/* ---------- แท็บการเยี่ยม ---------- */
window.renderSchedules=function(rows){
  rows=(rows||[]).slice();
  const open=rows.filter(v2Open).sort((a,b)=>(Date.parse(a.PlannedVisitDate)||0)-(Date.parse(b.PlannedVisitDate)||0));
  const closed=rows.filter(x=>!v2Open(x)&&['cancelled','missed'].indexOf(v2Status(x))>=0);
  v2RenderDraftBar();
  let h='';
  if(!open.length)h+='<div class="empty">ไม่มีนัดที่รอเยี่ยม</div>';
  else h+='<div class="v2-list">'+open.map(x=>{
    const caseID=x.CaseID||(v2Case()&&v2Case().CaseID),draft=v2DraftGet(v2DraftKey(caseID,x.ScheduleID));
    const n=v2DaysFrom(x.PlannedVisitDate);
    return '<div class="v2-row'+(n!==null&&n<0?' late':'')+'"><div class="v2-date"><b>'+esc(x.PlannedVisitDateBE||'-')+'</b><span>'+esc(x.VisitWindow||'ไม่ระบุช่วงเวลา')+'</span></div>'+
      '<div class="v2-main"><b>'+esc(x.VisitType||'เยี่ยมบ้าน')+' · '+esc(x.Priority||'ปกติ')+'</b><span>'+
        esc([x.AssignedUserName?('ผู้รับผิดชอบ '+x.AssignedUserName):'',x.RescheduledFromDateBE?('เลื่อนจาก '+x.RescheduledFromDateBE):'',x.RescheduleReason&&x.RescheduleReason.indexOf('บันทึกเยี่ยมย้อนหลัง')<0?x.RescheduleReason:''].filter(Boolean).join(' · '))+'</span></div>'+
      '<div class="v2-tags">'+v2DueTag(x)+(draft?v2Tag('draft','มีร่าง'):'')+(x.IsStuckInProgress||v2Status(x)==='in_progress'?v2Tag('mute','ค้างจากแบบเดิม'):'')+'</div>'+
      '<div class="action-row">'+scheduleActionButtons(x)+'</div></div>';
  }).join('')+'</div>';
  if(closed.length)h+='<details class="v2-closed"><summary>นัดที่ยกเลิก / ไม่ได้เยี่ยม ('+closed.length+')</summary>'+closed.map(x=>
    '<div class="v2-mini">'+esc(x.PlannedVisitDateBE||'-')+' · '+esc(v2Status(x)==='missed'?'ไม่ได้เยี่ยม':'ยกเลิก')+(x.CancelReason?' · '+esc(x.CancelReason):'')+'</div>').join('')+'</details>';
  return h;
};
window.renderVisits=function(rows){
  rows=(rows||[]).filter(x=>String(x.VisitStatus)==='completed'||String(x.ResultStatus)==='completed');
  if(!rows.length)return '<div class="empty">ยังไม่มีการเยี่ยมที่บันทึกแล้ว</div>';
  rows=rows.slice().sort((a,b)=>visitSortKey(b)-visitSortKey(a)||Number(b.VisitNo||0)-Number(a.VisitNo||0));
  return '<div class="v2-list">'+rows.map(x=>{
    const r=x.Result||{},facts=[r.BP?'BP '+r.BP:'',r.OxygenSaturation?'SpO₂ '+r.OxygenSaturation+'%':'',r.ADLScore!==undefined&&r.ADLScore!==''?'ADL '+r.ADLScore:''].filter(Boolean).join(' · ');
    return '<div class="v2-row"><div class="v2-date"><b>'+esc(x.VisitDateBE||'-')+'</b><span>'+esc(x.StartTime?x.StartTime+' น.':'')+' · ครั้งที่ '+esc(x.VisitNo||'-')+'</span></div>'+
      '<div class="v2-main"><b>'+esc(x.VisitType||'-')+(x.LeadVisitorName?' · '+esc(x.LeadVisitorName):'')+'</b><span>'+esc(facts)+(r.ResultSummary?(facts?' · ':'')+'สรุป: '+esc(resultSummaryLabel(r.ResultSummary)):'')+'</span>'+
        (x.LatestReferral?'<div class="visit-referral-line">'+referralStatusBadge(x.LatestReferral)+'</div>':'')+'</div>'+
      '<div class="v2-tags">'+v2Tag('ok','บันทึกแล้ว')+(x.IsRetro?v2Tag('mute','ย้อนหลัง'):'')+'</div>'+
      '<div class="action-row">'+visitActionButtons(x)+'</div></div>';
  }).join('')+'</div>';
};
window.scheduleActionButtons=function(x){
  const id=esc(x.ScheduleID||'');const out=[];
  const inCase=state.currentPage==='detail'&&v2Case()&&String(v2Case().CaseID)===String(x.CaseID);
  if(canDo('edit')&&x.CanReschedule)out.push('<button class="btn small" onclick="openRescheduleModal(\''+id+'\')">เลื่อน</button>');
  if(canDo('edit')&&x.CanMarkMissed&&v2DaysFrom(x.PlannedVisitDate)!==null&&v2DaysFrom(x.PlannedVisitDate)<=0)out.push('<button class="btn small" onclick="openCancelScheduleModal(\''+id+'\',true)">ไม่ได้เยี่ยม</button>');
  if(canDo('edit')&&x.CanCancel)out.push('<button class="btn small" onclick="openCancelScheduleModal(\''+id+'\',false)">ยกเลิก</button>');
  if(canDo('edit')&&x.CanReassign&&!inCase)out.push('<button class="btn small" onclick="openReassignScheduleModal(\''+id+'\')">มอบหมายแทน</button>');
  if(canDo('add')&&(x.CanRecordVisit||v2Open(x)))out.push('<button class="btn small primary" onclick="openVisitForm(\''+id+'\')">บันทึกการเยี่ยม</button>');
  if(x.CanViewResult)out.push('<button class="btn small" onclick="viewVisitResult(\''+esc(x.VisitID||'')+'\')">ดูผล</button>');
  if(!inCase)out.push('<button class="btn small" onclick="openCase(\''+esc(x.CaseID||'')+'\')">เปิดเคส</button>');
  return out.join('');
};
window.visitActionButtons=function(x){
  const id=esc(x.VisitID||'');const out=[];
  if(String(x.VisitStatus)!=='completed'&&String(x.ResultStatus)!=='completed'){
    if(canDo('add')&&x.ScheduleID)out.push('<button class="btn small primary" onclick="openVisitForm(\''+esc(x.ScheduleID)+'\')">บันทึกการเยี่ยม</button>');
    return out.join('')||'<span class="muted">-</span>';
  }
  out.push('<button class="btn small" onclick="viewVisitResult(\''+id+'\')">ดูผล'+(v2IsAdmin()?' / ลบ':'')+'</button>');
  if(canDo('add')&&x.LatestReferral&&x.LatestReferral.CanSend)out.push('<button class="btn small warn" onclick="sendPendingReferral(\''+esc(x.LatestReferral.LTCReferralID||'')+'\',\''+esc(x.CaseID||'')+'\')">'+(x.LatestReferral.CanRetry?'ส่งอีกครั้ง':'ส่งต่อ')+'</button>');
  return out.join('');
};
function v2RenderDraftBar(){
  const bar=document.getElementById('visitDraftBar'),c=v2Case();if(!bar)return;
  const ds=c?v2DraftsOf(c.CaseID):[];
  if(!ds.length){bar.innerHTML='';bar.classList.add('hide');return}
  bar.classList.remove('hide');
  bar.innerHTML=ds.map(o=>{const s=o.d.scheduleID||'';return '<div class="v2-draft"><span><b>มีร่างที่ยังไม่ได้บันทึก</b> · '+esc(o.d.label||'')+' · พิมพ์ค้างไว้เมื่อ '+esc(o.d.savedAtBE||'-')+' (เก็บในเครื่องนี้ ยังไม่เข้าระบบ)</span>'+
    '<span class="action-row"><button class="btn small" onclick="ltcVisit2DropDraft(\''+esc(o.key)+'\')">ทิ้งร่าง</button><button class="btn small primary" onclick="openVisitForm(\''+esc(s)+'\')">ทำต่อ</button></span></div>'}).join('');
}
window.ltcVisit2DropDraft=async function(key){
  const ok=await showConfirmDialog({title:'ทิ้งร่างนี้?',message:'ข้อมูลที่พิมพ์ค้างไว้จะหายไป',icon:'!',tone:'warn',confirmText:'ทิ้งร่าง'});if(!ok)return;
  v2DraftDel(key);v2RenderDraftBar();const b=state.currentBundle;if(b){const box=$('caseScheduleList');if(box)box.innerHTML=renderSchedules(b.schedules||[])}
};

/* ---------- ฟอร์มบันทึกการเยี่ยม ---------- */
function v2PinConfirmed(l){const k=String(l&&l.PinStatus||'').toLowerCase();return k==='ยืนยันแล้ว'||k==='verified'||k==='confirmed'}
function v2HasPin(l){return !!(l&&l.Latitude!==undefined&&l.Latitude!==''&&l.Longitude!==undefined&&l.Longitude!=='')}
function v2PinFull(l){
  const hasPin=v2HasPin(l),oLat=hasPin?Number(l.Latitude):'',oLon=hasPin?Number(l.Longitude):'';
  return '<div class="pin-confirm-card"><p>'+(hasPin?'ลากหมุดหรือแตะแผนที่ให้ตรงกับตัวบ้าน แล้วติ๊กยืนยันด้านล่าง':'บ้านนี้ยังไม่มีหมุด กรุณาแตะตำแหน่งตัวบ้านบนแผนที่ หรือใช้ตำแหน่งปัจจุบัน')+'</p>'+
    '<div class="manual-pin-map pin-confirm-map" id="visitMap"></div>'+
    '<div class="manual-pin-coords"><span id="visitPinCoords">'+(hasPin?'ตำแหน่งเดิมกำลังโหลด':'ยังไม่ได้เลือกตำแหน่ง')+'</span><span id="visitPinSource">วิธีระบุ: ปักหมุดบนแผนที่</span></div>'+
    '<div class="pin-confirm-tools">'+(hasPin?'<button type="button" class="btn" onclick="restoreVisitOriginalPin()">⌖ ใช้หมุดเดิม</button>':'')+
      '<button type="button" class="btn" onclick="useCurrentLocation(\'visit\')">◎ ใช้ตำแหน่งปัจจุบัน</button></div>'+
    '<div class="pin-confirm-fields"><div class="field"><label>Latitude</label><input class="input" id="visitLat" type="number" step="any" value="'+esc(hasPin?l.Latitude:'')+'" oninput="manualCoordinateInput(\'visit\')"></div>'+
      '<div class="field"><label>Longitude</label><input class="input" id="visitLon" type="number" step="any" value="'+esc(hasPin?l.Longitude:'')+'" oninput="manualCoordinateInput(\'visit\')"></div>'+
      '<div class="field"><label>ความแม่นยำ GPS (เมตร)</label><input class="input" id="visitAccuracy" type="number" step="any" value="" readonly></div></div>'+
    '<label class="pin-confirm-check"><input type="checkbox" id="visitPinConfirmed"> <span>หมุดนี้ตรงกับบ้านผู้ป่วย</span></label>'+
    '<input type="hidden" id="visitOriginalLat" value="'+esc(oLat)+'"><input type="hidden" id="visitOriginalLon" value="'+esc(oLon)+'"></div>';
}
function v2HouseText(b){const h=b.household||{},c=b.case||{};return [h.HouseNo?('บ้านเลขที่ '+h.HouseNo):'',h.Soi?('ซ.'+h.Soi):'',h.Road?('ถ.'+h.Road):'',c.CommunityName||h.CommunityName||''].filter(Boolean).join(' ')||(h.AddressText||'ไม่ระบุที่อยู่')}
window.ltcVisit2EditPin=function(){
  const box=$('v2PinBox'),b=state.currentBundle||{};if(!box)return;
  box.innerHTML=v2PinFull(b.location||{});box.dataset.mode='edit';pinSources.visit='manual_map';setTimeout(()=>initPinMap('visit',true),60);
};
function v2Suggest(c,fromDate){
  const t=Number(c&&c.VisitTargetPerYear||0),days=t>0?Math.max(7,Math.round(365/t)):30;
  const d=new Date((fromDate||new Date()).getTime());d.setHours(0,0,0,0);d.setDate(d.getDate()+days);
  const t0=v2Today0();if(d.getTime()<t0.getTime())d.setTime(t0.getTime()+days*86400000);
  return {date:d,days:days,label:(c&&c.HHCGroupCode?hhcGroupDisplay(c.HHCGroupCode)+' · ':'')+(t>0?'ปีละ '+t+' ครั้ง (ทุก ~'+days+' วัน)':'ทุก '+days+' วัน')};
}
async function v2LoadBundle(caseID){
  let b=state.currentBundle&&state.currentBundle.case&&String(state.currentBundle.case.CaseID)===String(caseID)&&!state.currentBundle.relatedPending?state.currentBundle:null;
  if(b)return b;
  setLoading(true,'กำลังโหลดข้อมูลเคส...');
  try{
    const r=await run('ltcUiGetCaseBundle',[state.sessionToken,caseID]);if(!isOk(r))throw new Error(r&&r.message||'โหลดข้อมูลเคสไม่สำเร็จ');
    b={case:r.case,household:r.household,location:r.location,comorbidities:r.comorbidities||[],caregivers:r.caregivers||[],schedules:r.schedules||[],visits:r.visits||[]};
    if(state.currentPage!=='detail')state.currentBundle=b;
    return b;
  }finally{setLoading(false)}
}
let V2_CTX=null,V2_T=null;
window.openVisitForm=async function(scheduleID,opts){
  opts=opts||{};
  let sch=scheduleID?findScheduleLocal(scheduleID):null;
  const caseID=sch?sch.CaseID:(opts.caseID||(v2Case()&&v2Case().CaseID));
  if(!caseID){toast('กรุณาเปิดเคสก่อน','err');return}
  let b;try{b=await v2LoadBundle(caseID)}catch(e){toast(e.message||String(e),'err');return}
  const c=b.case||{},l=b.location||{};
  const openRows=(b.schedules||[]).filter(v2Open).sort((x,y)=>(Date.parse(x.PlannedVisitDate)||0)-(Date.parse(y.PlannedVisitDate)||0));
  if(scheduleID&&!sch)sch=openRows.find(x=>String(x.ScheduleID)===String(scheduleID))||null;
  if(scheduleID&&!sch){toast('ไม่พบนัดนี้ หรือนัดถูกบันทึกไปแล้ว','err');return}
  const cg=(b.caregivers||[]).find(x=>x.IsPrimary===true||String(x.IsPrimary).toUpperCase()==='TRUE')||(b.caregivers||[])[0]||{};
  V2_CTX={caseID:caseID,case:c,bundle:b,draftKey:v2DraftKey(caseID,scheduleID||''),pinMode:v2HasPin(l)&&v2PinConfirmed(l)?'ok':'need'};
  const radio=(val,label,checked)=>'<label class="v2-opt'+(checked?' on':'')+'"><input type="radio" name="v2Appt" value="'+esc(val)+'" '+(checked?'checked':'')+' onchange="ltcVisit2ApptChange()"> <span>'+label+'</span></label>';
  const appt=openRows.map(x=>radio(x.ScheduleID,'<b>นัด '+esc(x.PlannedVisitDateBE||'-')+'</b> · '+esc(x.VisitType||'เยี่ยมบ้าน'),String(x.ScheduleID)===String(scheduleID))).join('')+
    radio('','ไม่ผูกนัด (เยี่ยมนอกนัด / บันทึกย้อนหลัง)',!scheduleID);
  const sg=v2Suggest(c,new Date());
  const pin=V2_CTX.pinMode==='ok'
    ?'<div class="v2-pin-ok"><span>📍 <b>'+esc(v2HouseText(b))+'</b><br><span class="v2-okline">✓ หมุดยืนยันแล้ว · ไม่ต้องยืนยันซ้ำ</span></span><button type="button" class="btn small" onclick="ltcVisit2EditPin()">แก้หมุด / บ้านย้าย</button></div>'
    :'<div class="v2-pin-need">'+(v2HasPin(l)?'บ้านนี้ยังไม่ได้ยืนยันหมุด':'บ้านนี้ยังไม่มีหมุด')+' · ยืนยันครั้งเดียว ครั้งต่อไปไม่ต้องทำอีก</div>'+v2PinFull(l);
  const sec=(n,t,body,extra)=>'<section class="v2-sec'+(extra?' '+extra:'')+'"><h3><span class="v2-n">'+n+'</span>'+t+'</h3>'+body+'</section>';
  const body='<div class="visit-summary"><b>'+esc(c.PatientName||'-')+'</b> · '+esc(c.CaseSN||'')+(c.HHCGroupCode?' · '+esc(hhcGroupDisplay(c.HHCGroupCode)):'')+'</div>'+
    '<div id="v2DraftNote" class="v2-draftnote hide"></div>'+
    sec(1,'ครั้งนี้คือการเยี่ยมตามนัดไหน','<div class="v2-opts">'+appt+'</div><div class="muted" id="v2ApptNote"></div>'+
      '<div class="form-grid">'+buddhistCalendarInput('visitStartDate','วันที่เยี่ยม (พ.ศ.)',buddhistDateInput(new Date()),'span-3')+
      modalInput('visitStartTime','เวลาเยี่ยม (24 ชม.)',nowTimeInput(),'text','span-3','inputmode="numeric" maxlength="5" placeholder="09:30" onblur="normalizeTime24Field(this)"')+
      modalInput('visitTeam','พยาบาลผู้เยี่ยม',state.user.fullName||state.user.username||'','text','span-6','')+
      modalInput('visitInformant','ผู้ให้ข้อมูล',cg.CaregiverName||c.PrimaryCaregiverName||'','text','span-4','')+
      modalInput('visitInformantRelation','ความสัมพันธ์',cg.Relationship||c.PrimaryCaregiverRelation||'','text','span-4','')+
      '<div id="v2TypeWrap" class="field span-4">'+'<label>ประเภทการเยี่ยม</label><select class="select" id="visitRetroType">'+['เยี่ยมติดตาม','เยี่ยมครั้งแรก','เยี่ยมเร่งด่วน','ประเมินซ้ำ','ดูแลประคับประคอง','อื่น ๆ'].map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></div>'+
      '</div><div id="v2DateNote" class="muted"></div>')+
    sec(2,'บ้าน','<div id="v2PinBox">'+pin+'</div>',V2_CTX.pinMode==='ok'?'':'need')+
    sec(3,'สัญญาณชีพและคะแนนประเมิน','<div class="form-grid">'+
      modalInput('resultBP','ความดันโลหิต (mmHg)','','text','span-4','inputmode="numeric" oninput="updateBPInterpretation()"')+
      modalInput('resultPulse','ชีพจร','','number','span-2','min="0" max="300"')+
      modalInput('resultTemp','อุณหภูมิ °C','','number','span-2','min="30" max="45" step="0.1"')+
      modalInput('resultSpO2','SpO₂ %','','number','span-2','min="0" max="100"')+
      modalInput('resultADL','ADL',c.LatestADLScore===undefined?'':c.LatestADLScore,'number','span-2','min="0" max="20" step="1"')+
      '<div class="field span-4"><label>ผลความดันโลหิต</label><div id="resultBPInterpretation" class="bp-result gray"></div></div>'+
      modalSelect('resultSugarType','การอดอาหาร',[['fasting','อดอาหาร'],['nonfasting','ไม่อดอาหาร']],'nonfasting','span-3')+
      modalInput('resultSugar','น้ำตาลปลายนิ้ว (mg/dL)','','number','span-2','min="0" max="1000" step="0.1" oninput="updateSugarInterpretation()"')+
      '<div class="field span-3"><label>เกณฑ์น้ำตาล</label><div id="resultSugarInterpretation" class="bp-result gray"></div></div>'+
      '</div><div class="muted">ช่องที่ไม่ได้วัด เว้นว่างได้</div>')+
    sec(4,'การดูแลและการส่งต่อ','<div class="form-grid">'+
      modalTextarea('resultIntervention','การดูแล/หัตถการที่ทำ','','span-6')+modalTextarea('resultAdvice','คำแนะนำผู้ป่วยและผู้ดูแล','','span-6')+
      modalTextarea('resultUrgent','ประเด็นเร่งด่วน (ถ้ามี)','','span-12')+
      '<div class="field span-12"><label class="switch-line"><input type="checkbox" id="resultReferral" onchange="toggleReferralFields()"> ต้องส่งต่อกลุ่มงานอื่น (เช่น IMC กายภาพ)</label></div>'+
      '<div id="resultReferralFields" class="referral-fields hide"><div class="field span-4"><label class="required">กลุ่มงานที่ต้องส่ง</label><select class="select" id="resultReferralWorkGroup">'+referralWorkGroupOptions('')+'</select></div>'+
      '<div class="field span-8"><label class="required">เหตุผลการส่งต่อ</label><textarea class="textarea" id="resultReferralReason"></textarea></div></div></div>')+
    sec(5,'สรุปผลการเยี่ยม','<div class="form-grid">'+modalTextarea('resultSummary','สรุปผลการเยี่ยม (บังคับ)','','span-12')+'</div>')+
    sec(6,'นัดครั้งถัดไป','<div id="v2NextWrap">'+
      '<div class="v2-opt block on"><label class="v2-optline"><input type="radio" name="v2Next" value="next" checked onchange="ltcVisit2NextChange()"> <b>นัดเยี่ยมครั้งถัดไป</b> <span class="v2-tag info" id="v2Sugg">แนะนำ '+esc(sg.label)+'</span></label>'+
        '<div class="form-grid v2-indent" id="v2NextFields">'+buddhistCalendarInput('resultNextDate','วันที่ (พ.ศ.)',v2BE(sg.date),'span-4')+
        modalSelect('resultNextWindow','ช่วงเวลา',['ไม่ระบุช่วงเวลา','เช้า','บ่าย'],'ไม่ระบุช่วงเวลา','span-3')+
        modalInput('resultNextReason','เหตุผล/เป้าหมาย','','text','span-5','')+'</div></div>'+
      '<div class="v2-opt block"><label class="v2-optline"><input type="radio" name="v2Next" value="none" onchange="ltcVisit2NextChange()"> ยังไม่นัดตอนนี้ (เคสยังเปิดอยู่)</label></div>'+
      '<div class="v2-opt block"><label class="v2-optline"><input type="radio" name="v2Next" value="stop" onchange="ltcVisit2NextChange()"> หยุดเยี่ยม / ปิดเคส</label>'+
        '<div class="form-grid v2-indent hide" id="v2StopFields"><div class="field span-5"><label for="resultStopSel">เหตุผล</label><select class="select" id="resultStopSel" onchange="ltcVisit2NextChange()"><option value="">— เลือก —</option>'+LTC_STOP_REASONS.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div>'+
        '<div class="field span-7 hide" id="v2StopOtherWrap"><label>ระบุเหตุผลอื่น</label><input class="input" id="resultNoFollowupOther"></div></div></div>'+
    '</div><div class="muted" id="v2HistNote"></div>');
  openWorkflowModal('บันทึกการเยี่ยม',body,'<span class="v2-foot-note" id="v2SavedNote">ร่างเก็บในเครื่องอัตโนมัติ · ยังไม่เข้าระบบจนกว่าจะกดบันทึก</span><button class="btn" onclick="closeWorkflowModal()">ยกเลิก</button><button class="btn primary" id="v2SaveBtn" onclick="ltcVisit2Save()">บันทึกการเยี่ยม</button>');
  const mb=$('workflowModalBody');
  if(mb){mb.addEventListener('input',v2DraftSoon);mb.addEventListener('change',v2DraftSoon)}
  if(V2_CTX.pinMode!=='ok')setTimeout(()=>initPinMap('visit',true),80);
  v2DraftRestore();
  ltcVisit2ApptChange(true);ltcVisit2NextChange();
  updateBPInterpretation();updateSugarInterpretation();toggleReferralFields();
  if($('resultSugarType'))$('resultSugarType').addEventListener('change',updateSugarInterpretation);
  const dt=$('visitStartDate');if(dt)dt.addEventListener('change',()=>ltcVisit2ApptChange(true));
};
function v2SelAppt(){const r=document.querySelector('input[name="v2Appt"]:checked');return r?r.value:''}
function v2SelNext(){const r=document.querySelector('input[name="v2Next"]:checked');return r?r.value:'next'}
window.ltcVisit2ApptChange=function(keep){
  document.querySelectorAll('input[name="v2Appt"]').forEach(r=>{const l=r.closest('.v2-opt');if(l)l.classList.toggle('on',r.checked)});
  const sid=v2SelAppt(),b=V2_CTX&&V2_CTX.bundle||{};const s=sid?(b.schedules||[]).find(x=>String(x.ScheduleID)===String(sid)):null;
  const tw=$('v2TypeWrap');if(tw)tw.classList.toggle('hide',!!s);
  const note=$('v2ApptNote'),others=(b.schedules||[]).filter(x=>v2Open(x)&&String(x.ScheduleID)!==String(sid)&&v2DaysFrom(x.PlannedVisitDate)!==null&&v2DaysFrom(x.PlannedVisitDate)<0);
  if(note)note.textContent=s?('นัดที่เลือกจะเปลี่ยนเป็น "บันทึกแล้ว"'+(others.length?' · มีนัดเลยกำหนดอีก '+others.length+' นัด ระบบจะถามหลังบันทึกว่าให้ปิดเป็น "ไม่ได้เยี่ยม" หรือเก็บไว้':'')):'ไม่ผูกนัด: ระบบสร้างรายการตามวันที่เยี่ยมจริงให้เอง';
  // วันที่เยี่ยม: ใหม่กว่า/เก่ากว่าการเยี่ยมล่าสุด
  const dn=$('v2DateNote'),hn=$('v2HistNote'),vd=parseBuddhistDate(val('visitStartDate'));
  let hist=false;
  if(dn&&vd){
    const done=(b.visits||[]).filter(x=>String(x.VisitStatus)==='completed').map(x=>v2Day(x.VisitDate)).filter(Boolean).sort((p,q)=>q-p);
    const last=done[0],n=v2DaysFrom(vd);
    hist=!!(last&&vd.getTime()<last.getTime());
    dn.textContent=(n<0?'บันทึกย้อนหลัง '+(-n)+' วัน · ':'')+(last?(hist?'เก่ากว่าการเยี่ยมล่าสุด ('+v2BE(last)+') → เก็บเป็นประวัติอย่างเดียว ไม่เปลี่ยนข้อมูลเคส':(n<0?'ใหม่กว่าการเยี่ยมล่าสุด ('+v2BE(last)+') → นับเป็นการเยี่ยมล่าสุดของเคส':'')):'');
    if(!keep||true){const sg=v2Suggest(V2_CTX.case,vd);const su=$('v2Sugg');if(su)su.textContent='แนะนำ '+sg.label;if(!V2_CTX.nextTouched&&$('resultNextDate'))setVal('resultNextDate',v2BE(sg.date))}
  }
  V2_CTX.historical=hist;
  if(hn)hn.textContent=hist?'ครั้งนี้เก็บเป็นประวัติ: ไม่ต้องนัดครั้งถัดไป และปิดเคสจากครั้งนี้ไม่ได้':'';
  const nw=$('v2NextWrap');if(nw)nw.classList.toggle('hide',hist);
};
window.ltcVisit2NextChange=function(){
  const m=v2SelNext();
  document.querySelectorAll('input[name="v2Next"]').forEach(r=>{const l=r.closest('.v2-opt');if(l)l.classList.toggle('on',r.checked)});
  const nf=$('v2NextFields'),sf=$('v2StopFields'),ow=$('v2StopOtherWrap');
  if(nf)nf.classList.toggle('hide',m!=='next');if(sf)sf.classList.toggle('hide',m!=='stop');
  if(ow)ow.classList.toggle('hide',!(m==='stop'&&val('resultStopSel')==='อื่น ๆ (ระบุ)'));
};
function v2Collect(){
  const o={};document.querySelectorAll('#workflowModalBody input,#workflowModalBody select,#workflowModalBody textarea').forEach(el=>{
    if(el.type==='radio'){if(el.checked)o['@'+el.name]=el.value;return}
    if(!el.id||el.type==='hidden')return;o[el.id]=el.type==='checkbox'?!!el.checked:el.value});
  return o;
}
function v2DraftSoon(e){
  if(V2_CTX&&e&&e.target&&e.target.id==='resultNextDate')V2_CTX.nextTouched=true;
  clearTimeout(V2_T);V2_T=setTimeout(v2DraftSave,600);
}
function v2DraftSave(){
  if(!V2_CTX||!$('resultSummary')||!$('workflowModal').classList.contains('show'))return;   /* ปิดฟอร์มแล้ว = ไม่เขียนทับร่าง */const sid=v2SelAppt(),now=new Date();
  const s=sid?(V2_CTX.bundle.schedules||[]).find(x=>String(x.ScheduleID)===String(sid)):null;
  const key=v2DraftKey(V2_CTX.caseID,sid);
  if(key!==V2_CTX.draftKey){v2DraftDel(V2_CTX.draftKey);V2_CTX.draftKey=key}
  v2DraftSet(key,{v:1,scheduleID:sid,label:s?('นัด '+(s.PlannedVisitDateBE||'')):'ไม่ผูกนัด',savedAtBE:v2BE(now)+' '+v2Pad(now.getHours())+':'+v2Pad(now.getMinutes())+' น.',fields:v2Collect()});
  const n=$('v2SavedNote');if(n)n.textContent='ร่างเก็บในเครื่องแล้ว '+v2Pad(now.getHours())+':'+v2Pad(now.getMinutes())+' น. · ยังไม่เข้าระบบจนกว่าจะกดบันทึก';
}
function v2DraftRestore(){
  const d=v2DraftGet(V2_CTX.draftKey);if(!d||!d.fields)return;
  const f=d.fields;
  Object.keys(f).forEach(k=>{
    if(k.charAt(0)==='@'){const r=document.querySelector('input[name="'+k.slice(1)+'"][value="'+CSS.escape(String(f[k]))+'"]');if(r)r.checked=true;return}
    const el=document.getElementById(k);if(!el)return;if(el.type==='checkbox')el.checked=!!f[k];else el.value=f[k];
  });
  V2_CTX.nextTouched=true;
  const n=$('v2DraftNote');if(n){n.classList.remove('hide');n.innerHTML='กู้ร่างที่พิมพ์ค้างไว้เมื่อ '+esc(d.savedAtBE||'-')+' · <button type="button" class="btn small" onclick="ltcVisit2ResetDraft()">เริ่มใหม่</button>'}
}
window.ltcVisit2ResetDraft=async function(){
  const ok=await showConfirmDialog({title:'เริ่มกรอกใหม่?',message:'ร่างที่พิมพ์ค้างไว้จะถูกลบ',icon:'!',tone:'warn',confirmText:'เริ่มใหม่'});if(!ok)return;
  const sid=v2SelAppt();v2DraftDel(V2_CTX.draftKey);closeWorkflowModal();openVisitForm(sid,{caseID:V2_CTX.caseID});
};
window.ltcVisit2Save=async function(){
  if(!V2_CTX)return;
  const sid=v2SelAppt(),mode=v2SelNext(),hist=!!V2_CTX.historical;
  const visitDate=val('visitStartDate'),visitTime=normalizeTime24(val('visitStartTime'));
  if(!isValidBuddhistDate(visitDate)){toast('กรุณาระบุวันที่เยี่ยม (วว/ดด/พ.ศ.)','err');return}
  const vd=parseBuddhistDate(visitDate);if(vd.getTime()>v2Today0().getTime()){toast('วันที่เยี่ยมต้องไม่เป็นอนาคต','err');return}
  if(!visitTime){toast('กรุณาระบุเวลาเยี่ยมแบบ 24 ชั่วโมง เช่น 09:30','err');return}
  const bp=assessBloodPressure(val('resultBP'));if(val('resultBP')&&!bp.valid){toast(bp.note||bp.label,'err');return}
  const sugar=assessBloodSugar(val('resultSugar'),normalizeSugarType(val('resultSugarType')));if(val('resultSugar')&&!sugar.valid){toast(sugar.label,'err');return}
  const referral=!!($('resultReferral')&&$('resultReferral').checked);
  if(referral&&!val('resultReferralWorkGroup')){toast('กรุณาเลือกกลุ่มงานที่ต้องส่งต่อ','err');return}
  if(referral&&!val('resultReferralReason')){toast('กรุณาระบุเหตุผลการส่งต่อ','err');return}
  if(!val('resultSummary')){toast('กรุณาระบุสรุปผลการเยี่ยม','err');$('resultSummary')&&$('resultSummary').focus();return}
  const form={CaseID:V2_CTX.caseID,ScheduleID:sid,VisitDate:visitDate,StartTime:visitTime,VisitType:sid?'':val('visitRetroType'),
    InformantName:val('visitInformant'),InformantRelation:val('visitInformantRelation'),VisitTeam:val('visitTeam'),
    BP:val('resultBP'),BPInterpretation:bp.label,Pulse:val('resultPulse'),Temperature:val('resultTemp'),OxygenSaturation:val('resultSpO2'),
    BloodSugar:val('resultSugar'),BloodSugarType:normalizeSugarType(val('resultSugarType')),ADLScore:val('resultADL'),
    InterventionSummary:val('resultIntervention'),AdviceSummary:val('resultAdvice'),UrgentIssue:val('resultUrgent'),
    ReferralRequired:referral,ReferralWorkGroup:val('resultReferralWorkGroup'),ReferralReason:val('resultReferralReason'),ResultSummary:val('resultSummary'),
    NextMode:hist?'none':mode,EndTime:''};
  if(!hist&&mode==='next'){
    const nd=val('resultNextDate');if(!isValidBuddhistDate(nd)){toast('กรุณาเลือกวันนัดครั้งถัดไป','err');return}
    if(parseBuddhistDate(nd).getTime()<v2Today0().getTime()){toast('วันนัดครั้งถัดไปต้องเป็นวันนี้หรือหลังจากนี้','err');return}
    form.NextVisitDueDate=nd;form.NextVisitWindow=val('resultNextWindow');form.NextVisitReason=val('resultNextReason');
  }
  if(!hist&&mode==='stop'){
    const s=val('resultStopSel'),r=s==='อื่น ๆ (ระบุ)'?val('resultNoFollowupOther'):s;
    if(!r){toast('กรุณาเลือกเหตุผลที่หยุดเยี่ยม','err');return}
    form.NoFollowupReason=r;if(['เสียชีวิต','ย้ายที่อยู่'].indexOf(s)>=0)form.FoundPatientStatus=s;
    const ok=await showConfirmDialog({title:'หยุดเยี่ยม / ปิดเคส',message:'เคสนี้จะปิดด้วยเหตุผล "'+r+'" และนัดที่ยังเปิดอยู่ทั้งหมดจะถูกยกเลิก',icon:'!',tone:'warn',confirmText:'บันทึกและปิดเคส'});if(!ok)return;
  }
  // หมุดบ้าน
  const pb=$('v2PinBox'),pinOpen=!!(pb&&$('visitMap'));
  if(pinOpen){
    const point=readPinCoordinates('visit');
    if(!point){toast('กรุณาแตะตำแหน่งบ้านบนแผนที่ หรือใช้ตำแหน่งปัจจุบัน','err');return}
    if(!($('visitPinConfirmed')&&$('visitPinConfirmed').checked)){toast('กรุณาติ๊กยืนยันว่าหมุดตรงกับบ้านผู้ป่วย','err');return}
    if(visitPinChanged()){form.PinLatitude=point.lat;form.PinLongitude=point.lon;form.PinAccuracy=val('visitAccuracy');form.PinSource=pinSourceLabel('visit')}
    else form.PinConfirmed=true;
  }
  const btn=$('v2SaveBtn');if(btn)btn.disabled=true;
  setLoading(true,'กำลังบันทึกการเยี่ยม...');let loading=true;const stop=()=>{if(loading){loading=false;setLoading(false)}};
  try{
    let raw=await run('ltcUiSaveVisitOnce',[state.sessionToken,form]);
    if(raw&&!isOk(raw)&&raw.code==='SAME_DAY'){
      stop();const again=await showConfirmDialog({title:'มีบันทึกวันเดียวกันแล้ว',message:(raw.message||'')+'\nต้องการบันทึกเพิ่มอีกครั้งในวันเดียวกันหรือไม่?',icon:'!',tone:'warn',confirmText:'บันทึกเพิ่ม'});
      if(!again){if(btn)btn.disabled=false;return}
      loading=true;setLoading(true,'กำลังบันทึกการเยี่ยม...');form.AllowSameDay=true;raw=await run('ltcUiSaveVisitOnce',[state.sessionToken,form]);
    }
    if(!isOk(raw))throw new Error(raw&&raw.message||'บันทึกการเยี่ยมไม่สำเร็จ');
    const r=raw,caseID=V2_CTX.caseID,visitID=r.visit&&r.visit.VisitID;
    v2DraftDel(V2_CTX.draftKey);clearTimeout(V2_T);
    const stale=sid?(V2_CTX.bundle.schedules||[]).filter(x=>v2Open(x)&&String(x.ScheduleID)!==String(sid)&&v2DaysFrom(x.PlannedVisitDate)!==null&&v2DaysFrom(x.PlannedVisitDate)<0&&(Date.parse(x.PlannedVisitDate)||0)<(Date.parse((V2_CTX.bundle.schedules||[]).find(y=>String(y.ScheduleID)===String(sid)).PlannedVisitDate)||0)):[];
    stop();closeWorkflowModal();V2_CTX=null;
    toast('บันทึกการเยี่ยมเรียบร้อย'+(r.nextSchedule?' · นัดครั้งถัดไป '+(r.nextSchedule.PlannedVisitDateBE||''):''));
    if(stale.length){
      const go=await showConfirmDialog({title:'มีนัดเก่าที่ยังค้าง',message:'นัด '+stale.map(x=>x.PlannedVisitDateBE).join(', ')+' ยังไม่ได้บันทึก\nปิดเป็น "ไม่ได้เยี่ยม" เลยไหม? (กด "เก็บไว้" ถ้าจะบันทึกย้อนหลังภายหลัง)',icon:'?',tone:'warn',confirmText:'ปิดเป็นไม่ได้เยี่ยม',cancelText:'เก็บไว้'});
      if(go){for(const x of stale){try{await run('ltcUiUpdateVisitSchedule',[state.sessionToken,x.ScheduleID,'missed',{CancelReason:'ไม่ได้เยี่ยมตามนัด · เยี่ยมแทนในวันที่ '+visitDate}])}catch(e){}}}
    }
    if(r.referral&&r.referral.CanSend){
      ltcRefreshAfterSave_(caseID);
      if(!state.currentBundle||!state.currentBundle.case||String(state.currentBundle.case.CaseID)!==String(caseID))await openCase(caseID,{skipDirtyGuard:true});
      openReferralForm({CaseID:caseID,VisitID:visitID,LTCReferralID:r.referral.LTCReferralID,ToWorkGroup:r.referral.ToWorkGroup||form.ReferralWorkGroup,ReferralReason:r.referral.ReferralReason||form.ReferralReason,onDone:()=>{setTimeout(()=>checkIncomingAfterVisit(caseID,visitID),300)}});
      return;
    }
    ltcRefreshAfterSave_(caseID);
    if(typeof refreshVisitWorkspaceIfOpen==='function')try{refreshVisitWorkspaceIfOpen()}catch(e){}
    checkIncomingAfterVisit(caseID,visitID);
  }catch(e){toast(e.message||String(e),'err');if(btn)btn.disabled=false}
  finally{stop()}
};
/* ชื่อเดิม → แบบใหม่ */
window.openStartVisitModal=function(scheduleID){return openVisitForm(scheduleID)};
window.openRetroVisitModal=function(){const c=v2Case();if(!c){toast('กรุณาเปิดเคสก่อน','err');return}return openVisitForm('',{caseID:c.CaseID})};
const v2OldResult=window.openVisitResultModal;
window.openVisitResultModal=async function(visitID){
  const all=[...((state.currentBundle&&state.currentBundle.visits)||[]),...(state.visitWorkspace||[])];
  const v=all.find(x=>String(x.VisitID)===String(visitID));
  if(v&&v.ScheduleID&&String(v.VisitStatus)!=='completed')return openVisitForm(v.ScheduleID,{caseID:v.CaseID});
  return v2OldResult?v2OldResult(visitID):null;
};

/* ---------- ดูผล + ลบรายการ ---------- */
const v2OldView=window.viewVisitResult;
window.viewVisitResult=async function(visitID){
  await v2OldView(visitID);
  if(!v2IsAdmin())return;
  const acts=$('workflowModalActions');if(!acts||!$('workflowModal').classList.contains('show'))return;
  const b=document.createElement('button');b.type='button';b.className='btn danger v2-del';b.textContent='🗑️ ลบรายการ';b.onclick=()=>ltcVisit2AskDelete(visitID);
  acts.insertBefore(b,acts.firstChild);
};
window.ltcVisit2AskDelete=function(visitID){
  const all=[...((state.currentBundle&&state.currentBundle.visits)||[])];const v=all.find(x=>String(x.VisitID)===String(visitID))||{};
  const body='<div class="v2-delwarn"><p>รายการนี้จะถูกลบออกจากแฟ้มผู้ป่วยและรายงาน ระบบเก็บสำเนาไว้ในประวัติกิจกรรม</p><ul>'+
    '<li>นัดที่สร้างจากการเยี่ยมครั้งนี้ (ถ้ายังไม่ได้เยี่ยม) จะถูกยกเลิกด้วย</li><li>เยี่ยมล่าสุด · ADL · นัดถัดไปของเคส จะคำนวณใหม่จากการเยี่ยมครั้งก่อนหน้า</li><li>ถ้าเป็นการเยี่ยมจากนัด นัดเดิมจะกลับไปอยู่ "รอเยี่ยม"</li></ul></div>'+
    '<div class="field"><label class="required" for="v2DelReason">เหตุผลการลบ</label><textarea class="textarea" id="v2DelReason" rows="2" placeholder="เช่น บันทึกผิดคน / บันทึกซ้ำ"></textarea></div>';
  openWorkflowModal('ลบรายการเยี่ยม '+(v.VisitDateBE||'')+(v.VisitNo?' (ครั้งที่ '+v.VisitNo+')':''),body,'<button class="btn" onclick="closeWorkflowModal()">ยกเลิก</button><button class="btn danger" id="v2DelOk" onclick="ltcVisit2Delete(\''+esc(visitID)+'\')">ลบรายการ</button>');
  setTimeout(()=>{const t=$('v2DelReason');if(t)t.focus()},50);
};
window.ltcVisit2Delete=async function(visitID){
  const reason=val('v2DelReason');if(reason.length<3){toast('กรุณาระบุเหตุผลการลบ','err');$('v2DelReason')&&$('v2DelReason').focus();return}
  const btn=$('v2DelOk');if(btn){btn.disabled=true;btn.textContent='กำลังลบ…'}
  try{
    const r=await run('ltcUiDeleteVisit',[state.sessionToken,{VisitID:visitID,DeleteReason:reason}]);if(!isOk(r))throw new Error(r&&r.message||'ลบไม่สำเร็จ');
    closeWorkflowModal();toast('ลบรายการเยี่ยมแล้ว'+(r.cancelledScheduleIDs&&r.cancelledScheduleIDs.length?' และยกเลิกนัดที่สร้างจากครั้งนั้น':''));
    const cid=state.currentBundle&&state.currentBundle.case&&state.currentBundle.case.CaseID;if(cid)ltcRefreshAfterSave_(cid);
  }catch(e){toast(e.message||String(e),'err');if(btn){btn.disabled=false;btn.textContent='ลบรายการ'}}
};
window.LTC_VISIT2_UI='LTC-VISIT2-UI-1.0.0';
})();
