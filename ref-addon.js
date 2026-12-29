/* PHC37 REF-ADDON (REFC_ADDON_V1_UX1) — สร้างจาก refsrc/RefcClientAddon.gs ด้วย tools_ref_addon.js · ห้ามแก้ที่ไฟล์นี้ */
(function(){ var st=document.createElement('style'); st.id='refcAddonCss'; st.textContent=".create-success{max-width:520px;margin:6px auto 0;text-align:center;border:1px solid #B9DFC2;background:#EAF6EC;border-radius:16px;padding:22px 16px}.create-success-label{color:#15703A;font-weight:700;font-size:16px}.create-success-sn{font-size:40px;font-weight:700;color:#15703A;letter-spacing:.5px;margin:6px 0 8px}.create-success-meta{color:#17201A;font-size:16px;line-height:1.6}.action-modal-message ul li{margin-bottom:6px}\n\n.pf-card{border:1px solid #D8DED9;border-radius:16px;background:#fff;padding:16px}\n.pf-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}\n.pf-person{display:flex;gap:12px;align-items:center}.pf-avatar{width:46px;height:46px;border-radius:12px;background:#EAF6EC;display:grid;place-items:center;font-size:24px}\n.pf-name{font-size:19px;font-weight:700;color:#17201A}.pf-ids{color:#4A5550;font-size:14px;margin-top:2px}\n.pf-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 6px}.pf-chip{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:5px 12px;font-size:14px;border:1px solid #D8DED9;background:#F8FAF8;color:#17201A}\n.pf-chip.active{background:#FFF4E5;border-color:#F5D9A8;color:#8A4B00}.pf-chip.done{background:#EAF6EC;border-color:#B9DFC2;color:#15703A}.pf-chip.cancel{background:#FDECEB;border-color:#F5C2BD;color:#B42318}\n.pf-note{font-size:13px;color:#4A5550;margin:4px 0}\n.pf-list{margin-top:10px}.pf-item{display:grid;grid-template-columns:92px 18px 1fr;gap:10px;position:relative;padding:10px 0;border-top:1px solid #EEF1EE}\n.pf-item:first-child{border-top:0}.pf-item.current .pf-body{border-color:#15703A;box-shadow:0 0 0 2px #EAF6EC}\n.pf-when{text-align:right;font-size:14px;color:#17201A;line-height:1.3}.pf-when span{display:block;color:#4A5550;font-size:13px}\n.pf-dot{width:14px;height:14px;border-radius:50%;margin-top:4px;background:#8A4B00;box-shadow:0 0 0 4px #FFF4E5}.pf-dot.done{background:#15703A;box-shadow:0 0 0 4px #EAF6EC}.pf-dot.cancel{background:#B42318;box-shadow:0 0 0 4px #FDECEB}\n.pf-body{border:1px solid #D8DED9;border-radius:12px;padding:10px 12px;background:#fff}\n.pf-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.pf-sn{font-weight:700;font-size:16px;color:#15703A}.pf-route{font-size:15px}.pf-route i{font-style:normal;color:#4A5550}\n.pf-done{font-size:13px;color:#4A5550}.pf-here{font-size:12px;border-radius:999px;background:#15703A;color:#fff;padding:2px 8px}\n.pf-src{font-size:13px;color:#4A5550;margin-top:4px}.pf-reason{margin-top:6px;font-size:14px;color:#17201A}\n.pf-result{margin-top:4px;font-size:14px;color:#15703A}.pf-result.cancel{color:#B42318}.pf-locked{margin-top:6px;font-size:13px;color:#4A5550;background:#F8FAF8;border:1px dashed #D8DED9;border-radius:10px;padding:6px 10px}\n.pf-actions{margin-top:8px}\n.pf-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:8px}.pf-choice{text-align:left;border:1px solid #D8DED9;border-radius:14px;background:#fff;padding:12px;cursor:pointer;font:inherit}.pf-choice:hover{border-color:#15703A;background:#F8FAF8}\n.pf-hint{margin-top:10px;border:1px solid #B9DFC2;background:#EAF6EC;border-radius:12px;padding:10px 12px;font-size:14px}.pf-hint.none{color:#4A5550;background:#F8FAF8;border-color:#D8DED9}.pf-hint.warn{border-color:#F5D9A8;background:#FFF8EC}\n.pf-hint-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.pf-hint-head .small-btn{margin-left:auto}.pf-warn-text{color:#8A4B00}.pf-hint-row{margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.pf-hint-foot{margin-top:6px;color:#8A4B00;font-size:13px}\n.pf-link{margin-top:10px}\n@media(max-width:720px){.pf-item{grid-template-columns:1fr;gap:4px}.pf-when{text-align:left;display:flex;gap:8px}.pf-when span{display:inline}.pf-dot{display:none}.pf-choice-grid{grid-template-columns:1fr}.pf-hint-head .small-btn{margin-left:0}}"; document.head.appendChild(st); })();
function pfStatusGroup_(s){ s=normalizeReferralStatus(s||''); if(s==='completed'||s==='pulled_back') return 'done'; if(s==='cancelled') return 'cancel'; return 'active'; }
function pfChip_(cls,icon,label,n){ return '<span class="pf-chip '+cls+'">'+(icon?ico(icon):'')+label+' <b>'+esc(n||0)+'</b></span>'; }
function pfSummaryChips_(sm){
  sm=sm||{};
  return '<div class="pf-chips">'+pfChip_('total','','รวม',sm.total)+pfChip_('active','activity','ยังไม่เสร็จ',sm.active)+pfChip_('done','done','เสร็จ',sm.completed)+pfChip_('cancel','x','ยกเลิก',sm.cancelled)+'</div>';
}
function pfItemHtml_(it){
  var g=pfStatusGroup_(it.ReferralStatus);
  var when=String(fmtDateTimeBE(it.CreatedAt||'')||it.CreatedAt||'-');
  var whenParts=when.split(' ');
  var doneLabel=g==='cancel'?'ยกเลิก ':(g==='done'?'เสร็จ ':'');
  var done=it.DoneAt?'<span class="pf-done">'+esc(doneLabel+(fmtDateBE(it.DoneAt)||it.DoneAt))+'</span>':'';
  var detail='';
  if(it.canView){
    if(it.ReferralReason) detail+='<div class="pf-reason">'+esc(it.ReferralReason)+'</div>';
    if(it.ResultSummary) detail+='<div class="pf-result">'+ico('done')+'ผล: '+esc(it.ResultSummary)+'</div>';
    if(it.CancelReason) detail+='<div class="pf-result cancel">'+ico('x')+'เหตุผลยกเลิก: '+esc(it.CancelReason)+'</div>';
  } else {
    detail='<div class="pf-locked">'+ico('alert')+' รายละเอียดเปิดได้เฉพาะกลุ่มงานที่เกี่ยวข้อง ('+esc(it.FromWorkGroup||'-')+' / '+esc(it.ToWorkGroup||'-')+')</div>';
  }
  var btn=it.canView?'<div class="pf-actions"><button class="small-btn" onclick="loadDetail(\''+esc(it.ReferralID)+'\')">'+ico('history')+'เปิด Timeline</button></div>':'';
  var src=esc(it.SourceLabel||'ส่งตรงจากระบบส่งต่อ');
  if(it.CreatedByName&&it.canView) src+=' · โดย '+esc(it.CreatedByName);
  var h='<div class="pf-item '+g+(it.isCurrent?' current':'')+'">';
  h+='<div class="pf-when"><b>'+esc(whenParts[0]||'-')+'</b><span>'+esc(whenParts[1]||'')+'</span></div>';
  h+='<div class="pf-dot '+g+'"></div>';
  h+='<div class="pf-body"><div class="pf-head"><span class="pf-sn">'+esc(it.ReferralSN||'-')+'</span>';
  h+='<span class="pf-route">'+esc(it.FromWorkGroup||'-')+' &rarr; <b>'+esc(it.ToWorkGroup||'-')+'</b></span>';
  h+=statusBadge(it)+done+(it.isCurrent?'<span class="pf-here">รายการที่เปิดอยู่</span>':'')+'</div>';
  h+='<div class="pf-src">'+src+'</div>'+detail+btn+'</div></div>';
  return h;
}
function patientFileHtml_(f){
  f=f||{}; var p=f.patient||{}, items=f.items||[];
  var ids='HN '+esc(p.HN||'-')+(p.CIDMasked?' · CID '+esc(p.CIDMasked):'')+(p.PatientPhone?' · โทร '+esc(p.PatientPhone):'');
  var h='<div class="pf-card"><div class="pf-top">';
  h+='<div class="pf-person"><div class="pf-avatar">'+ico('user')+'</div><div><div class="pf-name">'+esc(p.PatientName||'-')+'</div><div class="pf-ids">'+ids+'</div></div></div>';
  h+='<div class="pf-tools"><button class="small-btn pdf" onclick="exportPatientFilePdf()">'+ico('pdf')+'PDF แฟ้มส่งต่อ</button></div></div>';
  h+=pfSummaryChips_(f.summary);
  if(f.hiddenNote) h+='<div class="pf-note">'+esc(f.hiddenNote)+'</div>';
  h+='<div class="pf-list">'+(items.length?items.map(pfItemHtml_).join(''):'<div class="empty-state">ยังไม่มีรายการส่งต่อ</div>')+'</div></div>';
  return h;
}
function patientChoiceHtml_(list,key){
  var h='<div class="result-count">พบผู้รับบริการ '+esc(list.length)+' คนที่ตรงกับ "'+esc(key)+'" เลือกคนที่ต้องการ</div><div class="pf-choice-grid">';
  list.forEach(function(p){
    h+='<button type="button" class="pf-choice" onclick="openPatientFile(\''+esc(p.key)+'\')"><div class="pf-name">'+esc(p.PatientName||'-')+'</div><div class="pf-ids">HN '+esc(p.HN||'-')+(p.CIDMasked?' · '+esc(p.CIDMasked):'')+'</div>'+pfSummaryChips_(p.summary)+'</button>';
  });
  return h+'</div>';
}
async function openPatientFile(key, currentId){
  if(state.currentPage!=='history'){ setPage('history'); await new Promise(function(r){ setTimeout(r,60); }); }
  if($('histKey')) $('histKey').value=key;
  state.resumeDetailKey=String(key); try{ refcSaveResumeView_(); }catch(e){}
  $('historyResult').innerHTML=inlineLoading('กำลังเปิดแฟ้มส่งต่อของผู้รับบริการ...');
  var res=await run('refcUiGetPatientFile',[state.sessionToken,key,{currentReferralID:currentId||''}]);
  if(!ok(res)){ $('historyResult').innerHTML='<div class="alert err">'+esc(res.message||'เปิดแฟ้มไม่สำเร็จ')+'</div>'; return; }
  if(res.mode==='choose'){ $('historyResult').innerHTML=patientChoiceHtml_(res.patients||[],key); hydrateIcons($('historyResult')); return; }
  state.patientFile=res.file;
  $('historyResult').innerHTML=patientFileHtml_(res.file);
  hydrateIcons($('historyResult'));
}
async function loadCreatePatientHint_(p){
  var box=$('createPatientHint'); if(!box) return;
  var key=p.PatientID||p.CID||p.HN; if(!key){ box.innerHTML=''; return; }
  box.innerHTML=inlineLoading('กำลังตรวจประวัติส่งต่อ...');
  var res=await run('refcUiGetPatientFile',[state.sessionToken,key,{brief:true}]);
  if(!ok(res)||!res.file||!(res.file.items||[]).length){ box.innerHTML='<div class="pf-hint none">ยังไม่เคยมีรายการส่งต่อ</div>'; return; }
  box.innerHTML=createPatientHintHtml_(res.file);
  hydrateIcons(box);
}
function createPatientHintHtml_(f){
  var act=(f.items||[]).filter(function(it){ return pfStatusGroup_(it.ReferralStatus)==='active'; });
  var fileKey=f.patient.PatientID||f.patient.HN;
  var h='<div class="pf-hint'+(act.length?' warn':'')+'"><div class="pf-hint-head">'+ico('history')+'<b>เคยส่งต่อ '+esc(f.summary.total)+' รายการ</b>';
  h+=act.length?' · <b class="pf-warn-text">ยังไม่เสร็จ '+esc(act.length)+'</b>':' · ไม่มีรายการค้าง';
  h+='<button type="button" class="small-btn" onclick="openPatientFile(\''+esc(fileKey)+'\')">'+ico('list')+'เปิดแฟ้มส่งต่อ</button></div>';
  act.forEach(function(it){
    h+='<div class="pf-hint-row">'+statusBadge(it)+'<b>'+esc(it.ReferralSN)+'</b> '+esc(it.FromWorkGroup)+' &rarr; <b>'+esc(it.ToWorkGroup)+'</b> · '+esc(fmtDateBE(it.CreatedAt)||'')+'</div>';
  });
  if(act.length) h+='<div class="pf-hint-foot">ถ้าเป็นเรื่องเดิม ไม่ต้องส่งซ้ำ</div>';
  return h+'</div>';
}
function exportPatientFilePdf(){
  var f=state.patientFile; if(!f) return;
  var p=f.patient||{}, sm=f.summary||{};
  var rows=(f.items||[]).map(function(it,i){
    var info='<i>เฉพาะกลุ่มงานที่เกี่ยวข้อง</i>';
    if(it.canView){
      info=esc(it.ReferralReason||'');
      if(it.ResultSummary) info+='<br><small>ผล: '+esc(it.ResultSummary)+'</small>';
      if(it.CancelReason) info+='<br><small>ยกเลิก: '+esc(it.CancelReason)+'</small>';
    }
    var st=esc(it.ReferralStatusTH||statusText(it.ReferralStatus))+(it.DoneAt?'<br><small>'+esc(fmtDateBE(it.DoneAt)||'')+'</small>':'');
    return '<tr><td class="c">'+(i+1)+'</td><td>'+esc(fmtDateTimeBE(it.CreatedAt||'')||'')+'</td><td><b>'+esc(it.ReferralSN||'')+'</b></td><td>'+esc(it.FromWorkGroup||'')+' &rarr; '+esc(it.ToWorkGroup||'')+'</td><td>'+esc(it.SourceLabel||'')+'</td><td>'+st+'</td><td>'+info+'</td></tr>';
  }).join('');
  var body='<div class="pf-p-head"><b>'+esc(p.PatientName||'')+'</b> · HN '+esc(p.HN||'-')+(p.CIDMasked?' · CID '+esc(p.CIDMasked):'')+'</div>';
  body+='<div class="pf-p-sum">รวม '+esc(sm.total||0)+' รายการ · ยังไม่เสร็จ '+esc(sm.active||0)+' · เสร็จ '+esc(sm.completed||0)+' · ยกเลิก '+esc(sm.cancelled||0)+'</div>';
  body+='<table class="pf-p-table"><thead><tr><th>#</th><th>วันที่ส่ง</th><th>เลขส่งต่อ</th><th>ต้นทาง &rarr; ปลายทาง</th><th>แหล่ง</th><th>สถานะ</th><th>เหตุผล / ผล</th></tr></thead><tbody>'+rows+'</tbody></table>';
  body+='<div class="phc-p-note">CID ถูกปกปิดตามหลัก PDPA · รายละเอียดแสดงเฉพาะรายการที่กลุ่มงานผู้พิมพ์เกี่ยวข้อง</div>';
  var css='.pf-p-head{font-size:13px;margin:2px 0 4px}.pf-p-sum{font-size:11px;margin-bottom:8px;color:#4A5550}.pf-p-table{width:100%;border-collapse:collapse}.pf-p-table th,.pf-p-table td{border:1px solid #D8DED9;padding:4px 6px;font-size:10px;vertical-align:top;text-align:left}.pf-p-table th{background:#EAF6EC}.pf-p-table td.c{text-align:center}.pf-p-table small{color:#4A5550}';
  var fname='แฟ้มส่งต่อ_HN_'+String(p.HN||'').split('/').join('-');
  var okPrint=refcKitPrint_({title:'แฟ้มส่งต่อรายผู้รับบริการ',docNo:'HN '+(p.HN||''),meta:[['จำนวน',(sm.total||0)+' รายการ']],printedBy:(state.user&&state.user.fullName)||'',printedAt:'',pageMode:'A4',bodyHtml:body,extraCss:css,fileName:fname});
  if(!okPrint) alertBox('เปิดหน้าพิมพ์ไม่ได้','err');
}
function refcNewRequestId_(){ /* REFC_DUP_GUARD_V1 */
  try{ if(window.crypto&&crypto.randomUUID) return crypto.randomUUID(); }catch(e){}
  return 'R'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
}
function renderCreate(){
  state.createRequestId = refcNewRequestId_();
  const isSuper = isSuperadminClient();
  const profileSourceGroup = state.user.workGroup || state.userProfile.workGroup || '';
  const sourceGroup = isSuper ? '' : profileSourceGroup;
  const sourceClass = sourceGroup ? '' : ' missing';
  const sourceField = isSuper
    ? `<div class="col-4"><label>กลุ่มงานต้นทาง</label><select id="FromWorkGroup" onchange="onToWorkGroupChange()">${wgOptionsWithPlaceholder('','เลือกกลุ่มงานต้นทาง')}</select></div>`
    : `<div class="col-4"><label>กลุ่มงานต้นทาง</label><div class="source-workgroup-card${sourceClass}">${ico(sourceGroup?'check':'alert')}<span>${esc(sourceGroup||'ไม่พบกลุ่มงานของผู้ใช้งาน')}</span></div><input type="hidden" id="FromWorkGroup" value="${esc(sourceGroup)}"></div>`;
  $('page-create').innerHTML = `
    <div class="panel-head"><div><div class="panel-title">${ico('filePlus')}สร้างรายการส่งต่อ</div></div></div>
    <div class="panel-body">
      <div class="section-label">${ico('user')} ข้อมูลผู้รับบริการ</div>
      <div class="grid form-card">
        <div class="col-4"><label>ค้น HN / CID จากเวชระเบียนกลาง</label><input id="ptSearch" placeholder="พิมพ์ HN หรือ CID"><div class="actions" style="margin-top:8px"><button class="btn" onclick="searchPatient()">${ico('search')}ค้นหา</button></div></div>
        <div class="col-8"><label>ผลค้นหา</label><div id="patientResults" class="result-placeholder"></div><div id="createPatientHint"></div></div>
        <div class="col-3"><label>PatientID</label><input id="PatientID"></div>
        <div class="col-3"><label>HN</label><input id="HN"></div>
        <div class="col-3"><label>CID</label><input id="CID"></div>
        <div class="col-3"><label>เบอร์โทร</label><input id="PatientPhone"></div>
        <div class="col-6"><label>ชื่อผู้รับบริการ</label><input id="PatientName"></div>
        <div class="col-6"><label>ที่อยู่</label><textarea id="AddressText" class="patient-address"></textarea></div>
        <div class="col-2"><label>อายุ (ปี)</label><input id="IntAge" inputmode="numeric" maxlength="3" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,3)"></div>
        <div class="col-4"><label>เพศ</label><div class="radio-row" id="IntGender"><label class="choice-chip"><input type="radio" name="IntGender" value="ชาย">ชาย</label><label class="choice-chip"><input type="radio" name="IntGender" value="หญิง">หญิง</label></div></div>
        <div class="col-6"><label>ศาสนา</label><input id="IntReligion"></div>
      </div>
      <div class="section-label">${ico('workflow')} ข้อมูลงานส่งต่อ</div>
      <div class="grid form-card">
        ${sourceField}
        <div class="col-4"><label>ส่งไปกลุ่มงาน</label><select id="ToWorkGroup" onchange="onToWorkGroupChange()">${wgOptionsWithPlaceholder('','เลือกกลุ่มงานปลายทาง')}</select></div>
        <div class="col-4"><label>ความเร่งด่วน</label><div id="PriorityField" class="priority-field normal"><span id="PriorityIcon" class="priority-field-icon">${ico('check')}</span><select id="Priority" onchange="updatePriorityUI()">${priorityOptions('normal')}</select></div></div>
        <div id="communityBlock" class="col-12 hide"><label>ชุมชนสำหรับงานเยี่ยมบ้าน</label><select id="Community"><option value="">ไม่ระบุชุมชน</option></select></div>
        <div class="col-6"><label>เลขอ้างอิงต้นทาง / HHC (ถ้ามี)</label><input id="SourceCaseSN" placeholder="เช่น เลขเคส LTC"></div>
        <div class="col-6"><label>โรค <span class="required-mark">*</span></label><input id="IntDisease" placeholder="เช่น DM, HT, Stroke"></div>
        <div class="col-12"><label>การรักษา <span class="required-mark">*</span></label><div class="radio-row" id="IntTreated"><label class="choice-chip"><input type="radio" name="IntTreated" value="YES">รักษาที่ ศบส.37</label><label class="choice-chip"><input type="radio" name="IntTreated" value="NO">ไม่ได้รักษาที่ ศบส.37</label></div></div>
        <div class="col-12"><label>อาการ / Lab</label><textarea id="IntSymptomsLab"></textarea></div>
        <div class="col-12"><label>ปัญหา / ความต้องการ <span class="required-mark">*</span></label><textarea id="ReferralReason" placeholder="ปัญหา/ความต้องการที่ให้ปลายทางดำเนินการ"></textarea></div>
      </div>
      <div class="actions"><button class="btn btn-primary" id="createBtn" onclick="createReferral()">${ico('send')}บันทึกและส่งต่อ</button><button class="btn" id="createResetBtn" onclick="renderCreate()">${ico('refresh')}ล้างฟอร์ม</button></div>
      <div id="createResult" style="margin-top:12px">${(!isSuper && !sourceGroup)?`<div class="alert err">ไม่พบกลุ่มงานต้นทาง โปรดติดต่อผู้ดูแลระบบ</div>`:''}</div>
    </div>`;
  updatePriorityUI();
  hydrateIcons($('page-create'));
  onToWorkGroupChange();
}
function pickPatient(p){ loadCreatePatientHint_(p||{}); /* REFC_PATIENT_FILE_V1 */ ['PatientID','HN','CID','PatientName','PatientPhone'].forEach(k=>{ if($(k)) $(k).value = p[k] || ''; }); if($('AddressText')) $('AddressText').value = p.AddressText || buildPatientAddressClient(p);
  if($('IntAge')&&p.Age) $('IntAge').value=String(p.Age).replace(/\D/g,'').slice(0,3);
  if($('IntReligion')&&p.Religion) $('IntReligion').value=p.Religion;
  const g=String(p.Gender||''); const gv=/หญิง|female|^f$|^2$/i.test(g)?'หญิง':(/ชาย|male|^m$|^1$/i.test(g)?'ชาย':'');
  if(gv){ const r=document.querySelector(`input[name="IntGender"][value="${gv}"]`); if(r) r.checked=true; }
  if(p.Community&&$('Community')&&[...$('Community').options].some(o=>o.value===p.Community)) $('Community').value=p.Community; }
