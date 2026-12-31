const http=require('http'), fs=require('fs'), path=require('path'), {WebSocketServer}=require('ws');
const web=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream(path.join(__dirname,'index.html')).pipe(r);});
const rooms=new Map(); let next=1;
new WebSocketServer({server:web,maxPayload:1024}).on('connection',(ws,req)=>{
  const name=(new URL(req.url,'http://x').searchParams.get('room')||'UMUM').toUpperCase().slice(0,12);
  if(!rooms.has(name))rooms.set(name,new Map());
  const room=rooms.get(name), id=next++;
  room.set(ws,{id,d:{}}); ws.send(JSON.stringify({t:'id',id}));
  ws.on('message',m=>{try{room.get(ws).d=JSON.parse(m)||{};}catch{}});
  ws.on('error',()=>{});
  ws.on('close',()=>{room.delete(ws);if(!room.size)rooms.delete(name);});
});
setInterval(()=>rooms.forEach(room=>{
  const s=JSON.stringify({players:[...room.values()]});
  room.forEach((_,ws)=>ws.readyState===1&&ws.send(s));
}),100);
web.listen(process.env.PORT||3000,()=>console.log('Server jalan di port '+(process.env.PORT||3000)));
