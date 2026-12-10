"use strict";
// Trainer appointment requests and confirmation.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function appointments(){
  const [a,p,as]=await Promise.all([list("appointments",q=>q.order("scheduled_at")),profiles(),assignments()]);
  const pairs=as.map(x=>[x.member_id+"|"+x.trainer_id,profile.role==="member"?person(p,x.trainer_id):person(p,x.member_id)]);
  return heading("Trainer sessions","Request and manage one-to-one appointments.")+grid(card("Your appointments",rows(a,x=>row("<strong>"+esc(x.topic)+"</strong><p class='muted'>"+esc(time(x.scheduled_at))+" · "+esc(person(p,profile.role==="member"?x.trainer_id:x.member_id))+"</p>",tag(x.status)+(profile.role==="trainer"&&x.status==="Requested"?" "+btn("Confirm","confirm",x.id,"small"):"")+(x.status!=="Cancelled"?" "+btn("Cancel","cancel",x.id,"ghost small"):"")))),card("Request a session",pairs.length?form("appointment",select(profile.role==="member"?"Trainer":"Member","pair",pairs)+field("Date and time","scheduled","datetime-local")+field("Topic","topic","text",'maxlength="200"'),"Request appointment"):'<p class="notice">Ask the gym administrator to assign a trainer first.</p>'))
}