async function createReferral(confirmDuplicate){
  const form = {};
  ['PatientID','HN','CID','PatientName','PatientPhone','AddressText','FromWorkGroup','ToWorkGroup','Priority','Community','SourceCaseSN','ReferralReason'].forEach(id=>form[id]=formValue(id));
  const radioVal=name=>{const el=document.querySelector(`input[name="${name}"]:checked`);return el?el.value:'';};
  form.InternalForm={age:formValue('IntAge'),gender:radioVal('IntGender'),religion:formValue('IntReligion'),disease:formValue('IntDisease'),treatedAt37:radioVal('IntTreated'),symptomsLab:formValue('IntSymptomsLab')};
  if(!form.FromWorkGroup){ $('createResult').innerHTML='<div class="alert err">ไม่พบกลุ่มงานต้นทางของผู้ใช้งาน</div>'; return; }
  if(!form.ToWorkGroup){ $('createResult').innerHTML='<div class="alert err">กรุณาเลือกกลุ่มงานปลายทาง</div>'; return; }
  if(!form.InternalForm.disease){ $('createResult').innerHTML='<div class="alert err">กรุณาระบุโรค</div>'; return; }
  if(!form.InternalForm.treatedAt37){ $('createResult').innerHTML='<div class="alert err">กรุณาเลือก รักษาที่ ศบส.37 หรือ ไม่ได้รักษาที่ ศบส.37</div>'; return; }
  if(!form.ReferralReason){ $('createResult').innerHTML='<div class="alert err">กรุณาระบุปัญหา / ความต้องการ</div>'; return; }
  form.ReferralType = form.ToWorkGroup || 'ส่งต่อทั่วไป';
  /* REFC_DUP_GUARD_V1 */
  if(!state.createRequestId) state.createRequestId = refcNewRequestId_();
  form.ClientRequestId = state.createRequestId;
  if(confirmDuplicate===true) form.ConfirmDuplicate = 'true';
  const btn=$('createBtn'), rst=$('createResetBtn');
  if(btn&&btn.disabled) return;
  if(btn){ btn.disabled=true; btn.dataset.label=btn.innerHTML; btn.innerHTML='กำลังบันทึก...'; }
  if(rst) rst.disabled=true;
  const unlock=()=>{ if(btn){ btn.disabled=false; if(btn.dataset.label) btn.innerHTML=btn.dataset.label; } if(rst) rst.disabled=false; };
  $('createResult').innerHTML = inlineLoading('กำลังบันทึกส่งต่อ...');
  let res;
  try{ res = await run('refcUiCreateReferral',[state.sessionToken, form]); }
  catch(err){ unlock(); $('createResult').innerHTML = `<div class="alert err">${esc(err.message||String(err))}</div>`; return; }
  if(res && res.duplicateConfirm){
    unlock(); $('createResult').innerHTML='';
    const list=(res.duplicates||[]).map(d=>`<li><b>${esc(d.ReferralSN)}</b> · ${esc(d.ReferralStatusTH||d.ReferralStatus)} · ส่งเมื่อ ${esc(fmtDateTimeBE(d.CreatedAt||'')||d.CreatedAt||'')}${d.CreatedByName?' โดย '+esc(d.CreatedByName):''}<br><span class="muted">${esc(d.ReferralReason||'')}</span></li>`).join('');
    const go=await openActionDialog({title:'พบรายการส่งต่อที่ยังไม่เสร็จ',subtitle:(form.PatientName||'ผู้รับบริการ')+' ส่งไป '+form.ToWorkGroup,
      messageHtml:`ผู้รับบริการรายนี้มีรายการส่งไป <b>${esc(form.ToWorkGroup)}</b> ที่ยังไม่เสร็จอยู่แล้ว<ul style="margin:8px 0 6px;padding-left:20px">${list}</ul>ถ้าเป็นเรื่องเดิม ไม่ต้องส่งซ้ำ · ส่งเพิ่มเฉพาะกรณีเป็นเรื่องใหม่`,
      showInput:false,tone:'returned',submitText:'ยืนยันส่งเพิ่ม',cancelText:'ไม่ส่ง'});
    if(go===true) return createReferral(true);
    $('createResult').innerHTML='<div class="alert">ยังไม่ได้ส่งต่อ (พบรายการเดิมที่ยังไม่เสร็จ)</div>';
    return;
  }
  if(!ok(res)){ unlock(); $('createResult').innerHTML = `<div class="alert err">${esc(res.message)}</div>`; return; }
  refcInvalidateAfterMutation_();
  renderCreateSuccess_(res, form);
}
function renderCreateSuccess_(res, form){
  state.createRequestId = '';
  const r=res.referral||{}, id=esc(res.ReferralID||r.ReferralID||''), sn=esc(res.ReferralSN||r.ReferralSN||'');
  $('page-create').innerHTML = `
    <div class="panel-head"><div><div class="panel-title">${ico('check')}ส่งต่อเรียบร้อย</div></div></div>
    <div class="panel-body">
      <div class="create-success" id="createSuccess">
        <div class="create-success-label">${res.idempotencyReplay?'รายการนี้บันทึกไปแล้ว':'บันทึกและส่งต่อแล้ว'} · เลขส่งต่อ</div>
        <div class="create-success-sn">${sn}</div>
        <div class="create-success-meta"><b>${esc(form.PatientName||r.PatientName||'-')}</b>${form.HN?' · HN '+esc(form.HN):''}<br>${esc(form.FromWorkGroup||'')} &rarr; <b>${esc(form.ToWorkGroup||'')}</b></div>
      </div>
      <div class="actions" style="justify-content:center;margin-top:14px">
        <button class="btn" onclick="openHistory('${id}')">${ico('history')}ดูรายการ</button>
        <button class="btn" onclick="exportReferralPdf('${id}')">${ico('pdf')}PDF</button>
        <button class="btn btn-primary" onclick="renderCreate()">${ico('filePlus')}ส่งต่อรายใหม่</button>
      </div>
    </div>`;
  hydrateIcons($('page-create'));
  try{ $('page-create').scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){}
}
function renderHistory(){
  $('page-history').innerHTML = `<div class="panel-head"><div><div class="panel-title">${ico('history')}ประวัติการดำเนินงาน</div></div></div>
  <div class="panel-body">
    <div class="history-search-card">
      <div class="grid">
        <div class="col-8"><label>ค้นหารายการส่งต่อ</label><input id="histKey" placeholder="เลขส่งต่อ / BatchSN / CaseSN / HN / CID / ชื่อผู้รับบริการ" onkeydown="if(event.key==='Enter')loadDetail()"></div>
        <div class="col-4"><label>&nbsp;</label><div class="actions"><button class="btn btn-primary" onclick="loadDetail()">${ico('search')}ค้นหา</button><button class="btn" onclick="renderHistory()">${ico('refresh')}ล้าง</button></div></div>
      </div>
    </div>
    <div id="historyResult" style="margin-top:14px"><div class="note muted">ระบุข้อมูลที่ต้องการค้นหาเพื่อแสดงประวัติและ Timeline · ค้นด้วย HN / CID / ชื่อ จะเปิดแฟ้มส่งต่อของผู้รับบริการ (ทุกรายการที่เคยส่ง)</div></div>
  </div>`;
  hydrateIcons($('page-history'));
}
async function loadDetail(ref,force){
  const key=ref||formValue('histKey'); if(key){state.resumeDetailKey=String(key);refcSaveResumeView_();}
  if(!key){$('historyResult').innerHTML='<div class="alert err">กรุณาระบุข้อมูลสำหรับค้นหา</div>';return;}
  const reqScope='detail'; const req=refcNextRequest_(reqScope); const cacheKey='detail|'+String(key); const cached=!force?refcCacheGet_(cacheKey):null;
  if(!cached)$('historyResult').innerHTML=inlineLoading('กำลังโหลดประวัติและลำดับการดำเนินงาน...');
  const res=cached||await refcRunCached_('refcUiGetReferralDetail',[state.sessionToken,key],{key:cacheKey,ttl:REFC_RUNTIME_TTL.detail,force:!!force});
  if(!refcIsLatestRequest_(reqScope,req)){REFC_RUNTIME_METRICS.staleDrops++;return;}
  if(!ok(res)){$('historyResult').innerHTML=`<div class="alert err">${esc(res.message)}</div>`;return;}
  if(res.searchMode==='patient_key'){openPatientFile(key);return;} /* REFC_PATIENT_FILE_V1 */
  if(res.needsSelection||((res.matches||[]).length>1&&!ref)){renderHistoryChoices(res.matches||[],res.searchKey||key);return;}
  renderHistoryDetail(res);
}
function refcPatientFileLinkHtml_(r){
  if(!(r.PatientID||r.CID||r.HN)) return '';
  var k=r.PatientID||r.HN||r.CID;
  return '<div class="pf-link"><button class="small-btn" onclick="openPatientFile(\''+esc(k)+'\',\''+esc(r.ReferralID||'')+'\')">'+ico('list')+'แฟ้มส่งต่อของผู้รับบริการ'+(r.PatientFileCount?' ('+esc(r.PatientFileCount)+' รายการ)':'')+'</button></div>';
}
function historySummaryCard(r){
  const resultBtn = (r.ResultStatus || r.ResultPayloadJSON || r.ResultNote) ? `<button class="small-btn ok" onclick="openResultView('${esc(r.ReferralID||'')}')">${ico('done')}ดูผลการดำเนินงาน</button>` : '';
  const pdfBtn = `<button class="small-btn pdf" onclick="exportReferralPdf('${esc(r.ReferralID||'')}')">${ico('pdf')}ส่งออก PDF</button>`;
  return `<div class="history-summary">
    <div class="history-summary-head">
      <div><div class="history-summary-ref">${esc(r.ReferralSN||'-')}</div><div class="history-summary-person">${esc(r.PatientDisplay||'-')}</div></div>
      <div class="history-summary-actions">${statusBadge(r)}${priorityChip(r)}${resultBtn}${pdfBtn}${refcEditButtonsHtml_(r,false,true)}</div>
    </div>
    <div class="history-summary-route"><span>${esc(r.FromWorkGroup||'-')}</span><span>→</span><span>${esc(r.ToWorkGroup||'-')}</span><span>•</span><span>${esc(r.ReferralTypeDisplay||r.ReferralType||'ส่งต่อทั่วไป')}</span></div>
    <div class="history-summary-reason"><b>${esc(r.ReferralTitle||'รายการส่งต่อ')}</b><br>${esc(r.ReferralReason||'-')}${sourceMetaHtml(r)}</div>
    ${refcPatientFileLinkHtml_(r)}
  </div>`;
}
function openActionDialog(options){
  options = Object.assign({
    title:'ยืนยันการดำเนินการ', subtitle:'ตรวจสอบข้อมูลก่อนดำเนินการ', message:'',
    label:'หมายเหตุ', value:'', placeholder:'', required:false, showInput:true,
    tone:'confirm', submitText:'ยืนยัน', cancelText:'ยกเลิก'
  }, options || {});
  if(actionDialogState.resolve) closeActionDialog(null);
  return new Promise(resolve => {
    actionDialogState.resolve = resolve;
    actionDialogState.options = options;
    const requiredText = options.required ? '<span class="required-mark">*</span>' : '<span class="action-modal-optional">ไม่บังคับ</span>';
    const inputHtml = options.showInput ? `<div><div class="action-modal-label"><span>${esc(options.label)} ${requiredText}</span></div><textarea id="actionDialogInput" class="action-modal-input" placeholder="${esc(options.placeholder||'')}">${esc(options.value||'')}</textarea><div id="actionDialogError" class="action-modal-error"></div></div>` : '';
    $('actionModalHost').innerHTML = `<div class="action-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="actionDialogTitle" onclick="if(event.target===this)closeActionDialog(null)">
      <div class="action-modal-card">
        <div class="action-modal-head ${esc(options.tone)}">
          <div class="action-modal-icon">${ico(actionDialogIcon(options.tone))}</div>
          <div style="padding-right:34px"><div id="actionDialogTitle" class="action-modal-title">${esc(options.title)}</div><div class="action-modal-sub">${esc(options.subtitle)}</div></div>
          <button type="button" class="action-modal-close" aria-label="ปิด" onclick="closeActionDialog(null)">×</button>
        </div>
        <div class="action-modal-body">${options.messageHtml ? `<div class="action-modal-message">${options.messageHtml}</div>` : (options.message ? `<div class="action-modal-message">${esc(options.message)}</div>` : '')}${inputHtml}</div>
        <div class="action-modal-actions"><button type="button" class="btn" onclick="closeActionDialog(null)">${esc(options.cancelText)}</button><button type="button" class="btn action-modal-submit ${esc(options.tone)}" onclick="submitActionDialog()">${ico(actionDialogIcon(options.tone))}${esc(options.submitText)}</button></div>
      </div>
    </div>`;
    hydrateIcons($('actionModalHost'));
    setTimeout(()=>{ const el=$('actionDialogInput'); if(el){ el.focus(); el.setSelectionRange(el.value.length,el.value.length); } },60);
  });
}
async function actCancel(id){
  const reason = await openActionDialog({title:'ยกเลิกรายการส่งต่อ',message:'รายการที่ยกเลิกจะไม่ดำเนินงานต่อ เลขส่งต่อยังอยู่ในรายการ (สถานะ ยกเลิก) · กรณีบันทึกซ้ำ ให้ระบุเลขที่ซ้ำ เช่น "บันทึกซ้ำกับ RF70/3"',label:'เหตุผลยกเลิก',value:'ยกเลิกรายการส่งต่อ',placeholder:'ระบุเหตุผลการยกเลิก',required:true,tone:'cancelled',submitText:'ยืนยันยกเลิก'});
  if(reason===null) return;
  await doAction('refcUiCancelReferral',[state.sessionToken,id,reason]);
}
function refcEditButtonsHtml_(r, small, withCancel){
  const c=refcCaps_(r), id=esc(r.ReferralID||''), cls=small?'small-btn':'small-btn';
  let h='';
  if(c.canResend) h+=`<button class="${cls} warn" onclick="openEditReferral('${id}',true)">${ico('edit')}แก้ไขและส่งใหม่</button>`;
  else if(c.canEditReferral) h+=`<button class="${cls} warn" onclick="openEditReferral('${id}',false)">${ico('edit')}แก้ไข</button>`;
  if(withCancel && c.canCancel) h+=`<button class="${cls} danger" onclick="actCancel('${id}')">${ico('x')}ยกเลิก</button>`; /* REFC_DUP_GUARD_V1 */
  if(c.canDelete) h+=`<button class="${cls} danger" onclick="actDeleteReferral('${id}','${esc(r.ReferralSN||'')}')">${ico('trash')}ลบ</button>`;
  return h;
}
async function doAction(fn,args){
  loading('กำลังอัปเดตสถานะ...');
  const res = await run(fn,args);
  if(!ok(res)){ alertBox(res.message || 'อัปเดตไม่สำเร็จ','err'); return; }
  refcInvalidateAfterMutation_();
  alertBox(res.message || 'อัปเดตสำเร็จ','ok');
  if(state.currentPage==='workspace') searchReferralWorkspace(true);
  if(state.currentPage==='dashboard') loadDashboard(true);
  if(state.currentPage==='history' && state.resumeDetailKey) loadDetail(state.resumeDetailKey,true); /* REFC_DUP_GUARD_V1 */
}
/* REFC_IMC_SOURCE_V1: source app label for IMC */
function sourceAppLabel(value){
  const raw=String(value||'').trim();
  const map={'SocialWork_AdultDiaperSupport_App':'สนับสนุนผ้าอ้อมผู้ใหญ่','SocialWork_AdultDiaperSupport_app':'สนับสนุนผ้าอ้อมผู้ใหญ่','Referral_Center_App':'ระบบส่งต่อกลาง','SocialWork_ClientRecord_App':'งานสังคมสงเคราะห์','social_work_client_record':'งานสังคมสงเคราะห์','Personnel_Master_App':'ทะเบียนบุคลากรกลาง','LTC_HHC_PalliativeCare_App':'ระบบดูแลสุขภาพระยะยาวและประคับประคอง','NCD_Care_Management':'ระบบผู้ป่วยโรคไม่ติดต่อเรื้อรัง (NCDs)','IMC_Rehab_App':'ระบบฟื้นฟูสมรรถภาพผู้ป่วยระยะกลาง (IMC)'};
  return map[raw] || raw;
}
/* REFC_PATIENT_SEARCH_STD_V1 (09/11/2569): ค้นเวชระเบียนกลางแบบมาตรฐาน · เลือกแล้วล็อกตัวตน · ไม่พบ → เพิ่มเข้าเวชระเบียนกลาง (PHC37 Patient Kit) */
(function(){ var st=document.createElement('style'); st.id='refcPtStdCss'; st.textContent=".pt-search-row{display:flex;gap:8px;align-items:center}.pt-search-row input{flex:1;min-width:0}.pt-list{display:grid;gap:8px;margin-top:4px}.pt-card{display:flex;gap:10px;align-items:center;justify-content:space-between;border:1px solid #D8DED9;border-radius:12px;padding:10px 12px;background:#fff}.pt-card b{color:#17201A}.pt-card .pt-meta{font-size:13px;color:#4A5550;line-height:1.5}.pt-picked{border:1px solid #B9DFC2;border-left:5px solid #15703A;background:#EAF6EC;border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}.pt-none{border:1px dashed #A9B3AD;border-radius:12px;padding:12px;background:#F8FAF8;color:#4A5550}.pt-newbox{border:1px solid #D8DED9;border-radius:14px;padding:14px;margin-top:8px;background:#fff}.pt-newbox h4{margin:0 0 10px;font-size:16px}.pt-lock{background:#F4F6F4 !important;color:#17201A}"; document.head.appendChild(st); })();
function refcPtNumberish_(kw){ var s=String(kw||'').trim(), d=s.split('').filter(function(c){ return c>='0'&&c<='9'; }).join(''); var rest=s.split('').filter(function(c){ return c!==' '&&c!=='-'; }).join(''); return d.length>=4&&d.length===rest.length?d:''; }
function refcStdPatientBlock_(){
  var page=$('page-create'); if(!page) return;
  var card=page.querySelector('.grid.form-card'); if(!card) return;
  card.innerHTML=''
    +'<div class="col-12"><label for="ptSearch">ค้นหาผู้รับบริการในเวชระเบียนกลาง (HN / เลขบัตรประชาชน / ชื่อ-สกุล) <span class="required-mark">*</span></label>'
    +'<div class="pt-search-row"><input id="ptSearch" placeholder="เช่น 123 · 1-1037-00012-34-5 · สมชาย ใจดี" onkeydown="if(event.key===\'Enter\'){event.preventDefault();searchPatient();}"><button type="button" class="btn" onclick="searchPatient()">'+ico('search')+'ค้นหา</button></div></div>'
    +'<div class="col-12"><div id="patientResults"></div><div id="ptPicked"></div><div id="ptNewBox"></div><div id="createPatientHint"></div></div>'
    +'<input type="hidden" id="PatientID"><input type="hidden" id="CID">'
    +'<div class="col-3"><label>HN</label><input id="HN" class="pt-lock" readonly></div>'
    +'<div class="col-6"><label>ชื่อผู้รับบริการ</label><input id="PatientName" class="pt-lock" readonly></div>'
    +'<div class="col-3"><label>เลขบัตรประชาชน</label><input id="CIDMaskedView" class="pt-lock" readonly></div>'
    +'<div class="col-4"><label>เบอร์โทร</label><input id="PatientPhone"></div>'
    +'<div class="col-8"><label>ที่อยู่</label><textarea id="AddressText" class="patient-address"></textarea></div>'
    +'<div class="col-2"><label>อายุ (ปี)</label><input id="IntAge" inputmode="numeric" maxlength="3"></div>'
    +'<div class="col-4"><label>เพศ</label><div class="radio-row" id="IntGender"><label class="choice-chip"><input type="radio" name="IntGender" value="ชาย">ชาย</label><label class="choice-chip"><input type="radio" name="IntGender" value="หญิง">หญิง</label></div></div>'
    +'<div class="col-6"><label>ศาสนา</label><input id="IntReligion"></div>';
  hydrateIcons(card);
  state.ptRows=[]; state.ptPicked=null;
}
renderCreate=(function(orig){ return function(){ orig.apply(this,arguments); refcStdPatientBlock_(); }; })(renderCreate);
createReferral=(function(orig){ return function(confirmDuplicate){
  if(!formValue('PatientID')){ if($('createResult')) $('createResult').innerHTML='<div class="alert err">กรุณาค้นหาและเลือกผู้รับบริการจากเวชระเบียนกลาง (ถ้าไม่พบ กด “เพิ่มผู้ป่วยใหม่เข้าเวชระเบียนกลาง”)</div>'; if($('ptSearch')) $('ptSearch').focus(); return; }
  return orig.apply(this,arguments);
}; })(createReferral);
async function searchPatient(){
  var kw=($('ptSearch')&&$('ptSearch').value||'').trim(), box=$('patientResults'); if(!box) return;
  if($('ptNewBox')) $('ptNewBox').innerHTML='';
  if(kw.length<2){ box.innerHTML='<div class="alert err">กรุณาพิมพ์ HN / เลขบัตรประชาชน / ชื่อ-สกุล อย่างน้อย 2 ตัวอักษร</div>'; return; }
  var scope='patientSearch', req=refcNextRequest_(scope);
  box.innerHTML=inlineLoading('กำลังค้นหาเวชระเบียนกลาง...');
  var res=await run('refcUiSearchPatients',[state.sessionToken,kw]);
  if(!refcIsLatestRequest_(scope,req)) return;
  if(!ok(res)){ box.innerHTML='<div class="alert err">'+esc(res.message||'ค้นหาไม่สำเร็จ')+'</div>'; return; }
  var rows=state.ptRows=res.rows||[];
  if(!rows.length){ box.innerHTML='<div class="pt-none">ไม่พบ “'+esc(kw)+'” ในเวชระเบียนกลาง<div style="margin-top:8px"><button type="button" class="btn btn-primary" onclick="openNewCentralPatient()">➕ เพิ่มผู้ป่วยใหม่เข้าเวชระเบียนกลาง</button></div></div>'; return; }
  box.innerHTML='<div class="pt-list">'+rows.map(function(p,i){ return '<div class="pt-card"><div><b>'+esc(p.PatientName||'-')+'</b><div class="pt-meta">HN '+esc(p.HN||'-')+' · เลขบัตร '+esc(p.CIDMasked||'-')+(p.BirthDateBE?' · เกิด '+esc(p.BirthDateBE):'')+(p.Age?' ('+esc(p.Age)+' ปี)':'')+'<br>'+esc(p.AddressText||'ไม่พบที่อยู่')+'</div></div><button type="button" class="btn btn-primary" onclick="pickPatientAt('+i+')">เลือก</button></div>'; }).join('')+'</div><div class="pt-meta" style="margin-top:6px">ไม่ใช่คนที่ต้องการ? <button type="button" class="small-btn" onclick="openNewCentralPatient()">➕ เพิ่มผู้ป่วยใหม่เข้าเวชระเบียนกลาง</button></div>';
}
function pickPatientAt(i){ var p=(state.ptRows||[])[i]; if(p) pickPatient(p); }
function pickPatient(p){
  p=p||{}; state.ptPicked=p; loadCreatePatientHint_(p);
  var set=function(id,v){ if($(id)) $(id).value=v||''; };
  set('PatientID',p.PatientID); set('HN',p.HN); set('CID',p.CID); set('PatientName',p.PatientName); set('PatientPhone',p.PatientPhone); set('CIDMaskedView',p.CIDMasked||'');
  set('AddressText',p.AddressText||buildPatientAddressClient(p));
  if($('IntAge')) $('IntAge').value=p.Age?String(p.Age).replace(/\D/g,'').slice(0,3):'';
  if($('IntReligion')&&p.Religion) $('IntReligion').value=p.Religion;
  var g=String(p.Gender||''), gv=/หญิง|female|^f$|^2$/i.test(g)?'หญิง':(/ชาย|male|^m$|^1$/i.test(g)?'ชาย':'');
  document.querySelectorAll('input[name="IntGender"]').forEach(function(r){ r.checked=(r.value===gv); });
  if(p.Community&&$('Community')&&[].slice.call($('Community').options).some(function(o){ return o.value===p.Community; })) $('Community').value=p.Community;
  if($('patientResults')) $('patientResults').innerHTML='';
  if($('ptNewBox')) $('ptNewBox').innerHTML='';
  if($('ptPicked')) $('ptPicked').innerHTML='<div class="pt-picked"><div>✅ <b>'+esc(p.PatientName||'-')+'</b> · HN '+esc(p.HN||'-')+' · เลขบัตร '+esc(p.CIDMasked||'-')+'<div class="pt-meta">ข้อมูลตัวตนจากเวชระเบียนกลาง (แก้ได้ที่เวชระเบียนกลาง)</div></div><button type="button" class="small-btn" onclick="clearPickedPatient()">เปลี่ยนผู้รับบริการ</button></div>';
}
function clearPickedPatient(){
  state.ptPicked=null; ['PatientID','HN','CID','PatientName','PatientPhone','CIDMaskedView','AddressText','IntAge','IntReligion'].forEach(function(id){ if($(id)) $(id).value=''; });
  document.querySelectorAll('input[name="IntGender"]').forEach(function(r){ r.checked=false; });
  ['ptPicked','createPatientHint','patientResults'].forEach(function(id){ if($(id)) $(id).innerHTML=''; });
  if($('ptSearch')) $('ptSearch').focus();
}
async function refcEnsurePkLists_(){
  if(state.pkListsLoaded) return;
  try{ var r=await run('refcUiPatientKitLists',[state.sessionToken]); if(ok(r)&&r.lists){ PK.setLists(r.lists); state.pkListsLoaded=true; } }catch(e){}
}
async function openNewCentralPatient(){
  var box=$('ptNewBox'); if(!box) return;
  if(typeof PK==='undefined'){ box.innerHTML='<div class="alert err">ยังไม่พร้อมเพิ่มผู้ป่วย (ไม่พบ Patient Kit) กรุณาโหลดหน้าใหม่</div>'; return; }
  box.innerHTML=inlineLoading('กำลังเตรียมแบบฟอร์มผู้ป่วยใหม่...');
  await refcEnsurePkLists_();
  var kw=($('ptSearch')&&$('ptSearch').value||'').trim(), num=refcPtNumberish_(kw), d={};
  if(!num&&kw){ var parts=kw.split(' ').filter(Boolean); d.FirstName=parts[0]||''; d.LastName=parts.slice(1).join(' '); }
  else if(num&&num.length!==13) d.HN=num;
  box.innerHTML='<div class="pt-newbox"><h4>➕ เพิ่มผู้ป่วยใหม่เข้าเวชระเบียนกลาง</h4><div class="pt-meta" style="margin-bottom:10px">ต้องมี ชื่อ · นามสกุล · (HN หรือเลขบัตรประชาชน) · เพศ · วันเกิด — ระบบตรวจซ้ำกับเวชระเบียนกลางให้</div>'
    +PK.formHtml('rpk',d,{mode:'new',socio:false})+'<div id="rpkDup"></div><div id="rpkErr"></div>'
    +'<div class="actions" style="margin-top:10px"><button type="button" class="btn btn-primary" id="rpkSave" onclick="saveNewCentralPatient(false)">บันทึกเข้าเวชระเบียนกลาง และเลือกคนนี้</button><button type="button" class="btn" onclick="closeNewCentralPatient()">ยกเลิก</button></div></div>';
  PK.mount('rpk',d,[]);
  if(num&&num.length===13&&$('rpkCid')){ $('rpkCid').value=num; try{ PK.cidHint('rpk'); }catch(e){} }
  box.scrollIntoView({behavior:'smooth',block:'start'});
}
function closeNewCentralPatient(){ if($('ptNewBox')) $('ptNewBox').innerHTML=''; }
async function saveNewCentralPatient(force){
  var r=PK.read('rpk',{mode:'new'}), err=$('rpkErr');
  if(r.err){ if(err) err.innerHTML='<div class="alert err">'+esc(r.err)+'</div>'; return; }
  if(err) err.innerHTML='';
  var btn=$('rpkSave'); if(btn){ if(btn.disabled) return; btn.disabled=true; }
  var res;
  try{ res=await run('refcUiCreateCentralPatient',[state.sessionToken,{person:r.person,phones:r.phones,forceCreate:force===true}]); }
  catch(e){ res={success:false,message:e.message||String(e)}; }
  if(btn) btn.disabled=false;
  if(!ok(res)){ if(err) err.innerHTML='<div class="alert err">'+esc(res.message||'บันทึกไม่สำเร็จ')+'</div>'; return; }
  if(res.duplicate){ state.ptDup=res.matches||[]; $('rpkDup').innerHTML=PK.dupHtml(res,'refcDupPick',res.canForceCreate?'refcDupConfirm':''); $('rpkDup').scrollIntoView({block:'start'}); return; }
  alertBox('เพิ่มผู้ป่วยเข้าเวชระเบียนกลางแล้ว','ok');
  pickPatient(res.patient||{});
}
function refcDupPick(i){
  var m=(state.ptDup||[])[i]; if(!m) return; var x=m.patient||m;
  var name=x.FullName||x.fullName||x.PatientName||[x.Prefix,x.FirstName,x.LastName].filter(Boolean).join(' ');
  if($('ptSearch')) $('ptSearch').value=x.HN||name;
  closeNewCentralPatient(); searchPatient();
}
function refcDupConfirm(){ saveNewCentralPatient(true); }
/* ===== REFC_STATUS_VIEW_V1 (10/11/2569): จอกว้าง 1920px + แยกรายการยกเลิกออกจากงานค้างทุกเมนู ===== */
(function(){
  var css = '.layout{max-width:1920px !important}'
    + '.kpis.refc-kpis8{grid-template-columns:repeat(8,minmax(0,1fr))}'
    + '@media(max-width:1500px){.kpis.refc-kpis8{grid-template-columns:repeat(4,minmax(0,1fr))}}'
    + '@media(max-width:900px){.kpis.refc-kpis8{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    + '.kpi.refc-kpi-muted{background:#F8FAF8}.kpi.refc-kpi-muted b{color:#4A5550}'
    + '.status-tab.active_open.active{background:linear-gradient(135deg,#15703A,#0F5A2E)}'
    + '.status-tab.refc-sep{margin-left:auto}'
    + '.refc-cancel-info{display:block;margin-top:4px;font-size:12.5px;line-height:1.45;color:#B42318;max-width:240px;white-space:normal}'
    + '.refc-filter-chip{display:inline-flex;align-items:center;gap:6px;margin:8px 0 0;padding:4px 10px;border-radius:999px;background:#FDECEB;color:#B42318;font-size:13px;font-weight:600}'
    + '.refc-filter-chip button{border:0;background:transparent;color:inherit;font-size:15px;cursor:pointer;padding:0 2px;margin:0;box-shadow:none;min-height:0}'
    + '.refc-ws-hint{margin:6px 0 0;font-size:13px;color:#4A5550}';
  var st = document.createElement('style'); st.id = 'refcStatusViewCss'; st.textContent = css; document.head.appendChild(st);
})();
var REFC_STATUS_VIEW_UI = 'REFC_STATUS_VIEW_V1';

/* ---------- ภาพรวม ---------- */
async function loadDashboard(force){
  state.dashboardLatestOpen=false;
  const fy=String(state.dashboardFY||'');
  const scope='dashboard'; const req=refcNextRequest_(scope); const cacheKey=fy?'dashboard|'+fy:'dashboard';
  const cached=!force?refcCacheGet_(cacheKey):null;
  $('page-dashboard').innerHTML='<div class="panel-head"><div><div class="panel-title">'+ico('dashboard')+'ภาพรวมงานส่งต่อ</div></div><div class="actions dashboard-fy-actions"><label class="fy-select-label" for="dashboardFY">ปีงบประมาณ</label><select id="dashboardFY" class="fy-select" onchange="changeDashboardFY(this.value)">'+fiscalYearOptions_(fy||state.dashboardFYResolved||refcCurrentFiscalYearBE_(),state.dashboardFYs||[])+'</select><button class="btn" onclick="loadDashboard(true)">'+ico('refresh')+'รีเฟรช</button></div></div><div class="panel-body">'+(cached?'':inlineLoading('กำลังโหลดภาพรวมงานส่งต่อ...'))+'</div>';
  const res=cached||await refcRunCached_('refcUiGetDashboard',[state.sessionToken,{fiscalYearBE:fy}],{key:cacheKey,ttl:REFC_RUNTIME_TTL.dashboard,force:!!force});
  if(!refcIsLatestRequest_(scope,req)){REFC_RUNTIME_METRICS.staleDrops++;return;}
  if(!ok(res)){ $('page-dashboard').querySelector('.panel-body').innerHTML='<div class="alert err">'+esc(res.message)+'</div>'; return; }
  const s=res.summary||{}; state.dashboardLatestRows=(res.latest||[]).filter(function(r){ return normalizeReferralStatus(r.ReferralStatus)!=='cancelled'; });
  state.dashboardFYResolved=String(res.fiscalYearBE||fy||refcCurrentFiscalYearBE_()); state.dashboardFYs=res.fiscalYears||state.dashboardFYs||[];
  if($('dashboardFY')) $('dashboardFY').innerHTML=fiscalYearOptions_(state.dashboardFYResolved,state.dashboardFYs);
  const active = s.active!=null ? s.active : (Number(s.sent||0)+Number(s.accepted||0)+Number(s.in_progress||0)+Number(s.returned||0));
  $('page-dashboard').querySelector('.panel-body').innerHTML=
    '<div class="kpis refc-kpis8">'
    + kpi('งานค้างทั้งหมด',active,'','list','all','active')
    + kpi('รอรับทราบ',s.sent,'','inbox','all','sent')
    + kpi('รับทราบ',Number(s.accepted||0)+Number(s.in_progress||0),'','check','all','accepted')
    + kpi('ส่งกลับแก้ไข',s.returned,'','undo','all','returned')
    + refcKpiUrgent_(s.urgent)
    + kpi('เสร็จสิ้น',s.completed,'','done','all','completed')
    + kpi('ยกเลิก',s.cancelled,'','x','all','cancelled').replace('class="kpi ','class="kpi refc-kpi-muted ')
    + '</div>'
    + '<div class="refc-ws-hint">ตัวเลขนับงานเข้าและงานออกของกลุ่มงาน ปีงบ '+esc(state.dashboardFYResolved)+' · ส่งต่อทั้งหมด (ไม่รวมยกเลิก) '+esc(s.total||0)+' รายการ · กดตัวเลขเพื่อดูรายการ</div>'
    + '<div class="dashboard-latest-head"><div><div class="dashboard-latest-title">'+ico('list')+'รายการส่งต่อล่าสุด</div><div class="dashboard-latest-meta">พบ '+esc(state.dashboardLatestRows.length)+' รายการล่าสุด (ไม่รวมที่ยกเลิก)</div></div><button class="btn" id="dashboardLatestToggle" onclick="toggleDashboardLatest()">แสดงรายการ</button></div>'
    + '<div id="dashboardLatestWrap" class="dashboard-latest-wrap hide"></div>';
  hydrateIcons($('page-dashboard'));
  const idle=window.requestIdleCallback||function(cb){return setTimeout(cb,350)}; idle(function(){ refcPrefetchWorkspace_(); });
}
function refcKpiUrgent_(n){
  return '<div class="kpi clickable" onclick="openWorkspaceFiltered(\'all\',\'active\',\'urgent\')"><small><span class="kpi-icon">'+ico('alert')+'</span>งานด่วนค้าง</small><b>'+esc(n||0)+'</b></div>';
}
function openWorkspaceFiltered(role,status,priority){
  state.workspaceRole=role||'all'; state.workspaceStatus=status||'active'; state.workspacePriority=priority||''; setPage('workspace');
}
function refcPrefetchWorkspace_(){
  if(state.currentPage!=='dashboard'||state.busy)return;
  const key='workspace|received|active||'; if(refcCacheGet_(key)||REFC_RUNTIME_INFLIGHT.has(key))return;
  REFC_RUNTIME_METRICS.prefetchCalls++;
  refcRunCached_('refcUiListReferrals',[state.sessionToken,{scope:'received',strictRoleScope:true,keyword:'',status:'active',limit:120}],{key:key,ttl:REFC_RUNTIME_TTL.workspace,background:true}).catch(function(){});
}

/* ---------- งานส่งต่อ ---------- */
function refcWsStatus_(){ var s=String(state.workspaceStatus||''); return s||'active'; }
async function loadReferralWorkspace(role){
  state.workspaceRole = role || state.workspaceRole || 'received';
  const page = $('page-workspace');
  page.innerHTML = '<div class="panel-head"><div><div class="panel-title">'+ico('workflow')+'งานส่งต่อ</div></div><button class="btn" onclick="searchReferralWorkspace(true)">'+ico('refresh')+'รีเฟรช</button></div><div class="panel-body">'
    + '<div class="role-tabs" id="workspaceRoleTabs">'+workspaceRoleTabs(state.workspaceRole)+'</div>'
    + '<div class="status-tabs" id="workspaceStatusTabs">'+workspaceStatusTabs(refcWsStatus_())+'</div>'
    + '<div id="workspacePriorityChip">'+refcWsPriorityChip_()+'</div>'
    + '<div class="grid form-card">'
    + '<div class="col-8"><label for="workspaceKw">ค้นหา</label><input id="workspaceKw" placeholder="เลขส่งต่อ / CaseSN / HN / CID / ชื่อผู้รับบริการ" onkeydown="if(event.key===\'Enter\')searchReferralWorkspace()"></div>'
    + '<div class="col-4"><label>&nbsp;</label><div class="actions"><button class="btn btn-primary" onclick="searchReferralWorkspace()">'+ico('search')+'ค้นหา</button><button class="btn" onclick="clearWorkspaceSearch()">ล้างตัวกรอง</button></div></div>'
    + '</div>'
    + '<div id="workspaceResult" style="margin-top:12px">'+inlineLoading('กำลังโหลดรายการส่งต่อ...')+'</div>'
    + '</div>';
  hydrateIcons(page);
  await searchReferralWorkspace();
}
function workspaceStatusTabs(selected){
  selected = selected || 'active';
  const rows=[['active','งานค้าง','active_open'],['sent','รอรับทราบ','sent'],['accepted','รับทราบ','accepted'],['returned','ส่งกลับ','returned'],['completed','เสร็จสิ้น','completed'],['cancelled','ยกเลิก','cancelled'],['all','ทุกสถานะ','all']];
  return rows.map(function(x){ return '<button class="status-tab '+x[2]+(x[0]==='completed'?' refc-sep':'')+(selected===x[0]?' active':'')+'" aria-pressed="'+(selected===x[0]?'true':'false')+'" onclick="applyWorkspaceStatus(\''+x[0]+'\')">'+esc(x[1])+'</button>'; }).join('');
}
function refcWsPriorityChip_(){ return state.workspacePriority==='urgent' ? '<span class="refc-filter-chip">เฉพาะงานด่วน<button type="button" aria-label="เอาตัวกรองงานด่วนออก" onclick="refcClearWsPriority()">×</button></span>' : ''; }
function refcClearWsPriority(){ state.workspacePriority=''; if($('workspacePriorityChip'))$('workspacePriorityChip').innerHTML=''; searchReferralWorkspace(); }
function applyWorkspaceStatus(status){ state.workspaceStatus=status||'active'; const box=$('workspaceStatusTabs'); if(box)box.innerHTML=workspaceStatusTabs(state.workspaceStatus); searchReferralWorkspace(); }
function clearWorkspaceSearch(){ if($('workspaceKw'))$('workspaceKw').value=''; state.workspaceStatus='active'; state.workspacePriority=''; if($('workspacePriorityChip'))$('workspacePriorityChip').innerHTML=''; if($('workspaceStatusTabs'))$('workspaceStatusTabs').innerHTML=workspaceStatusTabs('active'); searchReferralWorkspace(); }
async function searchReferralWorkspace(force){
  const box=$('workspaceResult'); if(!box)return;
  const scopeValue=state.workspaceRole==='all'?'all':state.workspaceRole;
  const keyword=formValue('workspaceKw'); const status=refcWsStatus_(); const priority=state.workspacePriority||'';
  const cacheKey=['workspace',scopeValue,status,keyword.toLowerCase(),priority].join('|'); const reqScope='workspace'; const req=refcNextRequest_(reqScope);
  const cached=!force?refcCacheGet_(cacheKey):null; if(!cached)box.innerHTML=inlineLoading('กำลังโหลดรายการส่งต่อ...');
  const res=cached||await refcRunCached_('refcUiListReferrals',[state.sessionToken,{scope:scopeValue,strictRoleScope:true,keyword:keyword,status:status,priority:priority,limit:120}],{key:cacheKey,ttl:REFC_RUNTIME_TTL.workspace,force:!!force});
  if(!refcIsLatestRequest_(reqScope,req)){REFC_RUNTIME_METRICS.staleDrops++;return;}
  if(!ok(res)){box.innerHTML='<div class="alert err">'+esc(res.message)+'</div>';return;}
  const rows=res.rows||[];
  let html=tableReferrals(rows,state.workspaceRole);
  if(rows.length>=120) html='<div class="refc-ws-hint">แสดง 120 รายการล่าสุด · ใช้ช่องค้นหาหรือเลือกสถานะเพื่อดูรายการเก่ากว่านี้</div>'+html;
  box.innerHTML=html; hydrateIcons(box);
}

/* ป้ายสถานะ: ใบที่ยกเลิกแสดงเหตุผล / ผู้ยกเลิก / เวลา · ใบส่งกลับแสดงเหตุผล */
function statusBadge(r){
  const s = normalizeReferralStatus(r.ReferralStatus || '');
  let html = '<span class="badge '+esc(s)+'">'+ico(statusIcon(s))+esc(r.ReferralStatusTH || statusText(s) || '-')+'</span>';
  if(s==='cancelled' && (r.CancelReason || r.CancelledBy)){
    html += '<span class="refc-cancel-info">'+(r.CancelReason?'เหตุผล: '+esc(String(r.CancelReason).slice(0,140)):'')
      + (r.CancelledBy?'<br>โดย '+esc(r.CancelledBy)+(r.FromWorkGroup?' (ต้นทาง '+esc(r.FromWorkGroup)+')':''):'')
      + (r.CancelledAt?' · '+esc(fmtDateTimeBE(r.CancelledAt)):'')+'</span>';
  } else if(s==='returned' && r.ReturnReason){
    html += '<span class="refc-cancel-info">เหตุผลส่งกลับ: '+esc(String(r.ReturnReason).slice(0,140))+'</span>';
  }
  return html;
}

/* ---------- ชุดงานส่งต่อ ---------- */
function renderBatchList(rows, total){
  if(!rows.length) return '<div class="empty-state">ไม่พบรายการชุดส่งต่อ</div>';
  const sum=function(k){ return rows.reduce(function(a,b){ return a+(Number(b[k])||0); },0); };
  const cancelled=sum('CancelledCount'), all=sum('TotalItems');
  return '<div class="batch-summary">'
    + batchMini('ชุดส่งต่อที่พบ', total || rows.length, 'ชุด')
    + batchMini('รายการรวม', all-cancelled, 'เคส (ไม่รวมยกเลิก)')
    + batchMini('เสร็จสิ้น', sum('CompletedCount'), 'เคส')
    + batchMini('ค้างดำเนินการ', sum('PendingCount'), 'เคส')
    + batchMini('รอรับทราบ', sum('SentCount'), 'เคส')
    + batchMini('รับทราบ', sum('AcceptedCount')+sum('InProgressCount'), 'เคส')
    + batchMini('ส่งกลับ', sum('ReturnedCount'), 'เคส')
    + batchMini('ยกเลิก', cancelled, 'เคส')
    + batchMini('ดึงผลกลับ', sum('PulledBackCount'), 'เคส')
    + '</div><div class="table-wrap"><table><thead><tr><th>ชุดส่งต่อ</th><th>ปี/กลุ่ม/รอบ</th><th>ปลายทาง</th><th>ความคืบหน้า</th><th>ชุมชน</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>'
    + rows.map(refcBatchRowStd_).join('') + '</tbody></table></div>';
}
function refcBatchRowStd_(b){
  let html = renderBatchRow(b);
  const c = Number(b.CancelledCount)||0;
  if(c) html = html.replace('ดึงกลับ '+esc(b.PulledBackCount||0)+'</span>', 'ดึงกลับ '+esc(b.PulledBackCount||0)+' · ยกเลิก '+esc(c)+'</span>');
  return html;
}
function refcMaskCid_(v){ var d=String(v||'').split('').filter(function(c){ return c>='0'&&c<='9'; }).join(''); if(d.length<13) return d?('•••'+d.slice(-4)):'-'; return d.slice(0,1)+'-xxxx-xxxxx-'+d.slice(10,12)+'-'+d.slice(12); }
window.renderBatchDetailModal = (function(refcOrigBatchDetailModal_){ return function(res){
  if(!refcOrigBatchDetailModal_) return;
  refcOrigBatchDetailModal_(res);
  const b=res.batch||{}, refs=res.referrals||[];
  const total=Number(b.TotalItems)||refs.length||0, cancelled=Number(b.CancelledCount)||0, eff=Math.max(0,total-cancelled), done=Number(b.CompletedCount)||0;
  const pct=eff?Math.min(100,Math.round(done/eff*100)):0;
  const host=$('modalHost'); if(!host) return;
  const row=host.querySelector('.batch-progress-row');
  if(row){ const sm=row.querySelector('small'); if(sm) sm.textContent='เสร็จ '+done+' จาก '+eff+' รายการ'+(cancelled?' (ไม่นับที่ยกเลิก '+cancelled+')':''); const st=row.querySelector('strong'); if(st) st.textContent=pct+'%'; }
  const bar=host.querySelector('.batch-progress-track span'); if(bar) bar.style.width=pct+'%';
}; })(renderBatchDetailModal);
window.batchItemsTable = (function(refcOrigBatchItemsTable_){ return function(rows){
  const order={sent:1,accepted:2,in_progress:3,returned:4,draft:5,completed:6,cancelled:9};
  const list=(rows||[]).map(function(r){ var x=Object.assign({},r); x.CID=refcMaskCid_(r.CID); return x; });
  list.sort(function(a,b){ var sa=order[normalizeReferralStatus(a.ReferralStatus)]||7, sb=order[normalizeReferralStatus(b.ReferralStatus)]||7; return sa!==sb?sa-sb:(Number(a.BatchItemNo)||0)-(Number(b.BatchItemNo)||0); });
  return refcOrigBatchItemsTable_ ? refcOrigBatchItemsTable_(list) : '';
}; })(batchItemsTable);

/* ---------- รายงาน: ตัวเลขหลักไม่รวมยกเลิก + แสดงยกเลิกแยกช่อง ---------- */
function refcReportKpiPatch_(firstLabel, cancelled, note){
  var box=$('reportContent'); if(!box) return;
  var k=box.querySelector('.report-kpis'); if(!k) return;
  var first=k.querySelector('.report-kpi small'); if(first && firstLabel) first.textContent=firstLabel;
  var firstEm=k.querySelector('.report-kpi em'); if(firstEm && !firstEm.textContent) firstEm.textContent='ไม่รวมยกเลิก';
  var d=document.createElement('div'); d.className='report-kpi'; d.innerHTML='<small>ยกเลิก</small><b>'+esc(cancelled||0)+'</b><em>'+esc(note||'แยกจากตัวเลขอื่น')+'</em>'; k.appendChild(d);
}
window.renderReportReferralList = (function(orig){ return function(data){ orig(data); var s=(data&&data.summary)||{}; refcReportKpiPatch_('ทั้งหมด', s.cancelled, 'แยกจากตัวเลขอื่น'); }; })(renderReportReferralList);
window.renderReportWorkload = (function(orig){ return function(data){ orig(data); var s=(data&&data.summary)||{}; refcReportKpiPatch_('', null, ''); var box=$('reportContent'); var k=box&&box.querySelectorAll('.report-kpi'); if(k&&k.length){ var last=k[k.length-1]; last.querySelector('b').textContent=s.cancelled||0; } var em=box&&box.querySelectorAll('.report-kpi em'); if(em&&em[1]) em[1].textContent='ไม่รวมยกเลิก'; if(em&&em[0]) em[0].textContent=''; }; })(renderReportWorkload);
window.renderReportBatches = (function(orig){ return function(data){ orig(data); var s=(data&&data.summary)||{}; refcReportKpiPatch_('', s.cancelledItems, 'รายการในกลุ่มที่ยกเลิก'); var box=$('reportContent'); var em=box&&box.querySelectorAll('.report-kpi em'); if(em&&em[0]) em[0].textContent=''; if(em&&em[1]) em[1].textContent='ไม่รวมยกเลิก'; }; })(renderReportBatches);

/* หน้าที่แสดงอยู่ก่อนส่วนเพิ่มโหลดเสร็จ: แสดงใหม่ด้วยนิยามใหม่ */
/* REFC_UX_V1 (16/11/2569): แสดงข้อมูลล่าสุดที่เคยโหลดทันที แล้วอัปเดตเบื้องหลัง (ภาพรวม / งานส่งต่อ / รายละเอียด) */
var REFC_SWR_STALE=new Map();
var REFC_SWR_MAX_AGE=10*60*1000;
var REFC_SWR_PENDING=0;
function refcSwrEligible_(key){ key=String(key||''); return key==='dashboard'||key.indexOf('dashboard|')===0||key.indexOf('workspace|')===0||key.indexOf('detail|')===0; }
function refcSwrJson_(v){ try{ return JSON.stringify(v,function(k,x){ return k==='runtimeTiming'?undefined:x; }); }catch(e){ return ''; } }
function refcSwrBadge_(on){
  var b=document.getElementById('refcSwrBadge');
  if(!b){ b=document.createElement('div'); b.id='refcSwrBadge'; b.setAttribute('role','status'); b.style.cssText='position:fixed;right:12px;bottom:12px;z-index:1500;background:#fff;border:1px solid #d8ded9;border-radius:999px;padding:6px 12px;font-size:13px;color:#4a5550;box-shadow:0 2px 8px rgba(0,0,0,.12);display:none'; b.textContent='กำลังอัปเดตข้อมูลล่าสุด…'; document.body.appendChild(b); }
  b.style.display=on?'block':'none';
}
function refcSwrRerender_(key){
  try{
    if((key==='dashboard'||key.indexOf('dashboard|')===0)&&state.currentPage==='dashboard'){ loadDashboard(false); return; }
    if(key.indexOf('workspace|')===0&&state.currentPage==='workspace'){ searchReferralWorkspace(false); return; }
    if(key.indexOf('detail|')===0&&state.currentPage==='history'&&('detail|'+String(state.resumeDetailKey||''))===key){ loadDetail(state.resumeDetailKey,false); return; }
  }catch(e){ console.warn('REFC_UX_V1 rerender', e); }
}
var refcSwrBasePut_=window.refcCachePut_;
window.refcCachePut_=function(key,value,ttl){
  var out=refcSwrBasePut_(key,value,ttl);
  try{ if(key&&ok(value)&&refcSwrEligible_(key)) REFC_SWR_STALE.set(String(key),{value:value,at:Date.now()}); }catch(e){}
  return out;
};
var refcSwrBaseInvalidate_=window.refcInvalidateRuntimeCache_;
window.refcInvalidateRuntimeCache_=function(prefixes){
  refcSwrBaseInvalidate_(prefixes);
  var list=Array.isArray(prefixes)?prefixes:[prefixes||''];
  Array.from(REFC_SWR_STALE.keys()).forEach(function(k){ if(list.some(function(p){ return !p||String(k).indexOf(String(p))===0; })) REFC_SWR_STALE.delete(k); });
};
var refcSwrBaseRun_=window.refcRunCached_;
window.refcRunCached_=function(fn,args,options){
  options=options||{}; var key=String(options.key||'');
  if(key&&!options.force&&!options.background&&refcSwrEligible_(key)&&!refcCacheGet_(key)){
    var st=REFC_SWR_STALE.get(key);
    if(st&&Date.now()-st.at<REFC_SWR_MAX_AGE){
      var before=refcSwrJson_(st.value);
      REFC_SWR_PENDING++; refcSwrBadge_(true);
      refcSwrBaseRun_(fn,args,Object.assign({},options,{background:true})).then(function(res){ if(ok(res)&&refcSwrJson_(res)!==before) refcSwrRerender_(key); }).catch(function(){}).finally(function(){ REFC_SWR_PENDING=Math.max(0,REFC_SWR_PENDING-1); if(!REFC_SWR_PENDING) refcSwrBadge_(false); });
      return Promise.resolve(st.value);
    }
  }
  return refcSwrBaseRun_(fn,args,options);
};
(function(){ try{ REFC_RUNTIME_CACHE.forEach(function(hit,key){ if(hit&&hit.value&&refcSwrEligible_(key)) REFC_SWR_STALE.set(String(key),{value:hit.value,at:Date.now()}); }); }catch(e){} })();
window.REFC_UX_READY='REFC_UX_V1';

(function(){
  try{
    if(state.workspaceStatus==='') state.workspaceStatus='active';
    var p=state.currentPage;
    if(p==='dashboard' && $('page-dashboard') && !$('page-dashboard').classList.contains('hide') && state.sessionToken) loadDashboard(false); /* REFC_UX_V1: reuse bootstrap dashboard */
    if(p==='workspace' && $('page-workspace') && !$('page-workspace').classList.contains('hide') && state.sessionToken) loadReferralWorkspace(state.workspaceRole);
  }catch(e){ console.warn('REFC_STATUS_VIEW_V1 rerender', e); }
})();
window.REFC_STATUS_VIEW_READY='REFC_STATUS_VIEW_V1';
window.REFC_ADDON_READY='REFC_ADDON_V1';
