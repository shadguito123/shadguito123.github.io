'use strict';
const rates={MX:150,US:550,CA:650,ES:850};
const form=document.querySelector('#checkout-form');
async function api(path,opts){
  const r=await fetch(path,opts);
  const data=await r.json();
  if(!r.ok)throw Error(data.error||'No disponible');
  return data
}
if(form){
  let enabled=false;
  const pay=document.querySelector('#pay');
  function summary(){
    const subtotal=cart.reduce((s,x)=>s+unitPrice(x)*x.qty,0),shipping=cart.length?rates[$('#country').value]:0;
    $('#checkout-items').innerHTML=cart.map(x=>'<div class="checkout-line"><img src="assets/'+catalog[x.id].image+'.svg" alt=""><div><strong>'+esc(catalog[x.id].name)+(x.design?' · Personalizado':'')+'</strong><br>'+esc(x.size)+' × '+x.qty+'</div><strong>'+money(unitPrice(x)*x.qty)+'</strong></div>').join('')||'<p>Tu bolsa está vacía.</p>';
    $('#subtotal').textContent=money(subtotal);
    $('#shipping').textContent=money(shipping);
    $('#grand-total').textContent=money(subtotal+shipping);
    pay.disabled=!enabled||!cart.length
  }
  $('#country').onchange=summary;
  summary();
  api('/api/config').then(c=>{
    enabled=c.checkout;
    $('#payment-mode').textContent=c.checkout?'Modo de prueba Stripe disponible (sin cobros reales)':'Pago sin conectar: configura Stripe en el servidor.';
    summary()
  }).catch(()=>$('#payment-mode').textContent='Abre la tienda desde el servidor Node.js para habilitar pagos.');
  form.onsubmit=async e=>{
    e.preventDefault();
    pay.disabled=true;
    $('#pay-status').textContent='Preparando sesión segura…';
    try{
      const result=await api('/api/checkout',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({cart,country:$('#country').value,locale:$('#locale').value})
      });
      const url=new URL(result.url);
      if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com')throw Error('Destino de pago inesperado');
      location.href=url.href
    }catch(e){
      $('#pay-status').textContent=e.message;
      summary()
    }
  }
}
async function track(id,target){
  try{
    const result=await api('/api/order/'+encodeURIComponent(id));
    target.textContent='Pedido: '+id+' · Estado: '+result.status+' · Total: '+money(result.total/100);
    return result
  }catch(e){
    target.textContent=e.message
  }
}
const tracking=$('#track-form');
if(tracking)tracking.onsubmit=e=>{
  e.preventDefault();
  track($('#track-id').value.trim(),$('#track-result'))
};
const conf=$('#confirmation-result');
if(conf){
  const id=new URLSearchParams(location.search).get('order');
  if(!id){
    $('#confirmation-title').textContent='Pedido no identificado';
    conf.textContent='Consulta el estado desde tu identificador.'
  }else track(id,conf).then(r=>{
    $('#confirmation-title').textContent=r?.status==='pagado'?'Pago verificado':'Pedido pendiente de verificación';
    if(r?.status==='pagado'){
      cart=[];
      update()
    }
  })
}
