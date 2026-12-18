const express=require('express'),app=express(),qr=require('qrcode'),os=require('os'),crypto=require('crypto')
const key=crypto.randomUUID(),role=['Engine 1','Engine 2','Engine 3','Ladder 1','Battalion 1'],eta=[20,60,95,115,160]
const scenes=[
['Small','142 Oak Street','Single-family • garage smoke','hall','attic'],
['Medium','806 Grant Avenue','Duplex • upstairs fire','east bedroom','shared attic'],
['Large','220 Lake Drive','Apartments • balcony fire','unit 204','floor void'],
['Mega','950 Industrial Way','Retail warehouse • loading bay','stockroom','roof space']]
const custom=require('fs').readdirSync(__dirname+'/public/photos/custom').filter(n=>/^[a-z]+-[a-z0-9-]+[.]jpg$/.test(n))
const plan=require('./plan'),tasks=require('./tasks.json')
const jobs=Object.fromEntries(Object.entries(tasks).map(([name,[seconds]])=>[name,seconds]))
const destination=(task,u)=>{const z=tasks[task][1];return z==='current'?u.zone:z==='search'||z==='fire'?s.plan[z]:z}
let radio=false
const recorder=require('./recorder')
let tape=recorder(),invite,evaluator,links=[],origins=[],notes=[],session
function finishRadio(){tape.end();tx=null}
async function invitations(){
 const id=session=crypto.randomUUID().slice(0,8)
 invite=crypto.randomUUID();evaluator=crypto.randomUUID()
 urls=[];links=[]
 const pair=async(base,token)=>{const url=base+'/#'+token;return [url,await qr.toDataURL(url)]}
 const result=await Promise.all(origins.flatMap(base=>[pair(base,invite),pair(base,evaluator)]))
 if(id===session){urls=result.filter((_,i)=>i%2===0);links=result.filter((_,i)=>i%2)}
}
function staff(){return [...io.sockets.sockets.values()].filter(x=>x.host||x.evaluator)}
function leave(c){c.emit('expired');c.disconnect(true)}

