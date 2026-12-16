import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {inquiry,deliver} from '../netlify/functions/lib/bridge.mjs';
const source=readFileSync(new URL('../src/components/VisitSource.astro',import.meta.url),'utf8').split('<script is:inline>')[1].split('</script>')[0];
function visit(url,storage,referrer=''){
  const inputs={gld_first:{},gld_recent:{},gld_content:{}};
  const form={elements:{namedItem:k=>inputs[k]},addEventListener(){}};
  runInNewContext(source,{URL,URLSearchParams,location:new URL(url,'https://geeklifedevelopment.com'),
    document:{referrer,querySelectorAll:()=>[form]},sessionStorage:storage});
  return Object.values(inputs).map(i=>i.value);
}
test('campaign across pages, paid and organic, and visit reset',()=>{
  const mem=new Map();
  const storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
  visit('/?utm_source=instantly&utm_medium=email&email=private',storage);
  visit('/?utm_source=facebook&utm_medium=organic_social&utm_content=gld-2026-12-16-reel',storage);
  assert.deepEqual(visit('/contact',storage),['instantly','facebook_organic','gld-2026-12-16-reel']);
  assert(!JSON.stringify([...mem]).includes('private'));
  visit('/contact/thanks',storage);
  assert.deepEqual(visit('/book',storage),['','','']);
  assert.equal(visit('/book?utm_source=facebook&utm_medium=cpc',null)[0],'facebook_paid');
  assert.equal(visit('/book',null,'https://m.facebook.com/post')[0],'facebook');
  assert.equal(visit('/book',null,'https://notfacebook.com/')[0],'');
});
test('only designated fields and forms, no message forwarding or deploy-preview submissions',async()=>{
  for(const form_name of ['quote','discovery-call']){
    const raw={id:'site-test',created_at:new Date().toISOString(),form_name,data:{email:'test@example.com',message:'private message',budgetRange:'private budget',heard_from:'referral'}};
    const data=inquiry(raw);
    assert.equal(data.reported,'referral');
    assert.doesNotMatch(JSON.stringify(data),/private/);
    assert.equal(inquiry({...raw,form_name:'other'}),null);
    assert.equal(inquiry({...raw,data:{...raw.data,'bot-field':'filled'}}),null);
    await deliver({enabled:false},data,()=>assert.fail('preview sent data'));
  }
});
