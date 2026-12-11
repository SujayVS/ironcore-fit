"use strict";
// Reusable HTML templates, formatting, navigation and feedback.
// Loaded in order by index.html; shared lexical state is in core/state.js.

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
const money=x=>"₹"+Number(x).toLocaleString("en-IN"), today=()=>new Date().toLocaleDateString("en-CA",{
  timeZone:"Asia/Kolkata"
}), date=x=>x?new Date(String(x).length===10?x+"T00:00:00+05:30":x).toLocaleDateString("en-IN",{
  day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"
}):"—", time=x=>x?new Date(x).toLocaleString("en-IN",{
  day:"numeric",month:"short",hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata"
}):"—";
const brand='<span class="brand"><svg aria-hidden="true" viewBox="0 0 36 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M2 11v6M7 6v16M12 3v22M12 14h12M24 3v22M29 6v16M34 11v6"/></svg>IRONCORE <span>FIT</span></span>';
const link=(label,path,cls="")=>'<a class="'+cls+'" href="#'+path+'">'+label+'</a>';
const btn=(label,action,arg="",cls="")=>'<button type="button" class="'+cls+'" data-action="'+action+'" data-id="'+esc(arg)+'">'+esc(label)+'</button>';
const tag=x=>'<span class="tag '+(["Approved","Confirmed","Resolved","Complete","Active"].includes(x)?"good":"")+'">'+esc(x)+'</span>';
const heading=(a,b)=>'<div class="section"><div class="eyebrow">IRONCORE / '+esc(profile?.role||"FIT")+'</div><h1>'+esc(a)+'</h1><p>'+esc(b)+'</p></div>';
const card=(a,b)=>'<section class="card"><h2>'+a+'</h2>'+b+'</section>';
const grid=(a,b)=>'<div class="grid two">'+a+b+'</div>';
const rows=(arr,fn)=>arr.length?arr.map(fn).join(""):'<p class="empty">Nothing here yet.</p>';
const row=(a,b="")=>'<div class="row"><div>'+a+'</div><div>'+b+'</div></div>';
const field=(label,name,type="text",extra="")=>'<label class="field">'+esc(label)+'<input name="'+name+'" type="'+type+'" required '+extra+'></label>';
const area=(label,name)=>'<label class="field">'+esc(label)+'<textarea name="'+name+'" required maxlength="1000"></textarea></label>';
const select=(label,name,items)=>'<label class="field">'+esc(label)+'<select name="'+name+'" required><option value="">Select…</option>'+items.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join("")+'</select></label>';
const form=(kind,body,label)=>'<form data-form="'+kind+'">'+body+'<button type="submit">'+esc(label)+'</button></form>';
const stat=(label,value,detail)=>'<article class="card ic-stat-card"><div class="ic-stat-icon">'+visualStatIcon(label)+'</div><div class="stat-label">'+esc(label)+'</div><div class="stat-value">'+esc(value)+'</div><div class="stat-label">'+esc(detail)+'</div></article>';
function toast(s){
  toastEl.textContent=s;
  toastEl.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toastEl.hidden=true,5500)
}
function go(route){
  if(location.hash==="#"+route)render();
  else location.hash=route
}
function current(){
  return location.hash.slice(1)||"home"
}
