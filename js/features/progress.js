"use strict";
// Member progress and attendance-based renewal loyalty.
async function renewalReward(){
  if(profile?.role!=="member")return null;
  try{return must(await deadline(db.rpc("renewal_reward"),8000))}
  catch(e){return null}
}
function rewardPercent(reward){return reward?.discount_pct===10?10:0}
function rewardPrice(price,reward){return Math.round(Number(price)*(100-rewardPercent(reward))/100)}
function rewardPriceLine(price,reward){
  const pct=rewardPercent(reward);
  return pct?'<p class="reward-price"><s>'+money(price)+'</s> <strong>'+money(rewardPrice(price,reward))+'</strong> <span class="tag good">10% renewal reward</span></p>':"";
}
function rewardPanel(reward){
  if(!reward)return card("Renewal rewards",'<p class="muted">Reward information is temporarily unavailable.</p>'+btn("Refresh","refresh","","ghost small"));
  const visits=Math.min(12,Math.max(0,Number(reward.visits)||0)),pct=rewardPercent(reward);
  const title=pct?"You’ve unlocked 10% off":reward.current_used?"This month’s reward is reserved or redeemed":"Monthly participation reward";
  const note=pct?"Available on your next simulated renewal.":!reward.has_approved?"Available for returning members after an approved membership.":reward.current_used?"A declined request releases the reward.":"12 distinct staff-verified check-ins in a calendar month qualify for a renewal reward.";
  return '<section class="card reward-card"><div class="reward-header"><div><div class="eyebrow">IRONCORE / LOYALTY</div><h2>'+esc(title)+'</h2></div><span class="reward-emblem">10%</span></div><p>'+esc(note)+'</p><div class="reward-meter-label"><span>This month’s recorded check-ins</span><strong>'+visits+' / 12</strong></div><div class="progress" role="progressbar" aria-label="Monthly check-ins recorded" aria-valuemin="0" aria-valuemax="12" aria-valuenow="'+visits+'"><i style="width:'+Math.round(visits/12*100)+'%"></i></div><p class="muted">No consecutive-day streak required. One check-in per day; visits may include orientation or a staff check-in without exercise. Rest is always welcome. Unused rewards carry into the following month.</p>'+(pct?'<p class="muted">Eligible period: '+esc(date(reward.reward_month))+' (calendar month). One discounted renewal per earned month.</p>':"")+'<div class="actions">'+link("View renewal options","membership","btn ghost small")+btn("Refresh","refresh","","ghost small")+'</div></section>';
}
function activitySummary(w){
  const completed=w.filter(x=>x.done).length;
  return '<div class="stat-value">'+completed+' / '+w.length+'</div><p class="muted">Completed of scheduled activities in the selected month</p><div class="progress"><i style="width:'+(w.length?Math.round(completed/w.length*100):0)+'%"></i></div>';
}
function progressHistory(w,a){
  const now=dayKey(),start=now.slice(0,7)+"-01";
  const buckets=Array.from({length:5},(_,i)=>({label:"Week "+(i+1),from:i*7+1,to:Math.min((i+1)*7,31)}));
  const currentW=w.filter(x=>x.scheduled_on>=start&&x.scheduled_on<=now);
  const currentA=a.filter(x=>x.visit_on>=start&&x.visit_on<=now);
  const data=buckets.map(b=>({label:b.label,visits:currentA.filter(x=>{const d=Number(x.visit_on.slice(8));return d>=b.from&&d<=b.to}).length,activities:currentW.filter(x=>x.done&&Number(x.scheduled_on.slice(8))>=b.from&&Number(x.scheduled_on.slice(8))<=b.to).length}));
  const max=Math.max(1,...data.flatMap(x=>[x.visits,x.activities]));
  return '<div class="progress-history" role="img" aria-label="'+esc(data.map(x=>x.label+": "+x.visits+" check-ins, "+x.activities+" completed scheduled activities").join("; "))+'">'+data.map(x=>'<div class="progress-week"><div class="progress-columns"><div class="progress-column"><span>'+x.visits+'</span><i style="height:'+Math.round(x.visits/max*100)+'%"></i></div><div class="progress-column activities"><span>'+x.activities+'</span><i style="height:'+Math.round(x.activities/max*100)+'%"></i></div></div><span>'+esc(x.label)+'</span></div>').join("")+'</div><p class="muted"><span class="legend-visit">●</span> Staff-recorded check-ins &nbsp; <span class="legend-activity">●</span> Completed activities (by scheduled date). Descriptive history, not a target.</p>';
}
async function progressTracker(){
  if(profile.role==="trainer"){
    const [p,w]=await Promise.all([profiles(),list("workouts",q=>q.order("scheduled_on",{ascending:false}))]);
    return heading("Member progress","Review completed activities for your assigned members.")+card("Assigned member activity summaries",rows(p.filter(x=>x.role==="member"),x=>row("<strong>"+esc(x.name)+"</strong><p class='muted'>"+w.filter(y=>y.member_id===x.id&&y.done).length+" completed / "+w.filter(y=>y.member_id===x.id).length+" scheduled activities</p>",link("Workout plans","workouts","textlink"))))+'<p class="muted">Private member goals and attendance are not shared with trainers.</p>';
  }
  const [w,a,g,reward]=await Promise.all([list("workouts",q=>q.order("scheduled_on",{ascending:false})),list("attendance",q=>q.order("visit_on",{ascending:false})),list("member_goals",q=>q.order("created_at",{ascending:false})),renewalReward()]);
  const start=dayKey().slice(0,7)+"-01",end=dayKey(),monthW=w.filter(x=>x.scheduled_on>=start&&x.scheduled_on<=end);
  const goalRows=rows(g,x=>row("<strong>"+esc(x.title)+"</strong>"+(x.note?"<p class='muted'>"+esc(x.note)+"</p>":"")+'<p class="muted">'+esc(date(x.created_at))+'</p>',btn(x.completed?"Reopen":"Mark complete","goal-toggle",x.id+"|"+(!x.completed),"ghost small")+" "+btn("Remove","goal-delete",x.id,"ghost small")));
  return heading("My progress","Review your recorded participation, completed activities and personal goals.")+'<div class="grid stats">'+stat("Recorded check-ins",a.filter(x=>x.visit_on>=start&&x.visit_on<=end).length,"This calendar month")+stat("Completed activities",monthW.filter(x=>x.done).length,"Scheduled this month")+stat("Personal goals",g.filter(x=>x.completed).length+" / "+g.length,"Completed / saved")+'</div>'+grid(card("Monthly activity overview",progressHistory(w,a)),card("Scheduled activity summary",activitySummary(monthW)+link("Open workout schedule","workouts","textlink")))+grid(card("Private personal goals",goalRows),card("Add a personal goal",form("goal",field("Goal","title","text",'maxlength="160" placeholder="e.g. Learn how to use the gym safely"')+'<label class="field">Optional note<textarea name="note" maxlength="500" placeholder="What would help you feel comfortable?"></textarea></label>',"Save goal")+'<p class="muted">Choose goals that suit your needs, including learning, rest and wellbeing. Goals are visible only to you.</p>'))+rewardPanel(reward)+card("Recent activity history",rows(w.slice(0,8),x=>row(esc(x.title)+"<p class='muted'>"+esc(date(x.scheduled_on))+"</p>",tag(x.done?"Complete":"Scheduled"))));
}
// Refresh the loyalty panel while a signed-in member is viewing the overview.
function startRewardRefresh(){
  setInterval(()=>{if(profile?.role==="member"&&current()==="dashboard"&&!document.hidden&&!working)render()},30000);
}
