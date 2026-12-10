"use strict";
// Central event delegation and form submission handlers.
// Loaded in order by index.html; shared lexical state is in core/state.js.

document.addEventListener("change",e=>{
  if(e.target.id==="conversation"){
    selectedPair=e.target.value;
    render()
  }
});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-action]");
  if(!b)return;
  const act=b.dataset.action,id=b.dataset.id,[num,flag]=id.split("|");
  if(act==="request-plan"){
    openCheckout(id);
    return
  }if(act.startsWith("demo-")){
    demoAction(act);
    return
  }if(act==="refresh"){
    if(["home","features","plans"].includes(current())){
      loadPublicPlans(true);
      render()
    }else render();
    return
  }if(act==="retry-backend"){
    connectBackend();
    return
  }mutate(async()=>{
    if(act==="logout"){
      must(await db.auth.signOut());
      profile=null;
      session=null;
      selectedPair="";
      go("home");
      return
    }if(!profile)throw Error("Sign in first.");
    if(act==="approve"){
      const expires=new Date(Date.now()+30*86400000).toISOString().slice(0,10);
      await change("memberships",id,{
        status:"Approved",expires_on:expires
      })
    }else if(act==="decline"){
      await change("memberships",id,{
        status:"Declined"
      })
    }else if(act==="workout"){
      await change("workouts",num,{
        done:flag==="true"
      })
    }else if(act==="remove-meal"){
      must(await db.from("meals").delete().eq("id",id))
    }else if(act==="confirm"||act==="cancel"){
      await change("appointments",id,{
        status:act==="confirm"?"Confirmed":"Cancelled"
      })
    }else if(act==="resolve"){
      await change("complaints",id,{
        status:"Resolved"
      })
    }else if(act==="shared-toggle"){
      await change("shared_plans",num,{
        active:flag==="true"
      })
    }else if(act==="goal-toggle"){await change("member_goals",num,{completed:flag==="true"})}else if(act==="goal-delete"){must(await db.from("member_goals").delete().eq("id",id))}else if(act==="toggle-plan"){
      await change("plans",num,{
        active:flag==="true"
      })
    }else if(act==="edit-plan"){
      const p=must(await db.from("plans").select("*").eq("id",id).single());
      const el=document.getElementById("plan-editor");
      el.innerHTML=form("edit-plan|"+id,field("Plan name","name","text",'maxlength="60" value="'+esc(p.name)+'"')+field("Monthly price (₹)","price","number",'min="0" max="100000" value="'+esc(p.price)+'"')+field("Description","description","text",'maxlength="500" value="'+esc(p.description)+'"'),"Save changes");
      return
    }else throw Error("Unknown action.")
  },act==="logout"?"Signed out":"Saved")
});
/* Edit form is a local UI action; intercept before the mutation handler re-renders it. */
document.addEventListener("click",async e=>{
  const b=e.target.closest('[data-action="edit-plan"]');
  if(!b)return;
  e.stopImmediatePropagation();
  try{
    const p=must(await db.from("plans").select("*").eq("id",b.dataset.id).single());
    document.getElementById("plan-editor").innerHTML=form("edit-plan|"+p.id,field("Plan name","name","text",'maxlength="60" value="'+esc(p.name)+'"')+field("Monthly price (₹)","price","number",'min="0" max="100000" value="'+esc(p.price)+'"')+field("Description","description","text",'maxlength="500" value="'+esc(p.description)+'"'),"Save changes")
  }catch(err){
    toast(err.message)
  }
},true);
document.addEventListener("submit",e=>{
  const f=e.target.closest("[data-form]");
  if(!f)return;
  e.preventDefault();
  const [kind,id]=f.dataset.form.split("|"),v=Object.fromEntries(new FormData(f));
  for(const key of Object.keys(v))if(key!=="password")v[key]=v[key].trim();
  mutate(async()=>{
    if(["login","register","forgot","reset"].includes(kind)){
      await connectBackend();
      if(!db||backendError)throw Error(backendError||"Authentication unavailable. Please retry.")
    }if(kind==="login"){
      const d=must(await db.auth.signInWithPassword({
        email:v.email,password:v.password
      }));
      session=d.session;
      await loadProfile();
      go("dashboard");
      return
    }if(kind==="register"){
      const d=must(await db.auth.signUp({
        email:v.email,password:v.password,options:{
          data:{
            name:v.name
          },emailRedirectTo:location.origin+"/"
        }
      }));
      session=d.session;
      if(session){
        await loadProfile();
        go("dashboard")
      }else{
        go("login");
        toast("Check your email to confirm your account.");
      }return
    }if(kind==="forgot"){
      must(await db.auth.resetPasswordForEmail(v.email,{
        redirectTo:location.origin+"/?recovery=1"
      }));
      toast("If the account exists, check your email for a reset link.");
      return
    }if(kind==="reset"){
      must(await db.auth.updateUser({
        password:v.password
      }));
      recovery=false;
      history.replaceState(null,"",location.pathname+"#dashboard");
      await loadProfile();
      return
    }if(!profile)throw Error("Sign in first.");
    const member_id=profile.role==="member"?profile.id:v.member_id;
    if(kind==="assignment"){
      must(await db.from("assignments").upsert({
        member_id:v.member_id,trainer_id:v.trainer_id
      },{
        onConflict:"member_id"
      }))
    }else if(kind==="workout"){
      await add("workouts",{
        member_id,title:v.title,scheduled_on:v.scheduled_on
      })
    }else if(kind==="meal"){
      await add("meals",{
        member_id,slot:v.slot,title:v.title
      })
    }else if(kind==="appointment"){
      const [member_id,trainer_id]=v.pair.split("|");
      const d=new Date(v.scheduled);
      if(!Number.isFinite(d.getTime())||d<=new Date())throw Error("Choose a future appointment.");
      await add("appointments",{
        member_id,trainer_id,scheduled_at:d.toISOString(),topic:v.topic
      })
    }else if(kind==="message"){
      const [member_id,trainer_id]=selectedPair.split("|");
      await add("messages",{
        member_id,trainer_id,sender_id:profile.id,body:v.body
      })
    }else if(kind==="attendance"){
      if(profile.role!=="admin")throw Error("Staff access required.");
      const r=await db.from("attendance").insert({
        member_id:v.member_id
      });
      if(r.error?.code==="23505")throw Error("This member has already checked in today.");
      must(r)
    }else if(kind==="complaint"){
      await add("complaints",{
        member_id,subject:v.subject,body:v.body
      })
    }else if(kind==="feedback"){
      await add("feedback",{
        member_id,rating:Number(v.rating),body:v.body
      })
    }else if(kind==="shared-plan"){
      await add("shared_plans",{
        kind:id,title:v.title,slot:id==="Meal"?v.slot:null,details:v.details
      })
    }else if(kind==="goal"){if(profile.role!=="member")throw Error("Member access required.");await add("member_goals",{member_id:profile.id,title:v.title,note:v.note||""})}else if(kind==="announcement"){
      await add("announcements",{
        body:v.body
      })
    }else if(kind==="plan"||kind==="edit-plan"){
      const data={
        name:v.name,price:Number(v.price),description:v.description
      };
      if(kind==="plan")await add("plans",data);
      else await change("plans",id,data)
    }else throw Error("Unknown form.")
  },["register","forgot"].includes(kind)?"":kind==="login"?"Signed in": "Saved")
});
window.addEventListener("hashchange",()=>{
  window.scrollTo(0,0);
  render()
});
