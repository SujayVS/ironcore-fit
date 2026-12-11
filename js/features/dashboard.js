"use strict";
// Member and trainer dashboard; admin analytics and expiry alerts.
// Loaded in order by index.html; shared lexical state is in core/state.js.

function expiryNotice(ms){
  const x=activeMembership(ms);
  if(!x)return "";
  const until=dayKey(7);
  return x.expires_on<=until?'<div class="notice">Your membership expires on '+esc(date(x.expires_on))+'. '+link("Review membership","membership","textlink")+'</div>':""
}function activeMembership(ms){
  return ms.find(m=>m.status==="Approved"&&m.expires_on&&m.expires_on>=today())
}
function progress(w){
  const done=w.filter(x=>x.done).length;
  return '<div class="stat-value">'+done+' / '+w.length+'</div><p class="muted">Completed scheduled activities</p><div class="progress"><i style="width:'+(w.length?Math.round(100*done/w.length):0)+'%"></i></div>'+link("View workout schedule","workouts","textlink")
}
function dayKey(offset=0){
  const d=new Date();
  d.setUTCDate(d.getUTCDate()+offset);
  return d.toISOString().slice(0,10)
}
function visitChart(visits){
  const days=Array.from({
    length:7
  },(_,i)=>{
    const key=dayKey(i-6);
    return {
      key,label:new Date(key+"T12:00:00Z").toLocaleDateString("en-IN",{
        weekday:"short",timeZone:"UTC"
      }),count:visits.filter(v=>v.visit_on===key).length
    }
  });
  const max=Math.max(1,...days.map(d=>d.count));
  return '<div class="chart-bars" role="img" aria-label="'+esc(days.map(d=>d.label+": "+d.count+" visits").join(", "))+'">'+days.map(d=>'<div class="chart-col"><strong>'+d.count+'</strong><div class="chart-track"><div class="chart-fill" style="height:'+Math.round(d.count/max*100)+'%"></div></div><span>'+esc(d.label)+'</span></div>').join("")+'</div><p class="muted">Recorded visits over the last 7 days (database calendar dates).</p>'
}
function statusChart(m){
  const items=[["Approved","green"],["Pending","orange"],["Declined","gray"]].map(([label,color])=>({
    label,color,count:m.filter(x=>x.status===label).length
  }));
  return '<div class="distribution">'+items.map(x=>'<div class="distribution-row"><div><span>'+x.label+'</span><strong>'+x.count+'</strong></div><div class="distribution-track"><i class="'+x.color+'" style="width:'+(m.length?Math.round(x.count/m.length*100):0)+'%"></i></div></div>').join("")+'</div><p class="muted">Membership request status across loaded records.</p>'
}
async function adminDashboard(notes){
  const [people,m,c,a,p]=await Promise.all([profiles(),list("memberships"),list("complaints"),list("attendance"),plans()]);
  const active=m.filter(x=>x.status==="Approved"&&x.expires_on>=today());
  const memberCount=people.filter(x=>x.role==="member").length,pending=m.filter(x=>x.status==="Pending"),checkouts=m.filter(x=>x.demo_payment_ref),todayVisits=a.filter(x=>x.visit_on===dayKey()).length;
  const expiring=active.filter(x=>x.expires_on<=dayKey(7)).sort((x,y)=>x.expires_on.localeCompare(y.expires_on));
  const total=checkouts.reduce((sum,x)=>sum+Number(x.demo_amount||0),0);
  return '<div class="welcome"><div><div class="eyebrow">MANAGEMENT / LIVE DATA</div><h1>Command <span class="accent">center.</span></h1><p>Memberships, visits, support and simulated checkout activity.</p></div>'+btn("Refresh analytics","refresh","","ghost small")+'</div><div class="overview-banner analytics-banner"><div><div class="eyebrow">IRONCORE FIT / ADMIN</div><h2>KNOW YOUR GYM.</h2><p class="muted">Actual database records. No invented statistics.</p></div>'+visualBanner()+'</div><div class="grid stats analytics-stats">'+stat("Registered members",memberCount,"Member accounts")+stat("Active memberships",new Set(active.map(x=>x.member_id)).size,"Unique members with valid plans")+stat("Today's visits",todayVisits,"Staff-recorded check-ins")+stat("Pending approvals",pending.length,"Membership queue")+stat("Open complaints",c.filter(x=>x.status==="Open").length,"Support queue")+stat("Simulated checkout value",money(total),checkouts.length+" demo requests · NOT revenue")+'</div>'+grid(card("7-day attendance",visitChart(a)),card("Membership distribution",statusChart(m)))+'<div class="grid two analytics-lower">'+card("Expiring within 7 days",rows(expiring,x=>row("<strong>"+esc(person(people,x.member_id))+" · "+esc(planName(p,x.plan_id))+"</strong><p class='muted'>Expires "+esc(date(x.expires_on))+"</p>",tag("Expiring")))+link("Manage memberships","membership","textlink"))+card("Operations",'<div class="stack">'+link("Review membership requests","membership","btn ghost")+link("Record attendance","attendance","btn ghost")+link("Publish a gym notice","announcements","btn ghost")+'</div>')+'</div>'+(notes.length?'<div class="analytics-lower">'+card("Latest announcement",'<p>'+esc(notes[0].body)+'</p>')+'</div>':"")+'<p class="muted analytics-foot">Analytics summarize records returned by the database; no real payment processing is enabled.</p>'
}
async function dashboard(){
  let cards="",lower="",role=profile.role;
  const notes=await list("announcements",q=>q.order("created_at",{
    ascending:false
  }).limit(1));
  if(role==="admin")return adminDashboard(notes);
  if(role==="member"){
    const [m,p,w,a]=await Promise.all([list("memberships",q=>q.order("created_at",{
      ascending:false
    })),plans(),list("workouts"),list("appointments",q=>q.gte("scheduled_at",new Date().toISOString()).order("scheduled_at"))]);
    const active=activeMembership(m);
    const next=a.find(x=>x.status==="Confirmed");
    cards=stat("Membership",active?"Active":m.some(x=>x.status==="Pending")?"Pending":"No plan",active?planName(p,active.plan_id):"View plans")+stat("Activities",w.filter(x=>x.done).length+" / "+w.length,"Completed / scheduled")+stat("Next session",next?date(next.scheduled_at):"None",next?time(next.scheduled_at):"Book a trainer");
    lower=rewardPanel(await renewalReward())+expiryNotice(m)+grid(card("Workout activity",progress(w)),card("Coming up",rows(a.filter(x=>x.status!=="Cancelled").slice(0,3),x=>row("<strong>"+esc(x.topic)+"</strong><p class='muted'>"+esc(time(x.scheduled_at))+"</p>",tag(x.status)))+link("Open appointments","appointments","textlink")))
  }else if(role==="trainer"){
    const [a,w,ap]=await Promise.all([assignments(),list("workouts"),list("appointments",q=>q.gte("scheduled_at",new Date().toISOString()).order("scheduled_at"))]);
    cards=stat("Assigned members",a.length,"Your roster")+stat("Requests",ap.filter(x=>x.status==="Requested").length,"Awaiting confirmation")+stat("Activities",w.filter(x=>x.done).length,"Completed by members");
    lower=grid(card("Upcoming sessions",rows(ap.filter(x=>x.status!=="Cancelled").slice(0,3),x=>row(esc(x.topic)+"<p class='muted'>"+esc(time(x.scheduled_at))+"</p>",tag(x.status)))+link("Manage appointments","appointments","textlink")),card("Quick actions",'<div class="stack">'+link("Assign activities","workouts","btn ghost")+link("View members","members","btn ghost")+link("Open messages","messages","btn ghost")+'</div>'))
  }else{
    const [p,m,c,a]=await Promise.all([profiles(),list("memberships"),list("complaints"),list("attendance")]);
    cards=stat("Members",p.filter(x=>x.role==="member").length,"Registered accounts")+stat("Pending requests",m.filter(x=>x.status==="Pending").length,"Membership approvals")+stat("Open complaints",c.filter(x=>x.status==="Open").length,"Support queue");
    lower=grid(card("Gym operations",row("Active memberships",String(m.filter(x=>x.status==="Approved"&&x.expires_on>=today()).length))+row("Trainer accounts",String(p.filter(x=>x.role==="trainer").length))+row("Recorded visits",String(a.length))),card("Quick actions",'<div class="stack">'+link("Review requests","membership","btn ghost")+link("Manage trainers","members","btn ghost")+link("Resolve complaints","support","btn ghost")+'</div>'))
  }return '<div class="welcome"><div><div class="eyebrow">YOUR OVERVIEW</div><h1>Welcome, <span class="accent">'+esc(profile.name.split(" ")[0])+'.</span></h1><p>A clear view of what matters today.</p></div></div><div class="overview-banner"><div><div class="eyebrow">IRONCORE FIT</div><h2>TRAIN. PLAN. CONNECT.</h2><p class="muted">Your gym, organized.</p></div>'+visualBanner()+'</div><div class="grid stats">'+cards+'</div>'+lower+(notes.length?'<div style="margin-top:18px">'+card("Latest announcement",'<p>'+esc(notes[0].body)+'</p>')+'</div>':"")
}
