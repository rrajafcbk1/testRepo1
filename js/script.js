const $=s=>document.querySelectorAll(s);
$('#answers button').forEach(b=>b.onclick=()=>{
 $('#answers button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 const q=b.closest('.quiz').dataset;
 feedback.textContent=b.dataset.ok==='true'?q.right:q.wrong;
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
 out.textContent=form.dataset.loading;
 try{
  const r=await fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.querySelector('input').value})});
  const data=await r.json();
  if(!r.ok)throw new Error(data.error);
  form.reset();
  out.textContent=form.dataset.success;
 }catch(err){
  out.textContent=form.dataset.error;
 }
 btn.disabled=false;
};
