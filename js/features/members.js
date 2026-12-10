"use strict";
// Roster and trainer assignment screens.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function members(){
  const [p,a]=await Promise.all([profiles(),assignments()]);
  const body='<div class="table"><table><thead><tr><th>Name</th><th>Role</th><th>Assigned trainer</th></tr></thead><tbody>'+p.filter(x=>x.id!==profile.id).map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+tag(x.role)+'</td><td>'+esc(person(p,a.find(y=>y.member_id===x.id)?.trainer_id)||"—").replace(/^Member$/,"—")+'</td></tr>').join("")+'</tbody></table></div>';
  return heading(profile.role==="admin"?"Members & trainers":"Assigned members","View the people you are authorized to manage.")+grid(card("Roster",body),card(profile.role==="admin"?"Assign a trainer":"Member tools",profile.role==="admin"?form("assignment",select("Member","member_id",memberOptions(p))+select("Trainer","trainer_id",p.filter(x=>x.role==="trainer").map(x=>[x.id,x.name])),"Save assignment")+'<p class="muted">Trainer and admin roles must be provisioned securely in Supabase by the project owner.</p>':'<div class="stack">'+link("Workout plans","workouts","btn ghost")+link("Meal plans","meals","btn ghost")+'</div>'))
}
