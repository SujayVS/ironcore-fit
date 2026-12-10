"use strict";
// Staff check-in, member pass and visit history.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function attendance(){
  const [a,p]=await Promise.all([list("attendance",q=>q.order("visit_on",{
    ascending:false
  })),profiles()]);
  const isAdmin=profile.role==="admin",checked=a.some(x=>x.visit_on===dayKey()&&x.member_id===profile.id);
  let control=isAdmin?'<div class="demo-warning">DEMO SCANNER · MANUAL STAFF VERIFICATION</div><p class="muted">Select a member after verifying their identity. This mock scan records a real attendance entry in the project database; it does not use a camera.</p>'+form("attendance",select("Member to check in","member_id",memberOptions(p)),"Simulate scan & record visit")+'<p class="muted">One recorded visit per member per database day.</p>':'<div class="demo-warning">MEMBER PASS · DEMONSTRATION ONLY</div><div class="member-pass"><div class="eyebrow">IRONCORE FIT</div><h3>'+esc(profile.name)+'</h3>'+demoCode()+'<p class="muted">Decorative code. Show this screen to the administrator, who must manually verify and record your visit.</p>'+tag(checked?"Checked in today":"No visit recorded today")+'</div>'+btn("Refresh attendance","refresh","","ghost small");
  return heading("Attendance","Staff-verified check-ins and your recorded visits.")+grid(card(isAdmin?"Gym check-in history":"Your visit history",rows(a,x=>row((isAdmin?esc(person(p,x.member_id))+" · ":"")+esc(date(x.visit_on)),tag("Checked in")))),card(isAdmin?"Mock check-in scanner":"Member pass",control))
}
