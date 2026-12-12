'use strict';
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('reveal-visible');
      observer.unobserve(entry.target)
    }
  }),{threshold:.05});
  document.querySelectorAll('.feature,.timeline article,.flyer-card,.values article').forEach(el=>{
    el.classList.add('reveal-ready');
    observer.observe(el)
  })
}
const memBoard=document.querySelector('#memory-board');
if(memBoard){
  const facts=[
    'Conoce quién elaboró tu prenda y reconoce su trabajo.',
    'Cuida las prendas para prolongar su vida útil.',
    'Repara pequeños daños antes de desechar la ropa.',
    'Respeta los motivos y significados de cada comunidad.',
    'Busca materiales de origen transparente.',
    'Reutiliza los textiles y evita compras innecesarias.'
  ];
  let first=null,locked=false,moves=0,pairs=0,pending=null;
  const msg=document.querySelector('#memory-status');
  function start(){
    clearTimeout(pending);
    first=null;
    locked=false;
    moves=0;
    pairs=0;
    document.querySelector('#moves').textContent=0;
    document.querySelector('#pairs').textContent='0 / 6';
    msg.textContent='Selecciona dos cartas.';
    const memoryCatalog=catalog.slice(0,6);
    const deck=[...memoryCatalog,...memoryCatalog];
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]]
    }
    memBoard.innerHTML='';
    deck.forEach((p,i)=>{
      const b=document.createElement('button');
      b.className='memory-card';
      b.type='button';
      b.dataset.id=p.id;
      b.setAttribute('aria-label','Carta '+(i+1)+' oculta');
      b.innerHTML='<span class="memory-inner"><span class="memory-face memory-front">✿</span><span class="memory-face memory-back" aria-hidden="true"><img src="assets/'+p.image+'.svg" alt=""><span>'+p.name+'</span></span></span>';
      b.onclick=()=>{
        if(locked||b===first||b.classList.contains('matched'))return;
        b.classList.add('open');
        b.setAttribute('aria-label',p.name);
        if(!first){
          first=b;
          return
        }
        moves++;
        document.querySelector('#moves').textContent=moves;
        if(first.dataset.id===b.dataset.id){
          first.classList.add('matched');
          b.classList.add('matched');
          first.disabled=true;
          b.disabled=true;
          pairs++;
          document.querySelector('#pairs').textContent=pairs+' / 6';
          msg.textContent=pairs===6?'¡Felicidades! Completaste el memorama en '+moves+' movimientos.':'¡Pareja encontrada! '+facts[p.id];
          first=null
        }else{
          locked=true;
          const a=first;
          pending=setTimeout(()=>{
            [a,b].forEach(c=>{
              c.classList.remove('open');
              c.setAttribute('aria-label','Carta oculta')
            });
            first=null;
            locked=false;
            msg.textContent='Inténtalo de nuevo.'
          },850)
        }
      };
      memBoard.append(b)
    })
  }
  document.querySelector('#restart-game').onclick=start;
  start();
}
document.querySelectorAll('.flyer-download').forEach(b=>b.onclick=()=>{
  const card=b.closest('.flyer-card'),id=b.dataset.flyer,link=document.createElement('a');
  link.href='assets/flyer-'+id+'.svg';
  link.download='XOCHI-flyer-'+id+'.svg';
  link.click()
});
