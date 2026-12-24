(function(){
 var overlay=document.getElementById('overlay'),caption=document.getElementById('caption'),message=document.getElementById('message'),inputWrap=document.getElementById('inputWrap'),list=document.getElementById('list'),primary=document.getElementById('primary'),secondary=document.getElementById('secondary');
 var current={id:0,style:0,selected:0};
 function clean(s){return String(s==null?'':s).replace(/\{[0-9a-fA-F]{6}\}/g,'').replace(/\{[0-9a-fA-F]{8}\}/g,'');}
 function emit(ok,item,value){if(window.cef&&typeof window.cef.emit==='function'){value=String(value||'').replace(/[|\r\n]/g,' ');if(!value)value='~';window.cef.emit('urban:dialog:response',current.id+'|'+(ok?1:0)+'|'+(item||0)+'|'+value);}}
 function hide(){overlay.className='overlay';if(inputWrap.firstChild)inputWrap.innerHTML='';list.innerHTML='';}
 function submit(){var val='';var el=inputWrap.querySelector('input');if(el)val=el.value;hide();emit(true,current.selected,val);}
 function show(id,style,title,body,b1,b2){
  current={id:Number(id)||0,style:Number(style)||0,selected:0};caption.textContent=clean(title);message.textContent=clean(body);inputWrap.className='input-wrap';inputWrap.innerHTML='';list.className='list';list.innerHTML='';
  primary.textContent=clean(b1)||'ОК';secondary.textContent=clean(b2)||'ЗАКРЫТЬ';
  if(current.style===1||current.style===3){inputWrap.className='input-wrap visible';var inp=document.createElement('input');inp.type=current.style===3?'password':'text';inp.maxLength=127;inp.placeholder='Введите текст';inputWrap.appendChild(inp);}
  if(current.style===2||current.style===4||current.style===5){
   message.textContent='';list.className='list visible';var rows=String(body||'').split(/\r?\n/);var itemIndex=0;rows.forEach(function(row,i){if(current.style===5&&i===0)return;var item=document.createElement('button');item.type='button';item.className='list-item';item.textContent=clean(row.replace(/\t/g,'   '));var selectedIndex=itemIndex++;item.addEventListener('click',function(){current.selected=selectedIndex;submit();});list.appendChild(item);});
  }
  primary.onclick=submit;secondary.onclick=function(){hide();emit(false,0,'');};overlay.className='overlay visible';var inp2=inputWrap.querySelector('input');if(inp2)inp2.focus();
 }
 document.addEventListener('keydown',function(e){if(overlay.className.indexOf('visible')<0)return;if(e.key==='Escape'){hide();emit(false,0,'');}else if(e.key==='Enter'){e.preventDefault();submit();}});
 if(window.cef&&typeof window.cef.on==='function'){window.cef.on('urban:dialog:show',show);}
}());