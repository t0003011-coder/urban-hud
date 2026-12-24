(() => {
  const $ = (s) => document.querySelectorAll(s);
  const ui = document.getElementById('ui');
  const license = document.getElementById('license');
  const demo = {
    surname:'Игроков', name:'Иван', patronymic:'Тестович', sex:'МУЖ.',
    birth:'01.01.1995', birthPlace:'Нижегородская область, г. Арзамас', number:'00 00 000000',
    issuedBy:'УМВД России по Нижегородской области', issueDate:'28.04.2009', code:'000-000',
    licBy:'ГАИ по Нижегородской области', licNumber:'00 00 000000',
    categories:['A','B','C','D']
  };
  const cats = ['A','B','C','D'];
  const wheels = (...x) => x.map(c => `<circle cx="${c}" cy="24" r="5"/>`).join('');
  const icons = {
    A:'<path d="M11 23l9-10h9l4 3 3-4-2-6h-6V3h9l4 11 2 10h-6l-2-6-7 7H17z"/>'+wheels(11,42),
    B:'<path d="M3 24v-8l9-3 8-8h15l9 8 5 2v9z"/>'+wheels(14,39),
    C:'<path d="M2 24V4h30v20zM34 10h10l6 7v7H34z"/>'+wheels(12,41),
    D:'<path d="M3 24V7q0-3 3-3h40q3 0 3 3v17z"/>'+wheels(13,39)
  };
  function showTab(id){
    $('.doc').forEach(el=>el.classList.toggle('on',el.id===id));
    $('[data-doc]').forEach(el=>el.classList.toggle('on',el.dataset.doc===id));
  }
  function setFields(d){
    d.fullName = [d.name,d.patronymic].filter(Boolean).join(' ');
    d.birthFull = [d.birth,d.birthPlace].filter(Boolean).join(', ');
    $('[data-f]').forEach(el=>{el.textContent=d[el.dataset.f] == null ? '' : String(d[el.dataset.f]);});
    $('.photo').forEach(el=>{
      if(d.photo){el.style.backgroundImage=`url("${d.photo}")`;el.textContent='';}
      else {el.style.backgroundImage='';el.textContent='ФОТО';}
    });
    const have=Array.isArray(d.categories)?d.categories:[];
    document.querySelector('.cats').innerHTML=cats.filter(c=>have.includes(c)).map(c=>`<span class="yes">${c}</span>`).join('');
    document.querySelector('#back tbody').innerHTML=cats.map(c=>{
      const active=have.includes(c), start=d['cat'+c+'Issue']||d.licIssue||'', end=d['cat'+c+'Expire']||'';
      return `<tr><td>${c}</td><td><svg viewBox="0 0 52 30">${icons[c]}</svg></td><td>${active?start:'—'}</td><td>${active?end:'—'}</td><td></td></tr>`;
    }).join('');
  }
  // Pawn event argument order: type, surname, name, patronymic, birthplace, issuer,
  // account name, A, B, C, D, birth, sex, passport date, passport code,
  // VU issue, VU expiry, then category date pairs, license number, skin ID.
  function showFromPawn(...a){
    let d={...demo};
    const type=String(a[0]||'').toLowerCase();
    d.surname=a[1]||''; d.name=a[2]||''; d.patronymic=a[3]||'';
    d.birthPlace=a[4]||demo.birthPlace; d.issuedBy=a[5]||demo.issuedBy;
    d.number=a[6]||'';
    d.categories=a.slice(7,11).map((v,i)=>/получена/i.test(String(v||'')) ? cats[i] : '').filter(Boolean);
    d.birth=a[11]||''; d.sex=a[12]||''; d.issueDate=a[13]||''; d.code=a[14]||'';
    d.licIssue=a[15]||''; d.licExpire=a[16]||'';
    for(let i=0;i<4;i++){d['cat'+cats[i]+'Issue']=a[17+i*2]||'';d['cat'+cats[i]+'Expire']=a[18+i*2]||'';}
    d.licNumber=a[25]||'';
    const skin=String(a[26]||'').trim();
    // PNG portraits will be connected when the skin pack is supplied.
    d.photo='';
    setFields(d);
    license.classList.remove('flip');
    ui.style.display='flex';
    showTab(type==='license'?'license':'passport'); fit();
  }
  function openDocs(data,tab='passport'){
    const d={...demo,...(typeof data==='string'?JSON.parse(data):data||{})};
    setFields(d); license.classList.remove('flip'); ui.style.display='flex'; showTab(tab); fit();
  }
  function closeDocs(){ui.style.display='none';if(window.cef&&cef.emit)cef.emit('urban:document:close');}
  function fit(){ui.style.zoom=Math.min(1,innerHeight/720,innerWidth/600);}
  $('[data-doc]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.doc)));
  document.getElementById('flip').addEventListener('click',()=>{showTab('license');license.classList.toggle('flip');});
  document.getElementById('close').addEventListener('click',closeDocs);
  addEventListener('keydown',e=>{if(e.key==='Escape')closeDocs();});
  addEventListener('resize',fit);
  if(window.cef&&typeof cef.on==='function') cef.on('urban:document:show',showFromPawn);
  else openDocs(demo);
  window.openDocs=openDocs; window.URBANDocuments={openDocs,showFromPawn,closeDocs};
})();