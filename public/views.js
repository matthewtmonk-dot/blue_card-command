// Tile coordinates point to original training contact sheets. An individual JPG
// in photos/custom takes priority over the matching tile on server restart.
const sites=['ranch','duplex','apartments','warehouse']
const interior=['rear','force','entry','roof','attack','extension','search','found','controlled']
const common=['command','water','aerial','standby','recycle','rehab','second','evacuate','medical']
const labels={after:'A • After knockdown',growth:'A • Fire growth',front:'A • Street',left:'B • Left',rear:'C • Rear',right:'D • Right',force:'Forcible entry',entry:'Smoky threshold',roof:'Roof',attack:'Fire attack',extension:'Fire overhead',search:'Interior search',found:'Victim 1 located',controlled:'Knockdown',command:'Command post',water:'Water supply',aerial:'Aerial ladder',standby:'Crew standby',recycle:'Recycle',rehab:'Rehab',second:'Victim 2 located',evacuate:'Victim removal',medical:'Medical handoff'}
function tileInfo(i,key){
 const filename=(common.includes(key)?'shared':sites[i])+'-'+key+'.jpg'
 let [file,cols,rows,k]=['growth','after'].includes(key)?[key,2,2,i]:key==='front'?['../scenes',2,2,i]:
 ['left','right'].includes(key)?['sides',2,4,i*2+Number(key==='right')]:
 common.includes(key)?['support',3,3,common.indexOf(key)]:[sites[i],3,3,interior.indexOf(key)]
 return {filename,file,cols,rows,k}
}
function asset(i,key,custom=[]){
 let {filename,file,cols,rows,k}=tileInfo(i,key)
 if(custom.includes(filename))return 'background-image:url(/photos/custom/'+filename+');background-size:cover;background-position:center'
 return 'background-image:url(/photos/'+file+'.png);background-size:'+cols*100+'% '+rows*100+'%;background-position:'+(k%cols)*100/(cols-1)+'% '+Math.floor(k/cols)*100/(rows-1)+'%;aspect-ratio:'+(file==='sides'?'4/3':'3/2')
}
function baseShot(s,u){
 if(!u||s.t<u.eta)return 'front'
 const a=u.doing,z=u.zone,done=u.status
 if(u.cue?.includes('victim 2 found'))return 'second'
 if(u.cue?.includes('victim 1 found'))return 'found'
 if(a==='360 size-up')return ['left','rear','right'][Math.min(2,Math.floor((s.t-u.started)/10))]
 if(a==='Fire attack')return s.knocked?'controlled':'attack'
 if(a==='Control extension')return s.contained?'controlled':'extension'
 if(a==='Check extension'||a==='Pull ceiling')return 'search'
 if(a==='Roof report')return 'roof'
 const action={'Make entry':'entry','Forcible entry':'force','Raise stick':'aerial','Evacuate victim':'evacuate','Patient care':'medical','Primary search':'search','Secondary search':'search','Backup line':'entry','Accountability check':'command','Withdraw':'entry','Overhaul':s.knocked?'controlled':'search'}
 if(a&&action[a])return action[a]
 if(!a&&!u.repositioned){
  if(done==='Fire attack complete'||done==='Control extension complete')return 'controlled'
  if(done==='Forcible entry complete')return 'entry'
  if(done==='Raise stick complete')return 'aerial'
  if(['Pull ceiling complete','Check extension complete'].includes(done))return s.contained?'controlled':'extension'
 }
 if(z==='Command'&&s.t<u.eta+8)return 'front'
 const zone={'Side A':'front','Side B':'left','Side C':'rear','Side D':'right',Roof:'roof',Command:'command',Entry:'entry',Water:'water',Staging:'standby','On deck':'standby',Rehab:'rehab',Recycle:'recycle',Medical:'medical'}
 return zone[z]||(z===s.plan.fire&&s.knocked?'controlled':'search')
}
function sceneView(s,u){
 const key=shot(s,u),i=s.i
 const burn=key==='front'&&s.phase==='Live'&&!s.knocked&&s.t>=20
 const extra=customChoice(s,u,key),style=extra?'background:center/cover url(/photos/custom/'+extra+')':asset(i,key,s.custom)
 const info=s.t<20?'Preview':s.conditions
 return '<div class="frame"><div role="img" aria-label="'+labels[key]+'" class="photo '+(burn?'burn':'')+'" data-shot="'+key+'" style="--x:'+ [18,75,48,27][i]+'%;--y:'+[56,37,46,58][i]+'%;--strength:'+(s.conditions==='Working fire'?0.55:1)+';'+style+'"></div></div><div class="sceneCaption"><b>'+labels[key]+'</b><span>'+info+'</span></div>'
}
if(typeof module!=='undefined')module.exports={shot,tileInfo,labels,sites,common,interior}
function shot(s,u){
 const result=baseShot(s,u)
 if(result==='front'&&s.t>=20){
  if(s.conditions==='Heavy involvement'||s.conditions==='Extension spreading')return 'growth'
  if(s.knocked)return 'after'
 }
 return result
}
function customChoice(s,u,key){
 if(!u||!s.custom?.length)return
 const prefix=sites[s.i]+'-'
 const room=s.plan.rooms.findIndex(r=>r.id===u.zone)
 const options=[]
 if(!u.cue&&u.doing&&u.doing!=='360 size-up')options.push('task-'+slug(u.doing))
 if(room>=0&&key==='search')options.push('room-'+(room+1))
 if(s.knocked&&['rear','left','right','roof'].includes(key))options.push(key+'-after')
 if(key==='second'||common.includes(key))options.push(key)
 return options.map(name=>prefix+name+'.jpg').find(name=>s.custom.includes(name))
}
function slug(name){return name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}
