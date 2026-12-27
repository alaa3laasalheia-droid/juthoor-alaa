// Register only recordings actually supplied for this inventory. Never fetch or synthesize clips.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const file='audio/manifest.js';
const original=fs.readFileSync(file,'utf8');
const files=[...fs.readFileSync('recordings.csv','utf8').matchAll(/^"audio\/(foundations\/(foundation_[a-f0-9]+)\.mp3)",/gm)];
const additions=[];
for(const [,path,id] of files){
  if(!fs.existsSync('audio/'+path)||original.includes("'"+id+"'"))continue;
  const duration=execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0','audio/'+path]);
  if(!(Number(duration)>0))throw Error(path);
  additions.push("    ['"+id+"','"+path+"'],");
}
const anchor='  const files = Object.fromEntries([';
if(!original.includes(anchor))throw Error('Audio manifest changed');
if(additions.length)fs.writeFileSync(file,original.replace(anchor,anchor+'\n'+additions.join('\n')));
console.log('Registered',additions.length,'new recordings');
