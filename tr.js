window.S=ms=>new Promise(r=>setTimeout(r,ms));window.V=e=>e&&e.getBoundingClientRect().width>0;window.W=async(f,ms=30000)=>{const t=Date.now();while(Date.now()-t<ms){let v;try{v=f()}catch(e){}if(v)return v;await S(300)}return null};
window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),30);
if(!window.__oc2){window.__oc2=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type=='file')return;return window.__oc2.call(this)}}
window.set=(el,t)=>{el.focus();document.execCommand('selectAll',false,null);document.execCommand('insertText',false,t);el.dispatchEvent(new Event('input',{bubbles:true}))};
window.adp=s=>(s||'').replace(/#atlas_?of_?war/gi,'#TheWarMap').replace(/@atlas_?of_?war\w*/gi,'@TheWarMap').replace(/atlas of war/gi,m=>m[0]=='A'?'The War Map':'the war map').replace(/atlasofwar/gi,'thewarmap');
window.RL=()=>[...document.querySelectorAll('ytgn-video-translations-list tbody tr')].map(r=>r.innerText.replace(/\s+/g,' ').trim()).filter(Boolean);
window.LD=()=>[...document.querySelectorAll('ytgn-language-dialog')].find(d=>V(d.querySelector('button')));
window.one=async(l,name,t,d,url)=>{const E=x=>{throw l+': '+x};
 if(RL().some(r=>r.startsWith(name+' ')))return l+' YA ESTABA';
 if(!LD()){const a=await W(()=>[...document.querySelectorAll('button')].find(b=>V(b)&&b.innerText.trim()=='Añadir idioma'),20000);if(!a)E('sin boton');a.click();const it=await W(()=>{const i=document.querySelector('tp-yt-paper-item[test-id="'+l+'"]');return V(i)&&i},15000);if(!it)E('sin item');it.click()}
 const D=await W(LD,15000);if(!D)E('sin dialogo');await S(1200);if(!D.innerText.startsWith(name))E('OTRO DIALOGO '+D.innerText.slice(0,40));
 const [T,X]=[...D.querySelectorAll('#textbox')];for(let k=0;k<4&&T.innerText.trim()!=t.trim();k++){set(T,t);await S(500)}for(let k=0;k<4&&X.innerText.trim().length<d.length*.8;k++){set(X,d);await S(600)}
 if(T.innerText.trim()!=t.trim())E('titulo mal');let sz='';
 if(url){const r=await fetch(url);if(!r.ok)E('fetch '+r.status);const b=await r.blob();sz=b.size;
  D.querySelector('#language-details-text-button-audio button').click();const inp=await W(()=>{const i=document.querySelector('#audio-file-loader');return i&&V(i.closest('ytcp-dialog,tp-yt-paper-dialog'))&&i},15000)||document.querySelector('#audio-file-loader');if(!inp)E('sin input audio');
  const dt=new DataTransfer();dt.items.add(new File([b],url.split('/').pop(),{type:'audio/mp4'}));inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));
  const p=await W(()=>[...document.querySelectorAll('button')].find(b=>V(b)&&b.innerText.trim()=='Publicar'&&!b.disabled&&b.getAttribute('aria-disabled')!='true'),240000);if(!p)E('sin Publicar '+[...document.querySelectorAll('ytcp-dialog')].filter(V).map(e=>e.innerText).join(' ').slice(-200));
  p.click();if(!await W(()=>![...document.querySelectorAll('button')].some(b=>V(b)&&b.innerText.trim()=='Publicar'),60000))E('audio no cierra');await S(2500)}
 const u=await W(()=>[...D.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')=='Actualizar'&&!b.disabled),20000);if(!u)E('Actualizar inhabilitado');u.click();
 await W(()=>RL().some(r=>r.startsWith(name+' ')),40000);await S(3500);
 if(LD()){[...LD().querySelectorAll('button,ytcp-icon-button')].find(b=>/cerrar/i.test(b.getAttribute('aria-label')||''))?.click();await S(1500)}
 return l+' '+(RL().find(r=>r.startsWith(name+' '))||'NO APARECE')+' '+sz};
window.NM={ar:'Árabe',de:'Alemán','en-GB':'Inglés (Reino Unido)','en-US':'Inglés (Estados Unidos)','es-419':'Español (Latinoamérica)','es-ES':'Español (España)',fr:'Francés',hi:'Hindi',id:'Indonesio',it:'Italiano',ja:'Japonés',pa:'Punyabí','pt-BR':'Portugués (Brasil)',ru:'Ruso',th:'Tailandés',tr:'Turco',ur:'Urdu'};
window.vid=async(k)=>{const L=window.__L=[k];window.__busy=1;try{const n=localStorage['mwn_'+k];if(!location.href.includes('/video/'+n+'/'))throw 'URL';const m=JSON.parse(localStorage['mw_'+k]);
 if(!await W(()=>document.querySelector('#entity-name')?.innerText.trim(),30000)||document.querySelector('#entity-name').innerText.trim()!=adp(m.title).trim())throw 'TITULO '+document.querySelector('#entity-name')?.innerText;await S(3000);
 for(const x of m.tr.filter(x=>x.t&&!x.p&&x.l!='en'))L.push(await one(x.l,NM[x.l]||x.n,adp(x.t),adp(x.d),x.a?'https://raw.githubusercontent.com/xmp24/renderatlas2/mw-a-'+k+'/a_'+k+'_'+x.l+'.m4a':null));L.push('FIN')}catch(e){L.push('ERR '+e)}window.__busy=0};
