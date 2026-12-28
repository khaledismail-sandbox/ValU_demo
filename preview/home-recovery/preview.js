'use strict';
const sample={store:'B.TECH',number:1,amount:2000,unit:'EGP',ref:'DEMO-94602',due:new Date(Date.now()+3*864e5).toLocaleDateString('en-GB',{timeZone:'Africa/Cairo',day:'numeric',month:'short',year:'numeric'})};
let posted=false;
function show(content){
 mount('<div class="previewHeader">'+img('mark')+btn('reset',icon('retry',15)+' Reset','')+'</div>'+content,'',true)
}
function dashboard(){
 show(limitPanel(posted?90000:88000,'EGP',posted?10000:12000)+(posted?'<section class="panel"><div class="tag">Paid</div><h2>All caught up</h2><p>Your next installment is due next month.</p></section>':recoveryPanel(2000))+'<h2 class="previewHistory">Recent transactions</h2>'+(posted?row('check','Installment paid','Today','receipt','','EGP 2,000'):'')+row('shop-it','B.TECH','6 installments','detail','','EGP 12,000'))
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]')?.dataset.act;
 if(action==='close')document.querySelector('dialog').close()
 if(action==='reset'){posted=false;dashboard()}
 if(action==='home'||action==='backReview')dashboard()
 if(action==='payCard'||action==='payWallet'){
  sample.method=action==='payCard'?'Card':'Vodafone Cash'
  show(review(sample))
 }
 if(action==='confirm'&&!posted){posted=true;show(receipt(sample))}
 if(action==='receipt')show(receipt(sample))
 if(action==='detail')sheet('B.TECH',pair('Total','EGP 12,000')+pair('Monthly payment','EGP 2,000')+pair('Paid',posted?'1 of 6':'0 of 6'))
})
dashboard();
