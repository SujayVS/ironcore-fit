"use strict";
// Plan catalogue and announcements.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function catalogue(){
  const p=await plans();
  return heading("Plan catalogue","Manage published membership offerings.")+grid(card("Current plans",rows(p,x=>row("<strong>"+esc(x.name)+"</strong><p>"+money(x.price)+" / month</p>",btn(x.active?"Deactivate":"Activate","toggle-plan",x.id+"|"+(!x.active),"ghost small")+" "+btn("Edit","edit-plan",x.id,"ghost small")))),card("Add / edit plan",'<div id="plan-editor">'+form("plan",field("Plan name","name","text",'maxlength="60"')+field("Monthly price (₹)","price","number",'min="0" max="100000"')+field("Description","description","text",'maxlength="500"'),"Create plan")+'</div>'))
}
async function announcements(){
  const a=await list("announcements",q=>q.order("created_at",{
    ascending:false
  }));
  return heading("Announcements","Gym updates for authorized members and staff.")+grid(card("Gym notices",rows(a,x=>row("<p>"+esc(x.body)+"</p><p class='muted'>"+esc(date(x.created_at))+"</p>"))),card("Notice board",profile.role==="admin"?form("announcement",area("Announcement","body"),"Publish notice"):'<p class="muted">New gym announcements appear here.</p>'))
}
