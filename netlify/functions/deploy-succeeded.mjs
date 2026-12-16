import settings from './lib/build-key.mjs';
import {deliver} from './lib/bridge.mjs';

// Verify the path without posting a test form or creating a fake lead.
export default async request=>{
  if(settings.enabled){
    const {payload}=await request.json();
    if(payload?.id===settings.deployment)await deliver(settings,{kind:'check'});
  }
  return new Response(null,{status:204});
};
