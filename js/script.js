const $=s=>document.querySelectorAll(s);
$('#answers button').forEach(b=>b.onclick=()=>{
 $('#answers button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 feedback.textContent=b.textContent==='30'?'Correct. 10% is 20 and 5% is 10, so 15% is 30.':'Not yet. Find 10% first, then add half of that.';
});
$('[data-f]').forEach(b=>b.onclick=()=>{
 $('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('.course').forEach(c=>c.hidden=b.dataset.f!=='all'&&c.dataset.c!==b.dataset.f);
});
year.textContent=new Date().getFullYear();
form.onsubmit=async e=>{
 e.preventDefault();
 const out=document.getElementById('status'),btn=form.querySelector('button');
 btn.disabled=true;
 out.textContent='Signing you up...';
 try{
  const r=await fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.querySelector('input').value})});
  const data=await r.json();
  if(!r.ok)throw new Error(data.error);
  form.reset();
  out.textContent='Thanks! You are signed up for course updates.';
 }catch(err){
  out.textContent='Could not sign you up. Please try again later.';
 }
 btn.disabled=false;
};
