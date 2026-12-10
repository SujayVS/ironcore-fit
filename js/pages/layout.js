"use strict";
// Role-specific navigation and shared workspace layout.
// Loaded in order by index.html; shared lexical state is in core/state.js.

const menus={
  member:[["dashboard","Overview","◫"],["membership","Membership","▣"],["progress","My progress","◈"],["workouts","Workout schedule","▰"],["meals","Meal planner","◉"],["appointments","Trainer sessions","▦"],["messages","Messages","◌"],["attendance","Attendance","✓"],["support","Feedback & support","☆"],["announcements","Announcements","◇"]],trainer:[["dashboard","Overview","◫"],["members","Assigned members","♙"],["progress","Member progress","◈"],["workouts","Workout plans","▰"],["meals","Meal plans","◉"],["appointments","Appointments","▦"],["messages","Messages","◌"],["announcements","Announcements","◇"]],admin:[["dashboard","Overview","◫"],["workouts","Shared workouts","▰"],["meals","Shared meal ideas","◉"],["members","Members & trainers","♙"],["membership","Membership requests","▣"],["plans","Plan catalogue","▤"],["attendance","Attendance","✓"],["support","Complaints & feedback","☆"],["announcements","Announcements","◇"]]
};
function shell(route,body){
  const role=profile.role;
  return '<div class="shell"><aside class="sidebar">'+link(brand,"home")+'<div class="role-label">'+esc(role)+' PORTAL</div>'+menus[role].map(([id,label,icon])=>'<a class="item '+(id===route?"active":"")+'" href="#'+id+'"><span class="icon" aria-hidden="true">'+icon+'</span>'+label+'</a>').join("")+'<div class="bottom">'+link("Public website","home","item")+btn("Sign out","logout","","ghost small")+'</div></aside><main class="workspace" id="main"><div class="toolbar"><span class="eyebrow">'+esc(role)+' workspace</span><div class="account"><span class="avatar">'+esc(profile.name.charAt(0).toUpperCase())+'</span><span class="muted">'+esc(profile.name)+'</span>'+btn("Sign out","logout","","ghost small mobile")+'</div></div>'+body+'</main></div>'
}
