'use strict';
// Dedicated server-only OCR transport. The caller must supply official book image bytes,
// never student uploads. A vision request cannot fall back to Gemini or a text-only model.
const MODELS = Object.freeze({ cloudflare: '@cf/qwen/qwen3.8-27b', groq: 'qwen/qwen3.8-27b' });
const MAX_IMAGE_BASE64 = 5_000_000;
function convert(messages) {
  let count = 0;
  if (!Array.isArray(messages)) throw Error('invalid_messages');
  const normalized = messages.map(m => {
    if (m.role !== 'user' || !Array.isArray(m.content)) throw Error('invalid_vision_message');
    return { role: 'user', content: m.content.map(p => {
      if (p.type === 'text' && typeof p.text === 'string') return {type:'text',text:p.text};
      if (p.type !== 'image' || !/^image\/(?:png|jpeg|webp)$/.test(p.mimeType || '') ||
          typeof p.data !== 'string' || p.data.length > MAX_IMAGE_BASE64 ||
          !/^[A-Za-z0-9+/]+={0,2}$/.test(p.data)) throw Error('invalid_image');
      count++;
      return {type:'image_url',image_url:{url:'data:'+p.mimeType+';base64,'+p.data}};
    })};
  });
  if (count !== 1) throw Error('one_image_required');
  return normalized;
}
async function generateVisionChat({messages,maxTokens=1800,timeoutMs=30000,validateText,providers=['cloudflare','groq'],fetchImpl=globalThis.fetch}={}) {
  const attempts = [];
  // Only enable a provider after confirming its account cannot incur charges.
  const verifiedFree = new Set(String(process.env.SCHOOLBOOK_VISION_FREE_PROVIDERS || '').split(',').map(p => p.trim().toLowerCase()).filter(Boolean));
  let converted;
  try { converted = convert(messages); }
  catch { return {ok:false,status:400,error:'invalid_vision_input',attempts}; }
  const targets = {
    cloudflare: {token:process.env.CLOUDFLARE_LLM_AI_TOKEN, configured:!!process.env.CLOUDFLARE_LLM_ACCOUNT_ID,
      url:'https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(process.env.CLOUDFLARE_LLM_ACCOUNT_ID||'')+'/ai/v1/chat/completions'},
    groq:{token:process.env.GROQ_API_KEY,configured:true,url:'https://api.groq.com/openai/v1/chat/completions'}
  };
  for (const provider of [...new Set(providers)].filter(p => Object.hasOwn(MODELS,p) && verifiedFree.has(p))) {
    const target=targets[provider],model=MODELS[provider];
    if (!target.token || !target.configured) continue;
    try {
      const body={model,messages:converted,temperature:0,max_completion_tokens:Math.min(1800,Math.max(1,maxTokens)),response_format:{type:'json_object'},stream:false};
      if(provider==='cloudflare') body.store=false;
      const response=await fetchImpl(target.url,{method:'POST',headers:{Authorization:'Bearer '+target.token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(timeoutMs)});
      const data=await response.json().catch(()=>({}));
      const choice=data?.choices?.[0]??data?.result?.choices?.[0];
      const text=typeof choice?.message?.content==='string'?choice.message.content:'';
      // Do not accept blocked/incomplete outputs or retry on a safety refusal.
      const blocked=['content_filter','safety'].includes(choice?.finish_reason)||!!choice?.message?.refusal;
      const ok=response.ok&&!blocked&&choice?.finish_reason==='stop'&&!!text.trim()&&(!validateText||validateText(text));
      attempts.push({provider,model,status:blocked?422:response.ok&&!ok?502:response.status,ok});
      if(ok) return {ok:true,status:200,provider,model,text,attempts};
      if(blocked) return {ok:false,status:422,error:'content_blocked',attempts};
    } catch { attempts.push({provider,model,status:502,ok:false}); }
  }
  return {ok:false,status:503,error:'verified_vision_unavailable',attempts};
}
module.exports={generateVisionChat,MODELS};
