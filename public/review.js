let run=0,playing,playContext,expired=false
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function stopReplay(){
 run++;playing?.stop();playing=null;html('now','');show('stop',false)
}
function fetchClip(id){
 return new Promise((resolve,reject)=>socket.timeout(12000).emit('clip',id,(err,data)=>err||!data?reject(Error('Clip unavailable')):resolve(new Int16Array(data))))
}
async function replay(index,all=false){
 stopReplay()
 if(S.tx!=null)return warn('Live transmission • replay when the channel clears')
 const token=run
 playContext ||= new AudioContext()
 await playContext.resume()
 show('stop',true)
 try{
  for(const x of S.clips.slice(index,all?undefined:index+1)){
   if(token!==run)return
   html('now','▶ '+time(x.t)+' '+x.who)
   const data=await fetchClip(x.id)
   if(token!==run||S.tx!=null)return
   const buf=playContext.createBuffer(1,data.length,24000),floats=buf.getChannelData(0)
   for(let k=0;k<data.length;k++)floats[k]=data[k]/32768
   playing=playContext.createBufferSource();playing.buffer=buf;playing.connect(playContext.destination)
   await new Promise(done=>{playing.onended=done;playing.start()})
   if(token!==run)return
   playing=null
  }
 }catch(e){warn(e.message)}
 if(token===run)stopReplay()
}
async function saveAudio(){
 const parts=[],h=new DataView(new ArrayBuffer(44)),session=S.session
 let n=0
 $('saveAudio').disabled=true
 try{
  for(const x of S.clips){
   const data=await fetchClip(x.id)
   if(session!==S.session)return
   parts.push(data);n+=data.byteLength
  }
  for(const [i,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])Array.from(str).forEach((v,k)=>h.setUint8(i+k,v.charCodeAt(0)))
  for(const [i,v] of [[4,n+36],[16,16],[24,24000],[28,48000],[40,n]])h.setUint32(i,v,true)
  for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])h.setUint16(i,v,true)
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([h,...parts],{type:'audio/wav'}));a.download='radio-'+session+'.wav';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }catch(e){warn(e.message)}finally{$('saveAudio').disabled=false}
}
function updateReview(s){
 if(S&&S.session!==s.session){stopReplay();$('setup').open=true;$('staffAccess').open=false;$('note').value='';prev=null}
 document.body.classList.toggle('observer',s.host&&!s.owner)
 html('presence',s.count+' instructor'+(s.count===1?'':'s'))
 html('recording',s.radio?(s.full?'Recording full':s.phase==='Review'?'Review':'● PTT recorded'):'')
 html('session','Session '+s.session)
 show('picker',!s.host||s.owner)
 if(!s.host)return
 if(s.tx!=null&&S?.tx==null&&playing){stopReplay();warn('Replay stopped for live traffic')}
 if(!s.owner&&s.radio&&$('audio').innerText!=='Listening')html('audio','Listen live')
 if(s.owner&&s.radio&&!processor)html('audio','Enable radio')
 if(S&&S.count!==s.count)warn('Connected instructors • '+s.list.join(', '))
 html('roster',s.list.map(x=>x+(x===s.me?' (you)':'')).join(' · '))
 const n=s.clips.length
 html('last',n?'↺ '+s.clips[n-1].who+' · '+time(s.clips[n-1].t):'No clips')
 $('last').disabled=!n
 show('clipControls',!!n)
 html('clipSummary','Timeline · '+n+' clips · '+s.notes.length+' staff entries')
 const items=s.clips.map((x,i)=>[x.t,'<button onclick="replay('+i+')">▶ '+x.who+' · '+x.length.toFixed(1)+'s</button>']).reverse()
 items.push(...s.notes.map(([t,who,text])=>[t,'<span class=amber>'+who+' • '+escapeText(text)+'</span>']),...s.log)
 html('history',items.sort((a,b)=>b[0]-a[0]).map(([t,text])=>'<div class=event><time>'+time(t)+'</time>'+text+'</div>').join(''))
}
function putMarker(n,zone){
 if(!S.owner)return
 if(S.t<S.units[n].eta)return warn('Waiting for '+S.role[n]+' to arrive')
 send('move',n,zone)
}
function setMark(d){send('mark',$('which').selectedIndex,d)}
function setupReview(){
 socket.on('invitations',({urls,links})=>{
  for(const [id,arr] of [['qr',urls],['staffQR',links]])html(id,arr.map(([url,img])=>'<div><img alt="Session invitation" src="'+img+'"><p><a href="'+url+'" target="_blank" rel="noopener">'+url+'</a></p></div>').join(''))
 })
 socket.on('expired',()=>{expired=true;clearTimeout(timeout);stopReplay();mic?.getTracks().forEach(x=>x.stop());document.body.innerHTML='<main><h1>Session closed</h1><p>Scan the current QR code to rejoin.</p></main>';history.replaceState(null,'',location.pathname)})
 $('map').onclick=e=>{
  const tag=e.target.closest('[data-unit]'),tile=e.target.closest('[data-zone]')
  if(tag){$('which').selectedIndex=+tag.dataset.unit;warn(S.role[$('which').selectedIndex]+' selected • tap a destination');return}
  if(tile)putMarker($('which').selectedIndex,tile.dataset.zone)
 }
 $('map').ondragstart=e=>{if(e.target.dataset.unit)e.dataTransfer.setData('text/plain',e.target.dataset.unit)}
 $('map').ondragover=e=>e.preventDefault()
 $('map').ondrop=e=>{e.preventDefault();let tile=e.target.closest('[data-zone]'),n=e.dataTransfer.getData('text/plain');if(tile&&/^[0-4]$/.test(n))putMarker(+n,tile.dataset.zone)}
 $('noteForm').onsubmit=e=>{e.preventDefault();if(socket.connected){send('note',$('note').value);$('note').value='';warn('Note saved to timeline')}}
}
