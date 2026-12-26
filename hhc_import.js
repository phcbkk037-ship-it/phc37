/* PHC37 PWA — hhc_import.js (HHC-IMP-1.0.0 · 24/12/2569) : นำเข้าทะเบียน HHC จาก Excel (superadmin / admin)
 * อ่านไฟล์ในเครื่องผู้ใช้เท่านั้น ไม่อัปโหลดไฟล์ · ส่งทีละ 5 ราย · อ่านคอลัมน์จากชื่อหัวตาราง ไม่ยึดตำแหน่ง
 */
(function(){
'use strict';
const S={step:0,wbs:{},people:[],sheets:[],nurse:{},comm:{},chk:{},info:null,res:null,busy:false,batch:''};
const MK=[['ตค',10],['พย',11],['ธค',12],['มค',1],['กพ',2],['มีค',3],['เมย',4],['พค',5],['มิย',6],['กค',7],['สค',8],['กย',9]];
const nz=s=>String(s==null?'':s).replace(/[\s.\u200b]/g,''),txt=v=>String(v==null?'':v).trim(),pad=n=>String(n).padStart(2,'0');
const monthOf=s=>{const t=nz(s);const m=MK.find(x=>t.indexOf(x[0])===0);return m?m[1]:0};
const FY=()=>{const n=new Date();return n.getFullYear()+(n.getMonth()>=9?1:0)},qOf=m=>Math.floor(((m+2)%12)/3)+1,yearOf=m=>m>=10?FY()-1:FY();
const cidOk=c=>{if(!/^\d{13}$/.test(c))return false;let s=0;for(let i=0;i<12;i++)s+=+c[i]*(13-i);return(11-s%11)%10===+c[12]};
const isoOk=(y,m,d)=>{const x=new Date(y,m-1,d);return x.getFullYear()===y&&x.getMonth()===m-1&&x.getDate()===d};
function birthIso(v){
  if(typeof v==='number'&&v>1&&v<400000){const p=XLSX.SSF.parse_date_code(v);if(!p)return'';const y=p.y>2300?p.y-543:p.y;return isoOk(y,p.m,p.d)&&y>1900&&y<=new Date().getFullYear()?y+'-'+pad(p.m)+'-'+pad(p.d):''}
  const t=txt(v);let m=t.match(/^(\d{1,2})[\/\-. ]+(\d{1,2}|[ก-๙.]+)[\/\-. ]+(\d{4})$/);if(!m)return'';
  const mo=/^\d/.test(m[2])?+m[2]:monthOf(m[2]);let y=+m[3];if(y>2300)y-=543;return mo&&isoOk(y,mo,+m[1])&&y>1900&&y<=new Date().getFullYear()?y+'-'+pad(mo)+'-'+pad(+m[1]):''}
/** ช่องเดือน: "(15 ตค) 120" · "15/10/69 DTX 120" · "(15) -" → วัน + ค่า */
function parseDtx(v,mo){let t=txt(v);if(!t||/^\(?\s*(วันที่|[ก-๙.\s]+)?\s*\)?$/.test(t))return{};let day=0;
  const cut=(re,i)=>{const m=t.match(re);if(m&&+m[i]>=1&&+m[i]<=31){day=+m[i];t=t.replace(m[0],' ')}return !!day};
  cut(/(\d{1,2})\s*\/\s*\d{1,2}(\s*\/\s*\d{2,4})?/,1)||cut(/\(\s*(?:วันที่)?\s*(\d{1,2})[^)\d]*(?:\d{2,4})?\s*\)?/,1)||cut(/\(\s*[ก-๙.]+\s*(\d{1,2})\s*\)?/,1)||cut(/(\d{1,2})\s*(?:ต\.?ค|พ\.?ย|ธ\.?ค|ม\.?ค|ก\.?พ|มี\.?ค|เม\.?ย|พ\.?ค|มิ\.?ย|ก\.?ค|ส\.?ค|ก\.?ย)[ก-๙.]*(\s*\d{2,4})?/,1);
  const m=t.match(/\d{2,3}/),n=m?+m[0]:0;return{day:day,sugar:n>=20&&n<=700?n:'',any:!!day||n>=20}}
function parseBp(v){const m=txt(v).match(/(\d{2,3})\s*\/\s*(\d{2,3})(?:\D+(\d{2,3}))?/);return m&&+m[1]>=50&&+m[1]<=300&&+m[2]>=20&&+m[2]<=200?{bp:m[1]+'/'+m[2],pulse:m[3]&&+m[3]>=20&&+m[3]<=250?m[3]:''}:{}}
const stat=v=>{const t=nz(v);return t==='แย่'||t==='แย่ลง'?'แย่ลง':['ดีขึ้น','คงที่'].indexOf(t)>=0?t:t.indexOf('ภาวะแทรกซ้อน')>=0?'ภาวะแทรกซ้อน':''},yes=v=>v===true||/^(true|1|✓|✔|\/|x|y|yes|ใช่|มี)$/i.test(txt(v));
function readSheet(ws,name,quality){
  const ref=ws['!ref'];if(!ref)return null;const R=XLSX.utils.decode_range(ref),cell=(r,c)=>{const x=ws[XLSX.utils.encode_cell({r:r,c:c})];return x?x.v:undefined};
  let h=-1;for(let r=0;r<Math.min(12,R.e.r+1);r++)for(let c=0;c<=Math.min(4,R.e.c);c++)if(nz(cell(r,c))==='ลำดับ')h=h<0?r:h;if(h<0)return null;
  const mg={};(ws['!merges']||[]).forEach(m=>{if(m.s.r<=h+3)for(let r=m.s.r;r<=m.e.r;r++)for(let c=m.s.c;c<=m.e.c;c++)mg[r+','+c]=cell(m.s.r,m.s.c)});
  const at=(r,c)=>{const v=mg[r+','+c];return v===undefined?cell(r,c):v},C={dz:{},mo:{},q:{}};let last=h+2,cur=0;
  for(let c=0;c<=R.e.c;c++){const H=[0,1,2].map(i=>txt(at(h+i,c))),a=nz(H[0]),b=nz(H[1]),d=nz(H[2]),mo=monthOf(b);
    if(mo&&/^(DTX|BP)$/i.test(d)){(C.mo[mo]=C.mo[mo]||{})[d.toUpperCase()]=c;cur=qOf(mo);continue}
    if(cur){const q=C.q[cur]=C.q[cur]||{};if(/^ADL/i.test(a))q.adl=c;else if(/^Nutri/i.test(a))q.nut=c;else if(/^Fall/i.test(a))q.fall=c;else if(a.indexOf('สรุปสถานะ')===0)q.st=c;continue}
    if(a==='โรคประจำตัว'){C.dz[d]=c;continue}
    const k={'เลขที่HHC':'no','ชุมชน':'com','ที่อยู่':'addr','คำนำหน้า':'pre','ชื่อ':'first','สกุล':'last','นามสกุล':'last','วันเดือนปีเกิด':'birth','ID':'cid','เบอร์โทร':'tel','ADL':'adl','TAI':'tai','mini-cog':'mc','HHCกลุ่ม':'hhc','ภาวะพึ่งพิงกลุ่ม':'dep','รพ':'hos'}[a]||(a.indexOf('ชื่ออสส')===0?'vol':'');if(k&&C[k]===undefined)C[k]=c}
  if(C.first===undefined||C.cid===undefined)return null;
  const out=[],now=new Date();
  for(let r=last+1;r<=R.e.r;r++){const g=k=>C[k]===undefined?'':cell(r,C[k]),first=txt(g('first')),lastN=txt(g('last')),cidRaw=typeof g('cid')==='number'?String(Math.round(g('cid'))):txt(g('cid')),cid=cidRaw.replace(/\D/g,'');
    if(!first&&!lastN&&!cid)continue;
    const p={key:name+'#'+(r+1),sheet:name,row:r+1,quality:quality,hhcNo:txt(g('no')),comText:txt(g('com')).replace(/^ชุมชน/,'').trim(),address:txt(g('addr')),prefix:txt(g('pre')),first:first,last:lastN,birth:birthIso(g('birth')),cid:cid,phone:txt(g('tel')).split(/[,\/]/)[0].replace(/\D/g,''),diseases:[],other:'',adl:txt(g('adl')),tai:txt(g('tai')).toUpperCase(),minicog:txt(g('mc')),hhc:(txt(g('hhc')).match(/[1-6]/)||[''])[0],dep:(txt(g('dep')).match(/[1-4]/)||[''])[0],hospital:txt(g('hos')),volunteer:txt(g('vol')),visits:[],quarters:[],undated:[]};
    Object.keys(C.dz).forEach(k=>{const v=cell(r,C.dz[k]);if(k==='อื่นๆ'){if(v!==undefined&&v!==false&&txt(v)&&!/^(true|false|-)$/i.test(txt(v)))p.other=txt(v)}else if(yes(v))p.diseases.push(k)});
    Object.keys(C.mo).forEach(m=>{m=+m;const x=C.mo[m],d=parseDtx(x.DTX===undefined?'':cell(r,x.DTX),m),b=parseBp(x.BP===undefined?'':cell(r,x.BP)),y=yearOf(m);if(!d.any&&!b.bp)return;if(new Date(y,m-1,1)>now)return;
      if(!d.day||!isoOk(y,m,d.day)){p.undated.push(m);return}if(new Date(y,m-1,d.day)>now){p.undated.push(m);return}
      p.visits.push({date:y+'-'+pad(m)+'-'+pad(d.day),sugar:d.sugar||'',bp:b.bp||'',pulse:b.pulse||''})});
    Object.keys(C.q).forEach(q=>{const x=C.q[q],v=k=>x[k]===undefined?'':txt(cell(r,x[k])),a=v('adl');if(/^\d{1,2}$/.test(a)&&+a<=20&&stat(v('st')))p.quarters.push({q:+q,adl:a,nutrition:v('nut'),fall:v('fall'),status:stat(v('st'))})});
    out.push(p)}
  return out}
function merge(){
  const by={},L=[];S.sheets=[];S.dup=0;S.both=0;
  ['area','quality'].forEach(k=>{const w=S.wbs[k];if(!w)return;w.sheets.forEach(s=>{const one=S.sheets.find(x=>x.name===s.name);if(!one)S.sheets.push({name:s.name,area:0,quality:0});S.sheets.find(x=>x.name===s.name)[k]=s.rows.length;
    s.rows.forEach(p=>{const id=p.cid&&cidOk(p.cid)?p.cid:'';const o=id&&by[id];if(!o){p=Object.assign({},p,{src:k});if(id)by[id]=p;L.push(p);return}
      if(o.src===k||o.src2)S.dup++;else{S.both++;o.src2=k}
      if(p.quality)o.quality=true;Object.keys(p).forEach(f=>{if(typeof p[f]==='string'&&!o[f])o[f]=p[f]});['diseases'].forEach(f=>p[f].forEach(x=>{if(o[f].indexOf(x)<0)o[f].push(x)}));
      p.visits.forEach(v=>{const e=o.visits.find(x=>x.date===v.date);if(!e)o.visits.push(v);else['sugar','bp','pulse'].forEach(f=>{if(!e[f])e[f]=v[f]})});p.quarters.forEach(q=>{if(!o.quarters.some(x=>x.q===q.q))o.quarters.push(q)});p.undated.forEach(m=>{if(o.undated.indexOf(m)<0)o.undated.push(m)})})})});
  S.people=L}
const lib=()=>window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=()=>ok();s.onerror=()=>no(new Error('โหลดตัวอ่าน Excel ไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่'));document.head.appendChild(s)});
const isAdm=()=>!!(state.access&&(state.access.isAdmin||state.access.isSuperadmin));
async function call(fn,a){const r=await run(fn,[state.sessionToken].concat(a||[]));if(!isOk(r))throw new Error(r&&r.message||'ไม่สำเร็จ');return r}
/** เน็ตสะดุด/ระบบไม่ว่าง: ลองซ้ำเอง 3 ครั้ง (คำสั่งนำเข้าส่งซ้ำได้ ไม่เกิดรายการซ้ำ) */
async function retry(fn,a){for(let n=0;;n++){try{return await call(fn,a)}catch(e){if(n>=3)throw e;await new Promise(r=>setTimeout(r,1200*(n+1)))}}}
const opts=(a,v)=>a.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(v||'')?' selected':'')+'>'+esc(o[1])+'</option>').join(''),be=i=>i?i.slice(8)+'/'+i.slice(5,7)+'/'+(+i.slice(0,4)+543):'';