let s,io,tx,until,owners={},clients={},urls
function reset(i=0){
 s={i,plan:plan(i),t:0,speed:1,phase:'Ready',ic:-1,log:[],units:role.map((name,j)=>({name,zone:j===4?'Command':'Side A',eta:eta[j],task:'',place:'',status:'',cue:''})),people:Array.from({length:i===1||i===2?2:1},(_,k)=>({state:'Missing',due:530+i*70+k*115})),heat:0,ext:0,search:0}
 tx=null
}
reset()
function log(msg){s.log.unshift([s.t,msg])}
function reveal(u,msg){u.cue=msg}
function finish(u){
 let a=u.doing;if(tasks[a][2])u.zone=tasks[a][2];u.doing='';u.status=a+' complete';log(u.name+' · '+u.status)
 if(a==='Fire attack')s.attack=true
 if(a==='Control extension')s.fixed=true
 if(a==='Primary search'){
 s.search=100
 reveal(u,'Primary complete • report coverage and findings')
 }
 if(a==='Pull ceiling'||a==='Check extension'||a==='Roof report'){
 if(!s.fixed){s.ext ||= s.t;reveal(u,'Priority traffic • fire extending into '+scenes[s.i][4]+'. Give location, conditions and needs.')}
 else reveal(u,'No further extension visible • give CAN report')
 }
 if(u.patient!=null){
 let p=s.people[u.patient]
 if(p.state!=='Deceased'){p.state=a==='Patient care'?'Treated':'Outside';p.due=s.t+180;reveal(u,'Victim '+(u.patient+1)+' • '+p.state+'. Report status.')}
 delete p.by;delete u.patient
 }
}
function tick(){
 s.t++
 s.units.forEach(u=>{
 if(u.eta===s.t)log(u.name+' on scene')
 if(!u.doing)return
 if(u.doing==='360 size-up'&&[10,20].includes(s.t-u.started)){
 u.zone=s.t-u.started===10?'Side C':'Side D';log(u.name+' • '+u.zone)
 }
 if(u.doing==='Primary search'){
 s.search++
 let k=[25,70].indexOf(s.search),p=s.people[k]
 if(p&&p.state==='Missing'){
 p.state='Located';p.byFinder=u.name;p.due=s.t+210
 reveal(u,'Priority traffic • victim '+(k+1)+' found in '+(k?'rear room':scenes[s.i][3])+'. Report location and needs. Search incomplete.')
 u.doing='';u.status='Search interrupted';return
 }
 if(s.search>=100)finish(u)
 }else if(s.t>=u.end)finish(u)
 })
 if(!s.attack)s.heat++
 if(!s.ext&&s.t>=245&&!s.fixed)s.ext=s.t
 if(s.ext&&!s.fixed&&s.t-s.ext===150)log('Dispatch · callers report spreading smoke above fire area')
 if(s.heat===300)log('Dispatch · increased fire showing')
 for(let p of s.people)if(!['Treated','Deceased'].includes(p.state)&&p.due<=s.t)p.state='Deceased'
}
function view(r,host){
 let full=s.phase==='Review'||host
 return {...s,custom,knocked:!!s.attack,contained:!!s.fixed,radio,role,scenes,jobs:Object.keys(jobs),defaults:Object.fromEntries(Object.keys(tasks).map(k=>[k,destination(k,{zone:"Side A"})])),r,host,urls:host?urls:[],tx:tx?.host&&tx.r<0?5:tx?.r,
 ext:full?s.ext:undefined,attack:full?s.attack:undefined,fixed:full?s.fixed:undefined,
 conditions:s.t<20?'Response':s.ext&&!s.fixed&&s.t-s.ext>=150?'Extension spreading':!s.attack&&s.heat>=300?'Heavy involvement':s.attack?'Main body knocked down':'Working fire',
 people:s.people.map(p=>full||p.byFinder===role[r]||p.reported?p:null).filter(Boolean),
 units:s.units.map((u,j)=>({...u,cue:j===r||full?u.cue:'',seated:!!owners[j],online:!!clients[j]}))}
}
function broadcast(){
 const list=staff().map(c=>c.label)
 for(const c of io.sockets.sockets.values()){
  const access=c.host||c.evaluator
  const state=view(c.r,access)
  delete state.urls
  if(c.host&&c.sent!==urls&&urls.length){c.emit('invitations',{urls,links});c.sent=urls}
  if(access)Object.assign(state,{list,me:c.label,clips:tape.clips,notes})
  c.emit('state',{...state,session,owner:c.host,full:tape.full,count:list.length})
 }
}
function act(c,{a,b,d,l,zone}){
 let r=c.r,u=s.units[r],ic=r===s.ic&&r>=0
 if((c.host||c.evaluator)&&a==='note'&&typeof b==='string'&&b.trim()){
 notes.unshift([s.t,c.label,b.trim().slice(0,200)]);return
 }
 if(c.evaluator)return
 if(c.host){
 if(a==='radio'){finishRadio();radio=!!b;log(radio?'Browser radio enabled':'Physical radios only');return}
 if(a==='move'&&Number.isInteger(b)&&s.units[b]&&s.plan.zones.includes(d)&&s.t>=s.units[b].eta){
 s.units[b].repositioned=true;s.units[b].mark="";s.units[b].zone=d;log('Instructor placed '+role[b]+' at '+d);return
 }
 if(a==='mark'&&Number.isInteger(b)&&s.units[b]&&['cross','hide',''].includes(d)){
 s.units[b].mark=d;log(role[b]+' marker • '+(d||'restored'));return
 }
 if(a==='custom'&&typeof b==='string'&&/^[A-Za-z0-9][A-Za-z0-9 .-]{1,30}$/.test(b)&&!Object.hasOwn(tasks,b)&&Number.isInteger(d)&&d>0&&d<=900&&Object.keys(tasks).length<100){
 tasks[b]=[d,'current'];jobs[b]=d;log('Added task • '+b);return
 }

 if(a==='reset'&&scenes[b]&&Number.isInteger(b)){
  finishRadio();radio=false;tape=recorder();notes=[];owners={};clients={}
  reset(b)
  if(io){
   invitations().then(broadcast)
   for(const x of [...io.sockets.sockets.values()]){x.r=-1;if(!x.host){x.label=null;leave(x)}else notes.unshift([0,x.label,"Session started"])}
  }
  return
 }
 if(a==='revoke'){
  evaluator=crypto.randomUUID();const token=evaluator
  links=[];for(const x of staff())if(x.evaluator)leave(x)
  Promise.all(origins.map(async base=>{const url=base+'/#'+token;return [url,await qr.toDataURL(url)]})).then(result=>{
    if(evaluator===token){links=result;for(const x of staff())if(x.host)x.emit('invitations',{urls,links})}
  });return
 }
 if(a==='speed'&&[1,2,5].includes(b))s.speed=b
 if(a==='review'){finishRadio();s.phase='Review'}
 if(a==='toggle'&&s.phase!=='Review'){s.phase=s.phase==='Live'?'Paused':'Live';log(s.phase)}
 if(a==='free'&&Number.isInteger(b)&&s.units[b]){if(tx===clients[b]&&tx)finishRadio();if(tx&&tx===clients[b])finishRadio();if(clients[b])clients[b].r=-1;delete owners[b];delete clients[b]}
 }
 if(a==='join'&&Number.isInteger(b)&&role[b]&&(!owners[b]||owners[b]===c.idKey)){
 if(tx===c)finishRadio();if(u){delete owners[r];delete clients[r]}
 if(tx&&tx===clients[b])finishRadio();if(clients[b])clients[b].r=-1
 owners[b]=c.idKey;clients[b]=c;c.r=b;return
 }
 if(!u||s.phase!=='Live'||s.t<u.eta)return
 if(a==='position'&&s.plan.zones.includes(b)){u.repositioned=true;u.mark="";u.zone=b;log(u.name+' confirmed '+b);return}
 let note=x=>log(u.name+' · '+x)
 if(a==='command'&&r===0&&s.ic<0){s.ic=0;s.initial=true;note('Initial report • command established')}
 if(a==='follow'&&ic){s.follow=true;note('Follow-up report')}
 if(a==='request'&&r===4&&s.ic===0){s.request=true;note('Requested transfer briefing')}
 if(a==='brief'&&ic&&s.request){s.brief=true;note('Transfer briefing given')}
 if(a==='accept'&&r===4&&s.brief&&s.ic===0){s.ic=4;note('Assumed command • transfer announced')}
 if(a==='assign'&&ic&&Number.isInteger(b)&&b>=0&&b<4&&Object.hasOwn(jobs,d)&&typeof l==='string'){
 let v=s.units[b];v.task=d;v.dest=s.plan.zones.includes(zone)?zone:destination(d,v);v.place=l.replace(/[^a-zA-Z0-9 .#-]/g,'').slice(0,35);v.ack=false;note(v.name+' → '+d+' @ '+v.dest+' / '+v.place)
 }
 if(a==='ack'&&u.task){u.ack=true;note('Read back '+u.task)}
 if(a==='report'&&u.cue){note(u.cue.split('. ')[0]);u.cue='';for(let p of s.people)if(p.byFinder===u.name)p.reported=true}
 if(a==='can')note('CAN update transmitted')
 if(a==='stop'&&u.doing){note('Stopped '+u.doing);u.doing='';u.status='Available';if(u.patient!=null){delete s.people[u.patient].by;delete u.patient}}
 if(a==='job'&&r!==4&&!u.doing&&!u.cue&&Object.hasOwn(jobs,b)){
 if(b==='Primary search'&&(s.search>=100||s.units.some(v=>v.doing===b)))return c.emit('warn','Primary already active or complete')
 if(b==='Control extension'&&(!s.ext||s.fixed))return c.emit('warn','Check for extension first or confirm it is still active')
 if(['Patient care','Evacuate victim'].includes(b)){
 let k=s.people.findIndex(p=>!p.by&&p.state===(b==='Patient care'?'Outside':'Located')&&(p.reported||p.byFinder===u.name))
 if(k<0)return c.emit('warn','No available patient for that action. Confirm the finding was reported.')
 u.patient=k;s.people[k].by=u.name
 }
 u.repositioned=false;u.mark="";u.zone=b==='360 size-up'?'Side B':b===u.task&&u.ack?u.dest:destination(b,u);u.started=s.t;u.doing=b;u.status='';u.end=s.t+(b==='Primary search'?100-s.search:jobs[b])+(['Fire attack','Check extension'].includes(b)?s.i*10:0);note('Started '+b+' @ '+u.zone)
 }
}
async function main(){
 const cloud=!!process.env.CODESPACE_NAME

 const ips=[...new Set(Object.values(os.networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&!x.internal).map(x=>x.address))]

 let origin='https://'+process.env.CODESPACE_NAME+'-3000.'+(process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN||'app.github.dev')
 origins=cloud?[origin]:(ips.length?ips:['localhost']).map(ip=>'https://'+ip+':8443');await invitations()
 let pem=await require('selfsigned').generate([{name:'commonName',value:'localhost'}],{extensions:[{name:'subjectAltName',altNames:[{type:2,value:'localhost'},...ips.map(ip=>({type:7,ip}))]}]})
 let server=cloud?require('http').createServer(app):require('https').createServer({key:pem.private,cert:pem.cert},app)
 app.get('/photo-files',(_,res)=>res.json(custom))
 app.use(express.static(__dirname+'/public'))
 io=new (require('socket.io').Server)(server)
 let number=0
 io.use((c,next)=>[key,invite,evaluator].includes(c.handshake.auth.key)?next():next(new Error('Open the current invitation or instructor link')))
 io.on('connection',c=>{
 c.host=c.handshake.auth.key===key;c.evaluator=c.handshake.auth.key===evaluator
 if(c.host||c.evaluator){
 c.label=(c.host?'Host ':'Evaluator ')+(++number)
 notes.unshift([s.t,c.label,'Connected'])
 }
 c.on('clip',(id,reply)=>{if(typeof reply==='function')reply((c.host||c.evaluator)&&tape.read(id)||null)})
 c.idKey=c.handshake.auth.id||c.id;c.r=-1
 let old=role.findIndex((_,i)=>owners[i]===c.idKey)
 if(!c.evaluator&&old>=0&&!clients[old])act(c,{a:'join',b:old})
 c.on('act',data=>{if(data&&typeof data==='object'&&['undefined','string','boolean','number'].includes(typeof data.b)&&['undefined','string','number'].includes(typeof data.d)){act(c,data);broadcast()}})
 function release(){if(tx===c){finishRadio();broadcast()}}
 c.on('down',()=>{if(radio&&s.phase!=='Review'&&(c.r>=0||c.host)&&!tx){tx=c;tape.begin(s.t,role[c.r]||c.label);until=Date.now()+30000;broadcast()}else c.emit('warn','Channel busy or no role selected')})
 c.on('up',release)
 c.on('pcm',buf=>{if(radio&&tx===c&&Buffer.isBuffer(buf)&&buf.length<=16384&&buf.length%4===0){tape.write(buf);c.broadcast.emit('pcm',buf)}})
 c.on('disconnect',()=>{if(c.label)notes.unshift([s.t,c.label,'Disconnected']);release();if(clients[c.r]===c)delete clients[c.r];broadcast()})
 broadcast()
 })
 setInterval(()=>{if(tx&&Date.now()>until)finishRadio();if(s.phase==='Live')for(let j=0;j<s.speed;j++)tick();broadcast()},1000)
 server.listen(cloud?Number(process.env.PORT||3000):8443,'0.0.0.0',()=>{
 const url=(cloud?origin:'https://localhost:8443')+'/#'+key
 console.log('Instructor link (keep private) '+url)
 if(!cloud&&!process.env.TEST)require('child_process').exec((process.platform==='win32'?'start "" ':process.platform==='darwin'?'open ':'xdg-open ')+url,()=>{})
 })
}
if(require.main===module)main()
else module.exports={tick,view,act,reset}
