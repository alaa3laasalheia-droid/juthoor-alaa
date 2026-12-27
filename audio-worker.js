'use strict';

const scope=new URL(self.registration.scope);
const shellCache='juthoor-shell-v9:'+scope.pathname;
// Keep Phase 01 downloads available under their original cache key.
const recordingCache='juthoor-audio-v1:'+scope.pathname;
const artworkCache='juthoor-artwork-v1:'+scope.pathname;
const shellPaths=['Juthoor.html','foundations.js','audio/manifest.js','audio/audio-manager.js','audio/site-audio.js','audio/adaptive-hints.js','audio/diagnostic-audio.js'];

self.addEventListener('install',event=>{
  event.waitUntil(installAudioUpdate());
});

async function installAudioUpdate(){
  const shell=await caches.open(shellCache);
  await shell.addAll(shellPaths.map(path=>new URL(path,scope).href));
  // Refresh the replaced clip at its canonical URL without clearing other recordings.
  const url=new URL('audio/start_journey.mp3',scope).href;
  const recordings=await caches.open(recordingCache);
  const cached=await recordings.match(url);
  const verified=cached&&await hasJourneyRevision(cached);
  if(!verified){
    const response=await fetch(url,{cache:'reload',integrity:'sha256-+F+929ohslS9COuEBgj87kG/Jk34rUyYvAW8HI8YPGc='});
    if(response.status!==200)throw new Error('Unable to refresh the Knowledge Tree recording');
    await recordings.put(url,response);
  }
  await self.skipWaiting();
}

async function hasJourneyRevision(response){
  const digest=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
  const bytes=new Uint8Array(digest);
  return btoa(String.fromCharCode(...bytes))==='+F+929ohslS9COuEBgj87kG/Jk34rUyYvAW8HI8YPGc=';
}

self.addEventListener('activate',event=>{
  event.waitUntil(self.clients.claim());
});

function isRecording(url){
  return url.origin===scope.origin&&url.pathname.startsWith(scope.pathname+'audio/')&&url.pathname.endsWith('.mp3');
}

function isArtwork(url){
  return url.origin===scope.origin&&url.pathname.startsWith(scope.pathname+'assets/artwork/')&&url.pathname.endsWith('.png');
}

async function cachedRecording(cache,url){
  const stored=await cache.match(url);
  if(stored)return stored;
  const response=await fetch(url);
  if(response.status===200){
    try{await cache.put(url,response.clone())}catch{}
  }
  return response;
}

async function rangeResponse(response,range){
  if(!range||!response.ok)return response;
  const parts=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!parts)return response;
  const bytes=await response.arrayBuffer();
  const size=bytes.byteLength;
  const start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
  const end=parts[1]&&parts[2]?Math.min(size-1,Number(parts[2])):size-1;
  if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{
    'Content-Type':response.headers.get('Content-Type')||'audio/mpeg',
    'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1,'Accept-Ranges':'bytes'
  }});
}

self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(isArtwork(url)){
    event.respondWith(caches.open(artworkCache).then(cache=>cachedRecording(cache,url.href)));
    return;
  }
  if(isRecording(url)){
    event.respondWith(caches.open(recordingCache).then(async cache=>rangeResponse(await cachedRecording(cache,url.href),request.headers.get('Range'))));
    return;
  }
  if(url.origin!==scope.origin||!shellPaths.some(path=>new URL(path,scope).pathname===url.pathname))return;
  event.respondWith(caches.open(shellCache).then(async cache=>{
    try{
      const response=await fetch(request);
      if(response.ok){try{await cache.put(request,response.clone())}catch{}}
      return response;
    }catch(error){
      const copy=await cache.match(request,{ignoreSearch:true});
      if(copy)return copy;
      throw error;
    }
  }));
});

self.addEventListener('message',event=>{
  if(event.data?.type!=='cache-juthoor-audio'||!event.ports[0]||!Array.isArray(event.data.files))return;
  const port=event.ports[0];
  const urls=[...new Set(event.data.files)].filter(value=>{
    try{const url=new URL(value);return isRecording(url)||isArtwork(url)}catch{return false}
  });
  event.waitUntil(Promise.all([caches.open(recordingCache),caches.open(artworkCache)]).then(async ([recordings,artwork])=>{
    let saved=0;
    for(const url of urls){
      try{
        const cache=isArtwork(new URL(url))?artwork:recordings;
        await cachedRecording(cache,url);
        if(await cache.match(url))saved++;
      }catch{}
      port.postMessage({saved,total:urls.length});
    }
    port.postMessage({done:true,saved,total:urls.length});
  }));
});