/* ---------- ปัญหาที่ต้องแก้ ---------- */
function issues(p){const o=[],c=S.chk[p.cid]||{};
  if(!cidOk(p.cid))o.push(['cid',p.cid?'เลขบัตรไม่ถูกต้อง':'ไม่มีเลขบัตร',1]);if(!p.first||!p.last)o.push(['name','ไม่มีชื่อหรือนามสกุล',1]);if(!p.hhc)o.push(['hhc','ไม่มีกลุ่ม HHC',1]);
  if(p.adl!==''&&!(/^\d{1,2}$/.test(p.adl)&&+p.adl<=20))o.push(['adl','ADL ไม่ใช่ตัวเลข 0–20',1]);else if(p.adl===''&&p.quality)o.push(['adl','ไม่มี ADL จึงคัดเข้าคุณภาพไม่ได้',1]);
  if(!S.comm[p.comText])o.push(['com','ยังไม่ได้จับคู่ชุมชน',1]);if(!S.nurse[p.sheet])o.push(['nurse','ยังไม่ได้เลือกพยาบาลของชีต',1]);
  if(c.error)o.push(['err',c.error,1]);if(c.nameDiff&&!p.nameOk)o.push(['nameOk','ชื่อในเวชระเบียนกลางคือ "'+c.centralName+'"',1]);
  if(c.central===false){if(!p.birth)o.push(['birth','คนใหม่ในเวชระเบียนกลาง ต้องมีวันเกิด',1]);if(!/^(นาย|นาง|นางสาว|น\.ส\.|ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง|พระ|แม่ชี)/.test(p.prefix))o.push(['prefix','คนใหม่ในเวชระเบียนกลาง ต้องมีคำนำหน้า',1])}
  if(p.dupErr&&!p.forceCreate)o.push(['forceCreate',p.dupErr,1]);
  return o}
