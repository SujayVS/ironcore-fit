"use strict";
// Membership request history and approval screens.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function membership(){
  const [m,p,people]=await Promise.all([list("memberships",q=>q.order("created_at",{
    ascending:false
  })),plans(),profiles()]);
  if(profile.role==="admin")return heading("Membership requests","Review simulated checkout references and approve or decline membership requests. No actual payment is collected.")+card("Requests",rows(m,x=>row("<strong>"+esc(person(people,x.member_id))+" · "+esc(planName(p,x.plan_id))+"</strong><p class='muted'>"+esc(date(x.created_at))+(x.expires_on?" · Expires "+esc(date(x.expires_on)):"")+"</p>"+paymentLine(x),tag(x.status)+(x.status==="Pending"?" "+btn("Approve 30 days","approve",x.id,"small")+" "+btn("Decline","decline",x.id,"ghost small"):""))));
  const reward=await renewalReward();return heading("My membership","Choose a plan and complete the simulated checkout. Your request remains pending until admin approval.")+rewardPanel(reward)+card("Membership history",rows(m,x=>row("<strong>"+esc(planName(p,x.plan_id))+"</strong><p class='muted'>"+(x.expires_on?"Expires "+esc(date(x.expires_on)):"Requested "+esc(date(x.created_at)))+"</p>"+paymentLine(x),tag(x.status))))+'<div style="height:22px"></div>'+planCards(p,true,reward)
}
