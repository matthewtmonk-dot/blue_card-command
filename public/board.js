const calls=['E1','E2','E3','L1','BC1']
function options(id,list){
 const old=$(id).value
 html(id,list.map(x=>'<option>'+x+'</option>').join(''))
 if(list.includes(old))$(id).value=old
}
function drawBoard(s){
 const {units,t,plan}=s
 const floorCount=plan.rooms.length/6
 function tile(id,label){
 let crews=units.map((v,n)=>v.zone===id&&v.eta<=t&&v.mark!=='hide'?'<strong data-unit="'+n+'" draggable="true" class="dot m'+n+' '+(v.mark||'')+'">'+calls[n]+'</strong>':'').join('')
 return '<div data-zone="'+id+'" class="zone '+(crews?'occupied':'')+'"><span>'+label+'</span><div>'+crews+'</div></div>'
 }
 const floors=Array.from({length:floorCount},(_,i)=>{
 let f=floorCount-i
 return '<div class="level"><label>0'+f+'</label><div class="rooms">'+plan.rooms.filter(x=>x.f===f).map(x=>tile(x.id,x.name)).join('')+'</div></div>'
 })
 html('map','<div class="outline">'+tile('Side C','C • Rear')+'<div class="sides">'+tile('Side B','B')+'<div>'+floors.join('')+'</div>'+tile('Side D','D')+'</div>'+tile('Side A','A • Street')+'</div><div class="yard">'+plan.exterior.slice(4).map(x=>tile(x,x)).join('')+'</div>')
 html('tracking',units.map((u,n)=>'<div class="crew"><strong class="m'+n+'">'+calls[n]+'</strong><div><b>'+(u.eta>t?'Responding • '+time(u.eta-t):u.zone)+'</b> '+(s.ic===n?' · IC':'')+'<div>'+(u.doing?u.doing+' · '+time(u.end-t):u.status||'—')+'</div><div class="muted">'+(u.task?'→ '+u.task+' · '+u.dest+' '+u.place+(u.ack?' ✓':' (pending)'):'')+'</div><div class="amber">'+u.cue+'</div></div></div>').join('')+
 '<p>'+s.conditions+' · '+(s.fixed?'Extension controlled':s.ext?'Extension active':'No extension yet')+'<br>Primary '+s.search+'%<br>'+s.people.map((x,n)=>'Victim '+(n+1)+' · '+x.state+(['Treated','Deceased'].includes(x.state)?'':' · '+time(Math.max(0,x.due-t)))).join('<br>')+'</p>')
}
function boardUpdate(s){
 if(s.host)drawBoard(s)
 for(const id of ['position','destination','placement'])options(id,s.plan.zones)
 for(const id of ['job','duty'])options(id,s.jobs)
 if(!S||S.i!==s.i)$('destination').value=s.defaults[$('duty').value]
 if(!S||S.units[s.r]?.zone!==s.units[s.r]?.zone||s.r!==S.r)$('position').value=s.units[s.r]?.zone||'Side A'
 show('locate',s.phase==='Live'&&s.t>=s.units[s.r]?.eta)
 show('radioBar',s.radio)
 $('mode').value=String(s.radio)
 document.body.style.paddingBottom=s.radio?'102px':'20px'
 if(!s.radio&&processor){
 release();mic.getTracks().forEach(x=>x.stop());processor.disconnect();processor=null;html('audio','Enable radio')
 }
}
