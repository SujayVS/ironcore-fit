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
// Professional progress workspace: calendar-month filters, descriptive analytics and goal history.
let progressMonthOffset=0,progressSelectedMember="",progressOwner="";
function progressPeriod(offset=0){
  const now=dayKey(),d=new Date(now+"T12:00:00Z");
  const first=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset,1));
  const last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0));
  const key=x=>x.toISOString().slice(0,10);
  return {start:key(first),end:key(last)<now?key(last):now,last:key(last),days:last.getUTCDate(),weekday:first.getUTCDay(),label:first.toLocaleDateString("en-IN",{month:"long",year:"numeric",timeZone:"UTC"}),now};
}
function progressInPeriod(rows,key,period){
  return rows.filter(x=>typeof x[key]==="string"&&x[key]>=period.start&&x[key]<=period.end);
}
function progressMonthControl(period){
  return '<div class="pt-period"><button type="button" class="pt-nav" data-action="progress-prev" data-id="" aria-label="Previous month">‹</button><strong>'+esc(period.label)+'</strong><button type="button" class="pt-nav" data-action="progress-next" data-id="" aria-label="Next month" '+(progressMonthOffset>=0?"disabled":"")+'>›</button></div>';
}
function progressIcon(kind){
  const paths={calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2M13 14h2M7 18h2"/>',activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l9-9"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C5 8 5 2 9 3c2 0 3 5 3 5s1-5 3-5c4-1 4 5-3 5"/>',check:'<path d="m5 12 4 4L19 6"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'};
  return '<svg class="pt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[kind]||paths.activity)+'</svg>';
}
function progressMetric(label,value,detail,icon){
  return '<article class="pt-metric"><div class="pt-metric-label">'+progressIcon(icon)+'<span>'+esc(label)+'</span></div><strong>'+esc(value)+'</strong><small>'+esc(detail)+'</small></article>';
}
function progressCard(title,subtitle,content,icon="activity"){
  return '<section class="card pt-card"><header class="pt-card-head">'+progressIcon(icon)+'<div><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div></header>'+content+'</section>';
}
function progressChart(w,a,period,trainer=false){
  const weeks=Math.ceil(period.days/7);
  const data=Array.from({length:weeks},(_,i)=>{
    const from=i*7+1,to=Math.min((i+1)*7,period.days);
    const inWeek=x=>Number(x.slice(8))>=from&&Number(x.slice(8))<=to;
    return {label:from+"–"+to,visits:a.filter(x=>inWeek(x.visit_on)).length,completed:w.filter(x=>x.done&&inWeek(x.scheduled_on)).length,scheduled:w.filter(x=>inWeek(x.scheduled_on)).length};
  });
  const max=Math.max(1,...data.flatMap(x=>trainer?[x.scheduled,x.completed]:[x.visits,x.completed]));
  const description=data.map(x=>x.label+": "+(trainer?x.scheduled+" scheduled":x.visits+" check-ins")+", "+x.completed+" completed").join("; ");
  return '<div class="pt-chart" role="img" aria-label="'+esc(description)+'"><div class="pt-chart-axis"><span>'+max+'</span><span>'+Math.round(max/2)+'</span><span>0</span></div><div class="pt-chart-main"><div class="pt-chart-bars">'+data.map(x=>'<div class="pt-bar-group"><div class="pt-bar-slot"><i style="height:'+Math.round((trainer?x.scheduled:x.visits)/max*100)+'%"><b>'+String(trainer?x.scheduled:x.visits)+'</b></i></div><div class="pt-bar-slot green"><i style="height:'+Math.round(x.completed/max*100)+'%"><b>'+x.completed+'</b></i></div></div>').join("")+'</div><div class="pt-chart-labels">'+data.map(x=>'<span>'+x.label+'</span>').join("")+'</div></div></div><div class="pt-legend"><span><i class="pt-swatch orange"></i>'+ (trainer?"Scheduled activities":"Recorded check-ins")+'</span><span><i class="pt-swatch green"></i>Completed activities</span></div><p class="pt-footnote">Grouped by calendar dates, not a participation target.</p>';
}
function progressCalendar(a,w,period,trainer=false){
  const visited=new Set(a.map(x=>x.visit_on)),done=new Set(w.filter(x=>x.done).map(x=>x.scheduled_on));
  let cells=Array.from({length:period.weekday},()=>'<span class="pt-day blank" aria-hidden="true"></span>').join("");
  for(let i=1;i<=period.days;i++){
    const key=period.start.slice(0,8)+String(i).padStart(2,"0"),future=key>period.now,v=visited.has(key),c=done.has(key);
    const cls=future?"future":v&&c?"both":v?"visit":c?"activity":"neutral";
    const desc=future?"future date":(v&&c?"recorded check-in and completed activity":v?"recorded check-in":c?"completed activity":"no record");
    cells+='<span class="pt-day '+cls+(key===period.now?" today":"")+'" title="'+esc(key+" · "+desc)+'" aria-label="'+esc(key+" · "+desc)+'">'+i+'</span>';
  }
  return '<div class="pt-calendar">'+["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(x=>'<span class="pt-weekday">'+x+'</span>').join("")+cells+'</div><div class="pt-legend">'+(trainer?"":'<span><i class="pt-swatch orange"></i>Check-in</span>')+'<span><i class="pt-swatch green"></i>Completed activity</span>'+(trainer?"":'<span><i class="pt-swatch both"></i>Both</span>')+'</div><p class="pt-footnote">Unmarked dates have no recorded activity; rest days are normal.</p>';
}
function progressCompletion(w){
  const n=w.filter(x=>x.done).length,pct=w.length?Math.round(n/w.length*100):0;
  return '<div class="pt-completion"><div class="pt-ring" style="--pct:'+pct+'%"><div><strong>'+ (w.length?pct+"%":"—")+'</strong><small>recorded</small></div></div><div><strong>'+n+' of '+w.length+'</strong><p class="muted">Scheduled activities marked complete in this period.</p>'+link("View activity schedule","workouts","textlink")+'</div></div>';
}
function progressTimeline(w,a,period){
  const data=[...a.map(x=>({day:x.visit_on,title:"Gym check-in recorded",detail:"Staff verified",icon:"calendar"})),...w.map(x=>({day:x.scheduled_on,title:x.title,detail:x.done?"Completed activity · scheduled date":"Scheduled activity",icon:"activity"}))].sort((x,y)=>y.day.localeCompare(x.day)).slice(0,10);
  return data.length?'<div class="pt-timeline">'+data.map(x=>'<div class="pt-timeline-item"><span class="pt-timeline-icon">'+progressIcon(x.icon)+'</span><div><strong>'+esc(x.title)+'</strong><small>'+esc(x.detail)+'</small></div><time datetime="'+esc(x.day)+'">'+esc(date(x.day))+'</time></div>').join("")+'</div>':'<div class="pt-empty">No recorded activity in '+esc(period.label)+'. Your history will appear here when records are available.</div>';
}
function progressGoals(g){
  const done=g.filter(x=>x.completed).length;
  return '<div class="pt-goal-summary"><strong>'+done+' / '+g.length+'</strong><span class="muted">Goals completed · all time</span></div><div class="progress"><i style="width:'+(g.length?Math.round(done/g.length*100):0)+'%"></i></div><div class="pt-goals">'+(g.length?g.map(x=>'<div class="pt-goal"><span class="pt-goal-mark '+(x.completed?"done":"")+'">'+(x.completed?progressIcon("check"):"")+'</span><div class="pt-goal-content"><strong>'+esc(x.title)+'</strong>'+(x.note?'<p>'+esc(x.note)+'</p>':"")+'<small>'+esc(date(x.created_at))+'</small></div><div class="pt-goal-actions">'+btn(x.completed?"Reopen":"Complete","goal-toggle",x.id+"|"+(!x.completed),"ghost small")+btn("Remove","goal-delete",x.id,"ghost small")+'</div></div>').join(""):'<div class="pt-empty">No goals saved yet. You can add a learning, recovery or wellbeing goal if you wish.</div>')+'</div><details class="pt-add-goal"><summary>+ Add personal goal</summary>'+form("goal",field("Goal","title","text",'maxlength="160" placeholder="e.g. Learn equipment safety"')+'<label class="field">Private note (optional)<textarea name="note" maxlength="500"></textarea></label>',"Save goal")+'</details><p class="pt-footnote">Private goals are visible only to you.</p>';
}
async function progressTracker(){
  const role=profile.role;
  if(role!=="member"&&role!=="trainer")throw Error("Progress access is not available for this role.");
  if(progressOwner!==profile.id){progressOwner=profile.id;progressMonthOffset=0;progressSelectedMember=""}
  const period=progressPeriod(progressMonthOffset);
  if(role==="trainer"){
    const [people,workouts,pairs]=await Promise.all([profiles(),list("workouts",q=>q.order("scheduled_on",{ascending:false})),assignments()]);
    const permitted=new Set(pairs.filter(x=>x.trainer_id===profile.id).map(x=>x.member_id));
    const members=people.filter(x=>x.role==="member"&&permitted.has(x.id));
    if(!members.length)return heading("Member progress","Assigned member activity records.")+progressCard("No assigned members","Your administrator manages trainer allocation.",'<div class="pt-empty">Member progress will appear after a trainer assignment is saved.</div>',"person");
    if(!members.some(x=>x.id===progressSelectedMember))progressSelectedMember=members[0].id;
    const member=members.find(x=>x.id===progressSelectedMember);
    const w=progressInPeriod(workouts.filter(x=>x.member_id===member.id),"scheduled_on",period);
    const selector='<label class="pt-member-picker">Assigned member<select id="progress-member">'+members.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===member.id?"selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label>';
    return '<div class="pt-page"><div class="pt-page-head"><div><div class="eyebrow">IRONCORE / TRAINER ANALYTICS</div><h1>Member progress</h1><p>Review individual activity records for your assigned members.</p></div>'+progressMonthControl(period)+'</div><section class="pt-profile"><div class="pt-avatar">'+esc(member.name.trim().charAt(0).toUpperCase()||"M")+'</div><div><div class="eyebrow">ASSIGNED MEMBER</div><h2>'+esc(member.name)+'</h2><p>Activity records · '+esc(period.label)+'</p></div>'+selector+'</section><div class="pt-metrics three">'+progressMetric("Scheduled",w.length,"Activities in selected period","calendar")+progressMetric("Completed",w.filter(x=>x.done).length,"Marked complete by member","check")+progressMetric("Completion",w.length?Math.round(w.filter(x=>x.done).length/w.length*100)+"%":"—","Of recorded scheduled activities","activity")+'</div><div class="pt-layout"><div class="pt-stack">'+progressCard("Activity trends","Scheduled and completed activity records",progressChart(w,[],period,true))+progressCard("Recent activity","Selected member · selected month",progressTimeline(w,[],period))+'</div><div class="pt-stack">'+progressCard("Activity calendar",period.label,progressCalendar([],w,period,true),"calendar")+progressCard("Activity completion","Descriptive summary",progressCompletion(w),"goal")+'</div></div><p class="pt-footnote">Attendance, membership rewards and private goals are not shared with trainers.</p></div>';
  }
  const [workouts,attendanceRows,g,reward,m,p,people,pairs]=await Promise.all([list("workouts",q=>q.order("scheduled_on",{ascending:false})),list("attendance",q=>q.order("visit_on",{ascending:false})),list("member_goals",q=>q.order("created_at",{ascending:false})),renewalReward(),list("memberships",q=>q.order("created_at",{ascending:false})),plans(),profiles(),assignments()]);
  const w=progressInPeriod(workouts,"scheduled_on",period),a=progressInPeriod(attendanceRows,"visit_on",period),completed=w.filter(x=>x.done).length;
  const active=activeMembership(m),assigned=pairs.find(x=>x.member_id===profile.id),trainer=assigned?people.find(x=>x.id===assigned.trainer_id):null;
  return '<div class="pt-page"><div class="pt-page-head"><div><div class="eyebrow">IRONCORE / PERSONAL ANALYTICS</div><h1>My progress</h1><p>Your gym records, activity history and private goals in one workspace.</p></div>'+progressMonthControl(period)+'</div><section class="pt-profile"><div class="pt-avatar">'+esc(profile.name.trim().charAt(0).toUpperCase()||"M")+'</div><div class="pt-profile-info"><div class="eyebrow">MEMBER PROFILE</div><h2>'+esc(profile.name)+'</h2><p>'+ (active?esc(planName(p,active.plan_id))+" · expires "+esc(date(active.expires_on)):"No active membership")+'</p></div><div class="pt-profile-trainer">'+progressIcon("person")+'<div><small>Assigned trainer</small><strong>'+esc(trainer?.name||"Not assigned")+'</strong></div></div>'+link("Membership","membership","btn ghost small")+'</section><div class="pt-metrics">'+progressMetric("Recorded check-ins",a.length,period.label,"calendar")+progressMetric("Activities completed",completed,"Of "+w.length+" scheduled","activity")+progressMetric("Personal goals",g.filter(x=>x.completed).length+" / "+g.length,"All-time personal records","goal")+progressMetric("Renewal reward",reward?rewardPercent(reward)?"10% available":"Not unlocked":"Unavailable","Current eligibility · not historical","gift")+'</div>'+rewardPanel(reward)+'<div class="pt-layout"><div class="pt-stack">'+progressCard("Participation overview","Check-ins and completed scheduled activities",progressChart(w,a,period))+progressCard("Private goals","Personal notes and optional milestones",progressGoals(g),"goal")+progressCard("Recent activity","Recorded and scheduled events in this month",progressTimeline(w,a,period))+'</div><div class="pt-stack">'+progressCard("Attendance calendar",period.label,progressCalendar(a,w,period),"calendar")+progressCard("Activity completion","Selected calendar month",progressCompletion(w),"activity")+progressCard("Trainer connection",trainer?"Your assigned trainer":"No trainer assigned",trainer?'<p class="muted">Review your activity plan or ask questions in your private conversation.</p><div class="pt-links">'+link("Message trainer","messages","btn ghost small")+link("Book a session","appointments","btn ghost small")+'</div>':'<p class="muted">Ask your gym administrator to assign a trainer.</p>',"person")+'</div></div></div>';
}
// Month and roster controls are isolated from database mutation handlers.
document.addEventListener("click",e=>{
  const b=e.target.closest('[data-action="progress-prev"],[data-action="progress-next"]');
  if(!b||current()!=="progress"||working)return;
  e.stopImmediatePropagation();
  progressMonthOffset=Math.max(-120,Math.min(0,progressMonthOffset+(b.dataset.action==="progress-prev"?-1:1)));
  render();
},true);
document.addEventListener("change",e=>{
  if(e.target.id!=="progress-member"||current()!=="progress"||profile?.role!=="trainer")return;
  progressSelectedMember=e.target.value;render();
});
// Refresh the loyalty panel while a signed-in member is viewing the overview.
function startRewardRefresh(){
  setInterval(()=>{if(profile?.role==="member"&&current()==="dashboard"&&!document.hidden&&!working)render()},30000);
}
