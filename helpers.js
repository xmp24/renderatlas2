(()=>{
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const up=(p)=>p.parentElement||(p.getRootNode&&p.getRootNode().host);
window.__waitFor=async(f,ms=15000)=>{for(let t=0;t<ms;t+=300){const v=f(); if(v) return v; await sleep(300);} return null;};
window.__setBox=(el,txt)=>{el.focus(); document.execCommand('selectAll',false,null); document.execCommand('insertText',false,txt); el.dispatchEvent(new Event('input',{bubbles:true}));};
window.__dlg=()=>{const t=[...document.querySelectorAll('#textbox[aria-label="Título"]')].filter(e=>e.getBoundingClientRect().height>0).pop(); if(!t) return null; let p=t; for(let i=0;i<40&&p;i++){ if(p.querySelectorAll && [...p.querySelectorAll('button')].some(b=>b.innerText.trim()==='Actualizar') && p.innerText.includes('Miniatura')) return p; p=up(p);} return null;};
window.__pubBtn=()=>[...document.querySelectorAll('button')].filter(b=>b.innerText.trim()==='Publicar' && b.getBoundingClientRect().height>0).pop();
window.__thumb=async(name)=>{const b=await (await fetch('https://raw.githubusercontent.com/xmp24/renderatlas2/up-moon5-a0/'+name)).blob(); const i=await __waitFor(()=>document.querySelector('input[type=file][accept*=image]')); const dt=new DataTransfer(); dt.items.add(new File([b],name,{type:'image/jpeg'})); i.files=dt.files; i.dispatchEvent(new Event('change',{bubbles:true})); return b.size;};
window.__audio=async(code)=>{const br=['ar','ja','tr','hi','id'].includes(code)?'up-moon5-a1':'up-moon5-a0'; const name=`Moon_V5_audio_${code}.m4a`; const b=await (await fetch(`https://raw.githubusercontent.com/xmp24/renderatlas2/${br}/${name}`,{cache:'no-store'})).blob(); const i=[...document.querySelectorAll('input[type=file]')].filter(x=>x.accept!=='image/jpeg,image/png').pop(); const dt=new DataTransfer(); dt.items.add(new File([b],name,{type:'audio/mp4'})); i.files=dt.files; i.dispatchEvent(new Event('change',{bubbles:true})); return b.size;};
window.__fill=async(c)=>{
 const d=__dlg(); if(!d) return c+':nodlg'; const [t,ds]=d.querySelectorAll('#textbox'); __setBox(t,__M[c].t); __setBox(ds,__M[c].d);
 [...d.querySelectorAll('button')].filter(b=>b.innerText.trim()==='Añadir')[1].click(); await __waitFor(()=>__pubBtn(),10000);
 const sz=await __audio(c); await sleep(2500);
 __pubBtn().click(); await __waitFor(()=>!__pubBtn(),25000); await sleep(1500);
 const d2=__dlg(); [...d2.querySelectorAll('button')].filter(b=>b.innerText.trim()==='Añadir')[0].click(); await sleep(1200);
 await __thumb(__M[c].th); await __waitFor(()=>__dlg()&&__dlg().innerText.includes('Eliminar'),15000);
 const d3=__dlg(); const th=d3.innerText.includes('Eliminar'); const au=/Audio\s*\n\s*Publicad/.test(d3.innerText);
 [...d3.querySelectorAll('button')].find(b=>b.innerText.trim()==='Actualizar').click(); await sleep(4000);
 return `${c}: audio=${au} thumb=${th}`;};
window.__table=()=>{const m=document.querySelector('main').innerText; return m.slice(m.indexOf('Miniatura\n')).replace(/\n/g,' | ');};
})();
