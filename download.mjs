import {writeFile,rename,rm} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {execFileSync} from 'node:child_process';
const source=new URL(process.argv[2] || 'https://www.pornhub.com/view_video.php?viewkey=6958e146eacad');
const id=source.searchParams.get('viewkey');
if(!/^[a-z0-9]+$/i.test(id??'')) throw Error('Invalid viewkey');
const base='https://downloadall.app';
const r=await fetch(base+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:source.href,videoQuality:'720',downloadMode:'auto',audioFormat:'mp3'}),signal:AbortSignal.timeout(30000)});
if(!r.ok) throw Error('Analyze HTTP '+r.status);
const data=await r.json();
if(!data.ok||!data.url)throw Error(data.error||'Missing URL');
const url=new URL(data.url,base);
if(url.protocol!=='https:')throw Error('Expected HTTPS');
const res=await fetch(url,{signal:AbortSignal.timeout(600000)});
if(!res.ok||!res.headers.get('content-type')?.startsWith('video/mp4'))throw Error('Expected MP4, HTTP '+res.status);
const file=id+'.mp4',tmp=file+'.'+process.pid+'.part';
try {
 await pipeline(res.body,createWriteStream(tmp,{flags:'wx'}));
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_entries','format=duration,size:stream=codec_type,codec_name,width,height',tmp]));
 if(!info.streams.some(s=>s.codec_type==='video')||!(Number(info.format.duration)>0))throw Error('Invalid video');
 await rename(tmp,file);
 const result={source:source.href,url:res.url,file,...info};
 await writeFile(id+'.json',JSON.stringify(result,null,2));
 console.log(result);
} finally {await rm(tmp,{force:true})}
