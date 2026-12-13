import { patternsFeed } from "./patterns-feed.mjs";
import { latestNews } from "./news-feed.mjs";
import { readFileSync,writeFileSync,existsSync,renameSync,mkdirSync } from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
const lists=["patterns","news"];
const links=x=>new Set(x.feeds.flatMap(f=>f.posts.map(p=>p.link)));
const count=(a,b)=>[...links(a)].filter(l=>!links(b).has(l)).length;
function validate(batch,kind){
 if(!batch?.feeds?.length||!Number.isFinite(batch.checked)||batch.checked>Date.now()+60000)throw Error("Missing or invalid "+kind);
 const sources=new Set();
 for(const f of batch.feeds){
  if(!f.source||sources.has(f.source)||!Array.isArray(f.posts)||!f.posts.length)throw Error("Check sources: "+kind);
  sources.add(f.source);
  for(const p of f.posts){
   const link=new URL(p.link);
   if(link.protocol!=="https:"||link.username||link.password||!p.title||typeof p.title!=="string"||/[<>]/.test(p.title)||!Number.isFinite(p.published)||p.published>batch.checked+60000)throw Error("Invalid public item: "+f.source);
   if(kind==="news"&&p.source!==f.source)throw Error("Mismatched source");
  }
 }
}
export function assemble(previous,incoming,kind){
 const live=incoming?.feeds?.filter(f=>f.posts.length)||[];
 if(!live.length)return previous;
 const held=previous.feeds.filter(f=>!live.some(n=>n.source===f.source)).map(f=>({...f,posts:f.posts.filter(p=>kind!=="news"||p.published>=Date.now()-90*86400000)})).filter(f=>f.posts.length);
 const feeds=[...live,...held],sourceCount=incoming.sourceCount||previous.sourceCount;
 const next={checked:incoming.checked,feeds,sourceCount,priorSources:held.length,partial:live.length<sourceCount};
 validate(next,kind);
 return count(next,previous)||count(previous,next)?next:previous;
}
const hash=str=>createHash("sha256").update(str).digest("hex");
const atomic=(file,text)=>{writeFileSync(file+".tmp",text);renameSync(file+".tmp",file)};
async function run(){
 const file="public-feeds.json",candidate=".review/candidate.json",original=readFileSync(file,"utf8"),prev=JSON.parse(original);
 if(process.argv.includes("--apply")){
   const doc=JSON.parse(readFileSync(candidate,"utf8"));
   if(doc.base!==hash(original)||Date.now()-doc.time>24*3600000)throw Error("Stale candidate. Refresh again.");
   let added=0;
   for(const key of lists){
    validate(doc.data[key],key);
    if(doc.data[key].checked<prev[key].checked||links(doc.data[key]).size<.7*links(prev[key]).size)throw Error("Regression: "+key);
    added+=count(doc.data[key],prev[key])+count(prev[key],doc.data[key]);
   }
   if(!added){console.log("Unchanged, no write.");return}
   atomic(file,JSON.stringify(doc.data));console.log("Applied reviewed data");return;
 }
 const responses=await Promise.allSettled([patternsFeed(),latestNews()]);
 const data={};let failed=false;
 for(const [i,key] of lists.entries()){
   const batch=responses[i].value,good=batch?.feeds.filter(f=>f.posts.length)||[];
   if(!good.length)failed=true;
   data[key]=assemble(prev[key],batch,key);
   console.log(key,JSON.stringify({configured:batch?.sourceCount||prev[key].sourceCount,responding:batch?.feeds.length||0,withItems:good.length,items:good.flatMap(f=>f.posts).length,added:count(data[key],prev[key]),removed:count(prev[key],data[key])}));
 }
 mkdirSync(".review",{recursive:true});
 atomic(candidate,JSON.stringify({base:hash(original),time:Date.now(),data},null,2));
 console.log("Review .review/candidate.json before node refresh.mjs --apply");
 if(failed)process.exitCode=2;
}
if(resolve(process.argv[1]||"")===fileURLToPath(import.meta.url))await run();
