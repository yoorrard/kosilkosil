import {readFileSync,writeFileSync} from 'node:fs';
import {patternsFeed} from './patterns-feed.mjs';
import {latestNews} from './news-feed.mjs';
import {assemble} from './refresh.mjs';

const failures=[];
for(const [key,collect] of [['news',latestNews],['patterns',patternsFeed]]){
 try {
 const file=key+'.json',prev=JSON.parse(readFileSync(file,'utf8'));
 const current=await collect();
 const active=current.feeds.filter(s=>s.posts.length);
 // Previously retained feeds can grow while the number of responding sources stays steady.
 const minimum=Math.max(3,Math.ceil(Math.min(prev.feeds.length,prev.active||prev.feeds.length)*0.35));
 console.log(key,'checked',current.sourceCount,'returned',current.feeds.length,'with matching items',active.length);
 if(active.length<minimum || current.checked<=prev.checked){
  console.warn('::warning::Keeping previous '+key);
  failures.push(key); continue;
 }
 const base={...prev,feeds:prev.feeds.filter(f=>!f.source.startsWith('Mastodon #')&&!f.posts.some(p=>p.title.startsWith('[영문]')))};
 // Carry forward valid items that aged off short RSS pages. Never change publication dates.
 if(key==="news"){
  for(const f of active){
   const existing=base.feeds.find(old=>old.source===f.source);
   const byLink=new Map();
   for(const p of [...f.posts,...(existing?.posts||[])]) {
    if(p.published<Date.now()-90*86400000||byLink.has(p.link)||!/[가-힣]/.test(p.title))continue;
    byLink.set(p.link,p);
   }
   f.posts=[...byLink.values()].sort((a,b)=>b.published-a.published).slice(0,30);
  }
 }
 const merged=assemble(base,current,key);
 const total=doc=>doc.feeds.reduce((n,s)=>n+s.posts.length,0);
 if(total(merged)<total(base)*0.7)throw Error('Unexpected drop in '+key);
 const audit=key==="news"?{
  unavailable:current.unavailable,
  noMatches:current.feeds.filter(f=>!f.posts.length).map(f=>f.source)
 }:{};
 if(key==="news"&&new Set([...active.map(f=>f.source),...audit.unavailable,...audit.noMatches]).size!==current.sourceCount)throw Error("Unaccounted source");
 const runs=[...(prev.runs||[]),{checked:current.checked,active:active.length,items:total(merged)}].slice(-60);
 const doc={...merged,...audit,runs,checked:current.checked,sourceCount:current.sourceCount,priorSources:merged.feeds.length-active.length,partial:active.length<current.sourceCount,active:active.length,contributing:active.map(f=>f.source)};
 console.log(key,'active',active.length,'total',total(doc));
 if(Buffer.byteLength(JSON.stringify(doc))>550000)throw Error('Payload too large');
 writeFileSync(file,JSON.stringify(doc));
 } catch {
  failures.push(key);
  console.warn('::warning::Could not safely update '+key+'; retained its last valid list');
 }
}
if(failures.length===2)throw Error('No healthy feeds');
