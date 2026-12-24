(function(){
  "use strict";
  var tabs=document.querySelectorAll(".tab"),pages=document.querySelectorAll(".page");
  tabs.forEach(function(tab){tab.addEventListener("click",function(){
    tabs.forEach(function(t){t.classList.toggle("active",t===tab);});
    pages.forEach(function(p){p.classList.toggle("active",p.id===tab.dataset.page);});
  });});
  function setText(id,value){var el=document.getElementById(id);if(el&&value!==undefined&&value!==null)el.textContent=String(value);}
  function parseDate(value){if(!value)return null;var p=String(value).split(".");if(p.length!==3)return null;var d=new Date(Number(p[2]),Number(p[1])-1,Number(p[0]));return isNaN(d.getTime())?null:d;}
  function fmt(d){return [String(d.getDate()).padStart(2,"0"),String(d.getMonth()+1).padStart(2,"0"),d.getFullYear()].join(".");}
  function update(data){
    data=data||{};
    var fields={surname:"surname",name:"name",patronymic:"patronymic",birth:"birth",sex:"sex",birthplace:"birthplace",issue:"issueDate",coverNumber:"documentNumber",lsurname:"surname",lname:"name",lbirth:"birth",licenseIssue:"licenseIssueDate",licenseNumber:"documentNumber"};
    Object.keys(fields).forEach(function(id){setText(id,data[fields[id]]);});
    var cats=Array.isArray(data.categories)?data.categories:[];
    var holder=document.getElementById("categories");
    if(holder){holder.innerHTML="";["A","B","C","D"].forEach(function(c){var s=document.createElement("span");s.className="cat"+(cats.indexOf(c)<0?" muted":"");s.textContent=c;holder.appendChild(s);});}
    var exp={};
    cats.forEach(function(c){var obtained=data.categoryDates&&data.categoryDates[c];var start=parseDate(obtained);if(start){var end=new Date(start);end.setDate(end.getDate()+30);exp[c]={obtained:fmt(start),expires:fmt(end),valid:Date.now()<end.getTime()};}});
    var first=cats.length?exp[cats[0]]:null;
    if(first){setText("licenseIssue",first.obtained);setText("licenseExpiry",first.expires);setText("licenseStatus",first.valid?"ДЕЙСТВИТЕЛЬНО":"СРОК ИСТЁК");}
  }
  window.urbanDocuments={update:update,show:function(page){var t=document.querySelector('.tab[data-page="'+page+'"]');if(t)t.click();}};
  if(window.cef&&typeof window.cef.on==="function"){
    window.cef.on("urban:documents:update",function(payload){try{update(typeof payload==="string"?JSON.parse(payload):payload);}catch(e){}});
    window.cef.on("urban:documents:show",function(page){window.urbanDocuments.show(page||"passport");});
  }
  document.getElementById("close").addEventListener("click",function(){if(window.cef&&window.cef.emit)window.cef.emit("urban:documents:close");});
  update({});
})();