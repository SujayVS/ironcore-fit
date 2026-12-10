"use strict";
// Supabase SDK loading, database helpers, shared queries, public catalogue and session connection.
// Loaded in order by index.html; shared lexical state is in core/state.js.

async function loadLibrary(){
  if(window.supabase?.createClient)return;
  const urls=["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4","https://unpkg.com/@supabase/supabase-js@2.49.4/dist/umd/supabase.js"];
  for(const url of urls){
    try{
      await deadline(new Promise((resolve,reject)=>{
        const s=document.createElement("script");
        s.src=url;
        s.async=true;
        s.onload=resolve;
        s.onerror=()=>reject(Error("Library unavailable"));
        document.head.appendChild(s)
      }),5000);
      if(window.supabase?.createClient)return
    }catch(e){
    }
  }
  throw Error("Authentication connection unavailable. Check your network and retry.");
}
function connectionStatus(){
  const el=document.getElementById("connection-status");
  if(el){
    el.textContent=booting?"Connecting securely…":backendError?"Connection problem: "+backendError:db?"Secure connection ready":"Connection unavailable";
    el.dataset.failed=String(!!backendError)
  }
}
function must(r){
  if(r.error)throw new Error(r.error.message);
  return r.data
}
async function list(table,query=x=>x){
  return must(await query(db.from(table).select("*")))||[]
}
async function add(table,data){
  must(await db.from(table).insert(data))
}
async function change(table,id,data){
  const r=must(await db.from(table).update(data).eq("id",id).select("id"));
  if(!r?.length)throw Error("No permitted record was updated. Refresh and check your access.")
}
const person=(profiles,id)=>profiles.find(p=>p.id===id)?.name||"Member";
const planName=(plans,id)=>plans.find(p=>p.id===id)?.name||"Membership";
const memberOptions=profiles=>profiles.filter(p=>p.role==="member"&&p.id!==profile.id).map(p=>[p.id,p.name]);
async function assignments(){
  return list("assignments")
}
async function profiles(){
  return list("profiles",q=>q.order("name"))
}
async function plans(){
  return list("plans",q=>q.order("price"))
}
async function loadProfile(){
  profile=null;
  if(session){
    const r=must(await db.from("profiles").select("id,name,role").eq("id",session.user.id).single());
    if(!menus[r.role])throw Error("Unrecognized account role.");
    profile=r
  }
}
async function loadPublicPlans(force=false){
  if(!force&&publicPlans)return;
  if(catalogueTask)return catalogueTask;
  catalogueTask=(async()=>{
    try{
      const response=await deadline(fetch("https://ywtojreokohpmipqqqsp.supabase.co/rest/v1/plans?select=id,name,price,description,active&active=eq.true&order=price",{
        headers:{
          apikey:"sb_publishable_UKU8Sjazq3L3QFt3kKa1cQ_xJe4Kk48"
        }
      }),6500);
      if(!response.ok)throw Error("Catalogue unavailable");
      const data=await response.json();
      if(!Array.isArray(data))throw Error("Invalid catalogue");
      publicPlans=data;
      if(["home","features","plans"].includes(current())&&!(current()==="plans"&&profile?.role==="admin"))render()
    }catch(e){
      if(current()==="plans")toast("Could not load membership prices. Please retry.")
    }finally{
      catalogueTask=null
    }
  })();
  return catalogueTask
}
async function connectBackend(){
  if(db&&!booting&&!backendError)return;
  if(backendTask)return backendTask;
  booting=true;
  backendError="";
  connectionStatus();
  backendTask=(async()=>{
    try{
      await loadLibrary();
      if(!db){
        db=window.supabase.createClient("https://ywtojreokohpmipqqqsp.supabase.co","sb_publishable_UKU8Sjazq3L3QFt3kKa1cQ_xJe4Kk48",{
          auth:{
            persistSession:true,autoRefreshToken:true,detectSessionInUrl:true
          }
        });
      }session=must(await deadline(db.auth.getSession(),8000)).session;
      recovery=new URLSearchParams(location.search).get("recovery")==="1"&&!!session;
      await deadline(loadProfile(),8000);
      if(!window.ironcoreAuthSubscribed){
        window.ironcoreAuthSubscribed=true;
        db.auth.onAuthStateChange((event,s)=>{
          if(event==="PASSWORD_RECOVERY"){
            session=s;
            recovery=true;
            setTimeout(()=>go("reset"),0)
          }else if(event==="SIGNED_OUT"&&session){
            session=null;
            profile=null;
            setTimeout(()=>go("login"),0)
          }
        })
      }if(recovery){
        history.replaceState(null,"",location.pathname+"#reset");
        render()
      }else if(session&&(!location.hash||location.hash.includes("access_token")||current()==="dashboard")){
        history.replaceState(null,"",location.pathname+"#dashboard");
        render()
      }
    }catch(e){
      backendError=e.message;
      profile=null;
      session=null
    }finally{
      booting=false;
      backendTask=null;
      connectionStatus();
      if(!["home","features","plans","login","register","forgot","reset"].includes(current()))render()
    }
  })();
  return backendTask
}
