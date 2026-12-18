const buildings=[
 [['Garage','Kitchen','Bedroom','Entry hall','Living','Hall']],
 [['West rear','West kitchen','East kitchen','East rear','West entry','East entry'],['West bedroom','West hall','East bedroom','West stairs','Landing','East stairs']],
 [1,2,3].map(f=>[1,2,3,4,'Hall','Stairs'].map(n=>typeof n==='number'?'Unit '+(100*f+n):n)),
 [['Dock','Stockroom','Receiving','Sales west','Sales east','Office']]
]
module.exports=function plan(i){
 const rooms=buildings[i].flatMap((floor,f)=>floor.map((name,j)=>({id:'F'+(f+1)+' · '+name,f:f+1,j,name})))
 const exterior=['Side A','Side B','Side C','Side D','Roof','Entry','Command','Staging','On deck','Recycle','Rehab','Water','Medical']
 return {rooms,exterior,zones:[...exterior,...rooms.map(x=>x.id)],fire:rooms[[0,8,9,0][i]].id,search:rooms[[5,8,9,1][i]].id}
}
