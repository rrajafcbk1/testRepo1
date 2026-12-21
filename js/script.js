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
form.onsubmit=e=>{e.preventDefault();document.getElementById('status').textContent='Demo only: your email was not saved. Connect this form to a server.';};
