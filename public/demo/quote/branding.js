'use strict';
const builtin=()=>({id:'original',name:'Northline Exteriors',logo:'',showName:true,primary:'#165fde',secondary:'#122642',services:[...originalTrades]});
const requestKey=id=>'gld.demo.session.'+id;
const validColor=v=>/^#[0-9a-fA-F]{6}$/.test(v);
function companySlug(p){
 return p.id==='original'?'northline':p.name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').slice(0,60).replace(/^-|-$/g,'')||'contractor';
}
function logo(p=brand){
 if(!p.logo&&p.name===builtin().name)return defaultLogo();
 const name=esc(p.name||'Your company');
 const mark=p.logo?'<img src="'+esc(p.logo)+'" alt="'+(p.showName?'':name)+'">':defaultLogo().match(/<svg.*?<\/svg>/)[0];
 const only=p.logo&&!p.showName;
 return '<div class="north personalized'+(only?' image-only':'')+(p.logo&&p.darkPlate?' dark-logo':'')+(name.length>28?' long-name':'')+'">'+mark+(only?'':'<div>'+name+'</div>')+'</div>';
}
function rgbValues(hex){return hex.slice(1).match(/../g).map(pair=>parseInt(pair,16))}
function mix(base,over,amount){
 const b=rgbValues(over);
 return '#'+rgbValues(base).map((v,i)=>Math.round(v+(b[i]-v)*amount).toString(16).padStart(2,'0')).join('');
}
function brightness(hex){
 const [r,g,b]=rgbValues(hex).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
function readable(hex,threshold=.15){
 let result=hex;
 while(brightness(result)>threshold)result=mix(result,'#000000',.08);
 return result;
}
function applyStyle(p,root=document.documentElement){
 const ink=readable(p.secondary,.12),line=readable(p.primary),light=brightness(p.primary)>.18;
 const vars={
  '--brand':p.primary,'--brand-dark':p.secondary,'--ink':ink,'--blue':line,'--link-color':line,'--outline':mix(ink,line,.19),
  '--on-brand':light?'#080a0c':'#ffffff','--pale':mix('#ffffff',p.primary,.085),
  '--line-tint':mix('#ffffff',line,.44),'--hover':light?mix(p.primary,'#ffffff',.14):mix(p.primary,'#000000',.14),
  '--action-hover':mix('#ffffff',p.primary,.04),'--focus':line+'80'
 };
 for(const n of [7,11,14,15,20,25,28,34,39,43,49,63,68,76,77,79,93]){
  vars['--art'+n]=mix('#ffffff',brightness(p.primary)>.82?line:p.primary,n/100);
 }
 for(const [k,v] of Object.entries(vars))root.style.setProperty(k,v);
 if(root===document.documentElement){
  document.title=p.name+' · Estimate demo by Geek Life Development';
  const favicon=$('link[rel=icon]');
  favicon.href=p.logo||'assets/mark.svg';
  favicon.type=p.logo?p.logo.slice(5,p.logo.indexOf(';')):'image/svg+xml';
 }
}
