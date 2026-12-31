import {load} from 'cheerio';
import {appendFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
const file=`ph-${Date.now()}.jsonl`,seen=new Set();
let url='https://www.pornhub.com/',complete=0;
const pages=Number(process.argv[2]??1);
if(!Number.isSafeInteger(pages)||pages<1)throw Error('Invalid page count');
async function get(u){await wait(1000);const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(`HTTP ${r.status}`);return load(await r.text())}
console.log(file);
for(let i=0;i<pages;i++){
 const $=await get(url);
 for(const el of $('li[data-video-vkey]')){
  const b=$(el),id=b.attr('data-video-vkey'),img=b.find('img').first(),href=b.find('a[href*=viewkey]').attr('href');
  if(!href||seen.has(id))continue;
  seen.add(id);
  const d={id,url:new URL(href,url).href,title:img.attr('alt'),thumbnail:img.attr('src'),listing:b.text().replace(/\s+/g,' ').trim(),direct:[]};
  try{
   const v=await get(d.url);
   d.meta=Object.fromEntries(v('meta[name][content],meta[property][content]').toArray().map(m=>[m.attribs.property||m.attribs.name,m.attribs.content]));
   d.title ||= v('title').text().trim();
   for(const s of v('script').toArray()){
    const raw=v(s).text().match(/var flashvars_\d+\s*=\s*(\{.*?\});(?:\s|$)/s)?.[1];
    if(!raw)continue;
    const data=JSON.parse(raw);
    d.duration=data.video_duration;
    d.direct=(data.mediaDefinitions||[]).filter(m=>/^https:\/\//.test(m.videoUrl)).map(({format,quality,videoUrl,width,height})=>({format,quality,videoUrl,width,height}));
    if(d.direct.length)break;
   }
  }catch(e){if(/HTTP (403|429)/.test(e.message))throw e;d.error=e.message}
  if(d.title&&d.thumbnail&&d.direct.length)complete++;
  appendFileSync(file,JSON.stringify(d)+'\n');
 }
 console.log({unique:seen.size,complete});
 const next=$('a[rel=next],.page_next a').first().attr('href');if(!next)break;url=new URL(next,url).href;
}
