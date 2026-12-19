// Only these public feeds and the listed review index are fetched. No project data is sent.
const videoSources={"블루로즈 스튜디오": "UCMs01B0PQIs-MZJWlJD9jhw", "할리데이 니팅클럽": "UCvOOAT0kbwmO-KyqoA0T6fw", "옐로우위브스": "UCNU-nFCinFOSTtUDT0ILKZQ", "뽀블 bboble": "UC5jpFU7i5iuIU00nMvaPbtw", "호랑이털실": "UCC4LFT-4tBHSyv3Y0Ds4_dw", "우내": "UCbjOyoL5pNPgAVBnOk9PT8A", "니스일상": "UCYyBBZ9rBYjbA-oHENepISA", "Melloop Yarn": "UCn_qvlCWKeqaaMATC1zBRCw","쎄비 SEVY":"UCyZYfXT3Ukggeo6j9L7VwSg","뜨개하는상상씨": "UCvqwxquAc572oOVLyWh26wg", "니뜨TV": "UCJ-R86XtQJjvK7nCAKsd8yQ", "윤지의 실놀이": "UCNA-GD-oQBIVCGsa59wPL4g", "바늘비트": "UCEMLvrNnk-odKBwOGEXSHlw", "스웨터공방": "UCvXSLKPEkTTMBXI3KNP9wlA", "민이네 코바늘 작업소": "UCk-DiG4_Y_4OOBP-KwdmgWw", "뜨개 , ROOM": "UCrDmGfAupLCc_xquiWqzOAw", "리주니 뜨개공방": "UC41-ykISjsOEQqIA7-XjjMQ", "사랑뜨개": "UCmAOCrG1zm6Fz4liryHmDAg", "한미란의 니트클라스": "UCcgrUoncqth8GqR5Tfif_Ug", "블루밍제이": "UCTzdD9kfkxYz65jivq7zytA", "몽가뜨개": "UC5XcR030ZaixmK-jy6b6Tug", "청송뜨개실": "UC8XIDNcFAwayVwOUG9KQrMA", "뜨개조아": "UCTq-WtnjBObYJVr-tv0NacQ", "아델 핸드메이드": "UCanfXQ5hNSHwMtxOgg6ihnQ", "나무사랑": "UC3e1RMz8MAVdAyhm_-00XnA", "베이비니팅랩": "UCYUzpkgeEYBGy_9RJlvf-fA", "바늘이야기 김대리": "UCq_Ep9xux4bX_cgBJLf9Pfw"};
const additional={"울앤몰리": ["네이버 블로그", "https://blog.naver.com/woolymoly/", "https://rss.blog.naver.com/woolymoly.xml"], "어쭈구리 니팅": ["네이버 블로그", "https://blog.naver.com/iamarebel/", "https://rss.blog.naver.com/iamarebel.xml"], "하누 곰방": ["네이버 블로그", "https://blog.naver.com/crochet_hanu/", "https://rss.blog.naver.com/crochet_hanu.xml"],"청주뜨개방":["네이버 블로그","https://blog.naver.com/ass2292/","https://rss.blog.naver.com/ass2292.xml"],"손뜨개아지트":["네이버 블로그","https://blog.naver.com/knitagit/","https://rss.blog.naver.com/knitagit.xml"],"손뜨개에 담은 감성":["네이버 블로그","https://blog.naver.com/artistcong/","https://rss.blog.naver.com/artistcong.xml"],"Rami Knitting & Crochet":["네이버 블로그","https://blog.naver.com/fkal0208/","https://rss.blog.naver.com/fkal0208.xml"],"날마다 더 좋아집니다":["네이버 블로그","https://blog.naver.com/tarae3636/","https://rss.blog.naver.com/tarae3636.xml"],"Like I’m melting":["네이버 블로그","https://blog.naver.com/melting1030/","https://rss.blog.naver.com/melting1030.xml"],"이음니팅":["네이버 블로그","https://blog.naver.com/ghkdekdgofk/","https://rss.blog.naver.com/ghkdekdgofk.xml"],"뜨개하는 집사의 TODAY TOMORROW":["네이버 블로그","https://blog.naver.com/candypowder/","https://rss.blog.naver.com/candypowder.xml"],"뜨개로운 홀리랜드":["네이버 블로그","https://blog.naver.com/hollybrown/","https://rss.blog.naver.com/hollybrown.xml"],"초미공의 취미생활":["네이버 블로그","https://blog.naver.com/hohuk212/","https://rss.blog.naver.com/hohuk212.xml"],"아델코바늘의 뜨념뜨상":["네이버 블로그","https://blog.naver.com/nalda21/","https://rss.blog.naver.com/nalda21.xml"]};
const newsSources = ["artichoke", "ma9ma9", "animmalgu", "essay4023", "sosoblackdog", "binsan-1212", "kkosoonne", "oholycro", "story4", "mooongmong"].concat(Object.keys(videoSources),"국내 기사",Object.keys(additional));
const pressURL="https://news.google.com/rss/search?q="+encodeURIComponent("뜨개질 OR 뜨개모임 OR 코바늘 when:45d")+"&hl=ko&gl=KR&ceid=KR:ko";
// One public listing request per run. Only link, date and subject; no user names or review text.
async function materialNotes(){
 const source="앵콜스 사용 후기",posts=[];
 const response=await fetch("https://ancalls.com/board/product/list.html?board_no=4",{redirect:"error",signal:AbortSignal.timeout(7500)});
 if(!response.ok)throw Error("unavailable");
 let body="",len=0;
 const decoder=new TextDecoder();
 for await(const chunk of response.body){
  if((len+=chunk.length)>1500000)throw Error("too large");
  body+=decoder.decode(chunk,{stream:true});
 }
 const seen=new Set();
 for(const row of body.split(/<\/tr>/i)){
  const m=row.match(/<a href="\/article\/(?:구매-후기|%EA%B5%AC%EB%A7%A4-%ED%9B%84%EA%B8%B0)\/4\/(\d+)\/"[^>]*>([^<>]{1,180})<\/a>/i);
  const date=row.match(/<td[^>]*>(20\d\d-\d\d-\d\d)<\/td>/)?.[1];
  if(!m||!date)continue;
  const published=Date.parse(date+"T00:00:00+09:00");
  if(!Number.isFinite(published)||published>Date.now()||published<Date.now()-30*86400000)continue;
  const subject=m[2].match(/(?:^|[\s"'[(])([가-힣]{2,9})\s*(스카프|목도리|스웨터|가디건|카디건|머플러|비니|조끼|블랭킷|숄|장갑|넥워머|버킷햇)/);
  if(!subject||!/바늘|원통뜨기|mm|대체실|합사|실로|배색|소요량/i.test(m[2])||/있지만|빨간|하얀|예쁘|작년|너무|근데|이런|이번|그냥|예쁜|겨울|좋은|추천|우리|아이|만든|선물|엄마|아빠|뜨는|뜨개|따뜻|쓰는|원단|얇은|작은|아기|남자|여자|두꺼|모헤어|으로|하고|려고|는$|에$|한$|도$|로$|서$|용$/.test(subject[1]))continue;
  const name=subject[1]+" "+subject[2];
  if(seen.has(name))continue;
  seen.add(name);
  const topic=/바늘|원통뜨기|mm/i.test(m[2])?"바늘 선택":/대체실|합사|실로|배색/.test(m[2])?"실 선택":"재료";
  posts.push({source,title:name+" · "+topic+" 후기",link:"https://ancalls.com/article/구매-후기/4/"+m[1]+"/",published});
  if(posts.length>=5)break;
 }
 return {source,posts};
}
const feedLimit = 4 * 1024 * 1024;
async function readKnittingFeed(source) {
  const origin = "https://" + source + ".tistory.com";
  const id=videoSources[source],press=source==="국내 기사";
  const extra=additional[source];
  const address=extra?extra[2]:id?"https://www.youtube.com/feeds/videos.xml?channel_id="+id:press?pressURL:origin+"/rss";
  const response = await fetch(address, {
    signal: AbortSignal.timeout(7500), redirect: "error",
  });
  if (!response.ok || Number(response.headers.get("content-length")) > feedLimit) throw Error("feed unavailable");
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.length;
    if (bytes > feedLimit) throw Error("large feed");
    chunks.push(chunk);
  }
  const xml = await new Blob(chunks).text();
  if(!xml.includes(id?"</feed>":"</rss>"))throw Error("invalid feed");
  const posts=[];
  const clean=value=>value.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/,"$1").replaceAll("&amp;","&").replaceAll("&quot;",'"').replaceAll("&#39;","'").replace(/&lt;/g,"<").replace(/&gt;/g,">").normalize("NFC").replace(/[\u200b\ufe0f]/g,"").replace(/\s+/g," ").trim();
  const entries=id?/<entry>([\s\S]*?)<\/entry>/g:/<item>([\s\S]*?)<\/item>/g;
  for(const [,item] of xml.matchAll(entries)){
   const field=tag=>clean(item.match(new RegExp("<"+tag+"(?: [^>]*)?>([\\s\\S]*?)</"+tag+">"))?.[1]||"");
   let title=field("title"),link=field("link");
   const published=Date.parse(field(id?"published":"pubDate"));
   if(extra){
    const [kind,start]=extra;
    if(!link.startsWith(start)||/[\\\s<>]/.test(link)||!new URL(link).href.startsWith(start))continue;
    title=title.replace(/&#(\d{1,5});/g,(_,n)=>String.fromCharCode(+n));
    if(kind==="네이버 블로그"){
     link=link.split("?")[0];
     if(!/^\d+$/.test(link.slice(start.length))||!/뜨개|코바늘|대바늘|니팅|손뜨|함뜨|뜨기|편물|코잡기|배색무늬|스웨터|가디건|카디건|스카프|머플러|목도리|테스팅|원작실|대체실|스와치|줄바늘/.test(title)||/수강|모집|클래스|수업 안내|마켓|주문|신청|키트|오픈|문의|[0-9]{3}[- ]?[0-9]{4}/.test(title))continue;
    }
   }
   if(!/[가-힣]/.test(title)||!title||title.length>205||!Number.isFinite(published)||published>Date.now()||published<Date.now()-90*86400000)continue;
   if(/(?:010|011|016|017|018|019)[-. ]?\d{3,4}[-. ]?\d{4}|[\w.-]+@[\w.-]+\.[a-z]+|광고|협찬|공구|공동구매|쿠폰|체험단|할인|판매|이벤트|특가|https?:|[<>]|회원전용|멤버십|광고포함|무료나눔|예약구매|쇼핑라이브|패키지 오픈|패키지 소개|패키지 출시/.test(title))continue;
   let publisher="";
   if(id){
    const vid=field("yt:videoId");
    if(field("yt:channelId")!==id||!/^[-\w]{11}$/.test(vid)||!/[가-힣]/.test(title))continue;
    if(!/뜨개|뜨기|모티브|쎄비|코바늘|대바늘|바늘이야기|니팅|함뜨|실 추천|니트|손뜨|단수|배색|캐스트온|코잡기|스웨터|가디건|아프간|실잇기|자카드|실고르기|편물|고무단|머플러|스카프|목도리|카디건|대체실|원작실|게이지|스와치/.test(title))continue;
    if(/유료\s*광고|멤버십\s*전용/.test(field("media:description")))continue;
    link="https://www.youtube.com/watch?v="+vid;
   }else if(press){
    publisher=field("source");
    if(!publisher||publisher.length>40||/[<>]/.test(publisher)||!/^https:\/\/news\.google\.com\/rss\/articles\/[\w-]+(?:\?oc=\d+)?$/.test(link))continue;
    if(title.endsWith(" - "+publisher))title=title.slice(0,-publisher.length-3);
    if(!/뜨개|코바늘|대바늘|니팅/.test(title)||!/뜨개인|뜨개교실|뜨개질로|취미|메이커|동호회|모임|강좌|배우기|수강생|트렌드|힐링|나눔|기부|나선뜨기|레이스 코바늘|편물|뜨개 성지|유행|공방|패션|목도리|뜨개질, 세상|뜨개가|전시|뜨개질 이야기/.test(title)||/신천지|종교|헬스장|근황|복귀|유죄|성폭행|강지환|사진|toss\.im|[0-9]개입|원 세트|소환|열애|팬미팅|사건|틱톡|방문객|오디션|배우 전향|포토|충격|화제|라방|한마디/.test(title+" "+publisher))continue;
   }else if(!extra){
    if(!/뜨개|코바늘|대바늘|니팅/.test(field("category")+" "+title)||!link.startsWith(origin+"/")||!/^\/(?:\d+|entry\/[^/?#]+)$/.test(link.slice(origin.length)))continue;
   }
   posts.push({source,title,published,link,...(publisher?{publisher}:{})});
   if(posts.length>=(press?22:extra?10:12))break;
  }
  return {source,posts};
}
let newsRequest, nextNewsCheck = 0;
export function latestNews() {
  if (typeof process === "undefined" || !newsRequest || nextNewsCheck <= Date.now()) {
    nextNewsCheck = Date.now() + 60000;
    newsRequest = (async()=>{
      const queue=newsSources.slice(),out=[];
      try{out.push({status:"fulfilled",value:await materialNotes()})}catch{out.push({status:"rejected",source:"앵콜스 사용 후기"})}
      async function next(){while(queue.length){
        const source=queue.shift();
        try{out.push({status:"fulfilled",value:await readKnittingFeed(source)})}
        catch{out.push({status:"rejected",source})}
      }}
      await Promise.all(Array.from({length:4},next));
      return out.sort((a,b)=>newsSources.indexOf(a.value?.source)-newsSources.indexOf(b.value?.source));
    })().then(results => ({
      checked: Date.now(), sourceCount: newsSources.length+1,
      unavailable: results.filter(r=>r.status==="rejected").map(r=>r.source).sort(), failedSources: results.filter(r=>r.status==='rejected').length,
      feeds: results.filter(result => result.status === "fulfilled").map(result => result.value),
    }));
  }
  return newsRequest;
}

