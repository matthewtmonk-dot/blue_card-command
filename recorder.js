// Volatile mono PCM. The socket handler checks access before serving any clip.
const {randomUUID}=require('crypto')
module.exports=function recorder(){
 const clips=[],audio=new Map()
 const limit=24000*2*3600
 let size=0,current
 function begin(t,who){current={id:randomUUID(),t,who,chunks:[],bytes:0}}
 function write(data){
  if(!current||data.length%4)return
  const pcm=Buffer.alloc(data.length/2)
  if(size+pcm.length>limit||current.bytes+pcm.length>1440000)return
  for(let i=0;i<data.length;i+=4){
   const f=Math.min(1,Math.max(-1,data.readFloatLE(i)||0))
   pcm.writeInt16LE(Math.round(f*32767),i/2)
  }
  current.chunks.push(pcm);current.bytes+=pcm.length;size+=pcm.length
 }
 function end(){
  const x=current;current=null
  if(!x?.bytes)return
  audio.set(x.id,Buffer.concat(x.chunks))
  clips.push({id:x.id,t:x.t,who:x.who,length:x.bytes/48000})
 }
 return {begin,write,end,read:id=>audio.get(id),clips,get full(){return size>limit-8192}}
}
