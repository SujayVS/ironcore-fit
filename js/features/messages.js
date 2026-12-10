"use strict";
// Private assigned-member and trainer conversations.
// Loaded in order by index.html; shared lexical state is in core/state.js.

let selectedPair="";
async function messages(){
  const [p,as]=await Promise.all([profiles(),assignments()]);
  const pairs=as.map(x=>[x.member_id+"|"+x.trainer_id,person(p,profile.role==="member"?x.trainer_id:x.member_id)]);
  if(!pairs.length)return heading("Messages","Private member–trainer conversations.")+card("No assigned conversation",'<p class="notice">Ask the administrator to assign a trainer first.</p>');
  if(!pairs.some(x=>x[0]===selectedPair))selectedPair=pairs[0][0];
  const [m,t]=selectedPair.split("|");
  const msgs=await list("messages",q=>q.eq("member_id",m).eq("trainer_id",t).order("created_at",{
    ascending:false
  }).limit(100));
  return heading("Messages","Only the assigned trainer and member can read this conversation.")+card("Conversation",'<label class="field">Conversation<select id="conversation">'+pairs.map(([v,n])=>'<option value="'+esc(v)+'" '+(v===selectedPair?"selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label>'+btn("Refresh messages","refresh","","ghost small")+rows(msgs.reverse(),x=>'<div class="bubble '+(x.sender_id===profile.id?"mine":"")+'"><small>'+esc(person(p,x.sender_id))+' · '+esc(time(x.created_at))+'</small>'+esc(x.body)+'</div>')+form("message",area("Message","body"),"Send message"))
}