const warns=p=>p.undated.map(m=>[m,'ผลเยี่ยมเดือน '+['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'][m-1]+' ไม่มีวันที่ชัดเจน จะไม่ถูกนำเข้า']);
function fixInput(p,k){const i=S.people.indexOf(p),a='onchange="hhcImpFix('+i+',\''+k+'\',this.type===\'checkbox\'?this.checked:this.value)"';
  if(k==='nameOk')return '<label class="hx-ck" style="padding:0"><input type="checkbox" '+a+'><span>คนเดียวกัน</span></label>';if(k==='forceCreate')return '<label class="hx-ck" style="padding:0"><input type="checkbox" '+a+'><span>คนละคน ให้เพิ่มใหม่</span></label>';
  if(k==='hhc')return '<select class="select" aria-label="กลุ่ม HHC" '+a+'>'+opts([['','เลือก'],1,2,3,4,5,6].map(x=>Array.isArray(x)?x:[x,'กลุ่ม '+x]),p.hhc)+'</select>';
  if(k==='prefix')return '<select class="select" aria-label="คำนำหน้า" '+a+'>'+opts([['','เลือก'],['นาย','นาย'],['นาง','นาง'],['นางสาว','นางสาว']],'')+'</select>';
  if(k==='cid')return '<input class="input" inputmode="numeric" maxlength="17" aria-label="เลขบัตรประชาชน" placeholder="เลขบัตร 13 หลัก" value="'+esc(p.cid)+'" '+a+'>';if(k==='birth')return '<input class="input" aria-label="วันเกิด" placeholder="วว/ดด/ปปปป (พ.ศ.)" '+a+'>';if(k==='adl')return '<input class="input" inputmode="numeric" aria-label="ADL" placeholder="0–20" '+a+'>';
  return ''}
