(function(){
 const root=document.getElementById('root'),pass=document.getElementById('passport'),lic=document.getElementById('license');
 const byId=id=>document.getElementById(id); const put=(id,v)=>{byId(id).textContent=(v==null||v==='')?'—':String(v)};
 function close(){root.classList.add('hidden');if(window.cef&&typeof window.cef.emit==='function')window.cef.emit('urban:document:close','');}
 function show(kind,surname,firstname,patronymic,extra1,extra2,number,catA,catB,catC,catD){
  pass.classList.add('hidden');lic.classList.add('hidden');root.classList.remove('hidden');
  if(kind==='license'){
   lic.classList.remove('hidden');put('l-surname',surname);put('l-name',[firstname,patronymic].filter(Boolean).join(' '));put('l-number',number);
   put('cat-a',catA);put('cat-b',catB);put('cat-c',catC);put('cat-d',catD);
  }else{
   pass.classList.remove('hidden');put('surname',surname);put('firstname',firstname);put('patronymic',patronymic);put('address',extra1||'г. Южный');put('issued',extra2||'Администрация URBAN ROLEPLAY');put('number',number);
  }
 }
 byId('close').addEventListener('click',close);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!root.classList.contains('hidden'))close();});
 if(window.cef&&typeof window.cef.on==='function')window.cef.on('urban:document:show',show);
})();
