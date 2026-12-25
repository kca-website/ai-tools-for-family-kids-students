const button=document.querySelector('#run'),status=document.querySelector('#status'),progress=document.querySelector('#progress'),result=document.querySelector('#result');
button.addEventListener('click',async()=>{
 button.disabled=true; result.textContent='';
 try {
  if(!navigator.gpu||!await navigator.gpu.requestAdapter()) throw Error('Δεν υπάρχει διαθέσιμη WebGPU.');
  status.textContent='Φόρτωση της βιβλιοθήκης και του μοντέλου…';
  const {CreateMLCEngine}=await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm');
  const engine=await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f32_1-MLC',{initProgressCallback:p=>{progress.value=p.progress;status.textContent=p.text;}});
  const started=performance.now();
  try{
   const response=await engine.chat.completions.create({messages:[{role:'user',content:'Εξήγησε σε δύο ελληνικές προτάσεις γιατί 1/2 = 2/4, χωρίς να αναφέρεις προσωπικά δεδομένα.'}],temperature:0,max_tokens:180});
   result.textContent=response.choices[0].message.content||'Κενή απάντηση.';
   status.textContent='Δοκιμή σε '+((performance.now()-started)/1000).toFixed(1)+' δευτερόλεπτα. Απαιτείται ανθρώπινος έλεγχος της απάντησης.';
  }finally{await engine.unload();}
 }catch(e){status.textContent='Η δοκιμή δεν ολοκληρώθηκε: '+e.message;}finally{button.disabled=false;}
});