window.hhcImpFix=async function(i,k,v){const p=S.people[i];if(k==='cid'){p.cid=String(v).replace(/\D/g,'');if(cidOk(p.cid)&&S.people.some((x,j)=>j!==i&&x.cid===p.cid)){toast('เลขบัตรนี้มีในไฟล์แล้ว','err');p.cid='';}}else if(k==='birth'){const b=birthIso(v);if(!b){toast('วันเกิดต้องเป็น วว/ดด/ปปปป','err');return}p.birth=b}else p[k]=v;
  if(k==='cid'&&cidOk(p.cid)&&!S.chk[p.cid])await check([p]);draw()};
async function check(L){L=L.filter(p=>cidOk(p.cid)&&!S.chk[p.cid]);for(let i=0;i<L.length;i+=25){const part=L.slice(i,i+25);prog('ตรวจกับเวชระเบียนกลาง',i,L.length);const r=await retry('ltcUiHhcImportCheck',[part.map(p=>({key:p.cid,cid:p.cid,first:p.first,last:p.last,nurse:S.nurse[p.sheet]||''}))]);r.results.forEach(x=>{S.chk[x.key]=x})}}
const prog=(t,i,n)=>{const e=$('hiProg');if(e)e.innerHTML='<p>'+t+' '+i+' / '+n+'</p><div class="hx-bar"><i style="width:'+(n?i/n*100:0)+'%"></i></div>'};

