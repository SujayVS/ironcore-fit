"use strict";
// Simulated checkout and decorative demo code.
// Loaded in order by index.html; shared lexical state is in core/state.js.

let checkoutPlan=null,checkoutDialog=null,checkoutBusy=false;
function demoCode(){
  let cells="";
  for(let y=0;
  y<21;
  y++)for(let x=0;
  x<21;
  x++){
    const corner=(x<7&&y<7)||(x>=14&&y<7)||(x<7&&y>=14);
    if(!corner&&((x*7+y*13+x*y)%11<5))cells+='<rect x="'+(x+2)+'" y="'+(y+2)+'" width="1" height="1" fill="#171717"/>'
  }
  return '<svg class="demo-code" viewBox="0 0 25 25" role="img" aria-label="Decorative non-scannable demo code"><rect width="25" height="25" fill="white"/>'+cells+[[2,2],[16,2],[2,16]].map(([x,y])=>'<rect x="'+x+'" y="'+y+'" width="7" height="7" fill="#171717"/><rect x="'+(x+1)+'" y="'+(y+1)+'" width="5" height="5" fill="white"/><rect x="'+(x+2)+'" y="'+(y+2)+'" width="3" height="3" fill="#171717"/>').join("")+'<rect x="1" y="10" width="23" height="5" fill="#ff642f"/><text x="12.5" y="13" font-family="Arial,sans-serif" font-size="2.1" font-weight="bold" text-anchor="middle" fill="#111">DEMO ONLY</text></svg>'
}
function paymentLine(x){
  return x.demo_payment_ref?'<p class="demo-meta"><strong>Simulated checkout · '+money(x.demo_amount)+'</strong>'+(x.renewal_discount_pct===10?'<br><span class="tag good">10% renewal reward</span> Original: '+money(x.demo_list_price)+' · Saved '+money(x.demo_list_price-x.demo_amount):"")+'<br>Demo ref: '+esc(x.demo_payment_ref)+'</p>':'<p class="muted">No simulated checkout recorded (earlier request).</p>';
}
function checkoutScreen(stage="scan",record=null){
  if(!checkoutDialog||!checkoutPlan)return;
  const p=checkoutPlan,header='<div class="checkout-top"><div><div class="eyebrow">IRONCORE FIT / TEST MODE</div><h2 id="checkout-title">Demo payment gateway</h2></div>'+btn("Close","demo-close","","ghost small")+'</div><div class="demo-warning">SIMULATION ONLY · NO REAL MONEY · NOT A PAYMENT RECEIPT</div>';
  let body='<div class="checkout-total"><div><span class="muted">Selected membership</span><strong>'+esc(p.name)+'</strong></div><strong class="price">'+money(stage==="success"&&record?record.demo_amount:rewardPrice(p.price,p.reward))+'</strong></div>'+(stage==="success"&&record?'':rewardPriceLine(p.price,p.reward));
  if(stage==="scan")body+='<div class="qr-panel">'+demoCode()+'<strong>Mock QR scanner</strong><span class="muted">Decorative code — not scannable. Do not use a banking app.</span></div><div class="actions">'+btn("Simulate scan","demo-scan")+btn("Cancel checkout","demo-close","","ghost")+'</div>';
  else if(stage==="confirm")body+='<div class="demo-result"><div class="eyebrow">SIMULATED SCAN COMPLETE</div><h3>Choose a test outcome</h3><p class="muted">No bank, card, UPI ID, PIN or OTP is requested.</p></div><div class="actions">'+btn("Simulate success","demo-success")+btn("Simulate failure","demo-fail","","ghost")+'</div>';
  else if(stage==="failed")body+='<div class="demo-result"><h3>Demo payment failed</h3><p class="muted">No new membership request or payment record was created.</p></div><div class="actions">'+btn("Try again","demo-retry")+btn("Cancel","demo-close","","ghost")+'</div>';
  else if(stage==="success"&&record)body+='<div class="demo-result success"><div class="eyebrow">SIMULATED SUCCESS</div><h3>Membership request submitted</h3><p>Admin approval: <strong>Pending</strong></p>'+paymentLine(record)+'<p class="muted">No funds transferred. This reference is for the project demonstration only.</p></div>'+btn("Back to membership","demo-close");
  checkoutDialog.innerHTML=header+body;
}
async function openCheckout(id){
  if(profile?.role!=="member"){
    toast("Sign in as a member to use demo checkout.");
    return
  }
  if(checkoutBusy)return;
  checkoutBusy=true;
  try{
    const p=must(await deadline(db.from("plans").select("id,name,price,active").eq("id",Number(id)).single(),8000));
    if(!p.active)throw Error("This plan is no longer available.");
    checkoutPlan={...p,reward:await renewalReward()};
    if(!checkoutDialog){
      checkoutDialog=document.createElement("dialog");
      checkoutDialog.className="demo-checkout";
      checkoutDialog.setAttribute("aria-labelledby","checkout-title");
      checkoutDialog.addEventListener("cancel",e=>{
        if(checkoutBusy)e.preventDefault()
      });
      document.body.appendChild(checkoutDialog)
    }checkoutScreen();
    if(!checkoutDialog.open)checkoutDialog.showModal()
  }catch(e){
    toast(e.message)
  }finally{
    checkoutBusy=false
  }
}
async function demoAction(act){
  if(checkoutBusy||!checkoutDialog?.open||!checkoutPlan)return;
  if(act==="demo-close"){
    checkoutDialog.close();
    checkoutPlan=null;
    return
  }
  if(act==="demo-scan"){
    checkoutScreen("confirm");
    return
  }
  if(act==="demo-fail"){
    checkoutScreen("failed");
    return
  }
  if(act==="demo-retry"){
    checkoutScreen();
    return
  }
  if(act!=="demo-success")return;
  if(profile?.role!=="member"){
    toast("Sign in again as a member.");
    return
  }
  checkoutBusy=true;
  checkoutDialog.querySelectorAll("button").forEach(b=>b.disabled=true);
  try{
    const rec=must(await db.from("memberships").insert({
      member_id:profile.id,plan_id:checkoutPlan.id
    }).select("id,demo_payment_ref,demo_amount,status,demo_list_price,renewal_discount_pct,reward_month").single());
    checkoutScreen("success",rec);
    await render()
  }catch(e){
    toast(e.message||"Could not save demo checkout.");
    checkoutScreen("confirm")
  }finally{
    checkoutBusy=false;
    checkoutDialog.querySelectorAll("button").forEach(b=>b.disabled=false)
  }
}
