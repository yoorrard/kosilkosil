import {readFileSync,writeFileSync} from 'node:fs';
import {patternsFeed} from './patterns-feed.mjs';
import {latestNews} from './news-feed.mjs';
import {assemble} from './refresh.mjs';

const failures=[];
for(const [key,collect] of [['news',latestNews],['patterns',patternsFeed]]){
 const file=key+'.json',prev=JSON.parse(readFileSync(file,'utf8'));
 const current=await collect();
 const active=current.feeds.filter(s=>s.posts.length);
 if(active.length<3 || current.checked<prev.checked){
  console.warn('::warning::Keeping previous '+key);
  failures.push(key); continue;
 }
 const base={...prev,feeds:prev.feeds.filter(f=>!f.source.startsWith('Mastodon #')&&!f.posts.some(p=>p.title.startsWith('[영문]')))};
 const merged=assemble(base,current,key);
 const total=doc=>doc.feeds.reduce((n,s)=>n+s.posts.length,0);
 if(total(merged)<total(base)*0.7)throw Error('Unexpected drop in '+key);
 const doc={...merged,checked:current.checked,sourceCount:current.sourceCount,priorSources:merged.feeds.length-active.length,partial:active.length<current.sourceCount,active:active.length};
 console.log(key,'active',active.length,'total',total(doc));
 writeFileSync(file,JSON.stringify(doc));
}
if(failures.length===2)throw Error('No healthy feeds');
