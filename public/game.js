const canvas=document.getElementById("world"),ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id);
let socket=null, me={x:230,y:300,name:"Aventurero",className:"Guerrero"}, players=[], mobs=[], keys={}, moving=false;
const tile=40;
function send(data){if(socket&&socket.readyState===1)socket.send(JSON.stringify(data))}
function join(){
 me.name=$("playerName").value.trim()||"Aventurero";me.className=$("classSelect").value;
 $("login").hidden=true;$("game").hidden=false;
 const proto=location.protocol==="https:"?"wss":"ws";socket=new WebSocket(`${proto}://${location.host}`);
 socket.onopen=()=>{ $("connection").textContent="ONLINE";send({type:"join",name:me.name,className:me.className}); };
 socket.onclose=()=>{$("connection").textContent="DESCONECTADO";$("message").textContent="Se perdió la conexión con el servidor.";};
 socket.onmessage=e=>{const d=JSON.parse(e.data);if(d.type==="world"){players=d.players;mobs=d.mobs;const mine=players.find(p=>p.name===me.name);if(mine){me.id=mine.id;me.x=mine.x;me.y=mine.y;} $("online").textContent=players.length+" jugadores";}};
 $("heroLabel").textContent=me.name+" · "+me.className+" · Nivel 1";
 requestAnimationFrame(loop);
}
$("play").onclick=join;$("changeClass").onclick=()=>location.reload();
function terrain(){
 ctx.fillStyle="#31543d";ctx.fillRect(0,0,1200,700);
 for(let y=0;y<700;y+=tile)for(let x=0;x<1200;x+=tile){
  const n=(x*17+y*31)%11;
  ctx.fillStyle=n<2?"#365d42":n<4?"#2e503a":"#31543d";ctx.fillRect(x,y,tile,tile);
  if(n===0){ctx.fillStyle="#244432";ctx.fillRect(x+8,y+8,24,24);ctx.fillStyle="#4d7847";ctx.fillRect(x+12,y+4,16,16);}
  if(n===5){ctx.fillStyle="#8b7650";ctx.fillRect(x+17,y+17,5,5);}
 }
 // winding dirt path
 ctx.fillStyle="#796344";ctx.fillRect(0,480,1200,75);ctx.fillRect(470,0,85,700);
 ctx.fillStyle="#90764b";for(let x=0;x<1200;x+=35)ctx.fillRect(x,510+(x%3)*5,12,5);
 // trees
 for(const [x,y] of [[100,110],[180,600],[350,130],[800,90],[1080,560],[1000,170],[720,590],[300,390]]){
  ctx.fillStyle="#503b2a";ctx.fillRect(x+15,y+25,12,28);ctx.fillStyle="#1c392b";ctx.fillRect(x,y,42,38);ctx.fillStyle="#477344";ctx.fillRect(x+6,y+5,28,24);
 }
}
function sprite(x,y,color,label,kind="player"){
 ctx.fillStyle="#18251d";ctx.fillRect(x-10,y+12,22,5);
 ctx.fillStyle=color;ctx.fillRect(x-8,y-14,16,22);ctx.fillStyle="#e6bd91";ctx.fillRect(x-7,y-25,14,12);
 ctx.fillStyle="#332a25";ctx.fillRect(x-8,y-27,16,5);
 if(kind==="mob"){ctx.fillStyle="#d9f18a";ctx.fillRect(x-4,y-20,3,3);ctx.fillRect(x+3,y-20,3,3);}
 ctx.font="14px monospace";ctx.textAlign="center";ctx.fillStyle="#fff";ctx.fillText(label,x,y-34);
}
function draw(){
 terrain();
 // town sign
 ctx.fillStyle="#493724";ctx.fillRect(505,445,16,30);ctx.fillStyle="#e9d18d";ctx.fillRect(478,425,70,23);ctx.fillStyle="#33271d";ctx.font="12px monospace";ctx.textAlign="center";ctx.fillText("ALDEA",513,441);
 mobs.forEach(m=>{if(m.hp>0){sprite(m.x,m.y,m.name==="Lobo"?"#9c9c9c":"#75c65b",m.name,"mob");ctx.fillStyle="#341d1d";ctx.fillRect(m.x-18,m.y-44,36,5);ctx.fillStyle="#d34d45";ctx.fillRect(m.x-18,m.y-44,36*m.hp/m.maxHp,5);}});
 players.forEach(p=>sprite(p.x,p.y,p.color,p.name+(p.id===me.id?" ★":"")));
 // mini legend
 ctx.textAlign="left";ctx.fillStyle="#f6e7bd";ctx.font="14px monospace";ctx.fillText("BOSQUE DE LOS COMIENZOS",18,25);
}
function loop(){
 if($("game").hidden)return;
 draw();requestAnimationFrame(loop);
}
function move(dx,dy){me.x=Math.max(35,Math.min(1165,me.x+dx));me.y=Math.max(35,Math.min(665,me.y+dy));send({type:"move",x:me.x,y:me.y});}
window.addEventListener("keydown",e=>{const map={ArrowUp:[0,-12],w:[0,-12],ArrowDown:[0,12],s:[0,12],ArrowLeft:[-12,0],a:[-12,0],ArrowRight:[12,0],d:[12,0]};if(map[e.key]){e.preventDefault();move(...map[e.key]);}});
document.querySelectorAll("[data-dir]").forEach(b=>b.addEventListener("click",()=>{const m={up:[0,-24],down:[0,24],left:[-24,0],right:[24,0]};move(...m[b.dataset.dir]);}));
$("attack").onclick=()=>{
 const target=mobs.filter(m=>m.hp>0).sort((a,b)=>Math.hypot(me.x-a.x,me.y-a.y)-Math.hypot(me.x-b.x,me.y-b.y))[0];
 if(target&&Math.hypot(me.x-target.x,me.y-target.y)<105){send({type:"attack",mobId:target.id});$("message").textContent="¡Ataque lanzado contra "+target.name+"!";}
 else $("message").textContent="Acércate a un monstruo para atacar.";
};
canvas.addEventListener("click",e=>{const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;move(Math.sign(x-me.x)*18,Math.sign(y-me.y)*18);});
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
