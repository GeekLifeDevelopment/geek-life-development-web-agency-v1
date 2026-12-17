'use strict';
const $ = (s, base=document)=>base.querySelector(s);
const $$ = (s, base=document)=>Array.from(base.querySelectorAll(s));
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = id=>'<svg aria-hidden="true" class="i"><use href="assets/icons.svg#'+id+'"/></svg>';
const art = name=>!Object.hasOwn(trades,name)?'<span class="art extra-art">'+icon('hammer')+'</span>':'<svg aria-hidden="true" class="art"><use href="assets/services.svg#'+name.toLowerCase()+'"/></svg>';
const trades = {
  Roofing:{title:'Tell us about your roof',kind:'Roofing service',jobs:['Full roof replacement','Leak or damage repair','Roof inspection','New roof installation','Other roofing work'],detail:'Property type',options:['Single-story home','Two-story home','Multi-story home','Garage or outbuilding','Commercial property','Not sure'],example:'Some shingles are curling on the front slope. We’d like to replace the roof before summer.'},
  Landscaping:{title:'Plan your outdoor space',kind:'Landscaping service',jobs:['Landscape design','Patio or retaining wall','Lawn installation','Garden beds and planting','Yard cleanup','Other landscaping work'],detail:'Project area',options:['Front yard','Backyard','Entire property','Commercial site','Not sure'],example:'We’d like to replace the old flagstone patio and add a planting bed along the fence.'},
  Paving:{title:'Tell us about the surface',kind:'Paving service',jobs:['Driveway replacement','New driveway','Repair or patching','Sealcoating','Parking lot paving','Other paving work'],detail:'Current surface',options:['Asphalt','Concrete','Gravel','Pavers','Bare ground','Not sure'],example:'Our two-car driveway has several large cracks and a low spot near the garage.'},
  Excavation:{title:'Tell us about your site',kind:'Excavation service',jobs:['Site preparation','Grading and drainage','Land clearing','Trenching','Foundation excavation','Other excavation work'],detail:'Equipment access',options:['Open access','Narrow gate or side yard','Sloped terrain','Access through a structure','Not sure'],example:'We need a level pad next to our garage for a 12 × 16 ft shed. There is a wide access path.'}
};
const places={'53012':'Cedarburg','53024':'Grafton','53092':'Mequon','53097':'Mequon','53080':'Saukville','53074':'Port Washington','53022':'Germantown','53051':'Menomonee Falls','53005':'Brookfield','53045':'Brookfield','53186':'Waukesha','53202':'Milwaukee','53213':'Wauwatosa','53214':'West Allis','53226':'Wauwatosa','53151':'New Berlin'};
const timings=['As soon as possible','Within 30 days','Within 90 days','In 3–6 months','Just exploring'];
const times=['Any time','Morning','Afternoon','After 5 PM'];
const statuses=['New','Contacted','Scheduled','Closed'];
const steps=['Project','Details','Contact','Review'];
const app=$('#app'), modal=$('#modal');
const originalTrades=Object.keys(trades);
let brand=builtin();
function tradeInfo(name){
 return Object.hasOwn(trades,name)?trades[name]:{
  title:'Tell us about your project',kind:'Request type',jobs:['On-site estimate','Project consultation','Pricing inquiry','Other'],
  detail:'Property type',options:['Single-family home','Multi-family home','Commercial property','Other'],
  example:'We’d like to discuss the scope and cost of this project. The property is accessible from the driveway.'
 };
}
function blank(service=brand.services[0]){
 return {service,kind:'',detail:'',timing:'',zip:'',notes:'',photos:[],name:'',email:'',phone:'',method:'Email',time:'Any time'};
}
function sample(service,index=0){
 const t=tradeInfo(service),names=['Jordan Miller','Maya Chen','Elliot Woods','Taylor Ellis'];
 return {...blank(service),kind:t.jobs[index && brand.services.length<3?index-1:service==='Landscaping'?1:0],detail:t.options[['Roofing','Landscaping'].includes(service)?1:0],timing:timings[[2,1,3,4][index]],zip:['53012','53024','53092','53022'][index],
  notes:index && brand.services.length<3?['','Please include materials and labor in your estimate.','We can show you the property on a weekday morning.','Please call before coming to the property.'][index]:t.example,photos:originalTrades.includes(service)?[originalTrades.indexOf(service)]:[],name:names[index],email:names[index].split(' ')[0].toLowerCase()+'@example.com',phone:'(262) 555-01'+(18+index),method:index%2?'Email':'Phone',time:index%2?'Any time':'After 5 PM'};
}
function fresh(){
 const examples=brand.services.length===4 && originalTrades.every(s=>brand.services.includes(s))?brand.services.slice(1):[0,1,2].map(i=>brand.services[i%brand.services.length]);
 const jobs=examples.map((s,i)=>({...sample(s,i+1),id:1042-i,created:Date.now()-[27,156,1430][i]*60000,status:statuses[i],internal:i===1?'Confirm the scope and access before scheduling a visit.':'',visit:i===2?localStamp(new Date(Date.now()+2*86400000)).slice(0,10)+'T10:00':''}));
 return {menu:[...brand.services],draft:blank(),step:0,jobs,selected:1042,submitted:null,view:'home',editing:false};
}
function localStamp(d){return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
// Keep estimate requests scoped to one company and one browser tab.
const openSessions=new Map();
function visibleJobs(data=state){return data.jobs.filter(j=>brand.services.includes(j.service))}
function readSession(){
 let data=openSessions.get(brand.id);
 if(!data)try{data=JSON.parse(sessionStorage.getItem(requestKey(brand.id)))}catch{}
 if(!data?.jobs?.length)return fresh();
 if(JSON.stringify(data.menu||originalTrades)!==JSON.stringify(brand.services)){
   const template=fresh();
   data.jobs=[...data.jobs.filter(j=>j.id>1042),...template.jobs];
   data.menu=template.menu;
   if(!brand.services.includes(data.draft.service)){
    data.draft=blank();data.step=0;data.editing=false;delete data.beforeEdit;
   }
   const jobs=visibleJobs(data);
   if(!jobs.some(j=>j.id===data.selected))data.selected=jobs[0].id;
   if(!jobs.some(j=>j.id===data.submitted))data.submitted=null;
 }
 return data;
}
let state;
let storageOk=true;
function save(){
 openSessions.set(brand.id,state);
 try{sessionStorage.setItem(requestKey(brand.id),JSON.stringify(state));storageOk=true}
 catch{storageOk=false;try{sessionStorage.removeItem(requestKey(brand.id))}catch{}}
 $('footer span').textContent=storageOk?'Interactive demo only. Requests stay in this tab and no messages are sent.':'Demo only. This browser can’t save more data. Changes will be lost on reload.';
}
let filter='All',query='',popupTimer,busy=false,photoAt=0,photoList=[],visitDraft='';
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(popupTimer);popupTimer=setTimeout(()=>t.classList.remove('on'),3200)}
function job(){return state.jobs.find(j=>j.id===state.selected)||state.jobs[0]}
function locationText(j){return places[j.zip]?places[j.zip]+', WI '+j.zip:'ZIP '+j.zip}
function dateText(v,year=false){return new Date(v).toLocaleString('en-US',{month:'short',day:'numeric',...(year?{year:'numeric'}:{}),hour:'numeric',minute:'2-digit'})}
function defaultLogo(){return '<div class="north"><svg viewBox="0 0 62 42" fill="none" aria-hidden="true"><path d="M3 30 23 8l10 11M17 34 42 7l18 20M5 36l18-20" stroke="currentColor" stroke-width="4.1" stroke-linejoin="miter"/><path fill="currentColor" d="M37 25h4v4h-4zm6 0h4v4h-4zm-6 6h4v4h-4zm6 0h4v4h-4z"/></svg><div>Northline<small>EXTERIORS</small></div></div>'}
function hero(){
 return '<aside class="hero">'+logo()+'<div class="intro"><div class="place">'+icon('map-pin')+'Southeast Wisconsin</div><div class="headline">Get a free<br>project estimate</div><p>Share a few details about your project and we’ll follow up with the next steps.</p></div></aside>';
}
function progress(){
 return '<ol class="steps" aria-label="Estimate progress">'+steps.map((title,i)=>{
 let done=i<state.step;
 return '<li class="'+(done?'done':i===state.step?'current':'')+'" '+(i===state.step?'aria-current="step"':'')+'><button data-action="step" data-val="'+i+'" '+(done?'':'disabled')+'><b>'+(done?icon('check'):i+1)+'</b>'+title+'</button></li>'}).join('')+'</ol>';
}
function heading(title,sub){return '<div class="heading"><h1 tabindex="-1">'+title+'</h1><p>'+sub+'</p></div>'}
function projectHeading(p){
 return p.services.length===1?esc(p.services[0])+' estimate':'What’s your project?';
}
function project(){
 return heading(projectHeading(brand),brand.services.length===1?'Tell us a little about your project to get started.':'Choose the service you need to get started.')+
 '<div class="services" data-total="'+brand.services.length+'" role="radiogroup" aria-label="Choose a service">'+brand.services.map(s=>'<label class="service"><input type="radio" name="service" value="'+esc(s)+'" '+(state.draft.service===s?'checked':'')+'><span class="tick">'+icon('check')+'</span>'+art(s)+'<span>'+esc(s)+'</span></label>').join('')+'</div>'+
 '<div class="first-actions"><button type="submit" class="primary">Continue</button><button type="button" class="link sample" data-action="sample">'+icon('file-text')+'Try a sample request</button></div>';
}
function sel(label,key,items,placeholder='Choose an option'){
 return '<label class="field"><span>'+label+'</span><span class="select"><select name="'+key+'" required><option disabled value="" '+(items.includes(state.draft[key])?'':'selected')+'>'+placeholder+'</option>'+items.map(v=>'<option '+(state.draft[key]===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'+icon('chevron-down')+'</span></label>';
}
function field(label,key,placeholder,attrs){
 return '<label class="field"><span>'+label+'</span><input name="'+key+'" value="'+esc(state.draft[key])+'" placeholder="'+placeholder+'" '+attrs+'></label>'
}
function zone(zip){
 if(!/^\d{5}$/.test(zip))return '';
 return places[zip]?'<span class="ok">'+icon('circle-check')+esc(places[zip])+', WI is in our service area.</span>':'<span class="attention">'+icon('map-pin')+'Outside the demo area. You can still request a location review.</span>';
}
function stepActions(){
 return '<div class="actions"><button type="button" class="secondary" data-action="back">'+(state.editing?'Cancel':'Back')+'</button><button class="primary" type="submit">'+(state.step===3?'Submit demo request':state.editing?'Save changes':'Continue')+'</button></div>'
}
function photo(src){
 if(typeof src==='number')return '<span class="sample-pic sample-'+src+'" role="img" aria-label="Sample '+Object.keys(trades)[src]+' photo"></span>';
 return '<img src="'+esc(src)+'" alt="Project photo">';
}
function thumbs(list,removable=false){
 return list.map((p,i)=>'<div class="thumb"><button type="button" data-action="photo" data-val="'+i+'" aria-label="Enlarge project photo '+(i+1)+'">'+photo(p)+'</button>'+(removable?'<button type="button" class="remove" data-action="remove" data-val="'+i+'" aria-label="Remove photo '+(i+1)+'">'+icon('x')+'</button>':'')+'</div>').join('');
}
function photoPicker(){
 let pics=state.draft.photos;
 return '<div class="upload-title"><b>Project photos <span class="optional">(optional)</span></b><span>'+pics.length+' / 4</span></div><div class="thumbs">'+thumbs(pics,true)+(pics.length<4?'<label class="uploader" id="drop">'+icon('cloud-upload')+'<span><b>Add photos</b><small>JPG, PNG or WebP · 10 MB each</small></span><input type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Add project photos"></label>':'')+'</div><div class="photo-feedback" role="status"></div>'
}
function details(){
 const d=state.draft,t=tradeInfo(d.service);return heading(t.title,'These details help us prepare for your estimate.')+
 '<div class="fields">'+sel(t.kind,'kind',t.jobs)+sel(t.detail,'detail',t.options)+sel('Ideal timeline','timing',timings,'Select a timeline')+
 field('Project ZIP code','zip','e.g. 53012','required maxlength="5" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" title="Enter a five-digit ZIP code"')+'</div><div class="zone" aria-live="polite">'+zone(d.zip)+'</div>'+
 '<label class="field note"><span>Project notes <span class="optional">(optional)</span></span><textarea name="notes" rows="2" maxlength="850" placeholder="What else should we know?">'+esc(d.notes)+'</textarea></label><div id="photo-area">'+photoPicker()+'</div>'+stepActions();
}
function contact(){
 const d=state.draft;
 return heading('How can we reach you?','Use sample contact details. This demo won’t send messages.')+
 '<div class="contact-fields">'+field('Full name','name','Jordan Miller','required maxlength="80" autocomplete="off" pattern=".*\\S.*"')+
 '<fieldset><legend>Preferred contact method</legend><div class="pref">'+['Email','Phone'].map(m=>'<label><input type="radio" name="method" value="'+m+'" '+(d.method===m?'checked':'')+'>'+icon(m==='Phone'?'phone':'mail')+m+'</label>').join('')+'</div></fieldset><div id="method-fields">'+methodFields()+'</div></div>'+stepActions();
}
function methodFields(){
 let phone=state.draft.method==='Phone';
 return field('Email address'+(phone?' <span class="optional">(optional)</span>':''),'email','jordan@example.com','type="email" maxlength="140" autocomplete="off" '+(phone?'':'required'))+
 field('Phone number'+(phone?'':' <span class="optional">(optional)</span>'),'phone','(262) 555-0118','type="tel" maxlength="25" autocomplete="off" '+(phone?'required':''))+
 (phone?sel('Best time to call','time',times):'');
}
function pairs(arr){return '<dl class="pairs">'+arr.filter(([a,b])=>b).map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>'}
function facts(d){return [['Service',d.service],[originalTrades.includes(d.service)?'Project':'Request type',d.kind],[tradeInfo(d.service).detail,d.detail],['Timeline',d.timing],['Location',locationText(d)]]}
function people(d){return [['Name',d.name],['Preferred',d.method+(d.method==='Phone'?' · '+d.time:'')],['Email',d.email],['Phone',d.phone]]}
function editButton(i){return '<button type="button" class="link" data-action="edit" data-val="'+i+'">'+icon('square-pen')+'Edit</button>'}
function review(){
 const d=state.draft;return heading('Review your request','Check the details before sending it to the demo inbox.')+
 '<section class="summary"><div class="row"><h2>Project details</h2>'+editButton(1)+'</div>'+pairs(facts(d))+(d.notes?'<p class="note-text">'+esc(d.notes)+'</p>':'')+
 (d.photos.length?'<div class="thumbs">'+thumbs(d.photos)+'</div>':'')+(!places[d.zip]?'<div class="zone">'+zone(d.zip)+'</div>':'')+'</section><section class="summary"><div class="row"><h2>Contact details</h2>'+editButton(2)+'</div>'+pairs(people(d))+'</section>'+stepActions();
}
function receipt(j){
 return '<div class="receipt"><span class="complete">'+icon('check')+'</span>'+heading('Request received!','Thanks, '+esc(j.name.split(' ')[0])+'. Your estimate request is in the contractor’s demo inbox.')+
 '<div class="receipt-info"><div class="row"><b>Request #'+j.id+'</b>'+statusTag(j)+'</div>'+pairs([['Project',originalTrades.includes(j.service)?j.kind:j.service],['Location',locationText(j)],...(j.visit?[['Site visit',dateText(j.visit,true)]]:j.status==='Closed'?[]:[['Next step',!places[j.zip]&&!j.areaConfirmed?'Confirm service area':j.status==='Contacted'?'Discuss the site visit':'Follow up by '+j.method.toLowerCase()]]),['Photos',String(j.photos.length)]])+'</div>'+
 '<button class="link" data-action="confirmation">'+icon('mail')+'Preview customer confirmation</button><button class="primary" data-action="see-job">'+icon('briefcase-business')+'View in contractor inbox</button><button class="link muted" data-action="new">Start another request</button></div>'
}
function home(){
 const done=state.jobs.find(j=>j.id===state.submitted);
 return '<div class="estimate '+(done?'submitted':'step'+state.step)+'">'+hero()+'<div class="form-area">'+(done?receipt(done):progress()+'<form id="intake" autocomplete="off">'+[project,details,contact,review][state.step]()+'</form>')+'</div></div>';
}

function statusTag(j){
 return '<span class="pill status'+statuses.indexOf(j.status)+'">'+j.status+'</span>';
}
function filtered(){
 const q=query.trim().toLowerCase();
 return visibleJobs().filter(j=>(filter==='All'||j.status===filter)&&[j.name,j.kind,j.service,j.zip,locationText(j),j.email,j.phone,'#'+j.id].join(' ').toLowerCase().includes(q))
}
function relative(v){const m=Math.floor((Date.now()-v)/60000);return m<1?'Just now':m<60?m+'m ago':m<1440?Math.floor(m/60)+'h ago':Math.floor(m/1440)+'d ago'}
function cards(){
 const list=filtered();
 if(!list.length)return '<div class="empty">'+icon('inbox')+'<h2>No matches</h2><p>Try another name or status.</p><button data-action="clear" class="link">Clear filters</button></div>';
 return list.map(j=>'<button class="request-card" data-action="open-job" data-val="'+j.id+'" aria-pressed="'+(j.id===state.selected)+'"><div class="row"><b>'+esc(j.name)+'</b><span class="meta">'+relative(j.created)+'</span></div><span class="job-title">'+esc(originalTrades.includes(j.service)?j.kind:j.service+' · '+j.kind)+'</span><div class="row"><span class="town">'+icon('map-pin')+esc(places[j.zip]||j.zip)+'</span>'+statusTag(j)+'</div></button>').join('');
}
function inboxDetails(){
 const j=job();if(!filtered().length)return '<div class="empty wide">'+icon('clipboard-list')+'<h2>No request selected</h2></div>';
 return '<div class="request-top"><div><div class="meta">Request #'+j.id+' · '+dateText(j.created,true)+'</div><h2>'+esc(j.name)+'</h2></div><label class="select status-select"><select aria-label="Request status" id="job-status">'+statuses.map(s=>'<option '+(s===j.status?'selected':'')+'>'+s+'</option>').join('')+'</select>'+icon('chevron-down')+'</label></div>'+
 (j.visit?'<div class="visit">'+icon('calendar-check')+'<span>Site visit · '+dateText(j.visit,true)+'</span><button class="link" data-action="schedule">Edit</button></div>':'')+
 (!places[j.zip]&&!j.areaConfirmed&&j.status!=='Closed'?'<div class="visit warn">'+icon('circle-alert')+'Confirm availability for ZIP '+esc(j.zip)+' before scheduling.</div>':'')+
 '<div class="business-block"><div class="row"><h3>Project details</h3><span class="trade-badge">'+esc(j.service)+'</span></div>'+
 pairs(facts(j).slice(1))+(j.notes?'<p class="note-text">'+esc(j.notes)+'</p>':'')+
 (j.photos.length?'<div class="thumbs">'+thumbs(j.photos)+'</div>':'')+'</div>'+
 '<div class="business-block"><div class="row"><h3>Contact</h3>'+(!j.visit&&j.status!=='Closed'?'<button class="link schedule" data-action="schedule">'+icon('calendar-days')+'Schedule visit</button>':'')+'</div>'+pairs(people(j).slice(1))+'</div>'+
 '<div class="business-block"><label class="field"><b>Private notes</b><textarea id="internal" maxlength="1500" rows="2" placeholder="Add a note for your team…">'+esc(j.internal)+'</textarea></label><div id="note-status" role="status"></div></div>'+
 '<div class="request-actions"><button class="primary" data-action="notification">'+icon('mail')+'Preview email</button><button class="secondary" data-action="download">'+icon('download')+'Save summary</button></div>';
}
function inboxCount(){const jobs=visibleJobs();return jobs.filter(j=>j.status==='New').length+' new · '+jobs.length+' total'}
function contractor(){
 return '<div class="desk"><div class="desk-head">'+logo()+'<div class="desk-title"><h1 tabindex="-1">Estimate inbox</h1><p>'+inboxCount()+'</p></div><button class="primary" data-action="new">'+icon('plus')+'New request</button></div>'+
 '<div class="workspace"><div class="list-col"><div class="list-controls"><label class="search">'+icon('search')+'<input aria-label="Search requests" type="search" id="search" value="'+esc(query)+'" placeholder="Search requests"></label><label class="select"><select aria-label="Filter by status" id="filter">'+['All',...statuses].map(s=>'<option value="'+s+'" '+(s===filter?'selected':'')+'>'+(s==='All'?'All statuses':s)+'</option>').join('')+'</select>'+icon('chevron-down')+'</label></div><div id="cards">'+cards()+'</div></div><section id="details" aria-label="Selected estimate request">'+inboxDetails()+'</section></div></div>'
}
function render(focus=false,scroll=false){
 $$('#topbar nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.action===state.view)));
 const isHome=state.view==='home';
 $('#count').textContent=state.submitted&&isHome&&state.jobs.some(j=>j.id===state.submitted&&j.status==='New')?'1':'';
 app.className=isHome?'home-view':'biz-view';
 app.innerHTML=isHome?home():contractor();save();
 if($('#intake input[name=phone]'))validatePhone($('#intake input[name=phone]'));
 if(focus)$('h1',app)?.focus({preventScroll:true});
 if(scroll)window.scrollTo({top:0,behavior:'instant'});
}
function refreshList(){
 if(!filtered().some(j=>j.id===state.selected)&&filtered().length)state.selected=filtered()[0].id;
 $('#cards').innerHTML=cards();$('#details').innerHTML=inboxDetails();save();
}
function clearFilters(){filter='All';query=''}
function changeStep(n,edit=false){state.step=n;state.editing=edit;
 if(edit)state.beforeEdit={...state.draft,photos:state.draft.photos.slice()};else delete state.beforeEdit;
 render(true,true)}
function showDialog(title,body,extra=''){
 modal.className=extra;
 modal.innerHTML='<div class="row dialog-head"><h2 id="dialog-title">'+title+'</h2><button data-action="dismiss" aria-label="Close" class="close">'+icon('x')+'</button></div>'+body;
 if(!modal.open)modal.showModal();
}
function confirmAction(title,description,label,act){
 showDialog(title,'<p>'+description+'</p><div class="actions"><button class="secondary" data-action="dismiss">Cancel</button><button class="primary" data-action="'+act+'">'+label+'</button></div>');
}
function previewPicture(){
 showDialog('Photo '+(photoAt+1)+' of '+photoList.length,'<div class="photo-full">'+photo(photoList[photoAt])+'</div>'+(photoList.length>1?'<div class="actions"><button data-action="previous-photo" class="secondary">Previous</button><button data-action="next-photo" class="secondary">Next</button></div>':''),'gallery')
}
function message(j,customer){
 if(customer)return 'Hi '+j.name.split(' ')[0]+',\n\nWe received your estimate request for '+j.service+' in '+locationText(j)+'. '+(places[j.zip]?'Our team will review your project details and follow up by '+j.method.toLowerCase()+(j.method==='Phone'&&j.time!=='Any time'?' ('+j.time.toLowerCase()+')':'')+'.':'We’ll confirm whether we can serve your location before we arrange a visit.')+'\n\nYour reference number is #'+j.id+'.\n\n'+brand.name;
 return [...facts(j),['Service area',places[j.zip]?'In area':j.areaConfirmed?'Confirmed by contractor':'Location review required'],['Notes',j.notes||'None'],['Photos',j.photos.length],['',''],...people(j)].filter(([k,v])=>v!==''||!k).map(([k,v])=>k?k+': '+v:'').join('\n');
}
function previewMessage(customer){
 let j=customer?state.jobs.find(a=>a.id===state.submitted):job();
 let address=customer?(j.email||j.phone):'estimates@'+companySlug(brand)+'.example';
 let subject=customer?'We received your request #'+j.id:'New request for '+j.service+' #'+j.id+' · '+locationText(j);
 showDialog(customer?'Customer confirmation':'Contractor notification','<div class="email"><div class="meta">To &nbsp; '+esc(address)+'</div><h3>'+esc(subject)+'</h3><p>'+esc(message(j,customer))+'</p>'+(customer||!j.photos.length?'':'<div class="attachment">'+icon('image')+j.photos.length+' project photo'+(j.photos.length===1?'':'s')+' attached</div>')+'</div><p class="demo-tip">'+(customer&&!j.email?'On-screen confirmation only. No email was provided.':'Simulated preview only. No email has been sent.')+'</p>');
}
function visit(){
 const j=job(),min=localStamp(new Date(Date.now()+60000));
 let next=new Date(Date.now()+86400000);next.setHours(10,0,0,0);
 visitDraft=j.visit||localStamp(next);
 showDialog('Schedule a site visit','<p>'+esc(j.name)+' · '+esc(locationText(j))+'</p><form id="visit-form"><label class="field">Visit date and time<input type="datetime-local" name="visit" min="'+min+'" required value="'+esc(visitDraft)+'"></label>'+(!places[j.zip]&&!j.areaConfirmed?'<label class="confirm-area"><input type="checkbox" required>I confirmed we can serve ZIP '+esc(j.zip)+'.</label>':'')+'<p class="demo-tip">This sets a local demo appointment. No calendar event or invitation will be sent.</p><div class="actions"><button class="secondary" type="button" data-action="dismiss">Cancel</button><button class="primary" type="submit">Save visit</button></div></form>');
}
function updateJob(status,time=''){
 const j=job();j.status=status;j.visit=time;
 if(time&&!places[j.zip])j.areaConfirmed=true;
 $('.desk-title p').textContent=inboxCount();
 if(filter!=='All'&&filter!==status){filter='All';$('#filter').value='All'}
 refreshList();toast(status==='Scheduled'?'Visit saved in the demo':'Request marked '+status.toLowerCase());
}
function download(){
 let j=job(),text=[brand.name+' | Demo request #'+j.id,dateText(j.created,true),'Status: '+j.status,j.visit?'Visit: '+dateText(j.visit,true):'','',message(j,false),'','Private notes: '+(j.internal||'None')].join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=companySlug(brand)+'-request-'+j.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function launchSample(){state.draft=sample(state.draft.service);state.submitted=null;state.step=3;state.editing=false;render(true,true);toast('Sample details added. Review or edit before submitting.')}
function newProject(){state.draft=blank();state.submitted=null;state.view='home';changeStep(0)}
function hasData(){return Object.entries(blank(state.draft.service)).some(([k,v])=>k==='photos'?state.draft.photos.length:state.draft[k]!==v)}
function switches(a,v){
 if(busy){toast('Please wait for the photos to finish processing.');return}
 switch(a){
 case 'reset':confirmAction('Reset this demo?','This will clear requests, photos and notes for '+esc(brand.name)+' in this tab. Your branding and services will stay, and the three sample jobs will return.','Reset demo','do-reset');break;
 case 'do-reset':modal.close();state=fresh();clearFilters();render(true,true);toast('Demo reset');break;
 case 'home':case 'business':case 'see-job':
  if(a==='see-job')state.selected=state.submitted;
  if(!state.submitted&&a==='business'&&state.view==='business')return;
  if(a!=='home'&&state.view!=='business'){clearFilters();if(state.submitted)state.selected=state.submitted}
  state.view=a==='home'?'home':'business';render(true,true);break;
 case 'new': if(!state.submitted&&hasData())confirmAction('Start a new estimate?','This will replace your unfinished homeowner request.','Start new','do-new');else newProject();break;
 case 'do-new':modal.close();newProject();break;
 case 'sample':if(hasData())confirmAction('Use example details?','This will replace the information and photos you’ve entered for this request.','Use sample','do-sample');else launchSample();break;
 case 'do-sample':modal.close();launchSample();break;
 case 'back':if(state.editing&&state.beforeEdit)state.draft=state.beforeEdit;changeStep(state.editing?3:state.step-1);break;
 case 'step':changeStep(+v);break;
 case 'edit':changeStep(+v,true);break;
 case 'open-job':state.selected=+v;refreshList();if(matchMedia('(max-width: 820px)').matches)$('#details').scrollIntoView({block:'start'});else $('.request-card[aria-pressed=true]')?.focus({preventScroll:true});break;
 case 'clear':clearFilters();render();break;
 case 'photo':photoList=state.view==='home'?state.draft.photos:job().photos;photoAt=+v;previewPicture();break;
 case 'previous-photo':case 'next-photo':photoAt=(photoAt+(a==='next-photo'?1:-1)+photoList.length)%photoList.length;previewPicture();break;
 case 'remove':state.draft.photos.splice(+v,1);$('#photo-area').innerHTML=photoPicker();save();break;
 case 'schedule':visit();break;
 case 'notification':case 'confirmation':previewMessage(a==='confirmation');break;
 case 'download':download();break;
 case 'dismiss':modal.close();break;
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&!b.disabled){e.preventDefault();switches(b.dataset.action,b.dataset.val)}});
modal.addEventListener('close',()=>{if(modal.open)return;modal.innerHTML='';photoList=[]});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(busy)return;
 if(e.target.id==='visit-form'){const time=e.target.elements.visit.value;modal.close();updateJob('Scheduled',time);return}
 if(e.target.id!=='intake')return;
 if(state.step<3){changeStep(state.editing?3:state.step+1);return}
 const d=state.draft;
 if(!d.kind||!d.timing||!d.detail||!/^\d{5}$/.test(d.zip)){changeStep(1);return}
 if(!d.name.trim()||!d[d.method.toLowerCase()].trim()||(d.phone&&!/^1?\d{10}$/.test(d.phone.replace(/\D/g,'')))){changeStep(2);return}
 const id=state.jobs[0].id+1;
 state.jobs.unshift({...d,name:d.name.trim(),id,created:Date.now(),status:'New',internal:'',visit:''});
 state.draft=blank();state.selected=state.submitted=id;state.step=0;clearFilters();render(true,true);
});

function validatePhone(el){
 const v=el.value.trim();el.setCustomValidity((!v&&el.value)||v&&(!/^[+()0-9 .-]+$/.test(v)||!/^1?\d{10}$/.test(v.replace(/\D/g,'')))?'Enter a 10-digit phone number.':'')
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='internal'){job().internal=el.value;save();$('#note-status').textContent=storageOk?'Saved in this tab':'Saved until reload';return}
 if(el.id==='search'){query=el.value;refreshList();return}
 if(el.form?.id==='intake'&&el.name&&el.type!=='radio'){
  if(el.name==='zip'){$('.zone').innerHTML=zone(el.value)}
  if(el.name==='phone')validatePhone(el);
  if(el.name==='name')el.setCustomValidity(el.value.trim()?'':'Enter your name.');
  state.draft[el.name]=el.value;
  save();
 }
});
document.addEventListener('change',e=>{
 const el=e.target,d=state.draft;
 if(el.id==='filter'){filter=el.value;refreshList();return}
 if(el.id==='job-status'){
  if(el.value==='Scheduled'){el.value=job().status;visit()}
  else updateJob(el.value);return
 }
 if(el.form?.id!=='intake')return;
 if(el.type==='file'){addImages(Array.from(el.files));return}
 if(el.name==='service'&&el.value!==d.service){
   const old=tradeInfo(d.service);d.service=el.value;d.kind='';d.detail='';
   if(d.notes===old.example)d.notes='';
   d.photos=d.photos.filter(p=>typeof p!=='number');state.editing=false
 }else if(el.name==='method'){d.method=el.value;$('#method-fields').innerHTML=methodFields();validatePhone($('input[name=phone]'))}
 else if(el.name)d[el.name]=el.value;
 save();
});
async function readPhoto(f){
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10485760)throw Error('Use JPG, PNG or WebP files up to 10 MB.');
 const src=URL.createObjectURL(f);
 try{
  const img=new Image();img.src=src;await img.decode();
  const canvas=document.createElement('canvas'),scale=Math.min(1,1152/Math.max(img.naturalWidth,img.naturalHeight));
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.78)
 }catch{throw Error('Could not read that photo. Try another JPG, PNG or WebP file.')}finally{URL.revokeObjectURL(src)}
}
async function addImages(files){
 if(busy||!files.length)return;
 busy=true;
 const pics=state.draft.photos,errors=new Set();
 const left=4-pics.length;
 if(files.length>left)errors.add('You can attach up to four photos.');
 $('.photo-feedback').textContent='Preparing photos…';
 $('#intake [type=submit]').disabled=true;
 for(let f of files.slice(0,left)){
  try{pics.push(await readPhoto(f))}catch(e){errors.add(e.message)}
 }
 busy=false;
 $('#photo-area').innerHTML=photoPicker();$('.photo-feedback').textContent=[...errors].join(' ');
 $('#intake [type=submit]').disabled=false;save();
}
for(const type of ['dragover','dragleave','drop'])document.addEventListener(type,e=>{
 if(type!=='dragleave'&&e.dataTransfer?.types.includes('Files'))e.preventDefault();
 const area=e.target.closest('#drop');if(!area)return;
 area.classList.toggle('drag',type==='dragover');
 if(type==='drop')addImages([...e.dataTransfer.files]);
});
// Only the opaque key is sent to the lookup. The form never posts to a server.
const demoHost='https://geeklifegrowthengine.netlify.app/.netlify/functions/sales-demos';
let expires=0,checking=false;
function unavailable(temporary=false){
 if(modal.open)modal.close();
 $('#topbar').hidden=true;
 document.title='Contractor demo · Geek Life Development';
 app.innerHTML='<section class="load-note"><h1>'+(temporary?'The demo could not load':'This link is unavailable')+'</h1><p>'+
  (temporary?'Please refresh in a moment or ask Jason for help.':'The link may have expired or been turned off. Ask Jason for a fresh link.')+
  '</p><a href="/demo/quote/">Try the sample demo</a></section>';
 state=null;
}
function watchExpiry(){
 if(!expires||!state)return;
 const left=expires-Date.now();
 if(left<=0)return unavailable();
 setTimeout(watchExpiry,Math.min(left,2147480000));
}
async function openDemo(resume=false){
 if(checking)return;
 checking=true;
 try{
  if(location.hash){
   const match=/^#(?:[a-z0-9-]{1,64}\.)?([0-9a-f]{48})$/.exec(location.hash);
   if(!match)return unavailable();
   const response=await fetch(demoHost,{method:'POST',body:match[1],credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(12000)});
   if(!response.ok)return unavailable(response.status!==404);
   const {profile:p,version,expiresAt}=await response.json();
   expires=Date.parse(expiresAt);
   if(!(expires>Date.now())||!p||!validColor(p.primary)||!validColor(p.secondary)||
     !Array.isArray(p.services)||!p.services.length||!version||
     (p.logo&&!/^data:image\/(webp|png);base64,[a-z0-9+/]+=*$/i.test(p.logo)))return unavailable();
   if(resume&&state&&brand.id===version)return;
   if(modal.open)modal.close();
   brand={...p,id:version};
  }
  applyStyle(brand);
  state=readSession();
  $('#topbar').hidden=false;
  clearFilters();
  render();
  watchExpiry();
 }catch{unavailable(true)}
 finally{checking=false}
}
window.addEventListener('hashchange',()=>location.reload());
window.addEventListener('pageshow',e=>{if(e.persisted&&location.hash)void openDemo(true)});
document.addEventListener('visibilitychange',()=>{if(location.hash&&!document.hidden)void openDemo(true)});
void openDemo();
