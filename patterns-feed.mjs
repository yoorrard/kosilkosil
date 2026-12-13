// Fixed public feeds. No client URL, identifier, or project data goes upstream.
const channels = [
  ["뜨개하는상상씨", "UCvqwxquAc572oOVLyWh26wg"],
  ["니뜨TV", "UCJ-R86XtQJjvK7nCAKsd8yQ"],
  ["윤지의 실놀이", "UCNA-GD-oQBIVCGsa59wPL4g"],
  ["바늘비트", "UCEMLvrNnk-odKBwOGEXSHlw"],
  ["스웨터공방", "UCvXSLKPEkTTMBXI3KNP9wlA"],
  ["민이네 코바늘 작업소", "UCk-DiG4_Y_4OOBP-KwdmgWw"],
  ["뜨개 , ROOM", "UCrDmGfAupLCc_xquiWqzOAw"],
  ["리주니 뜨개공방", "UC41-ykISjsOEQqIA7-XjjMQ"],
  ["사랑뜨개", "UCmAOCrG1zm6Fz4liryHmDAg"],
  ["한미란의 니트클라스", "UCcgrUoncqth8GqR5Tfif_Ug"],
  ["블루밍제이", "UCTzdD9kfkxYz65jivq7zytA"],
  ["몽가뜨개", "UC5XcR030ZaixmK-jy6b6Tug"],
  ["청송뜨개실", "UC8XIDNcFAwayVwOUG9KQrMA"],
  ["뜨개조아", "UCTq-WtnjBObYJVr-tv0NacQ"],
  ["아델 핸드메이드", "UCanfXQ5hNSHwMtxOgg6ihnQ"],
  ["나무사랑", "UC3e1RMz8MAVdAyhm_-00XnA"],
  ["베이비니팅랩", "UCYUzpkgeEYBGy_9RJlvf-fA"],
];
const blogs = [
  ["Handy Little Me", "https://www.handylittleme.com/feed/"],
  ["Mama In A Stitch", "https://www.mamainastitch.com/feed/"],
  ["Repeat Crafter Me", "https://www.repeatcrafterme.com/feed"],
  ["Knitting with Chopsticks", "https://knittingwithchopsticks.com/feed/"],
  ["Brome Fields", "https://www.bromefields.com/feed/"],
  ["Craft Fix", "https://www.craftfix.com/feed/"],
  ["Yay For Yarn", "https://yayforyarn.com/feed/"],
  ["Heart Hook Home", "https://hearthookhome.com/feed/"],
  ["Daisy Cottage Designs", "https://daisycottagedesigns.net/feed/"],
  ["Stitching Together", "https://www.stitching-together.com/feed/"],
  ["Crochet 365 Knit Too", "https://www.crochet365knittoo.com/feed/"],
  ["Crochet For You", "https://www.crochetforyoublog.com/feed/"],
  ["CAAB Crochet", "https://www.caabcrochet.com/feed/"],
  ["Petals to Picots", "https://www.petalstopicots.com/feed/"],
  ["Sigoni Macaroni", "https://www.sigonimacaroni.com/feed/"],
  ["GoodKnit Kisses", "https://www.goodknitkisses.com/feed/"],
  ["Delia Creates", "https://www.deliacreates.com/feed/"],
  ["Craft Passion", "https://www.craftpassion.com/feed/"],
];
export const patternHosts = ["www.youtube.com", ...new Set(blogs.map(([, url]) => new URL(url).hostname))];
export const sourceCount = channels.length + blogs.length;
const entities = {amp:"&", quot:'"', apos:"'", lt:"<", gt:">"};
function field(xml, tag) {
  const value = xml.match(new RegExp("<" + tag + ">([\\s\\S]*?)</" + tag + ">"))?.[1] || "";
  return value.replace(/&(#\d{1,5}|amp|quot|apos|lt|gt);/g,
    (_, code) => entities[code] || String.fromCharCode(Number(code.slice(1))))
    .normalize("NFC").replace(/[\u200b\u200e\u200f\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
async function read(url, deadline) {
  const remaining = deadline - Date.now();
  if (remaining <= 0) throw Error("refresh time limit");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.min(remaining, 3800));
  try {
    const response = await fetch(url, {redirect:"error", signal:controller.signal});
    if (!response.ok || !response.body || Number(response.headers.get("content-length")) > 1048576) {
      await response.body?.cancel();
      throw Object.assign(Error("unavailable"), {status:response.status});
    }
    const decoder = new TextDecoder();
    let bytes = 0, xml = "";
    for await (const chunk of response.body) {
      bytes += chunk.byteLength;
      if (bytes > 1048576) throw Error("oversize");
      xml += decoder.decode(chunk, {stream:true});
    }
    return xml + decoder.decode();
  } finally { clearTimeout(timer); }
}
async function parse(source, url, channel, deadline) {
  const xml = await read(url, deadline);
  if (!xml.includes(channel ? "</feed>" : "</rss>")) throw Error("invalid feed");
  const posts = [];
  const rows = channel ? /<entry>([\s\S]*?)<\/entry>/g : /<item>([\s\S]*?)<\/item>/g;
  for (const [, row] of xml.matchAll(rows)) {
    const title = field(row, "title");
    const published = Date.parse(field(row, channel ? "published" : "pubDate"));
    if (!Number.isFinite(published) || published > Date.now() || !title || title.length > 180) continue;
    if (/[<>]|https?:|광고|협찬|할인|구매|이벤트|회원전용|후기|리뷰|추천|판매|패키지|체험|로그|유료|구경|웹툰|키트|\b(sale|membership|review|patterns|projects|giveaway|sponsored|kit|vlog|yarn|roundup|collection|bundle)\b/i.test(title)) continue;
    const crochet = /코바늘|crochet/i.test(title);
    const knit = /대바늘|\bknit(?:ting|ted)?\b/i.test(title);
    if (crochet === knit) continue;
    const post = {title, tech:crochet ? "코바늘" : "대바늘", published, lang:channel ? "한국어" : "영어"};
    if (channel) {
      const id = field(row,"yt:videoId");
      if (field(row,"yt:channelId") !== channel || !/^[\w-]{11}$/.test(id)) continue;
      post.link = "https://www.youtube.com/watch?v=" + id;
      if (!row.includes('href="' + post.link + '"')) continue;
      if (!/[가-힣]/.test(title) || !/뜨기|만들기|만들어|튜토리얼|뜨개\]|무료\s*도안|공개\s*도안|tutorial/i.test(title)) continue;
      if (/유료\s*도안|도안.{0,10}(?:구매|판매|결제)|패키지.{0,12}구매|멤버십\s*전용|유료\s*광고/.test(field(row,"media:description"))) continue;
    } else {
      const origin = new URL(url).origin;
      const link = field(row, "link").split(/[?#]/)[0];
      if (!link.startsWith(origin + "/") || !/^\/(?:\d{4}\/\d{2}\/)?[a-z0-9-]+(?:\/|\.html)$/.test(link.slice(origin.length))) continue;
      if (source === "Repeat Crafter Me") {
        if (!/\b(Round|Row)\s*1\b/i.test(row)) continue;
        const photo = row.match(/<img\b[^>]*?\bsrc="https?:\/\/www\.repeatcrafterme\.com(\/wp-content\/uploads\/\d{4}\/\d{2}\/[\w.-]+\.(?:jpg|jpeg|webp|png))"/i)?.[1];
        if (photo) post.photo = origin + photo;
      } else if (!/\bfree\b/i.test(title) && !/<!\[CDATA\[Free (Knitting|Crochet) Patterns\]\]>/i.test(row)) continue;
      post.link = link;
    }
    if (!posts.some(other => other.link === post.link)) posts.push(post);
    if (posts.length === 8) break;
  }
  return {source, posts};
}
async function collect() {
  const deadline = Date.now() + 9500;
  // The channels share a host. Keep two connections there and stop on rate limits.
  async function group(queue, limit) {
    let next = 0, denials = 0, stopped = false;
    const results = [];
    async function worker() {
      while (!stopped && next < queue.length && Date.now() < deadline) {
        const index = next++;
        const [name, url, channel] = queue[index];
        try {
          results[index] = await parse(name, url, channel, deadline);
          denials = 0;
        } catch (error) {
          if (channel && (error.status === 429 || (error.status === 403 && ++denials >= 2))) stopped = true;
        }
      }
    }
    await Promise.all(Array.from({length:limit}, worker));
    return results.filter(Boolean);
  }
  const videos = channels.map(([name, id]) => [name, "https://www.youtube.com/feeds/videos.xml?channel_id=" + id, id]);
  const feeds = (await Promise.all([group(videos, 2), group(blogs, 3)])).flat();
  return {checked:Date.now(), sourceCount, partial:feeds.length !== sourceCount, feeds};
}
let pending, refreshAt = 0;
export function patternsFeed() {
  // A Worker isolate must never await another request's in-flight network I/O.
  if (typeof WebSocketPair !== "undefined" || globalThis.process?.release?.name !== "node") return collect();
  if (pending && Date.now() < refreshAt) return pending;
  refreshAt = Date.now() + 60000;
  pending = collect();
  return pending;
}
