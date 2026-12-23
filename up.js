window.__S=ms=>new Promise(r=>setTimeout(r,ms));window.__W=async(f,ms=30000)=>{const t=Date.now();while(Date.now()-t<ms){let v;try{v=f()}catch(e){}if(v)return v;await __S(300)}return null};
window.__R='https://raw.githubusercontent.com/xmp24/renderatlas2/';const vis=e=>e&&e.getBoundingClientRect().width>0;
window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),30);
window.__set=(el,t)=>{el.focus();document.execCommand('selectAll',false,null);document.execCommand('insertText',false,t);el.dispatchEvent(new Event('input',{bubbles:true}))};
window.__key=(el,k,c)=>['keydown','keypress','keyup'].forEach(t=>el.dispatchEvent(new KeyboardEvent(t,{key:k,code:k,keyCode:c,which:c,bubbles:true,composed:true})));
window.__ad=s=>(s||'').replace(/#atlas_?of_?war/gi,'#TheWarMap').replace(/@atlas_?of_?war\w*/gi,'@TheWarMap').replace(/atlas of war/gi,m=>m[0]=='A'?'The War Map':'the war map').replace(/atlasofwar/gi,'thewarmap');
window.__when=m=>{const p=Object.fromEntries(new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:false}).formatToParts(new Date(m.sch[0].scheduledTimeSeconds*1000)).map(x=>[x.type,x.value]));return {d:p.day+' '+p.month+' '+p.year,t:(+p.hour)+':'+p.minute}};
window.__D=()=>document.querySelector('ytcp-uploads-dialog');
window.__go=async(key,canal,need,m,thumb)=>{const L=window.__L=[key];window.__busy=1;const E=x=>{throw x};try{
 if(document.querySelector('#entity-name')?.innerText.trim()!=canal)E('CANAL '+document.querySelector('#entity-name')?.innerText);
 if(localStorage['mwn_'+key])E('YA SUBIDO '+localStorage['mwn_'+key]);
 if(m.sch[0].scheduledTimeSeconds*1000<Date.now()+18e5)E('TARDE');const w=__when(m);L.push(w.d+' '+w.t);
 const bl=[];for(let j=0;j<Math.ceil(need/50331648);j++){const r=await fetch(__R+'mw-'+key+'-'+j+'/p');if(!r.ok)E('fetch '+j+' '+r.status);bl.push(await r.blob())}
 const f=new File(bl,m.file,{type:'video/mp4'});if(f.size!=need)E('TAMAÑO '+f.size);L.push('ok tamaño');
 const inp=()=>document.querySelector('ytcp-uploads-file-picker input[type=file]')||document.querySelector('ytcp-uploads-dialog input[type=file]');const lf=()=>[...document.querySelectorAll('ytcp-text-menu *')].filter(x=>vis(x)&&!x.childElementCount&&/^Subir vídeos$/.test(x.textContent.trim())).pop();
 for(let k=0;k<4&&!inp();k++){if(!lf())[...document.querySelectorAll('button')].find(b=>b.innerText.trim()=='Crear'&&vis(b))?.click();(await __W(lf,12000))?.click();await __W(inp,10000)}if(!inp())E('sin input');
 let dt=new DataTransfer();dt.items.add(f);inp().files=dt.files;inp().dispatchEvent(new Event('change',{bubbles:true}));
 const tb=await __W(()=>{const t=__D()?.querySelector('#title-textarea #textbox');return vis(t)&&t},90000);if(!tb)E('sin detalles '+__D()?.textContent.replace(/\s+/g,' ').slice(0,300));const D=__D();await __S(3000);if(/límite diario/i.test(D.innerText))E('LIMITE DIARIO');
 const A=canal=='The War Map'?__ad:x=>x,T=A(m.title).trim(),X=A(m.desc);
 for(let k=0;k<5&&tb.innerText.trim()!=T;k++){__set(tb,T);await __S(600)}const db=D.querySelector('#description-textarea #textbox');for(let k=0;k<5&&db.innerText.trim().length<X.length*.8;k++){__set(db,X);await __S(600)}
 D.querySelector('[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').click();await __S(400);const tg=D.querySelector('#toggle-button');if(tg&&/más/i.test(tg.innerText)){tg.click();await __S(1200)}
 if(m.tags?.length&&!D.querySelector('#tags-container ytcp-chip')){const ti=D.querySelector('#tags-container input#text-input');ti.focus();ti.value=A(m.tags.map(t=>t.value||t).join(','))+',';ti.dispatchEvent(new Event('input',{bubbles:true}));__key(ti,'Enter',13);await __S(600)}
 const nid=await __W(()=>D.textContent.match(/(?:youtu\.be\/|shorts\/|v=)([\w-]{11})/)?.[1],90000);if(!nid)E('SIN ID '+D.innerText.slice(-200));localStorage['mwn_'+key]=nid;
 L.push('T='+(tb.innerText.trim()==T),'D '+db.innerText.length+'/'+X.length,'chips '+D.querySelectorAll('#tags-container ytcp-chip').length+'/'+(m.tags?.length||0),'lang '+D.querySelector('#language-input')?.innerText.replace(/\s+/g,' ').trim(),'cat '+D.querySelector('ytcp-form-select#category')?.innerText.replace(/\s+/g,' ').trim(),'id '+nid);
 if(thumb){const b=thumb instanceof Blob?thumb:await(await fetch(thumb)).blob();const i=await __W(()=>[...D.querySelectorAll('input[type=file]')].find(i=>/image/.test(i.accept)),15000);if(i){dt=new DataTransfer();dt.items.add(new File([b],'thumb.jpg',{type:'image/jpeg'}));i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));await __S(5000);L.push('mini '+b.size+' '+(D.querySelector('ytcp-thumbnail-uploader, ytcp-thumbnail-editor')?.innerText.replace(/\s+/g,' ').slice(0,80)||''))}else L.push('SIN MINIATURA')}
 const rv=()=>vis(D.querySelector('ytcp-uploads-review'));for(let i=0;i<7&&!rv();i++){D.querySelector('#next-button').click();await __S(2200)}if(!await __W(rv,8000))E('sin visibilidad');
 const V=()=>D.querySelector('ytcp-video-visibility-select'),TR=()=>V()?.querySelector('ytcp-dropdown-trigger');if(!vis(TR()))D.querySelector('#second-container-expand-button')?.click();if(!await __W(()=>vis(TR()),15000))E('sin fecha');
 const fi=()=>[...document.querySelectorAll('input')].find(e=>/^\d+ \w+ \d{4}$/.test(e.value)&&vis(e));for(let k=0;k<3&&TR().innerText.trim()!=w.d;k++){if(!fi())TR().click();const di=await __W(fi,15000);if(!di)continue;di.focus();di.select();document.execCommand('insertText',false,w.d);await __S(400);__key(di,'Enter',13);await __S(1200)}
 const TI=()=>[...V().querySelectorAll('input')].find(e=>/^\d+:\d\d$/.test(e.value)),b=D.querySelector('#done-button'),its=()=>[...document.querySelectorAll('tp-yt-paper-item')].filter(e=>vis(e)&&/^\d+:\d\d$/.test(e.textContent.trim()));let ok=0;
 for(let k=0;k<3&&!ok;k++){if(!its().length){TI().focus();TI().click();await __W(()=>its().length,8000)}const it=its().find(e=>e.textContent.trim()==w.t);if(it)it.click();else{TI().focus();TI().select();document.execCommand('insertText',false,w.t);__key(TI(),'Enter',13);TI().blur()}await __S(1300);ok=TI().value==w.t&&!b.hasAttribute('disabled')&&b.getAttribute('aria-disabled')!='true'}
 if(!ok||b.innerText.trim()!='Programar'||TR().innerText.trim()!=w.d||TI().value!=w.t)E('NO PROGRAMO '+b.innerText+' '+TR().innerText+' '+TI()?.value);
 b.click();const r=await __W(()=>[...document.querySelectorAll('ytcp-video-share-dialog,ytcp-uploads-still-processing-dialog,ytcp-prechecks-warning-dialog')].filter(vis).map(e=>e.textContent.replace(/\s+/g,' ')).join(' ').match(/público.{0,4} el (.{0,50}?\d+:\d\d)/)?.[1],60000);L.push('DONE '+r);if(r)localStorage['mws_'+key]=r;
 L.push('subida: '+(D.textContent.match(/(Subiendo[^.]{0,40}|Subida completada)/)?.[0]||'?'));
}catch(e){L.push('ERR '+e)}window.__busy=0};
