import settings from './lib/build-key.mjs';
import {deliver,inquiry} from './lib/bridge.mjs';

// Netlify verifies the platform event before invoking submission-created.
export default async request=>{
  if(!settings.enabled)return new Response(null,{status:204});
  const {payload}=await request.json();
  await deliver(settings,inquiry(payload));
  return new Response(null,{status:204});
};
