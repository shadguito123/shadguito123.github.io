'use strict';
const shapes={
  huipil:'M175 92 L105 123 51 218 115 253 151 209 151 430 349 430 349 209 385 253 449 218 395 123 325 92 Q250 170 175 92Z',
  blusa:'M175 92 L110 125 55 200 115 240 152 195 155 380 345 380 348 195 385 240 445 200 390 125 325 92 Q250 170 175 92Z',
  camisa:'M175 92 L105 120 55 280 115 300 151 205 151 430 349 430 349 205 385 300 445 280 395 120 325 92 L250 130Z',
  vestido:'M175 85 L98 128 59 210 118 242 155 190 177 245 90 460 410 460 323 245 345 190 382 242 441 210 402 128 325 85 Q250 158 175 85Z',
  rebozo:'M90 100 L400 140 410 390 100 350Z',
  falda:'M175 115 L325 115 430 450 70 450Z'
};
Object.assign(shapes,{
  "guayabera": "M145 95 L95 125 52 210 115 240 150 202 150 430 350 430 350 202 385 240 448 210 405 125 355 95 285 82 250 135 215 82Z",
  "jorongo": "M195 82 Q250 115 305 82 L440 360 365 425 135 425 60 360Z",
  "chaleco": "M175 85 L140 110 120 190 154 230 154 425 346 425 346 230 380 190 360 110 325 85 250 170Z",
  "pantalon": "M150 85 H350 L375 440 H265 L250 235 235 440 H125Z",
  "tunica": "M175 85 L105 115 58 240 115 270 150 210 120 455 H380 L350 210 385 270 442 240 395 115 325 85 Q250 165 175 85Z",
  "quechquemitl": "M200 85 Q250 130 300 85 L440 255 250 450 60 255Z",
  "infantil": "M190 135 L130 150 85 220 140 250 165 215 165 385 335 385 335 215 360 250 415 220 370 150 310 135 Q250 195 190 135Z",
  "vestidoinfantil": "M195 125 L140 145 100 205 148 235 175 190 190 265 115 430 H385 L310 265 325 190 352 235 400 205 360 145 305 125 Q250 180 195 125Z",
  "bolsa": "M120 190 H380 L410 430 H90Z",
  "cinturon": "M50 205 H450 V315 H50Z",
  "panuelo": "M250 65 L440 260 250 455 60 260Z",
  "sudadera": "M185 92 Q250 20 315 92 L398 125 455 320 390 340 350 210 350 430 150 430 150 210 110 340 45 320 102 125Z"
});
const svg=$('#design-svg'),form=$('#design-form'),garment=$('#garment');
let back=false;
garment.innerHTML=catalog.map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('');
const param=Number(new URLSearchParams(location.search).get('prenda'));
if(catalog[param])garment.value=param;
function design(){
  return {
    fabric:$('#fabric').value,
    thread:$('#thread').value,
    motif:$('#motif').value,
    placement:$('#placement').value,
    initials:$('#initials').value.trim(),
    notes:$('#notes').value.trim()
  }
}
function paint(){
  const p=catalog[+garment.value],d=design(),shape=shapes[p.image],size=$('#design-size');
  if(p.category==='Accesorios'){
    if(size.options.length!==1)size.innerHTML='<option>Única</option>'
  }else if(size.options.length===1){
    size.innerHTML='<option>CH</option><option selected>M</option><option>G</option><option>EG</option>'
  }
  let pattern='';
  if(d.motif!=='ninguno'){
    for(let y=115;y<460;y+=56)for(let x=75;x<450;x+=56){
      if(d.placement==='pecho'&&y>230||d.placement==='bajo'&&y<340)continue;
      let motif=d.motif==='floral'?'<path d="M0 -17Q22 -25 13 -5Q32 7 12 12Q5 32 -7 14Q-30 20 -16 0Q-25 -20 0 -17Z"/><circle r="5" fill="'+d.fabric+'"/>':d.motif==='geometrico'?'<path d="M0 -22 22 0 0 22 -22 0Z M0 -12 -12 0 0 12 12 0Z" fill-rule="evenodd"/>':'<path d="M-20 17V-17H17V9H-8V-3H7" fill="none" stroke="'+d.thread+'" stroke-width="5"/>';
      pattern+='<g transform="translate('+x+' '+y+')" fill="'+d.thread+'">'+motif+'</g>'
    }
  }
  svg.innerHTML='<defs><clipPath id="garment-clip"><path d="'+shape+'"/></clipPath></defs><rect width="500" height="520" rx="16" fill="#eadbc4"/><ellipse cx="250" cy="480" rx="158" ry="16" fill="#302922" opacity=".13"/><path d="'+shape+'" fill="'+d.fabric+'" stroke="#514239" stroke-width="3"/><g clip-path="url(#garment-clip)">'+pattern+(p.image==='camisa'&&!back?'<path d="M250 130V430" stroke="#514239" stroke-width="2"/>':'')+(d.initials&&!back?'<rect x="180" y="255" width="140" height="32" rx="5" fill="'+d.fabric+'"/><text x="250" y="277" font-size="16" text-anchor="middle" fill="'+d.thread+'" font-family="Arial" font-weight="bold">'+esc(d.initials)+'</text>':'')+'</g>';
  $('#preview-label').textContent=p.name+' · '+(back?'Espalda (ilustrativa)':'Frente')+' · '+size.value;
  $('#design-price').textContent=money(p.price+200);
}
form.addEventListener('input',paint);
form.addEventListener('change',paint);
$('#flip').onclick=()=>{
  back=!back;
  $('#flip').textContent=back?'Ver frente':'Ver espalda';
  paint()
};
form.addEventListener('reset',()=>setTimeout(()=>{
  back=false;
  $('#flip').textContent='Ver espalda';
  paint()
},0));
form.addEventListener('submit',e=>{
  e.preventDefault();
  cart.push({id:+garment.value,size:$('#design-size').value,qty:1,design:design()});
  update();
  toast('Diseño personalizado agregado');
  $('#cart').showModal()
});
$('#download-design').onclick=()=>{
  const clone=svg.cloneNode(true);
  clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='XOCHI-mi-diseno.svg';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000)
};
paint();
