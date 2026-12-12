'use strict';
let favorites=[];
try{
  const f=JSON.parse(localStorage.getItem('xochi-favorites')||'[]');
  if(Array.isArray(f))favorites=f.filter(id=>catalog[id])
}catch{}
function toggleFavorite(id){
  favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
  try{
    localStorage.setItem('xochi-favorites',JSON.stringify(favorites))
  }catch{}
  refreshFavorites();
}
function refreshFavorites(){
  document.querySelectorAll('[data-favorite]').forEach(b=>{
    const on=favorites.includes(+b.dataset.favorite);
    b.textContent=on?'♥ Guardado':'♡ Favorito';
    b.setAttribute('aria-pressed',on)
  });
  const grid=document.querySelector('#favorite-grid');
  if(grid){
    grid.innerHTML=favorites.map(id=>{
      const p=catalog[id];
      return '<article class="product"><img src="assets/'+p.image+'.svg" alt="'+esc(p.name)+'"><h3>'+esc(p.name)+'</h3><strong>'+money(p.price)+'</strong><a class="secondary customize-link" href="personalizar.html?prenda='+id+'">Personalizar</a><button class="secondary" data-favorite="'+id+'">Quitar favorito</button></article>'
    }).join('')||'<p>Aún no tienes favoritos. <a href="index.html#coleccion">Explora el catálogo.</a></p>';
    grid.querySelectorAll('[data-favorite]').forEach(b=>b.onclick=()=>toggleFavorite(+b.dataset.favorite))
  }
}
function addFavoriteButtons(){
  document.querySelectorAll('#products .product').forEach(c=>{
    if(c.querySelector('[data-favorite]'))return;
    const add=c.querySelector('[data-add]');
    if(!add)return;
    const b=document.createElement('button');
    b.className='secondary favorite-btn';
    b.dataset.favorite=add.dataset.add;
    b.onclick=()=>toggleFavorite(+b.dataset.favorite);
    c.append(b)
  });
  refreshFavorites()
}
const products=document.querySelector('#products');
if(products){
  new MutationObserver(addFavoriteButtons).observe(products,{childList:true});
  addFavoriteButtons();
  document.querySelector('#sort')?.addEventListener('change',render)
}else refreshFavorites();
