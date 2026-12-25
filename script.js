const DOWNLOAD_URL =
  "https://github.com/tooneboy/app-v1.0.0/releases/latest/download/MyApp-v1.0.0.apk";
const $=id=>document.getElementById(id),day=n=>{const d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const th=d=>new Date(d+'T00:00').toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit'});
const uid=()=>Date.now()+Math.random();
let S={cur:0,pets:[{name:'ซูกิ',kind:'แมว',breed:'',birth:'',goal:4,
w:[[-300,2.1],[-120,2.5],[-20,2.7],[-6,2.8],[-3,2.75],[0,2.86]].map(a=>({id:uid(),date:day(a[0]),kg:a[1]})),
f:[35,100,150,120,140,110,130].map((g,i)=>({id:uid(),date:day(i-6),g,food:'อาหารเม็ด'})),
h:[{id:uid(),type:'วัคซีน',name:'ไข้หัดแมว (ตัวอย่าง)',date:day(-90),next:day(275),place:'คลินิกตัวอย่าง'}],
a:[{id:uid(),date:day(5),time:'10:30',name:'ตรวจสุขภาพ (ตัวอย่าง)',place:'คลินิกตัวอย่าง',note:''}]}]};
try{S=JSON.parse(localStorage.getItem('petcare'))||S}catch(e){}
let tab='w',range=7,form=null,armed=null;
const save=()=>{try{localStorage.setItem('petcare',JSON.stringify(S))}catch(e){}};
const pet=()=>S.pets[S.cur];
const F={
pet:['สัตว์เลี้ยง',[['name','ชื่อ'],['kind','ชนิด',['แมว','สุนัข','กระต่าย','นก','อื่นๆ']],['breed','พันธุ์','text',1],['birth','วันเกิด','date',1],['goal','น้ำหนักเป้าหมาย (กก.)','number',1]]],
w:['น้ำหนัก',[['date','วันที่','date'],['kg','น้ำหนัก (กก.)','number']]],
f:['อาหาร',[['date','วันที่','date'],['g','ปริมาณ (กรัม)','number'],['food','ชนิดอาหาร','text',1]]],
h:['ประวัติสุขภาพ',[['type','ประเภท',['วัคซีน','ถ่ายพยาธิ','กันเห็บหมัด','รักษาโรค','ยา']],['name','ชื่อวัคซีน / รายการ'],['date','วันที่ได้รับ','date'],['next','ครั้งถัดไป','date',1],['place','คลินิก / สัตวแพทย์','text',1]]],
a:['นัดหมอ',[['date','วันนัด','date'],['time','เวลา','time'],['name','นัดเรื่อง'],['place','คลินิก / หมอ','text',1],['note','หมายเหตุ','text',1]]]};
function chart(pts,bar){
 if(!pts.length)return '<small>ยังไม่มีข้อมูลในช่วงนี้ กด “เพิ่ม” เพื่อบันทึก</small>';
 const max=Math.max(...pts.map(p=>p[1]))*1.2||1,W=360,step=(W-40)/pts.length,
 x=i=>35+step*(i+.5),y=v=>140-v/max*120,every=Math.ceil(pts.length/7);
 let s=`<svg viewBox="0 0 ${W} 160" role="img" aria-label="กราฟ">`;
 [0,.5,1].forEach(k=>s+=`<text x="0" y="${y(max*k)+3}">${+(max*k).toFixed(1)}</text>`);
 if(!bar)s+=`<polygon fill="var(--leaf)" opacity=".25" points="${x(0)},140 ${pts.map((p,i)=>x(i)+','+y(p[1]))} ${x(pts.length-1)},140"/><polyline fill="none" stroke="var(--leaf)" stroke-width="3" points="${pts.map((p,i)=>x(i)+','+y(p[1]))}"/>`;
 pts.forEach((p,i)=>{s+=bar?`<rect x="${x(i)-Math.min(step*.6,14)/2}" y="${y(p[1])}" width="${Math.min(step*.6,14)}" height="${140-y(p[1])}" rx="3" fill="#dfa66a"><title>${p[1]}</title></rect>`:`<circle cx="${x(i)}" cy="${y(p[1])}" r="3" fill="var(--leaf)"/>`;
  if(i%every==0)s+=`<text text-anchor="middle" x="${x(i)}" y="156">${new Date(p[0]+'T00:00').toLocaleDateString('th-TH',range>31?{month:'short'}:{day:'numeric',month:'numeric'})}</text>`});
 return s+'</svg>'}
const stats=a=>`<div class="stats">${a.map(s=>`<div><b>${s[1]}</b>${s[0]}</div>`).join('')}</div>`;
const item=(k,r,title,sub)=>`<div class="item"><span>${esc(title)}<small>${esc(sub)}</small></span><span><button data-act="edit" data-k="${k}" data-id="${r.id}">แก้ไข</button><button data-act="del" data-k="${k}" data-id="${r.id}">${armed==r.id?'ยืนยันลบ':'ลบ'}</button></span></div>`;
function view(){
 const p=pet(),today=day(0);
 if(form){const [title,fs]=F[form.k];return `<h1>${form.r?'แก้ไข':'เพิ่ม'}${title}</h1><form class="card" id="fm">${fs.map(([n,l,t='text',opt])=>{const v=esc(form.r?form.r[n]:n=='date'?today:'');return `<label>${l}${Array.isArray(t)?`<select name="${n}">${t.map(o=>`<option ${o==v?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${n}" type="${t}" value="${v}" ${t=='number'?'step="any" min="0"':''} ${opt?'':'required'}>`}</label>`}).join('')}<p class="row"><button class="p">บันทึก</button><button type="button" data-act="cancel">ยกเลิก</button></p></form>`}
 let h=`<div class="row">${S.pets.map((q,i)=>`<button class="${i==S.cur?'p':''}" data-act="pet" data-id="${i}">${{แมว:'🐱',สุนัข:'🐶',กระต่าย:'🐰',นก:'🐦'}[q.kind]||'🐾'} ${esc(q.name)}</button>`).join('')}<button data-act="newpet">+ เพิ่มน้อง</button></div>
 <small style="text-align:center">${esc([p.kind,p.breed,p.birth&&'เกิด '+th(p.birth)].filter(Boolean).join(' '))} <button data-act="editpet">แก้ไขโปรไฟล์</button></small>`;
 const next=p.a.filter(a=>a.date>=today).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
 if(next)h+=`<div class="card" style="background:var(--peach)"><b>นัดถัดไป ${th(next.date)} เวลา ${next.time} น.</b><small>${esc(next.name)} ${esc(next.place)}</small></div>`;
 h+=`<h1>${F[tab][0]}</h1>`;
 const rows=[...p[tab]].sort((a,b)=>b.date.localeCompare(a.date));
 if(tab=='w'||tab=='f'){
  const key=tab=='w'?'kg':'g',unit=tab=='w'?' กก.':' ก.',map={};
  rows.filter(r=>r.date>day(-range)&&r.date<=today).reverse().forEach(r=>{const d=range>31?r.date.slice(0,7)+'-01':r.date;(map[d]=map[d]||[]).push(+r[key])});
  const pts=Object.entries(map).map(([d,v])=>{const sum=v.reduce((a,b)=>a+b);return[d,+(tab=='f'&&range<=31?sum:sum/v.length).toFixed(2)]}),v=pts.map(x=>x[1]),n=x=>v.length?+x.toFixed(2)+unit:'-';
  h+=`<div class="card"><div class="row">${[[7,'สัปดาห์'],[30,'เดือน'],[365,'ปี']].map(([d,l])=>`<button class="${range==d?'p':''}" data-act="range" data-id="${d}">${l}</button>`).join('')}</div>${chart(pts,tab=='f')}</div>`;
  h+=stats([['เฉลี่ย',n(v.reduce((a,b)=>a+b,0)/v.length)],['สูงสุด',n(Math.max(...v))],['ต่ำสุด',n(Math.min(...v))]]);
  const last=rows.find(r=>r.date<=today);
  if(tab=='w'&&p.goal&&last)h+=`<div class="card">ล่าสุด <b>${+last.kg} กก.</b> เป้าหมาย ${+p.goal} กก.<small>ต่างจากเป้าหมาย ${Math.abs(p.goal-last.kg).toFixed(2)} กก.</small><progress value="${+last.kg}" max="${+p.goal}"></progress></div>`;
 }
 h+=`<div class="card"><div class="item" style="border:0"><b>ประวัติ</b><button class="p" data-act="add">+ เพิ่ม</button></div>${rows.map(r=>tab=='w'?item(tab,r,r.kg+' กก.',th(r.date)):tab=='f'?item(tab,r,r.g+' กรัม '+r.food,th(r.date)):tab=='h'?item(tab,r,r.type+': '+r.name,th(r.date)+(r.place?' ที่ '+r.place:'')+(r.next?(r.next<today?' | เลยกำหนด ':' | ครั้งถัดไป ')+th(r.next):'')):item(tab,r,r.name,th(r.date)+' '+r.time+' น. '+r.place+' '+r.note+(r.date<today?' (ผ่านแล้ว)':''))).join('')||'<small>ยังไม่มีรายการ</small>'}</div>`;
 return h}
function render(){$('app').innerHTML=view();$('nav').innerHTML=[['w','⚖️ น้ำหนัก'],['f','🍖 อาหาร'],['h','💉 วัคซีน'],['a','📅 นัดหมอ']].map(([k,l])=>`<button class="${tab==k?'p':''}" data-act="tab" data-id="${k}">${l}</button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const{act,id,k}=b.dataset,was=armed;armed=null;
 if(act=='tab'){tab=id;form=null}
 if(act=='pet'){S.cur=+id;save()}
 if(act=='range')range=+id;
 if(act=='newpet')form={k:'pet'};
 if(act=='editpet')form={k:'pet',r:pet()};
 if(act=='add')form={k:tab};
 if(act=='edit')form={k,r:pet()[k].find(r=>r.id==id)};
 if(act=='cancel')form=null;
 if(act=='del'){if(was==id){pet()[k]=pet()[k].filter(r=>r.id!=id);save()}else armed=+id}
 render()});
document.addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),{k,r}=form;
 if(r)Object.assign(r,d);else if(k=='pet'){S.pets.push({...d,w:[],f:[],h:[],a:[]});S.cur=S.pets.length-1}else pet()[k].push({id:uid(),...d});
 form=null;save();render();scrollTo(0,0)});
render();
;(() => {
  const open = document.createElement('button');
  open.className = 'p';
  open.textContent = 'สมัครสมาชิก';
  open.style.cssText = 'position:fixed;top:8px;right:8px;z-index:20';

  const box = document.createElement('dialog');
  box.style.cssText = 'border:0;border-radius:18px;padding:18px;width:min(90vw,360px);background:var(--card);color:var(--ink)';
  box.innerHTML = `
    <form>
      <h2>สมัครสมาชิก</h2>
      <label>ชื่อ<input name="name" required></label>
      <label>เบอร์โทร<input name="phone" type="tel" pattern="0[0-9]{8,9}" required></label>
      <div class="row" style="margin-top:14px">
        <button class="p">สมัคร</button>
        <button type="button" id="close">ปิด</button>
      </div>
    </form>`;

  document.body.append(open, box);
  const signup = box.querySelector('form');
  open.onclick = () => box.showModal();
  box.querySelector('#close').onclick = () => box.close();

  signup.onsubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const member = Object.fromEntries(new FormData(signup));
    localStorage.setItem('member', JSON.stringify(member));
    open.textContent = 'สวัสดี ' + member.name;
    box.close();
  };

  const saved = JSON.parse(localStorage.getItem('member') || 'null');
  if (saved) open.textContent = 'สวัสดี ' + saved.name;
})();