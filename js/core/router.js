"use strict";
// Hash routing, role guards, rendering, mutation and error handling.
// Loaded in order by index.html; shared lexical state is in core/state.js.

const routes={
  dashboard,membership,members,workouts,meals,appointments,messages,attendance,support,plans:catalogue,announcements,progress:progressTracker
};
async function render(){
  const n=++version,route=current();
  try{
    if(route==="home"||route==="features"||route==="plans"&&profile?.role!=="admin"){
      const p=publicPlans||[];
      root.innerHTML=route==="plans"?siteHeader()+'<main class="wrap" id="main">'+heading("Membership plans","Choose an offering. Requests are reviewed by management.")+planCards(p)+'</main>'+footer():home(p);
      if(route==="features")document.getElementById("platform")?.scrollIntoView();
      if(!publicPlans&&!catalogueTask)loadPublicPlans();
      return
    }
    if(["login","register","forgot","reset"].includes(route)){
      if(profile&&!recovery&&route!=="reset"){
        go("dashboard");
        return
      }root.innerHTML=authPage(route).replace('<div class="notice">Trainer','<div class="connection-status" id="connection-status" role="status"></div><div class="notice">Trainer');
      connectionStatus();
      return
    }
    if(!profile){
      if(booting){
        root.innerHTML=siteHeader()+'<main class="wrap"><p class="page-loading">Restoring your session…</p>'+link("Sign in","login","btn ghost")+'</main>';
        return
      }go("login");
      return
    }
    if(!menus[profile.role].some(x=>x[0]===route)){
      go("dashboard");
      return
    }
    root.innerHTML=shell(route,'<p class="page-loading">Loading '+esc(route)+'…</p>');
    const body=await deadline(routes[route](),10000);
    if(n===version)root.innerHTML=shell(route,body)
  }catch(e){
    if(n===version)root.innerHTML=siteHeader()+'<main class="wrap"><div class="notice">'+esc(e.message)+'</div>'+btn("Try again","refresh")+'</main>'
  }
}
async function mutate(fn,label="Saved"){
  if(working)return;
  working=true;
  document.querySelectorAll("button").forEach(b=>b.disabled=true);
  try{
    await deadline(fn(),20000);
    await render();
    if(label)toast(label)
  }catch(e){
    toast(e.message||"Could not complete the request.")
  }finally{
    working=false;
    document.querySelectorAll("button").forEach(b=>b.disabled=false)
  }
}
