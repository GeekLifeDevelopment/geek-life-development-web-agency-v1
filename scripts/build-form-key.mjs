// Rotate on each deployment. Only the public verification material belongs in dist.
import {generateKeyPairSync} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';

const folder='netlify/functions/lib';
mkdirSync(folder,{recursive:true});
const deployment=process.env.DEPLOY_ID||'';
const production=process.env.CONTEXT==='production'&&process.env.SITE_ID==='38418c42-a696-4bbe-aaa8-09facb6435c4';
if(production&&!/^[0-9a-f]{24}$/.test(deployment))throw Error('Missing Netlify production deployment ID');
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const encode=(key,type)=>key.export({format:'der',type}).toString('base64');
const settings={enabled:production,deployment,signing:production?encode(privateKey,'pkcs8'):''};
writeFileSync(folder+'/build-key.mjs','export default '+JSON.stringify(settings)+';\n',{mode:0o600});
writeFileSync('dist/gld-inquiries-key.json',JSON.stringify({deployment,publicKey:encode(publicKey,'spki')}));
