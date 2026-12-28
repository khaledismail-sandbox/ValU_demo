'use strict';
const sdk=window.ValuAnalytics, route=document.body.dataset.route;
const flag='payment-operation-unavailable-reduction', active='vu.active', storeKey='vu.profile.',today=()=>Date.now(), day=86400000;
const url=to=>new URL(to?to+'/':'./',base).href;
const format=(when,jo=false)=>new Date(when).toLocaleDateString('en-GB',{timeZone:jo?'Asia/Amman':'Africa/Cairo',day:'numeric',month:'short',year:'numeric'});
const $=s=>document.querySelector(s);
const id=()=>crypto.randomUUID();
const catalog=[
 {store:'B.TECH',title:'Wireless headphones',art:'headphones',cost:12000},
 {store:'2B',title:'Smartphone · 128 GB',art:'phone',cost:9000},
 {store:'Amazon Egypt',title:'Smart watch',art:'watch',cost:15000}
];
const attribution={
 Meta:['social','Paid Social','facebook.com',45],
 Google:['search','Paid Search','google.com',60],
 TikTok:['social','Paid Social','tiktok.com',35],
 Direct:['','Direct','',0],
 'Google Organic':['','Organic Search','google.com',0],
 Partner:['affiliate','Affiliate','btech.com',0],
 ChatGPT:['','AI Referral','chatgpt.com',0]
};
function sourceProps(s){
 const [med,ch,domain]=attribution[s],att={marketing_channel:ch};
 if(domain)Object.assign(att,{referrer:'https://'+domain+'/',referring_domain:domain});
 if(med)Object.assign(att,{utm_source:s,utm_medium:med,utm_campaign:s.toLowerCase()+'_egypt_'+(s==='Partner'?'evergreen':'install'),utm_content:s==='Google'?'search_text':'electronics_carousel'});
 if(s==='Google')att.utm_term='electronics installments';
 return att
}
const cities={Egypt:[['Cairo','Cairo'],['Giza','Giza'],['Alexandria','Alexandria'],['Mansoura','Dakahlia'],['Tanta','Gharbia'],['Zagazig','Sharqia']],Jordan:['Amman','Irbid','Zarqa','Aqaba'].map(x=>[x,x])};
const select=(title,key,items)=>'<label>'+title+'<select id="'+key+'">'+items.map(v=>Array.isArray(v)?'<option value="'+v[0]+'">'+v[1]+'</option>':'<option>'+v+'</option>').join('')+'</select></label>';
let p=JSON.parse(localStorage.getItem(storeKey+sessionStorage.getItem(active))||'null');
const save=()=>localStorage.setItem(storeKey+p.id,JSON.stringify(p));
const jo=()=>p.country==='Jordan';
const campaign=()=>['offer','holdout','ineligible'].includes(p.scenario);
const qualified=()=>p.scenario==='offer'||p.scenario==='holdout';
const acq=()=>p.scenario==='acquisition';
const product=()=>catalog[p.product];
const isReload=()=>performance.getEntriesByType('navigation')[0]?.type==='reload';
const dueAmount=()=>cash(p.amount,p.unit);
const limit=()=>jo()?1800:100000;
const balance=()=>p.amount*(6-p.paid);
const loan=()=>({store:p.store,due:format(p.due,jo()),amount:p.amount,unit:p.unit,number:p.paid+1,method:p.method});
const hasDue=()=>p.amount>0&&p.paid<6&&p.ready;
const isBlocked=()=>['pending','unknown'].includes(p.status);
const eligible=()=>p.scenario==='recovery'&&p.version==='10.7.0'&&p.method==='Vodafone Cash'&&p.failedId===p.installment&&p.abandoned&&p.status==='failed'&&hasDue()&&p.phase==='return';
function initializePlan(a,store,amount,ready){
 Object.assign(a,{store,amount,ready,planProduct:a.product,schedule:false,paid:0,installment:id(),journeyId:id(),due:today()+(ready?3:30)*day,status:'due',attempt:0,method:null,initial:null,failedId:null,abandoned:false,phase:'initial'})
}
async function enter(e){
 e.preventDefault();
 const f=e.currentTarget,submit=$('button[type=submit]');
 if(submit.disabled)return;
 const name=$('#name').value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 if(!/^[\p{L}][\p{L}\p{M} .’'-]*$/u.test(name)){ $('.message').textContent='Use a fictional name with letters.';return }
 submit.disabled=true;
 try{
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(name+'|'+Number($('#number').value)));
 const token='vu.lookup.'+Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
 const existing=localStorage.getItem(token);
 let next=JSON.parse(localStorage.getItem(storeKey+existing)||'null');
 if(p&&p.id!==next?.id)await sdk.logout();
 if(!next){
  const country=$('#country').value,isJO=country==='Jordan',scenario=isJO?'jordan':$('#scenario').value,source=isJO?'Direct':$('#source').value;
  const [city,region]=cities[country][$('#city').selectedIndex]||cities[country][0];
  const prior=scenario==='acquisition'?false:['offer','holdout','ineligible'].includes(scenario)||$('#prior').checked;
  const att=sourceProps(source);
  next={id:'user_'+id(),token,country,city,region,scenario,source,unit:isJO?'JOD':'EGP',version:$('#version').value,prior,age:prior?140:scenario==='acquisition'?0:16,joined:today(),att,origin:{initial_source:source,initial_channel:att.marketing_channel,...Object.fromEntries(Object.entries(att).map(([k,v])=>['initial_'+k,v]))},product:0,stage:0,rewards:0,variant:'not_enrolled',exposed:false,history:[],last:null,days:scenario==='ineligible'?35:90};
  initializePlan(next,isJO?'Amman Electronics':'B.TECH',isJO?40:2000,true);
  if(['acquisition','offer','holdout','ineligible'].includes(scenario))next.amount=0;
  if(scenario!=='acquisition')next.history.push({store:next.store,label:'Financed purchase',cost:isJO?240:12000,when:today()-(next.amount?27:next.days)*day});
  localStorage.setItem(token,next.id)
 }
 p=next;
 sessionStorage.setItem(active,p.id);
 sessionStorage.removeItem('vu.page');
 p.ended=false;
 save();
 f.reset();
 await go(startRoute(),true)
 }catch(err){submit.disabled=false;$('.message').textContent='Could not open this profile. Check browser storage and try again.'}
}
function startRoute(){
 if(acq()&&p.stage<5)return ['acquisition','install','register','activate','shop-it'][p.stage];
 if(campaign()&&!p.qualified&&!p.amount)return 'reactivation';
 return 'home'
}
function login(){
 document.body.classList.add('login');
 mount('<header class="brand">'+img('mark')+'<span class="country" id="badge">🇪🇬 <b>Egypt</b></span></header>'+
 '<div class="splash">'+img('card')+'</div>'+
 '<form autocomplete="off"><div><h1>Welcome back</h1><p>Sign in to manage your installments.</p></div><label>Name<input id="name" class="amp-mask" type="text" required maxlength="50" autocomplete="off" placeholder="Enter a fictional name"></label><label>Profile number<input id="number" class="amp-mask" required type="number" inputmode="numeric" min="1" max="99999" value="1"></label><div class="message" role="alert"></div><button type="submit" class="primary">Sign in '+icon('arrow',18)+'</button></form>'+
 '<details class="amp-block"><summary>'+icon('options',17)+' Session options '+icon('next',14)+'</summary><div class="options">'+
 select('Market','country',['Egypt','Jordan'])+select('City','city',[])+
 select('Journey','scenario',[['defect','Repayment · historical defect'],['recovery','Repayment · recovery test'],['acquisition','Acquisition · first purchase'],['offer','Reactivation · B.TECH offer'],['holdout','Reactivation · holdout'],['ineligible','Reactivation · ineligible']])+
 select('App version','version',['10.7.0','10.6.0'])+select('Source','source',['Direct','Meta','Google','TikTok','Google Organic','Partner','ChatGPT'])+
 '<label class="check"><input type="checkbox" id="prior">Previous repayment on file</label><small>Options apply to fresh profiles. Use a new number to change journeys.</small></div></details>');
 $('form').onsubmit=enter;
 const update=()=>{
  const isJO=$('#country').value==='Jordan',kind=$('#scenario').value,repay=['defect','recovery'].includes(kind);
  $('#scenario').parentNode.hidden=isJO;
  $('#version').parentNode.hidden=isJO||!repay;
  $('#prior').parentNode.hidden=!isJO&&!repay;
  $('#source').parentNode.hidden=isJO;
  for(const option of $('#source').options)option.disabled=kind==='acquisition'&&!['Meta','TikTok','Google'].includes(option.value);
  if($('#source').selectedOptions[0].disabled)$('#source').value='Meta'
 };
 $('#scenario').onchange=update;
 $('#country').onchange=()=>{
  const c=$('#country').value;
  $('#city').innerHTML=cities[c].map(([x])=>'<option>'+x+'</option>').join('');
  $('#badge').innerHTML=(c==='Egypt'?'🇪🇬':'🇯🇴')+' <b>'+c+'</b>';
  update()
 };
 $('#country').onchange();
 $('details').ontoggle=()=>{if($('details').open)$('details').scrollIntoView({block:'start'})}
}
const props=()=>{
 const area=p.journey;
 const baseProps={country:p.country,city:p.city,region:p.region,currency:p.unit,demo_batch:'valu_site_'+new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Cairo'}).replaceAll('-',''),customer_tier:p.prior?'Active':'New',account_age_days:p.age+Math.floor((today()-p.joined)/day),device_type:innerWidth<620?'mobile':innerWidth<1024?'tablet':'desktop',has_prior_repayment:p.prior,is_first_repayment:!p.prior,experiment_variant:p.variant,...p.origin,...p.att};
 if(area==='Repayment'&&!jo())baseProps.app_version=p.version;
 if(p.exposed||p.variant!=='not_enrolled')baseProps.experiment_flag=flag;
 return baseProps
};
function context(){
 const result={...props(),journey:p.journey};
 if(p.journey==='Repayment'&&p.amount){
  Object.assign(result,{installment_id:p.installment,journey_id:p.journeyId,phase:p.phase});
  if(p.schedule)result[jo()?'installment_jod':'installment_egp']=p.amount;
  if(p.method)Object.assign(result,{initial_payment_method:p.initial,payment_method:p.method,payment_attempt_number:Math.max(1,p.attempt)});
 }
 if(p.journey==='Reactivation'&&qualified())Object.assign(result,{merchant:'B.TECH',campaign_id:'btech_egypt_reactivation_250',campaign_group:p.scenario==='offer'?'B.TECH offer':'Holdout',days_since_prior_electronics_purchase:p.days});
 return result
}
const track=(name,extra={})=>sdk.track(name,{...context(),...extra});
async function go(to,replace=false){
 if(p)save();
 navigating=true;
 await sdk.flush();
 if(replace)location.replace(url(to));else location.assign(url(to))
}
function page(){
 const count=Number(sessionStorage.getItem('vu.page')||0)+1;
 sessionStorage.setItem('vu.page',count);
 const href=location.origin+location.pathname;
 return track('[Amplitude] Page Viewed',{'[Amplitude] Page Domain':location.hostname,'[Amplitude] Page Location':href,'[Amplitude] Page URL':href,'[Amplitude] Page Path':location.pathname,'[Amplitude] Page Title':document.title,'[Amplitude] Page Counter':count})
}
function notify(message){sheet('Notice','<p>'+message+'</p>'+btn('close','OK'))}
const recent=()=>p.history.length?p.history.slice(0,4).map((t,i)=>row(t.label==='Installment paid'?'check':'shop-it',t.store,format(t.when,jo()),'detail','data-index="'+i+'"',cash(t.cost,p.unit))).join(''):'<section class="panel">No transactions yet.</section>';
function shopPanel(){return btn('shop-it','<span class="body"><strong>Shop’IT</strong><small>Discover electronics in 6 installments.</small><u>View stores</u></span>'+img('headphones'),'promo')}
function dashboard(){
 const treatment=eligible()&&p.variant==='treatment';
 let due='';
 if(hasDue()&&isBlocked())due='<section class="panel"><h2>Checking payment status</h2><p>Wait for a confirmed result before trying again.</p>'+btn('refresh','Check status')+'</section>';
 else if(treatment)due=recoveryPanel(p.amount);
 else if(p.amount&&p.paid<6)due='<section class="panel due"><h2>Next installment</h2>'+dueAmount()+'<span class="mini">Due '+format(p.due,jo())+'</span>'+img('card')+(hasDue()?btn('pay','Pay installment'):btn('nextDue','Preview next due date'))+'</section>';
 else due='<section class="panel"><h2>All caught up</h2><p>You have no installments due.</p></section>';
 mount(keys()+limitPanel(limit()-balance(),p.unit,balance())+due+
 (!jo()?shopPanel():'')+'<div class="flex"><h2 class="sectionName grow">Recent Transactions</h2>'+btn('account','View all','text')+'</div><div class="stack">'+recent()+'</div>','home')
}
function installments(){
 const table=Array.from({length:6},(_,i)=>pair('Installment '+(i+1),i<p.paid?'Paid':i===p.paid?format(p.due,jo()):format(p.due+(i-p.paid)*30*day,jo()))).join('');
 mount(head('Due installments')+'<section class="panel"><div class="flex">'+img(jo()?'phone':catalog[p.planProduct].art,'thumb')+'<div class="grow"><h2>'+p.store+'</h2><small>Installment '+(p.paid+1)+' of 6</small></div>'+dueAmount()+'</div><div class="dots">'+Array.from({length:6},(_,i)=>'<i class="'+(i<p.paid?'past':'')+'"></i>').join('')+'</div>'+pair('Outstanding balance',cash(balance(),p.unit))+'</section><section class="panel">'+table+'</section>'+btn('terms','View terms','plain')+'<div class="actions">'+btn('methods','Choose payment method')+'</div>')
}
function methods(){
 mount(head('Payment method','pay')+'<section class="panel">'+pair('Installment amount',dueAmount())+pair('Due date',format(p.due,jo()))+'</section><h2 class="sectionName space">How would you like to pay?</h2>'+(jo()?row('receipt','eFAWATEERcom','Electronic bill payment','jordan'):row('wallet','Vodafone Cash','Mobile wallet','wallet')+row('card','Card','•••• 4242','card'))+'<small>Choosing a method will take you to review. No payment is made until you confirm.</small>')
}
function unavailable(){
 mount('<div class="focus alert"><span class="seal">'+icon('error',44)+'</span><h1>Operation unavailable</h1><p>We couldn’t complete your Vodafone Cash payment. Please try again.</p></div><section class="panel">'+pair('Amount',dueAmount())+pair('Payment status','Unsuccessful')+'</section><small>You haven’t been charged. Your installment is still due.</small><div class="actions">'+btn('retry','Try again','primary'+(p.scenario==='defect'?' inert':''))+btn('abandon','Leave payment','plain')+'</div>')
}
function account(){
 mount(head('Account')+'<section class="panel">'+pair('Profile','•••• '+p.id.slice(-6))+pair('Location',p.city+', '+p.country)+pair('Cashback',cash(p.rewards,p.unit))+'</section><h2 class="sectionName">Payment history</h2>'+recent()+row('logout','Sign out','Keep this profile on this browser','logout')+btn('reset','Reset demo profile','plain'),'account')
}
function shop(){
 const cards=catalog.map((k,i)=>btn('product',img(k.art)+'<span class="grow"><span class="eyebrow">'+k.store+'</span><strong>'+k.title+'</strong><small>'+cash(k.cost)+'</small><small>6 × EGP '+n(k.cost/6)+'</small></span>'+icon('next',16),'tile','data-id="'+i+'"')).join('');
 mount(head('Shop’IT','')+(jo()?'<section class="panel">No stores available in Jordan for this demo.</section>':'<label class="browse">'+icon('search')+'<input class="amp-mask" type="search" placeholder="Search for stores" aria-label="Search for stores"></label><h2 class="sectionName">Electronics</h2>'+cards+'<p id="empty" hidden>No matching stores</p>'),'shop-it');
 if(!jo())$('.browse input').oninput=e=>{let found=false;document.querySelectorAll('.tile').forEach(t=>{t.hidden=!t.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!t.hidden)found=true});$('#empty').hidden=found}
}
const canBuy=()=>!p.amount&&((acq()&&p.stage===4)||(campaign()&&p.product===0));
function productPage(){
 const k=product();
 mount(head(k.store,'shop-it')+'<section class="panel">'+img(k.art,'productArt')+'<h2>'+k.title+'</h2><p>'+cash(k.cost)+'</p></section><section class="panel">'+pair('Plan','6 months')+pair('Monthly installment',cash(k.cost/6))+pair('Total',cash(k.cost))+'</section>'+(p.offerOpened&&p.product===0?'<p class="tag">EGP 250 cashback</p>':'')+'<div class="actions">'+(canBuy()?btn('buy','Confirm purchase'):btn('shop-it','Back to Shop’IT','secondary'))+'</div>')
}
function purchase(){
 mount('<div class="focus success"><span class="seal">'+icon('check',36)+'</span><h1>Purchase successful</h1><p>'+p.store+'</p></div><section class="panel">'+pair('Total',cash(p.amount*6))+pair('Plan','6 installments')+pair('Monthly amount',dueAmount())+pair('First due date',format(p.due))+(p.rewards?pair('Cashback received',cash(p.rewards)):'')+'</section><div class="actions">'+(!p.ready?btn('nextDue','Preview next due date','plain'):'')+btn('myInstallments','View my installments')+'</div>')
}
function acquisition(){mount(head('Discover','')+'<section class="panel feed"><small>'+p.source+' · Sponsored</small>'+img('headphones')+'<h1>Upgrade your sound</h1><p>Get your next pair of headphones at B.TECH in 6 monthly installments with ValU.</p>'+btn('ad','Shop now')+'</section>'+btn('logout','Exit','plain'))}
function onboarding(){
 const [k,title,body,action]={
 install:['install','ValU','Install the demo app to explore flexible installment plans. No download is required.','Install demo app'],
 register:['register','Create your demo profile','Your fictional profile will be used throughout the demo. No personal details are required.','Complete registration'],
 activate:['activate','Your credit limit','Accept your fictional limit to start shopping on Shop’IT.','Accept credit limit']
 }[route];
 mount(head('Get started','')+'<section class="panel"><div class="focus">'+img('card','payment-card')+'<h1>'+title+'</h1><p>'+body+'</p></div>'+(k==='activate'?pair('Available limit',cash(100000)):'')+'</section><div class="actions">'+btn(k,action)+btn('logout','Exit','plain')+'</div>')
}
function notifications(){
 mount(head('Notifications','')+(p.scenario==='offer'&&p.sent&&!p.amount?row('gift','EGP 250 cashback on your next B.TECH purchase','B.TECH · View offer','openOffer'):'<section class="panel"><h2>You’re up to date</h2><p>No new notifications.</p></section>')+(!jo()?shopPanel():''),'offers')
}
function offers(){
 mount(head('Offers','')+(p.scenario==='offer'&&p.sent&&!p.amount?row('gift','B.TECH cashback','View notification','notifications'):'<section class="panel"><h2>No active offers</h2><p>Check back for new deals.</p></section>')+(!jo()?shopPanel():''),'offers')
}
function offer(){
 mount(head('B.TECH','notifications')+'<section class="panel feed"><small>Exclusive offer</small>'+img('headphones')+'<h1>EGP 250 cashback on your next B.TECH purchase</h1><p>Get cashback when you finance your next purchase this week.</p>'+btn('shopOffer','Shop B.TECH')+'</section>')
}
async function selectMethod(m,shortcut=false){
 const old=p.method;
 p.initial=p.initial||m;
 p.method=m;
 if(p.abandoned)p.phase='recovery';
 if(old&&old!==m)await track('Payment Method Changed');
 if(!shortcut)await track('Payment Method Selected');
 await go('confirm')
}
async function submitPayment(){
 if(!hasDue()||isBlocked()||!p.method)return;
 p.attempt++;p.status='pending';p.pendingId=id();save();
 const b=$('[data-act="confirm"]')||$('[data-act="retry"]');
 if(b){b.disabled=true;b.textContent='Processing…'}
 await track('Payment Submitted');
 await new Promise(resolve=>setTimeout(resolve,430));
 return settlePending();
}
async function settlePending(){
 // Reconcile an interrupted local simulation without creating a second submission.
 const current=JSON.parse(localStorage.getItem(storeKey+p.id)||'null');
 if(!current||sessionStorage.getItem(active)!==p.id||current.status!=='pending'||current.pendingId!==p.pendingId)
  return location.replace(url('home'));
 if(!p.pendingId)return notify('Payment status is unknown. No second payment will be submitted.');
 const wallet=p.method==='Vodafone Cash'&&p.version==='10.7.0';
 if(wallet&&(p.scenario==='defect'||(p.scenario==='recovery'&&!p.failedId))){
  p.status='failed';p.pendingId=null;p.failedId=p.installment;p.abandoned=false;save();
  await track('Payment Operation Unavailable',{error_code:'OPERATION_UNAVAILABLE',payment_status:'failed'});
  return go('unavailable',true)
 }
 await track('Payment Processing Completed');
 p.last={...loan(),ref:'VU-'+p.installment.slice(0,8).toUpperCase()};
 p.status='posted';p.pendingId=null;p.paid++;p.ready=false;
 p.history.unshift({label:'Installment paid',store:p.store,cost:p.amount,when:today()});
 save();
 await track('Installment Payment Successful',{[jo()?'collection_jod':'collection_egp']:p.amount,payment_status:'posted'});
 p.prior=true;save();
 await sdk.identify(p.id,props());
 await go('receipt',true)
}
async function order(){
 if(!canBuy())return;
 const k=product();
 initializePlan(p,k.store,k.cost/6,false);
 p.stage=5;
 p.rewards=p.scenario==='offer'&&p.product===0?250:0;
 p.history.unshift({label:'Financed purchase',store:p.store,cost:k.cost,when:today()});save();
 await track(acq()?'First Financed Purchase':'Repeat Financed Purchase',{merchant:p.store,gmv_egp:k.cost,...(acq()?{}:{cashback_egp:p.rewards})});
 await go('purchase',true)
}
async function logout(reset){
 if(!p.ended){p.ended=true;save();await track('Session Ended')}
 await sdk.logout();
 if(reset){localStorage.removeItem(p.token);localStorage.removeItem(storeKey+p.id)}
 sessionStorage.removeItem(active);p=null;location.replace(url(''))
}
async function action(act,b){
 switch(act){
 case 'home':case 'shop-it':case 'offers':case 'account':return go(act);
 case 'pay':return go('installments');
 case 'methods':return go('methods');
 case 'close':return $('dialog').close();
 case 'notifications':return go('reactivation');
 case 'terms':sheet('Installment terms','<p>This is a fictional six-month plan. Payments reduce your outstanding balance once posted.</p>'+pair('Monthly installment',dueAmount())+pair('Total',cash(p.amount*6))+btn('close','Got it'));return track('Terms Viewed');
 case 'card':return selectMethod('Card');
 case 'wallet':return selectMethod('Vodafone Cash');
 case 'jordan':return selectMethod('eFAWATEERcom');
 case 'payCard':return selectMethod('Card',true);
 case 'payWallet':return selectMethod('Vodafone Cash',true);
 case 'backReview':return go(p.phase==='recovery'?'home':'methods');
 case 'confirm':return submitPayment();
 case 'refresh':return p.status==='pending'?settlePending():notify('Your payment is still being checked. No second payment will be submitted.');
 case 'retry':await track('Payment Retry Clicked',{retry_responsive:true});return submitPayment();
 case 'abandon':if(p.status!=='failed'||p.abandoned)return;
  await track('Payment Abandoned',{reason:'OPERATION_UNAVAILABLE',payment_status:'failed'});
  p.abandoned=true;p.phase='return';return go('home',true);
 case 'logout':return logout(false);
 case 'reset':return sheet('Reset demo profile?','<p>This removes only this profile and its local history.</p>'+btn('resetConfirmed','Reset this profile')+btn('close','Cancel','plain'));
 case 'resetConfirmed':return logout(true);
 case 'detail':{const a=p.history[b.dataset.index];return sheet(a.label,pair('Merchant',a.store)+pair('Date',format(a.when,jo()))+pair('Amount',cash(a.cost,p.unit))+btn('close','Done'))}
 case 'nextDue':
  if(p.status==='posted'){
   p.installment=id();p.journeyId=id();p.method=null;p.initial=null;p.attempt=0;p.failedId=null;p.abandoned=false;p.phase='initial';p.status='due';p.schedule=false
  }
  p.due=today()+day;p.ready=true;save();return go('home',true);
 case 'myInstallments':return go('home');
 case 'ad':case 'install':case 'register':case 'activate':{
  if(['ad','install','register','activate'][p.stage]!==act)return;
  const name=['Ad Clicked','App Installed','Registration Completed','Credit Limit Activated'][p.stage++];
  save();await track(name,act==='install'?{allocated_spend_egp:attribution[p.source][3]}:{});
  return go(startRoute(),true)
 }
 case 'product':p.product=Number(b.dataset.id);return go('product');
 case 'buy':return order();
 case 'openOffer':
  if(!p.offerOpened){
   p.offerOpened=true;p.att={utm_source:'ValU',utm_medium:'push',utm_campaign:'btech_egypt_reactivation_250',utm_content:'cashback_250',marketing_channel:'Push'};
   save();await sdk.identify(p.id,props());await track('Merchant Offer Opened')
  }
  return go('offer');
 case 'shopOffer':p.product=0;return go('product');
 }
}
function guard(){
 if(!p)return '';
 if(acq()&&p.stage<4&&route!==startRoute())return startRoute();
 if(['acquisition','install','register','activate'].includes(route)&&route!==startRoute())return startRoute();
 if(['installments','methods','confirm','unavailable'].includes(route)&&(!hasDue()||isBlocked()))return 'home';
 if(route==='confirm'&&!p.method||route==='receipt'&&!p.last||route==='purchase'&&!p.amount||route==='unavailable'&&(p.status!=='failed'||p.abandoned)||route==='offer'&&!p.offerOpened)return 'home';
 if(jo()&&['product','offer','purchase'].includes(route))return 'home';
 return null
}
const screens={home:dashboard,installments,methods,confirm:()=>mount(review(loan())),unavailable,receipt:()=>mount(receipt(p.last)),'shop-it':shop,product:productPage,purchase,offers,account,reactivation:notifications,offer,acquisition,install:onboarding,register:onboarding,activate:onboarding};
let busy=false,navigating=false;
async function run(){
 if(route==='login'){login();return}
 const destination=guard();if(destination!==null)return location.replace(url(destination));
 if(route==='installments')p.schedule=true;
 p.journey=(acq()&&p.stage<5||acq()&&route==='purchase')?'Acquisition':campaign()&&(!p.amount||['reactivation','offer','purchase'].includes(route))?'Reactivation':'Repayment';
 save();
 await sdk.identify(p.id,props());
 const enterHome=route==='home'&&eligible();
 let expose=false;
 if(enterHome&&!p.exposed){
  const variant=await sdk.assign();
  if(['control','treatment'].includes(variant)){
   p.variant=variant;save();await sdk.identify(p.id,props());expose=true
  }
 }
 if(route==='reactivation'&&qualified()&&!p.qualified){
  p.qualified=true;save();await track('Merchant Audience Qualified');
  if(p.scenario==='offer'){p.sent=true;save()}
 }
 screens[route]();
 await page();
 if((route==='home'&&!isReload())||expose)await track('App Home Viewed',p.abandoned?{recovery_eligible:enterHome,still_due:hasDue(),payment_status:p.status}:{});
 if(expose){p.exposed=await track('$exposure',{flag_key:flag,variant:p.variant,still_due:true,payment_status:'failed'});save()}
 if(route==='installments'&&!isReload())await track('Due Installments Viewed');
 if(route==='reactivation'&&p.sent&&!p.trayShown){p.trayShown=true;save();await track('Merchant Offer Sent')}
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||busy||navigating)return;
  if(sessionStorage.getItem(active)!==p.id)return location.replace(url(''));
  if(b.dataset.act==='retry'&&p.scenario==='defect'){
   await track('Payment Retry Clicked',{retry_responsive:false});return
  }
  busy=true;
  try{await action(b.dataset.act,b)}finally{busy=false}
 })
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
run().catch(()=>{mount('<section class="panel"><h2>Unable to load this screen</h2><p>Check the connection and try again.</p>'+btn('restart','Try again')+'</section>');$('[data-act=restart]').onclick=()=>location.reload()});