/* ---------- หน้าจอ ---------- */
$('page-cases').insertAdjacentHTML('beforebegin','<section class="page" id="page-hhcimport" aria-hidden="true"><div class="page-head"><div><h1>นำเข้าจาก Excel</h1><p>อ่านไฟล์ในเครื่องนี้เท่านั้น ไฟล์ไม่ถูกเก็บในระบบ</p></div></div><div id="hiBox"></div></section>');
pageMeta.hhcimport=['นำเข้าจาก Excel',''];
document.head.insertAdjacentHTML('beforeend','<style>.hi-st{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}.hi-st div{border-top:4px solid #D5DDD8;padding-top:8px;font-size:15px;color:#55615B}.hi-st .on{border-color:#15703A;color:#14532D;font-weight:700}.hi-map{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 16px;align-items:center;font-size:15px}.hi-is{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.4fr) minmax(200px,1fr);gap:8px 16px;align-items:center;padding:12px 0;border-top:1px solid #EDF1EE;font-size:15px}@media(max-width:820px){.hi-is,.hi-map{grid-template-columns:1fr}}</style>');
const nv=document.querySelector('.nav-btn[data-page="dashboard"]');nv.insertAdjacentHTML('afterend','<button class="nav-btn" data-page="hhcimport" id="hiNav" style="display:none" onclick="showPage(\'hhcimport\')"><span class="nav-icon" aria-hidden="true">📥</span><span>นำเข้าจาก Excel</span></button>');
const T=setInterval(()=>{if(state.sessionToken){clearInterval(T);if(isAdm())$('hiNav').style.display=''}},400);
const oldShow=window.showPage;window.showPage=function(n){if(n==='hhcimport'&&!isAdm()){toast('นำเข้าได้เฉพาะผู้ดูแลระบบ','err');return}oldShow(n);if(n==='hhcimport'){if(S.info)draw();else start()}};
async function start(){$('hiBox').innerHTML='<div class="empty">กำลังโหลด…</div>';try{S.info=await call('ltcUiHhcImportStart');draw()}catch(e){$('hiBox').innerHTML='<div class="empty">'+esc(e.message)+'<br><button class="btn small" onclick="showPage(\'hhcimport\')">ลองใหม่</button></div>'}}
window.hhcImpFile=async function(k,f){if(!f)return;const b=$('hiF_'+k);b.textContent='กำลังอ่าน…';
  try{await lib();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),L=[];wb.SheetNames.forEach(n=>{const r=readSheet(wb.Sheets[n],n.trim(),k==='quality');if(r)L.push({name:n.trim(),rows:r})});if(!L.length)throw new Error('ไม่พบตารางรายชื่อในไฟล์นี้');S.wbs[k]={file:f.name,sheets:L}}
  catch(e){delete S.wbs[k];toast(e.message||String(e),'err')}draw()};
