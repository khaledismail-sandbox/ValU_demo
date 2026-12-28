/* Shared, stateless view helpers. No storage or instrumentation. */
const base=new URL('../',document.currentScript.src);
const img=(name,cls='')=>'<img class="'+cls+'" alt="" src="'+new URL('assets/'+name+'.svg',base)+'">';
const icons={
 home:'M3 11 12 3l9 8v9h-6v-6H9v6H3Z',
 'shop-it':'M4 8h16l1 13H3ZM8 10V6a4 4 0 0 1 8 0v4',
 offers:'M3 3h9l10 10-9 9L3 12ZM8 8h.1',
 account:'M17 7a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM3 21c0-9 18-9 18 0Z',
 bell:'M5 10a7 7 0 0 1 14 0l2 5a2 2 0 0 1-2 3H5a2 2 0 0 1-2-3ZM10 21q2 2 4 0',
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',arrow:'M3 12h18M14 5l7 7-7 7',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 limit:'M20 9V6H5a2 2 0 0 1 0-4h12v4M3 4v15a2 2 0 0 0 2 2h15v-5M14 10h8v6h-8a3 3 0 0 1 0-6ZM16 13h.1',
 card:'M2 5h20v14H2ZM2 10h20M6 15h4',
 receipt:'M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 8h6M9 12h4',
 calendar:'M3 5h18v16H3ZM3 10h18M8 3v4M16 3v4M8 14h1M14 14h1M8 17h1',
 error:'M12 5v9M12 19v.2',check:'M4 12l5 5L20 6',
 close:'M5 5l14 14M19 5 5 19',add:'M12 4v16M4 12h16',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
 retry:'M3 5v6h6M3 11a9 9 0 1 1 2 7',logout:'M11 4H4v16h7M9 12h13M16 7l5 5-5 5',
 wallet:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM11 18h2M10 5h4',
 gift:'M2 8h20v4H2ZM4 12v9h16v-9M12 8v13M12 8C0 9 6-4 12 8c12 1 6-12 0 0',
 options:'M3 7h4M12 7h9M3 17h10M18 17h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
 history:'M3 11a9 9 0 1 1 2 7M12 7v5l4 2M3 4v7h6'
};
const icon=(k,size=22)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const btn=(act,text,cls='primary',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+text+'</button>';
const row=(key,title,sub,act,attrs='',amount='')=>btn(act,'<span class="glyph '+key+'">'+icon(key)+'</span><span class="grow">'+title+(sub?'<small>'+sub+'</small>':'')+'</span>'+amount+icon('next',16),'row',attrs);
const n=x=>x.toLocaleString('en-US',{maximumFractionDigits:2});
const cash=(amount,unit='EGP')=>'<span class="cash"><span>'+unit+'</span> '+n(amount)+'</span>';
const head=(title,back='home')=>'<header>'+(back?btn(back,icon('back'),'round','aria-label="Back"'):'')+'<h1>'+title+'</h1></header>';
const nav=active=>'<nav aria-label="Main">'+[['home','Home'],['shop-it','Shop’IT'],['offers','Offers'],['account','Account']].map(([k,t])=>btn(k,icon(k,21)+t,'tab',k===active?'aria-current="page"':'')).join('')+'</nav>';
const keys=()=>'<header class="brand"><img alt="ValU" src="'+new URL('assets/mark.svg',base)+'">'+btn('notifications',icon('bell'),'round','aria-label="Notifications"')+'</header>';
const status='<div class="status" aria-hidden="true"><b>9:41</b><span></span><svg width="68" height="16" viewBox="0 0 68 16"><path d="M0 14V11H3V14ZM5 14V8H8V14ZM10 14V5H13V14ZM15 14V2H18V14ZM32 14l-3-3q3-2 6 0Z"/><path d="M26 9q6-5 12 0M23 6q9-8 18 0" stroke="currentColor" stroke-width="2" fill="none"/><rect x="45" y="3" width="20" height="10" rx="3" stroke="currentColor" fill="none"/><rect x="47" y="5" width="16" height="6" rx="1"/><rect x="66" y="6" width="2" height="4" rx="1"/></svg></div>';
function mount(html,tabs='',preview=false){
 document.getElementById('app').innerHTML=status+'<main>'+html+'</main>'+(tabs?nav(tabs):'')+'<footer>'+(preview?'Preview · ':'')+'Demo · No real payments</footer><dialog></dialog>';
}
const pair=(k,v)=>'<div class="pair"><span>'+k+'</span><strong>'+v+'</strong></div>';
function summary(p){
 return '<section class="panel">'+pair('Merchant',p.store)+pair('Installment',p.number+' of 6')+pair('Due date',p.due)+pair('Payment method',p.method==='Card'?'Card •••• 4242':p.method)+'</section>';
}
function review(p){
 return head('Confirm payment','backReview')+'<div class="focus">'+img('card','payment-card')+'<p>Installment amount</p><h2>'+cash(p.amount,p.unit)+'</h2></div>'+summary(p)+'<div class="actions">'+btn('confirm','Confirm payment')+'<small>'+icon('lock',15)+' No real charge will be made</small></div>';
}
function receipt(p){
 return '<div class="focus success"><span class="seal">'+icon('check',36)+'</span><h1>Payment successful</h1><h2>'+cash(p.amount,p.unit)+'</h2><p>Your installment has been paid.</p></div>'+summary(p)+'<section class="panel">'+pair('Reference',p.ref)+'</section><div class="actions">'+btn('home','Back to home')+'</div>';
}
function recoveryPanel(amount){
 return '<section class="panel recovery"><div class="tag">'+icon('history',16)+' Payment reminder</div><h2>Let’s complete your payment</h2><p>Your Vodafone Cash payment didn’t go through. You haven’t been charged.</p><strong>EGP '+n(amount)+' is still due.</strong>'+btn('payCard',icon('card',20)+' Pay with card')+btn('payWallet','Try Vodafone Cash again','plain')+'</section>';
}
function limitPanel(limit,unit,balance){
 return '<section class="panel stats"><div><small>Available limit</small>'+cash(limit,unit)+'</div><div><small>Outstanding balance</small>'+cash(balance,unit)+'</div></section>';
}
function sheet(title,content){
 const dialog=document.querySelector('dialog');
 dialog.innerHTML='<div class="flex"><h2 class="grow">'+title+'</h2>'+btn('close',icon('close'),'round','aria-label="Close"')+'</div>'+content;
 dialog.showModal();
}
