"use strict";
// Complaints and feedback.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function support(){
  const [c,f]=await Promise.all([list("complaints",q=>q.order("created_at",{
    ascending:false
  })),list("feedback",q=>q.order("created_at",{
    ascending:false
  }))]);
  const complaints=card("Complaints",rows(c,x=>row("<strong>"+esc(x.subject)+"</strong><p>"+esc(x.body)+"</p><p class='muted'>"+esc(date(x.created_at))+"</p>",tag(x.status)+(profile.role==="admin"&&x.status==="Open"?" "+btn("Resolve","resolve",x.id,"small"):""))));
  if(profile.role==="admin")return heading("Support centre","Review submitted concerns and feedback.")+grid(complaints,card("Feedback",rows(f,x=>row("<strong>"+esc(x.rating)+" / 5</strong><p>"+esc(x.body)+"</p>"))));
  return heading("Feedback & support","Report issues or share suggestions with management.")+grid(card("Raise a complaint",form("complaint",field("Subject","subject","text",'maxlength="120"')+area("Describe your concern","body"),"Submit complaint")),card("Share feedback",form("feedback",select("Rating","rating",[5,4,3,2,1].map(n=>[n,n+" / 5"]))+area("Feedback","body"),"Submit feedback")))+'<div style="margin-top:18px">'+complaints+'</div>'
}
