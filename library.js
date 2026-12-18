const {sites,labels,common,tileInfo}=require('./public/views')
const plan=require('./plan'),tasks=require('./tasks.json'),fs=require('fs')
const settings=[
 'Single-story suburban beige vinyl ranch, charcoal pitched shingles, black shutters, white trim, left garage burning, cream hallway and oak floor, sage sofa in garage.',
 'Two-story red brick duplex, gray pitched shingles, twin white entries, right upstairs bedroom burning, cream walls, brass knobs, blue carpet, dark checked bedspread.',
 'Three-story tan brick apartment block, vertical beige panels, gray rail balconies, flat membrane roof, fire at middle second-floor balcony of unit 204. Cream corridors, warm globe lights, dark green carpet.',
 'Huge single-story beige tilt-up retail warehouse with thin maroon stripe, black loading bays and yellow bollards, flat white roof with HVAC units, left dock fire, steel pallet racks on concrete.'
]
const briefs={
 front:'Full front from the curb, clear view of floors, roofline and origin of fire. Smoke issuing from that opening.',
 growth:'Exactly match arrival framing. Fire now extends into nearby rooms and eaves. Dense smoke above.',
 after:'Exactly match arrival framing. Knockdown. Blackened fire opening, faint steam and wet pavement. No flames.',
 left:'Side B. Looking along left wall toward front corner from side yard. Smoke above, utility connections.',
 right:'Side D. Opposite right wall, looking back toward the street. Show exposures and smoke overhead.',
 rear:'Side C. Wide view from rear looking toward structure. Show rear service door and smoke rising beyond roofline.',
 force:'At the closed rear door. Turnout gloves holding a Halligan in foreground. Show intact door, frame and wall material.',
 entry:'Same door now open, looking into smoke-filled interior. Flashlight beam reveals threshold. No people.',
 roof:'Just above roof edge, across roof surface. Smoke at far end. Show vents and appropriate roof material.',
 attack:'Inside fire room from threshold. Nozzle and hose stream in foreground, active localized fire ahead.',
 controlled:'Match attack framing after knockdown. Damp charred surfaces and steam. No flames.',
 extension:'Interior looking upward at opened ceiling. Orange fire visible in concealed space.',
 search:'Low flashlight perspective, smoke in hallway and empty floor. No victims visible.',
 found:'Same framing and light as search, fully clothed adult rescue dummy in navy and jeans on floor. No injuries.',
 second:'Dark rear bedroom. Second fully clothed adult training dummy in burgundy jacket and tan pants beside bed. No injuries.',
 command:'Portable radio in gloved hand over blank worksheet on red command SUV hood.',
 water:'Yellow curbside hydrant closeup with hose connections.',
 aerial:'Look up an extended silver aerial ladder against a gray smoky sky.',
 standby:'Helmeted firefighters in turnout gear with SCBA waiting beside red pumper.',
 recycle:'Closeup of spare SCBA cylinders and harnesses on a tarp.',
 rehab:'Resting firefighters drinking bottled water beneath white rehab tent.',
 evacuate:'Two fully protected firefighters moving covered adult training dummy on yellow litter toward daylight.',
 medical:'Paramedic checking rescue mannequin on stretcher beneath yellow blanket outdoors.'
}
let rows=[]
function add(i,key,filename,subject,goal,ready){
 const context=i===4?'Tight apparatus or crew detail without identifiable building features.':settings[i]
 const prompt='Single landscape 3:2 documentary training photograph, 1536 by 1024. '+context+' '+goal+' Keep architecture, colors, fixtures and smoke source consistent with supplied references. Winter overcast daylight, eye-level firefighter POV, realistic contrast, center essential detail for a phone screen, no lettering, logos, collage or overlays. All depicted people are adults. No graphic injuries.'
 rows.push({site:sites[i]||'shared',key,filename,subject,ready,prompt})
}
for(let i=0;i<4;i++){
 for(const key of ['front','left','rear','right','force','entry','search','found','attack','roof','extension','growth','controlled','after'])add(i,key,tileInfo(i,key).filename,labels[key],briefs[key],true)
 const extra=(key,title,goal)=>add(i,key,sites[i]+'-'+key+'.jpg',title,goal,false)
 for(const key of ['left','rear','right','roof'])extra(key+'-after',labels[key]+' after knockdown',briefs[key]+' Later stage replaces all active smoke and flames with thin steam. Wet surfaces.')
 for(const key of common)if(key!=='second'||[1,2].includes(i))extra(key,labels[key]+' • site variant',briefs[key])
 plan(i).rooms.forEach((room,n)=>extra('room-'+(n+1),room.id,'Inside '+room.id+', searching with a low flashlight. Show plausible room fixtures, smoky but passable sight lines and a clear floor. No occupants or visible fire.'))
 for(const [task,goal] of Object.entries({
 'Backup line':'Second crew with backup hose visible at smoky entry.',
 'Secondary search':'Flashlight sweep in a previously searched room, empty spaces under furniture, no people or flames.',
 'Exposure protection':'Adjacent structure on the right seen through spray with smoke beyond.',
 Ventilation:'Exterior doorway, ventilation fan in foreground, haze escaping.',
 Utilities:'Side B closeup of outside utility connections in context. No people.',
 Salvage:'Covered contents beneath protective tarps in a smoke-damaged room.',
 Overhaul:'Gloved firefighter examining charred material after knockdown, light steam.',
 'Loss control':'Water and damaged contents protected with plastic sheeting.',
 'Rapid intervention standby':'Team in turnout gear with rescue gear bag and tools waiting outside.',
 Withdraw:'Looking toward visible exterior daylight from smoky doorway, hose and firefighter silhouettes.',
 'Control extension':'Hose stream reaching exposed overhead fire through the opened ceiling.',
 'Pull ceiling':'Looking up at a smoke-stained ceiling with a pike pole visible, before any finding. No visible fire.',
 'Check extension':'Low visibility inspection of intact ceiling with flashlight. No revealed flames.'
 })){
 if(!tasks[task])throw Error(task)
 extra('task-'+task.toLowerCase().replace(/[^a-z0-9]+/g,'-'),task,goal)
 }
}
for(const key of common)add(4,key,tileInfo(4,key).filename,labels[key],briefs[key],true)
fs.writeFileSync('public/catalog.json',JSON.stringify(rows,null,2))
const csv=['Status,Site,View,File,Prompt',...rows.map(x=>[x.ready?'Included':'Planned',x.site,x.subject,x.filename,x.prompt].map(t=>'"'+t.replaceAll('"','""')+'"').join(','))]
fs.writeFileSync('public/shot-list.csv','\ufeff'+csv.join('\r\n'))
console.log(rows.length,rows.filter(x=>x.ready).length)
