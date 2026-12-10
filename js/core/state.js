"use strict";
// Shared application state and network timeout.
// Loaded in order by index.html; shared lexical state is in core/state.js.

const root=document.getElementById("app"), toastEl=document.getElementById("toast");
let db=null, booting=true, backendError="";
const deadline=(promise,ms=8000)=>new Promise((resolve,reject)=>{
  const t=setTimeout(()=>reject(new Error("Connection timed out. Try refreshing or check your network.")),ms);
  Promise.resolve(promise).then(v=>{
    clearTimeout(t);
    resolve(v)
  },e=>{
    clearTimeout(t);
    reject(e)
  })
});
let backendTask=null, publicPlans=null, catalogueTask=null;
let session=null,profile=null,version=0,toastTimer,working=false,recovery=false;
