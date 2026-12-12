'use strict';
const ideaForm=document.querySelector('#suggestion-form'),ideaList=document.querySelector('#suggestions-list'),ideaStatus=document.querySelector('#suggestion-status');
let ideas=[];
try{
  const v=JSON.parse(localStorage.getItem('xochi-sugerencias')||'[]');
  if(Array.isArray(v))ideas=v.filter(x=>x&&typeof x.prenda==='string'&&typeof x.descripcion==='string')
}catch{}
function showIdeas(){
  ideaList.replaceChildren();
  if(!ideas.length){
    ideaList.textContent='Todavía no tienes sugerencias.';
    return
  }
  ideas.forEach(x=>{
    const article=document.createElement('article');
    article.className='feature';
    const title=document.createElement('h3');
    title.textContent=x.prenda;
    const desc=document.createElement('p');
    desc.textContent=x.descripcion;
    const info=document.createElement('p');
    info.textContent=x.categoria+(x.precio?' · '+money(Number(x.precio)):'');
    article.append(title,desc,info);
    ideaList.append(article)
  })
}
document.querySelectorAll('.idea').forEach(b=>b.onclick=()=>{
  document.querySelector('#idea-name').value=b.dataset.idea;
  document.querySelector('#idea-form').scrollIntoView();
  document.querySelector('#idea-name').focus({preventScroll:true})
});
ideaForm.onsubmit=e=>{
  e.preventDefault();
  if(ideas.length>=100){
    ideaStatus.textContent='Límite de 100 sugerencias locales alcanzado.';
    return
  }
  const data=Object.fromEntries(new FormData(ideaForm));
  if(!data.prenda.trim()||!data.descripcion.trim()){
    ideaStatus.textContent='Escribe una prenda y una descripción.';
    return
  }
  ideas.push(data);
  try{
    localStorage.setItem('xochi-sugerencias',JSON.stringify(ideas));
    ideaStatus.textContent='¡Gracias! Tu sugerencia quedó guardada en este navegador.'
  }catch{
    ideaStatus.textContent='Sugerencia registrada temporalmente. Descárgala antes de cerrar.'
  }
  ideaForm.reset();
  showIdeas()
};
document.querySelector('#export-ideas').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(ideas,null,2)],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='XOCHI-sugerencias.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000)
};
showIdeas();
