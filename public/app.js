const $=id=>document.getElementById(id),html=(id,t)=>{let e=$(id);if(e.last!==t){e.innerHTML=t;e.last=t}},show=(id,v)=>$(id).classList.toggle('hide',!v)
const socket=io({auth:{key:location.hash.slice(1),id:sessionStorage.id ||= crypto.randomUUID()}})
let mic,S,prev,timeout,ctx,processor,next=0,holding=false
function send(a,b,d,l,zone){if(socket.connected)socket.emit('act',{a,b,d,l,zone})}
function warn(t){$('toast').textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',5000)}
socket.on('warn',warn)
socket.on('disconnect',()=>{if(expired)return;stopReplay();html('phase','Offline');release();warn('Connection lost • reconnecting')})
function time(t){return [Math.floor(t/60),t%60].map(x=>String(x).padStart(2,'0')).join(':')}
function resetDrill(){if(confirm('Start a new session? This disconnects guests, replaces QR codes and clears all recordings, notes and actions.'))send('reset',+$('scene').value);else $('scene').value=S.i}
function downloadLog(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)]));a.download='drill-'+S.session+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const button=(a,t)=>'<button onclick="send(\''+a+'\')">'+t+'</button> '
const card=(title,p,buttons='',alert=false)=>'<div class="panel call '+(alert?'alert':'')+'"><small>'+title+'</small><p>'+p+'</p>'+buttons+'</div>'
socket.on('state',s=>{
 let {r,t,units,role,phase,ic,i}=s,u=units[r],live=phase==='Live',review=phase==='Review',here=u&&t>=u.eta,cmd=r>=0&&r===ic,scene=s.scenes[i]
 if(!S){
 let options=s.jobs.map(j=>'<option>'+j+'</option>').join('')
 html('job',options);html('duty',options);html('target',role.slice(0,4).map((x,n)=>'<option value="'+n+'">'+x+'</option>').join(''))
 html('scene',s.scenes.map((v,n)=>'<option value="'+n+'">'+v[0]+' • '+v[2]+'</option>').join(''))
 $('picker').open=!u;$('setup').open=phase==='Ready'
 }
 if(S?.phase==='Ready'&&live)$('setup').open=false
 if(S?.r!==r&&u)$('picker').open=false
 const focusPhoto=here&&live&&!s.host&&S?.r===r&&(u.doing!==S.units[r].doing||u.cue&&u.cue!==S.units[r].cue||u.zone!==S.units[r].zone)
 updateReview(s);boardUpdate(s);S=s;renderCamera()
 show('host',s.host);$('scene').value=i;$('speed').value=s.speed
 html('phase',phase);html('clock',time(t));html('start',live?'Pause':phase==='Ready'?'Start dispatch':'Resume');$('start').disabled=review
 html('release',units.map((v,n)=>v.seated?'<button onclick="send(\'free\','+n+')">Release '+v.name+'</button>':'').join(''))
 html('seat',u?u.name+' • Change unit':'Choose a unit')
 html('roles',units.map((v,n)=>'<button class="'+(r===n?'active':'')+'" '+(v.seated?'disabled':'')+' onclick="send(\'join\','+n+')">'+v.name+'</button>').join(''))
 html('title','<small>Structure fire &nbsp; / &nbsp; '+scene[0]+' &nbsp; / &nbsp; TAC 1</small><h1>'+scene[1]+'</h1>'+scene[2])
 if(window.cachedSite!==sites[i]&&u){window.cachedSite=sites[i];for(const file of ['scenes','photos/'+sites[i],'photos/support','photos/sides']){const img=new Image();img.src='/'+file+'.png'}}
 let eta=u?u.eta-t:20-t
 html('visual',here||review||!u&&s.host?sceneView(s,u):'<div class="route"><small>'+(!u?'Select a role':phase==='Ready'?'Awaiting dispatch':eta<=10?'Approaching':'Responding')+'</small><h1>'+(u?time(Math.max(0,eta)):'TAC 1')+'</h1>Arrival countdown</div>')
 let p=''
 if(review)p=card('Debrief',[
 ['Initial report',s.initial],['Follow-up',s.follow],['Command transferred',ic===4],['Primary complete',s.search===100],['Main fire controlled',s.attack],['Extension controlled',s.fixed],['All patients treated',s.people.every(x=>x.state==='Treated')]].map(([k,v])=>(v?'✓ ':'○ ')+k).join('<br>')+'<br>'+s.people.map((v,j)=>'Victim '+(j+1)+' • '+v.state).join('<br>'))
 else if(!live)p=card(phase==='Ready'?'Radio check':'Clock paused',s.radio?'Enable radio on each device and use headphones.':'Use your physical radios. Browser microphones are off.')
 else if(!u)p=card('Observer','Choose an open seat to participate.')
 else if(!here)p=card('Dispatch',u.name+', respond to '+scene[1]+'. Acknowledge dispatch. '+(r===0?'Prepare your initial radio report.':'Monitor TAC 1 for assignments.'))
 else{
 if(u.cue)p+=card('Private finding • transmit now',u.cue,button('report','Report sent'),true)
 if(r===0&&ic<0)p+=card('Initial radio report','Clear dispatch. Identify unit and arrival. Describe size, occupancy, stories and visible conditions. State actions, strategy and command name.',button('command','Report given • establish command'))
 if(cmd&&!s.follow)p+=card('Follow-up report','Report hazards, accountability location, resource needs and initial rapid intervention status per local procedure.',button('follow','Follow-up given'))
 if(r===4&&ic===0)p+=s.brief?card('Transfer • confirm','Repeat the plan and assignments. Resolve questions, accept command and announce the transfer and command post.',button('accept','Transfer announced • assume command')):card('Battalion arrival','Contact the IC. Request conditions, progress, crew positions, accountability and outstanding needs.',s.request?'Awaiting briefing':button('request','Briefing requested'))
 if(cmd&&s.request&&r===0)p+=card('Transfer • brief Battalion','Give conditions, strategy, actions, unit locations, accountability, hazards and needs. Retain command until acknowledged.',s.brief?'Awaiting acceptance':button('brief','Briefing given'))
 if(!p)p=card(cmd?'Command channel':'On scene',cmd?'Track crews, request progress reports and reassess strategy. Assign outstanding tasks by radio.':'Announce arrival and location. Confirm your assignment. Give conditions, actions and needs as they change.',button('can','CAN update sent'))
 }
 html('prompt',p)
 if(focusPhoto&&innerWidth<=760)requestAnimationFrame(()=>$('visual').scrollIntoView({block:'start'}))
 show('orders',cmd&&live);show('actions',here&&live&&r!==4)
 if(u){
 if(prev!==u.task){prev=u.task;if(prev)$('job').value=prev}
 html('assignment','<p>'+(u.task?u.task+' • '+u.dest+' '+u.place+' '+(u.ack?'✓':button('ack','Read back sent')):'Awaiting order')+'</p>'+(u.doing?u.doing+' • '+time(u.end-t)+' '+button('stop','Stop action')+'<progress max="100" value="'+(u.doing==='Primary search'?s.search:100*Math.max(0,1-(u.end-t)/(u.end-u.started)))+'"></progress>':''))
 $('go').disabled=!!(u.doing||u.cue)
 }
 html('ic',ic<0?'Command pending':role[ic]+' has command')
 html('board',units.map(v=>'<div class="unit"><b><span class="'+(v.online?'green':'muted')+'">●</span> '+v.name+'</b><div>'+(t<v.eta?'ETA '+time(v.eta-t):v.doing?v.doing+' · '+time(v.end-t):(v.status||'On scene')+' · '+v.zone)+'<div class="muted">'+(v.task?v.task+' / '+v.dest+' '+v.place+(v.ack?' ✓':' • pending'):'Unassigned')+'</div></div></div>').join('')+'<div class="muted">Primary search • '+s.search+'% '+s.people.map(v=>'<br>Patient • '+v.state).join('')+'</div>')
 html('log',s.log.map(([t,m])=>'<div class="event"><time>'+time(t)+'</time>'+m+'</div>').join('')||'<p>No events yet</p>')
 html('channel','TAC 1 • '+((s.tx===5?'Instructor':role[s.tx])||'Clear'))
 let speaking=holding&&s.tx===(r<0?5:r)
 $('talk').classList.toggle('live',speaking);html('talk',speaking?'Transmitting':s.tx!=null?(s.tx===5?'Instructor':role[s.tx])+' on air':'Hold to talk')
 $('talk').disabled=review||!processor||(!u&&!s.owner)
})
async function enableAudio(){
 try{
 ctx ||= new AudioContext({sampleRate:24000});await ctx.resume()
 if(processor||!S.radio)return
 if(!S.owner&&S.host){html('audio','Listening');return}
 if(!confirm('Push-to-talk transmissions are recorded for instructor replay and may be downloaded. Enable the microphone?'))return
 let stream=mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}})
 if(!S.radio){stream.getTracks().forEach(x=>x.stop());return}
 processor=ctx.createScriptProcessor(2048,1,1)
 processor.onaudioprocess=e=>{if(holding&&S.tx===(S.r<0?5:S.r)&&socket.connected)socket.volatile.emit('pcm',e.inputBuffer.getChannelData(0).slice().buffer)}
 ctx.createMediaStreamSource(stream).connect(processor);processor.connect(ctx.destination)
 html('audio','Radio on')
 }catch(e){warn('Microphone unavailable. Check HTTPS and mic permissions or use physical radios.')}
}
socket.on('pcm',data=>{
 if(!ctx||playing||!S?.radio)return
 let a=new Float32Array(data),b=ctx.createBuffer(1,a.length,24000);b.copyToChannel(a,0)
 let src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination)
 next=Math.max(ctx.currentTime+.02,next);src.start(next);next+=b.duration
})
function release(){if(holding)socket.emit('up');holding=false}
$('talk').onpointerdown=e=>{if(S.tx!=null||!socket.connected)return;stopReplay();ctx.resume();$('talk').setPointerCapture(e.pointerId);holding=true;socket.emit('down')}
$('talk').oncontextmenu=e=>e.preventDefault()
for(let a of ['pointerup','pointercancel','lostpointercapture'])$('talk').addEventListener(a,release)
window.addEventListener('blur',release)

socket.on('connect_error',e=>{warn(e.message);if(e.message.includes('invitation')){html('phase','Invalid link');html('title','<h1>Invitation required</h1>Scan the current session QR or open the full instructor link.')}})

setupReview()
function renderCamera(){
 if(!S?.host||!$('monitor').open)return
 const v=S.units[$('watch').selectedIndex]
 html('camera',S.t<v.eta?'<p>'+v.name+' • arrival in '+time(v.eta-S.t)+'</p>':sceneView(S,v))
}
$('watch').onchange=renderCamera
$('monitor').ontoggle=renderCamera
