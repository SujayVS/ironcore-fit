"use strict";
// Shared and individual workout and meal planning.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function sharedIdeas(kind){
  const items=await list("shared_plans",q=>q.eq("kind",kind).order("created_at",{
    ascending:false
  }).order("id",{
    ascending:false
  }));
  const isMeal=kind==="Meal",admin=profile.role==="admin";
  const entries=rows(items,x=>row((isMeal?'<div class="eyebrow">'+esc(x.slot)+'</div>':"")+'<strong>'+esc(x.title)+'</strong><p>'+esc(x.details)+'</p><p class="muted">Gym management · '+esc(date(x.created_at))+'</p>',admin?tag(x.active?"Active":"Archived")+" "+btn(x.active?"Archive":"Restore","shared-toggle",x.id+"|"+(!x.active),"ghost small"):tag("Shared")));
  return '<div class="stack" style="margin-bottom:22px">'+card(isMeal?"Shared meal ideas":"Shared workout ideas",entries+btn("Refresh","refresh","","ghost small"))+(admin?card("Publish to all members",form("shared-plan|"+kind,field("Title","title","text",'maxlength="160"')+(isMeal?select("Meal","slot",["Breakfast","Lunch","Snack","Dinner"].map(x=>[x,x])):"")+ '<label class="field">Details<textarea name="details" maxlength="500" required></textarea></label>',"Publish idea")+'<p class="muted">Published ideas are visible to all signed-in members and trainers. Archive to hide from them.</p>'):"")+'</div>'
}
async function workouts(){
  const shared=await sharedIdeas("Workout");
  if(profile.role==="admin")return heading("Shared workouts","Publish general activity ideas for members.")+shared;
  const [w,p]=await Promise.all([list("workouts",q=>q.order("scheduled_on")),profiles()]);
  return heading("Workout schedule","Organize activity and rest at a comfortable pace.")+shared+grid(card("Scheduled activities",rows(w,x=>row("<strong>"+esc(x.title)+"</strong><p class='muted'>"+esc(date(x.scheduled_on))+(profile.role==="trainer"?" · "+esc(person(p,x.member_id)):"")+"</p>",profile.role==="member"?btn(x.done?"Completed ✓":"Mark complete","workout",x.id+"|"+(!x.done),"ghost small"):tag(x.done?"Complete":"Scheduled")))),card("Schedule an activity",form("workout",(profile.role==="trainer"?select("Member","member_id",memberOptions(p)):"")+field("Activity","title","text",'maxlength="160"')+field("Date","scheduled_on","date"),"Save activity")+'<p class="muted">Include rest days and consult your trainer for suitable technique.</p>'))
}
async function meals(){
  const shared=await sharedIdeas("Meal");
  if(profile.role==="admin")return heading("Shared meal ideas","Publish flexible, balanced meal ideas for members.")+shared;
  const [m,p]=await Promise.all([list("meals",q=>q.order("id")),profiles()]);
  return heading("Meal planner","Save balanced meal ideas and food preferences.")+shared+grid(card("Meal ideas",rows(m,x=>row("<div class='eyebrow'>"+esc(x.slot)+"</div><strong>"+esc(x.title)+"</strong>"+(profile.role==="trainer"?"<p class='muted'>"+esc(person(p,x.member_id))+"</p>":""),btn("Remove","remove-meal",x.id,"ghost small")))),card("Add a meal idea",form("meal",(profile.role==="trainer"?select("Member","member_id",memberOptions(p)):"")+select("Meal","slot",["Breakfast","Lunch","Snack","Dinner"].map(x=>[x,x]))+field("Meal idea","title","text",'maxlength="200"'),"Save meal")+'<p class="muted">General meal organization, not a prescribed diet or calorie target.</p>'))
}