function draw(){
  const n=['เลือกไฟล์','ตรวจข้อมูล','นำเข้า','เสร็จ'];let h='<div class="hi-st">'+n.map((t,i)=>'<div class="'+(i<=S.step?'on':'')+'">'+(i+1)+'. '+t+'</div>').join('')+'</div>';
  if(S.step===0){h+='<section class="card panel hx-card">'+[['area','ทะเบียน HHC ตามพื้นที่'],['quality','ทะเบียน HHC คุณภาพ']].map(x=>{const w=S.wbs[x[0]];return '<div class="hx-row"><div><b>'+x[1]+'</b><small id="hiF_'+x[0]+'">'+(w?esc(w.file)+' · '+w.sheets.length+' ชีต · '+w.sheets.reduce((s,y)=>s+y.rows.length,0)+' ราย':'ยังไม่ได้เลือก')+'</small></div><label class="btn">'+(w?'เปลี่ยนไฟล์':'เลือกไฟล์')+'<input type="file" accept=".xlsx" id="hiIn_'+x[0]+'" style="position:absolute;width:1px;height:1px;opacity:0" onchange="hhcImpFile(\''+x[0]+'\',this.files[0])"></label></div>'}).join('')+'<div style="margin-top:14px"><button class="btn primary" onclick="hhcImpNext()" '+(Object.keys(S.wbs).length?'':'disabled')+'>ตรวจข้อมูล</button></div></section>'+hist()}
  else if(S.step===1){
    const coms=[...new Set(S.people.map(p=>p.comText))].sort((a,b)=>a.localeCompare(b,'th')),bad=S.people.map(p=>[p,issues(p)]).filter(x=>x[1].length),row=bad.filter(x=>x[1].some(i=>i[0]!=='com'&&i[0]!=='nurse')),ready=S.people.length-bad.length,W=S.people.filter(p=>p.undated.length),ck=Object.values(S.chk);
    const nd=S.people.filter(p=>(S.chk[p.cid]||{}).nurseDiff);
    h+='<div class="hx-kp"><div><b>'+S.people.length+'</b>รายในไฟล์</div><div class="g"><b>'+ready+'</b>พร้อมนำเข้า</div><div class="r"><b>'+bad.length+'</b>ต้องแก้</div><div><b>'+S.people.filter(p=>p.quality).length+'</b>คุณภาพ</div><div><b>'+ck.filter(x=>x.existing).length+'</b>มีแฟ้มแล้ว ใช้แฟ้มเดิม</div><div><b>'+ck.filter(x=>x.central===false).length+'</b>คนใหม่ในเวชระเบียนกลาง</div></div>'+
    '<div class="hx-2"><section class="card panel hx-card"><div class="hx-h"><h2>ชีต → พยาบาลผู้รับผิดชอบ</h2></div><div class="hi-map">'+S.sheets.map((s,i)=>'<span>'+esc(s.name)+' <span class="muted">พื้นที่ '+s.area+' · คุณภาพ '+s.quality+'</span></span><select class="select" aria-label="พยาบาลของ '+esc(s.name)+'" onchange="hhcImpMap(\'nurse\','+i+',this.value)">'+opts([['','เลือก']].concat(S.info.staff.map(x=>[x.Username,x.FullName])),S.nurse[s.name])+'</select>').join('')+'</div></section>'+
    '<section class="card panel hx-card"><div class="hx-h"><h2>ชุมชนในไฟล์ → ชุมชนในระบบ</h2></div><div class="hi-map">'+coms.map((c,i)=>'<span>'+(c?esc(c):'<i>ไม่ได้กรอก</i>')+' <span class="muted">'+S.people.filter(p=>p.comText===c).length+' ราย</span></span><select class="select" aria-label="ชุมชน '+esc(c)+'" onchange="hhcImpMap(\'comm\','+i+',this.value)">'+opts([['','เลือก']].concat(S.info.communities.map(x=>[x.CommunityID,x.CommunityName])),S.comm[c])+'</select>').join('')+'</div></section></div>'+
    (row.length?'<section class="card panel hx-card"><div class="hx-h"><h2>ต้องแก้ '+row.length+' ราย</h2><span class="muted">ที่ยังไม่แก้จะไม่ถูกนำเข้า และนำเข้าภายหลังได้</span></div>'+row.map(x=>x[1].filter(i=>i[0]!=='com'&&i[0]!=='nurse').map((i,j)=>'<div class="hi-is"><div>'+(j?'':'<b>'+esc((x[0].prefix+x[0].first+' '+x[0].last).trim()||'ไม่มีชื่อ')+'</b><br>')+'<span class="muted">'+esc(x[0].sheet)+' แถว '+x[0].row+'</span></div><div>'+esc(i[1])+'</div><div>'+fixInput(x[0],i[0])+'</div></div>').join('')).join('')+'</section>':'')+
    (nd.length?'<section class="card panel hx-card"><div class="hx-h"><h2>ผู้รับผิดชอบไม่ตรงกับแฟ้มเดิม '+nd.length+' ราย</h2><span class="muted">ระบบคงผู้รับผิดชอบเดิมไว้</span></div>'+nd.map(p=>'<div class="hx-row"><div><b>'+esc(p.prefix+p.first+' '+p.last)+'</b><small>แฟ้มเดิม: '+esc(S.chk[p.cid].caseNurse)+' · ในไฟล์: '+esc(p.sheet)+'</small></div></div>').join('')+'</section>':'')+
    (W.length?'<details class="card panel hx-card"><summary><b>ผลเยี่ยมที่ไม่มีวันที่ชัดเจน '+W.reduce((s,p)=>s+p.undated.length,0)+' ช่อง</b></summary>'+W.map(p=>'<div class="hx-row"><div><b>'+esc(p.prefix+p.first+' '+p.last)+'</b><small>'+esc(p.sheet)+' แถว '+p.row+' · '+warns(p).map(w=>w[1]).join(' · ')+'</small></div></div>').join('')+'</details>':'')+
    '<div id="hiProg"></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" onclick="hhcImpBack()">กลับ</button><button class="btn primary" onclick="hhcImpGo()" '+(ready?'':'disabled')+'>นำเข้า '+ready+' ราย</button></div>'}
  else if(S.step===2)h+='<section class="card panel"><h2>กำลังนำเข้า อย่าปิดหน้านี้</h2><div id="hiProg" style="margin-top:12px"></div></section>';
  else{const r=S.res;h+='<section class="card panel hx-card"><h2>นำเข้าแล้ว '+r.ok+' ราย</h2><p style="margin:8px 0">แฟ้มใหม่ '+r.nw+' · ใช้แฟ้มเดิม '+r.kept+' · คัดเข้าคุณภาพ '+r.q+' · ผลเยี่ยม '+r.v+' ครั้ง</p>'+(r.crit?'<p class="hx-rs y">คุณภาพ '+r.crit+' ราย มี ADL เกิน 11 และในไฟล์ไม่มีเกณฑ์ ต้องเลือกเกณฑ์ในแฟ้ม</p>':'')+(r.stop?'<p class="hx-rs y">หยุดกลางทาง: '+esc(r.stop)+' · กดนำเข้าต่อได้ ไม่เกิดรายการซ้ำ</p>':'')+(r.fail.length?'<p class="hx-sec">ไม่สำเร็จ '+r.fail.length+' ราย</p>'+r.fail.map(x=>'<div class="hx-row"><div><b>'+esc(x.n)+'</b><small>'+esc(x.m)+'</small></div></div>').join(''):'')+'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn primary" onclick="showPage(\'cases\')">ดูทะเบียน</button>'+(r.left?'<button class="btn" onclick="hhcImpBack()">แก้และนำเข้าส่วนที่เหลือ '+r.left+' ราย</button>':'')+'</div></section>'+hist()}
  $('hiBox').innerHTML=h}
