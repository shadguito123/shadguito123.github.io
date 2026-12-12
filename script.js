'use strict';
const catalog=[
  ['Huipil Raíces','Mujer',850,'huipil'],
  ['Vestido Flor de México','Mujer',1290,'vestido'],
  ['Blusa Primavera','Mujer',590,'blusa'],
  ['Rebozo Amanecer','Accesorios',690,'rebozo'],
  ['Camisa Tierra','Hombre',720,'camisa'],
  ['Falda Cempasúchil','Mujer',890,'falda'],
  ["Guayabera Sol", "Hombre", 980, "guayabera"],
  ["Jorongo Sierra", "Unisex", 1150, "jorongo"],
  ["Chaleco Nopal", "Unisex", 690, "chaleco"],
  ["Pantalón Maíz", "Hombre", 760, "pantalon"],
  ["Túnica Luna", "Mujer", 1040, "tunica"],
  ["Quechquémitl Flor", "Mujer", 870, "quechquemitl"],
  ["Blusa Infantil Alegría", "Infantil", 450, "infantil"],
  ["Vestido Infantil Jardín", "Infantil", 650, "vestidoinfantil"],
  ["Bolsa bordada Tierra", "Accesorios", 480, "bolsa"],
  ["Cinturón Grecas", "Accesorios", 320, "cinturon"],
  ["Pañuelo Xóchitl", "Accesorios", 280, "panuelo"],
  ["Sudadera Raíz", "Unisex", 920, "sudadera"]
].map(([name,category,price,image],id)=>({id,name,category,price,image}));
const $=s=>document.querySelector(s), money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;', '"':'&quot;', "'":"&#39;"}[c]));
let category='Todos',cart=[];
try{
  const saved=JSON.parse(localStorage.getItem('xochi-cart')||'[]');
  if(Array.isArray(saved))cart=saved.filter(x=>catalog[x.id]&&['CH','M','G','EG','Única'].includes(x.size)&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99)
}catch{}
const filters=['Todos','Mujer','Hombre','Unisex','Infantil','Accesorios'];
function render(){
  $('#filters').innerHTML=filters.map(f=>'<button class="'+(f===category?'active':'')+'" aria-pressed="'+(f===category)+'" data-filter="'+f+'">'+f+'</button>').join('');
  const q=$('#search').value.toLowerCase().trim();
  let list=catalog.filter(p=>(category==='Todos'||p.category===category)&&p.name.toLowerCase().includes(q));
  const sort=$('#sort')?.value;
  if(sort==='low')list.sort((a,b)=>a.price-b.price);
  if(sort==='high')list.sort((a,b)=>b.price-a.price);
  if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
  $('#products').innerHTML=list.map(p=>'<article class="product"><img src="assets/'+p.image+'.svg" alt="Ilustración de '+p.name+'" loading="lazy"><h3>'+p.name+'</h3><div class="meta"><span>'+p.category+'</span><strong>'+money(p.price)+'</strong></div><div class="buy"><select aria-label="Talla de '+p.name+'" id="size-'+p.id+'">'+(p.category==='Accesorios'?['Única']:['CH','M','G','EG']).map(s=>'<option>'+s+'</option>').join('')+'</select><button class="primary" data-add="'+p.id+'">Agregar</button></div><a class="secondary customize-link" href="personalizar.html?prenda='+p.id+'">Personalizar ✦</a></article>').join('')||'<p>No encontramos prendas con esa búsqueda.</p>';
}
const unitPrice=x=>catalog[x.id].price+(x.design?200:0);
function update(){
  try{
    localStorage.setItem('xochi-cart',JSON.stringify(cart))
  }catch{}
  $('#count').textContent=cart.reduce((s,x)=>s+x.qty,0);
  $('#cart-items').innerHTML=cart.map((x,i)=>'<div class="cart-line"><div><strong>'+esc(catalog[x.id].name+(x.design?' personalizado':''))+'</strong><br>'+esc(x.size)+(x.design?'<br><small>'+esc(x.design.motif)+' · '+esc(x.design.fabric)+' · '+esc(x.design.initials||'Sin texto')+'</small>':'')+' · '+money(unitPrice(x)*x.qty)+'</div><div><button data-dec="'+i+'" aria-label="Quitar una unidad">−</button> '+x.qty+' <button data-inc="'+i+'" aria-label="Agregar una unidad">+</button></div></div>').join('')||'<p>Tu bolsa está vacía.</p>';
  $('#total').textContent=money(cart.reduce((s,x)=>s+unitPrice(x)*x.qty,0));
  $('#checkout').disabled=!cart.length;
  $('#order').textContent='';
}
let timer;
function toast(t){
  $('#toast').textContent=t;
  $('#toast').classList.add('show');
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').classList.remove('show'),2200)
}
if($('#filters')){
  $('#filters').addEventListener('click',e=>{
    if(e.target.dataset.filter){
      category=e.target.dataset.filter;
      render()
    }
  });
  $('#search').addEventListener('input',render);
  $('#products').addEventListener('click',e=>{
    if(e.target.dataset.add===undefined)return;
    const id=Number(e.target.dataset.add),size=$('#size-'+id).value,item=cart.find(x=>x.id===id&&x.size===size&&!x.design);
    if(item)item.qty=Math.min(99,item.qty+1);else cart.push({id,size,qty:1});
    update();
    toast('Prenda agregada a tu bolsa')
  });
}
$('#bag').onclick=()=>$('#cart').showModal();
$('#close').onclick=()=>$('#cart').close();
$('#cart-items').onclick=e=>{
  const d=e.target.dataset;
  if(d.inc!==undefined)cart[d.inc].qty=Math.min(99,cart[d.inc].qty+1);else if(d.dec!==undefined){
    if(--cart[d.dec].qty===0)cart.splice(d.dec,1)
  }else return;
  update()
};
$('#checkout').onclick=()=>location.href='checkout.html';
$('#menu').onclick=()=>{
  $('#nav').classList.toggle('open');
  $('#menu').setAttribute('aria-expanded',$('#nav').classList.contains('open'))
};
$('#nav').onclick=()=>{
  $('#nav').classList.remove('open');
  $('#menu').setAttribute('aria-expanded','false')
};
if($('#contact'))$('#contact').onsubmit=e=>{
  e.preventDefault();
  $('#contact-status').textContent='Mensaje preparado. Este sitio de demostración aún no cuenta con un servicio de envío.'
};
$('#year').textContent=new Date().getFullYear();
if($('#products'))render();
update();
if($('#tipo')){
  const t=new URLSearchParams(location.search).get('tipo');
  if([...$('#tipo').options].some(o=>o.value===t))$('#tipo').value=t;
}
const current=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('nav a').forEach(a=>{
  if(a.getAttribute('href')===current)a.setAttribute('aria-current','page')
});
