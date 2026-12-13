// Only these public RSS feeds can be fetched. No project data is sent.
const videoSources={"쎄비 SEVY":"UCyZYfXT3Ukggeo6j9L7VwSg","뜨개하는상상씨": "UCvqwxquAc572oOVLyWh26wg", "니뜨TV": "UCJ-R86XtQJjvK7nCAKsd8yQ", "윤지의 실놀이": "UCNA-GD-oQBIVCGsa59wPL4g", "바늘비트": "UCEMLvrNnk-odKBwOGEXSHlw", "스웨터공방": "UCvXSLKPEkTTMBXI3KNP9wlA", "민이네 코바늘 작업소": "UCk-DiG4_Y_4OOBP-KwdmgWw", "뜨개 , ROOM": "UCrDmGfAupLCc_xquiWqzOAw", "리주니 뜨개공방": "UC41-ykISjsOEQqIA7-XjjMQ", "사랑뜨개": "UCmAOCrG1zm6Fz4liryHmDAg", "한미란의 니트클라스": "UCcgrUoncqth8GqR5Tfif_Ug", "블루밍제이": "UCTzdD9kfkxYz65jivq7zytA", "몽가뜨개": "UC5XcR030ZaixmK-jy6b6Tug", "청송뜨개실": "UC8XIDNcFAwayVwOUG9KQrMA", "뜨개조아": "UCTq-WtnjBObYJVr-tv0NacQ", "아델 핸드메이드": "UCanfXQ5hNSHwMtxOgg6ihnQ", "나무사랑": "UC3e1RMz8MAVdAyhm_-00XnA", "베이비니팅랩": "UCYUzpkgeEYBGy_9RJlvf-fA", "바늘이야기 김대리": "UCq_Ep9xux4bX_cgBJLf9Pfw"};
const additional={"청주뜨개방":["네이버 블로그","https://blog.naver.com/ass2292/","https://rss.blog.naver.com/ass2292.xml"],"손뜨개아지트":["네이버 블로그","https://blog.naver.com/knitagit/","https://rss.blog.naver.com/knitagit.xml"],"손뜨개에 담은 감성":["네이버 블로그","https://blog.naver.com/artistcong/","https://rss.blog.naver.com/artistcong.xml"],"Rami Knitting & Crochet":["네이버 블로그","https://blog.naver.com/fkal0208/","https://rss.blog.naver.com/fkal0208.xml"],"날마다 더 좋아집니다":["네이버 블로그","https://blog.naver.com/tarae3636/","https://rss.blog.naver.com/tarae3636.xml"],"Like I’m melting":["네이버 블로그","https://blog.naver.com/melting1030/","https://rss.blog.naver.com/melting1030.xml"],"이음니팅":["네이버 블로그","https://blog.naver.com/ghkdekdgofk/","https://rss.blog.naver.com/ghkdekdgofk.xml"],"뜨개하는 집사의 TODAY TOMORROW":["네이버 블로그","https://blog.naver.com/candypowder/","https://rss.blog.naver.com/candypowder.xml"],"뜨개로운 홀리랜드":["네이버 블로그","https://blog.naver.com/hollybrown/","https://rss.blog.naver.com/hollybrown.xml"],"초미공의 취미생활":["네이버 블로그","https://blog.naver.com/hohuk212/","https://rss.blog.naver.com/hohuk212.xml"],"아델코바늘의 뜨념뜨상":["네이버 블로그","https://blog.naver.com/nalda21/","https://rss.blog.naver.com/nalda21.xml"]};
const newsSources = ["artichoke", "ma9ma9", "animmalgu", "essay4023", "sosoblackdog", "binsan-1212", "kkosoonne", "oholycro", "story4", "mooongmong"].concat(Object.keys(videoSources),"국내 기사",Object.keys(additional));
const pressURL="https://news.google.com/rss/search?q="+encodeURIComponent("뜨개질 OR 뜨개모임 OR 코바늘 when:45d")+"&hl=ko&gl=KR&ceid=KR:ko";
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
     if(!/^\d+$/.test(link.slice(start.length))||!/뜨개|코바늘|대바늘|니팅|손뜨|함뜨|뜨기|편물|코잡기|배색무늬/.test(title)||/수강|모집|클래스|수업 안내|마켓|주문|신청|키트|오픈|문의|[0-9]{3}[- ]?[0-9]{4}/.test(title))continue;
    }
   }
   if(!/[가-힣]/.test(title)||!title||title.length>205||!Number.isFinite(published)||published>Date.now()||published<Date.now()-90*86400000)continue;
   if(/광고|협찬|공구|공동구매|쿠폰|체험단|할인|판매|이벤트|특가|https?:|[<>]|회원전용|멤버십|광고포함|무료나눔|예약구매|쇼핑라이브|패키지 오픈|패키지 소개|패키지 출시/.test(title))continue;
   let publisher="";
   if(id){
    const vid=field("yt:videoId");
    if(field("yt:channelId")!==id||!/^[-\w]{11}$/.test(vid)||!/[가-힣]/.test(title))continue;
    if(!/뜨개|뜨기|모티브|쎄비|코바늘|대바늘|바늘이야기|니팅|함뜨|실 추천|니트|손뜨|단수|배색|캐스트온|코잡기|스웨터|가디건|아프간|실잇기|자카드|실고르기|편물|고무단/.test(title))continue;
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
   if(posts.length>=(press?22:extra?(extra[0]==="네이버 블로그"?6:3):12))break;
  }
  return {source,posts};
}
let newsRequest, nextNewsCheck = 0;
export function latestNews() {
  if (typeof process === "undefined" || !newsRequest || nextNewsCheck <= Date.now()) {
    nextNewsCheck = Date.now() + 60000;
    newsRequest = (async()=>{
      const queue=newsSources.slice(),out=[];
      async function next(){while(queue.length){
        const source=queue.shift();
        try{out.push({status:"fulfilled",value:await readKnittingFeed(source)})}
        catch{out.push({status:"rejected"})}
      }}
      await Promise.all(Array.from({length:4},next));
      return out.sort((a,b)=>newsSources.indexOf(a.value?.source)-newsSources.indexOf(b.value?.source));
    })().then(results => ({
      checked: Date.now(), sourceCount: newsSources.length, failedSources: results.filter(r=>r.status==='rejected').length,
      feeds: results.filter(result => result.status === "fulfilled").map(result => result.value),
    }));
  }
  return newsRequest;
}

