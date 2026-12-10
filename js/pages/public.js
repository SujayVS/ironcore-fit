"use strict";
// Public home page, feature section and plan cards.
// Loaded in order by index.html; shared lexical state is in core/state.js.

function siteHeader(){
  return '<header class="top">'+link(brand,"home")+'<nav>'+link("Home","home")+link("Memberships","plans")+link("The platform","features")+'</nav><div class="top-actions">'+(profile?link("Dashboard","dashboard","btn"):link("Sign in","login","btn ghost")+link("Join now","register","btn"))+'</div></header>'
}
function footer(){
  return '<footer class="footer">'+brand+'<span>Gym membership management · Academic project · Simulated checkout only · No live payments</span>'+link("Memberships","plans","textlink")+'</footer>'
}
function planCards(plans,inside=false,reward=null){
  if(!plans.length)return '<div class="notice">Membership prices are loading or unavailable. '+btn("Retry","refresh","","ghost small")+'</div>';
  return '<div class="grid">'+rows(plans.filter(x=>x.active),p=>'<article class="card plan '+(p.name==="Performance"?"featured":"")+'"><div class="plan-top"><span class="eyebrow">MEMBERSHIP</span>'+(p.name==="Performance"?'<span class="plan-chip">FEATURED</span>':"")+'</div><h2>'+esc(p.name)+'</h2><div class="price">'+money(p.price)+' <small>/ month</small></div>'+(inside?rewardPriceLine(p.price,reward):'')+'<p class="muted">'+esc(p.description)+'</p><ul><li>Gym membership management</li><li>Workout scheduling and attendance history</li><li>Member support portal</li></ul>'+(inside?btn("Select plan →","request-plan",p.id):link("Explore plan →",profile?"membership":"register","btn"))+'</article>')+'</div>'
}
function features(){
  return '<section class="wrap" id="platform"><div class="section"><div class="eyebrow">THE PLATFORM / 01</div><h2>Three roles.<br>One <span class="accent">connected gym.</span></h2><p>Everything has its own workspace, so the important things remain easy to find.</p></div><div class="grid">'+[["01","Members","Manage your membership, workout schedule, meal ideas and trainer appointments."],["02","Trainers","Organize assigned members, activities and private conversations."],["03","Administrators","Manage the membership catalogue, attendance, requests and feedback."]].map(x=>'<article class="card feature"><div class="num">'+x[0]+'</div><h2>'+x[1]+'</h2><p class="muted">'+x[2]+'</p></article>').join("")+'</div></section>'
}
function home(plans){
  return siteHeader()+'<main id="main"><section class="hero"><div class="hero-inner"><div class="eyebrow">GYM MANAGEMENT. REIMAGINED.</div><h1>TRAIN WITH<br>PURPOSE.<br><span class="accent">STAY CONSISTENT.</span></h1><p>One place to organize your gym membership, schedule activities, and stay connected with your trainer.</p><div class="actions">'+link("EXPLORE MEMBERSHIPS →","plans","btn")+link(profile?"OPEN DASHBOARD":"MEMBER SIGN IN",profile?"dashboard":"login","btn ghost")+'</div><div class="hero-meta"><span>01 / MEMBERSHIP</span><span>02 / TRAINING</span><span>03 / COMMUNITY</span></div></div><div class="hero-bottom"><span>IRONCORE FIT / EST. PROJECT 2026</span><span>TRAIN · PLAN · CONNECT</span></div></section><div class="band"><span>Memberships</span><span>Training sessions</span><span>Member support</span></div>'+features()+'<section class="wrap"><div class="section"><div class="eyebrow">MEMBERSHIP / 02</div><h2>Choose your <span class="accent">membership.</span></h2></div>'+planCards(plans)+'</section></main>'+footer()
}
