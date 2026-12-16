import {createPrivateKey,sign} from 'node:crypto';

const endpoint='https://geeklifegrowthengine.netlify.app/.netlify/functions/website-inquiry';
const clip=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const allowed=new Set(['facebook_organic','facebook_paid','facebook','instantly','referral','website','other']);

// Only verified Netlify form events call this function. Never copy messages,
// IP addresses, budgets, full referrers, URL queries, or the raw submission.
export function inquiry(payload){
  const d=payload?.data;
  const form=payload?.form_name||d?.['form-name'];
  if(!d||!['quote','discovery-call'].includes(form)||d['bot-field'])return null;
  if(typeof payload.id!=='string'||!payload.created_at||!d.email)throw Error('Incomplete verified submission');
  return {kind:'inquiry',form,id:payload.id,submitted_at:payload.created_at,
    email:clip(d.email,320),contact_name:clip(d.name,120),company:clip(d.company,160),project:clip(d.projectType,100),
    reported:allowed.has(d.heard_from)?d.heard_from:null,first_channel:allowed.has(d.gld_first)?d.gld_first:null,
    recent_channel:allowed.has(d.gld_recent)?d.gld_recent:null,
    content_key:/^gld-\d{4}-\d{2}-\d{2}-(text|photo|reel)$/.test(d.gld_content)?d.gld_content:null};
}

export async function deliver(settings,data,send=fetch,now=Date.now){
  if(!settings.enabled||!data)return;
  const privateKey=createPrivateKey({format:'der',type:'pkcs8',key:Buffer.from(settings.signing,'base64')});
  for(let attempt=0;attempt<3;attempt++){
    const body=JSON.stringify({...data,deployment:settings.deployment,timestamp:now()});
    const signature=sign(null,Buffer.from(body),privateKey).toString('base64url');
    try{
      const res=await send(endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-GLD-Signature':signature},
        body,redirect:'error',signal:AbortSignal.timeout(7500)});
      if(res.ok&&(await res.json()).accepted===true)return;
    }catch{/* Keep retries and logs free of form contents. */}
    if(attempt<2)await new Promise(resolve=>setTimeout(resolve,450*(attempt+1)));
  }
  throw Error('Hub delivery not confirmed. Review Netlify Forms.');
}