const hist=()=>{const b=S.info.batches;return b.length?'<section class="card panel hx-card"><div class="hx-h"><h2>รอบที่นำเข้าแล้ว</h2></div>'+b.map(x=>'<div class="hx-row"><div><b>'+esc(x.CreatedAtBE)+'</b> · '+esc(x.CreatedByName)+'<small>แฟ้มใหม่ '+x.NewCases+' · แฟ้มเดิม '+x.OldCases+' · คุณภาพ '+x.Quality+' · ผลเยี่ยม '+x.Visits+'</small></div>'+(x.BatchStatus==='active'?'<button class="btn small danger" onclick="hhcImpUndo(\''+esc(String(x.BatchID).replace(/[^\w\-]/g,''))+'\')">ย้อนกลับ</button>':'<span class="hx-tag">ย้อนกลับแล้ว</span>')+'</div>').join('')+'</section>':''};
window.hhcImpBack=function(){S.step=S.step===3?1:0;draw()};
window.hhcImpMap=function(k,i,v){if(k==='nurse')S.nurse[S.sheets[i].name]=v;else S.comm[[...new Set(S.people.map(p=>p.comText))].sort((a,b)=>a.localeCompare(b,'th'))[i]]=v;draw()};
window.hhcImpNext=async function(){if(S.busy)return;S.busy=true;try{merge();S.chk={};S.batch='';
  const nm=s=>nz(s).replace(/^(พว|พยบ|นางสาว|นาง|นาย|นส)/,'');S.sheets.forEach(s=>{const m=S.info.staff.filter(x=>nm(x.FullName)===nm(s.name));if(m.length===1)S.nurse[s.name]=m[0].Username});
  S.people.forEach(p=>{if(S.comm[p.comText]===undefined&&p.comText){const m=S.info.communities.filter(c=>nz(c.CommunityName).replace(/^ชุมชน/,'')===nz(p.comText));S.comm[p.comText]=m.length===1?m[0].CommunityID:''}});
  $('hiBox').innerHTML='<section class="card panel"><div id="hiProg"></div></section>';await check(S.people);S.step=1}catch(e){toast(e.message,'err');S.step=0}finally{S.busy=false;draw()}};
