import {writeFile,rename,rm} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {execFileSync} from 'node:child_process';
import { analyze } from "./downloadall.mjs";
const { id, source, url } = await analyze(process.argv[2]);
const res=await fetch(url,{signal:AbortSignal.timeout(600000)});
if(!res.ok||!res.headers.get('content-type')?.startsWith('video/mp4'))throw Error('Expected MP4, HTTP '+res.status);
const file=id+'.mp4',tmp=file+'.'+process.pid+'.part';
try {
 await pipeline(res.body,createWriteStream(tmp,{flags:'wx'}));
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_entries','format=duration,size:stream=codec_type,codec_name,width,height',tmp]));
 if(!info.streams.some(s=>s.codec_type==='video')||!(Number(info.format.duration)>0))throw Error('Invalid video');
 await rename(tmp,file);
 const result={source,url:res.url,file,...info};
 await writeFile(id+'.json',JSON.stringify(result,null,2));
 console.log(result);
} finally {await rm(tmp,{force:true})}