window.hhcImpGo=async function(){if(S.busy)return;const L=S.people.filter(p=>!p.done&&!issues(p).length);if(!L.length){toast('ไม่มีรายที่พร้อมนำเข้า','err');return}
  if(!await showConfirmDialog({title:'นำเข้าจาก Excel',message:'นำเข้า '+L.length+' ราย เข้าทะเบียนจริง ย้อนกลับทั้งรอบได้ภายหลัง',confirmText:'นำเข้า',cancelText:'ยกเลิก'}))return;
  S.busy=true;S.step=2;draw();const r=S.res=S.res&&S.batch?Object.assign(S.res,{fail:[],stop:''}):{ok:0,nw:0,kept:0,q:0,v:0,crit:0,fail:[],stop:'',left:0},files=Object.values(S.wbs).map(w=>w.file).join(' + ');
  try{for(let i=0;i<L.length;i+=5){prog('นำเข้าแล้ว',i,L.length);const part=L.slice(i,i+5),x=await retry('ltcUiHhcImportRows',[{BatchID:S.batch,FileNames:files,rows:part.map(p=>{const c=S.info.communities.find(y=>y.CommunityID===S.comm[p.comText])||{};return Object.assign({},p,{nurse:S.nurse[p.sheet],communityID:c.CommunityID,communityName:c.CommunityName,communityText:p.comText})})}]);S.batch=x.BatchID;
    x.results.forEach((o,j)=>{const p=part[j];if(o.ok){p.done=true;r.ok++;if(o.kept)r.kept++;else r.nw++;if(o.quality){r.q++;if(+p.adl>11)r.crit++}r.v+=o.visits}else{const d=/DUP:/.test(o.message);if(d)p.dupErr=o.message.replace(/^.*DUP:/,'');r.fail.push({n:p.prefix+p.first+' '+p.last,m:String(o.message).replace(/^.*DUP:/,'')})}})}}
  catch(e){r.stop=e.message||String(e)}
  S.people=S.people.filter(p=>!p.done);r.left=S.people.length;S.busy=false;S.step=3;state.cases=[];try{S.info=await call('ltcUiHhcImportStart')}catch(e){}draw()};
window.hhcImpUndo=async function(id){if(S.busy)return;if(!await showConfirmDialog({title:'ย้อนกลับการนำเข้า',message:'แฟ้มใหม่ ผลเยี่ยม และผลคุณภาพของรอบนี้จะถูกเอาออก\nแฟ้มที่มีงานใหม่หลังนำเข้าจะยังอยู่ คนที่เพิ่มในเวชระเบียนกลาง และช่องว่างที่เติมในแฟ้มเดิม จะยังอยู่',confirmText:'ย้อนกลับ',cancelText:'ยกเลิก',tone:'danger'}))return;
  S.busy=true;setLoading(true,'กำลังย้อนกลับ…');try{let r;do{r=await call('ltcUiHhcImportUndo',[id])}while(r.remaining>0);toast('ย้อนกลับแล้ว'+(r.kept?' · คงไว้ '+r.kept+' แฟ้มที่มีงานใหม่':''),'ok');S.step=0;S.res=null;S.batch='';state.cases=[];S.info=await call('ltcUiHhcImportStart')}catch(e){toast(e.message,'err')}finally{S.busy=false;setLoading(false);draw()}};
window.HHC_IMP={readSheet:readSheet,parseDtx:parseDtx,parseBp:parseBp,birthIso:birthIso,S:S};
})();
