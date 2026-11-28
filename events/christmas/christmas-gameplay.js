// Week 1 gameplay, shared lore, optional classes and seasonal ending gates.
(function(){
 const config=window.SPARE_ROOM_CHRISTMAS||{};
 const D=window.SPARE_ROOM_CHRISTMAS_DATA;
 if(!config.enabled||!D)return;
 const week=window.SpareRoomWinterWeek;
 const available=item=>!!item&&item.week<=week();
 const parentDrain=drainSanity;drainSanity=function(amount){return parentDrain(amount*(week()?D.sanityMultiplier:1));};
 function progress(){if(!s.christmas||!Array.isArray(s.christmas.secrets))s.christmas={secrets:[],classId:'Wanderer'};return s.christmas;}
 function found(id){return progress().secrets.includes(id);}
 function ready(id){const e=D.endings.find(x=>x.id===id);return available(e)&&s.started&&!s.ending&&!s.sanityLost&&e.requires.every(found);}
 function finish(id){const e=D.endings.find(x=>x.id===id);if(!ready(id))return false;s.ending={title:e.title,body:e.text};save();showEnding();return true;}
 function discover(id){const item=D.secrets.find(x=>x.id===id);if(!available(item))return false;
  if(!found(id))progress().secrets.push(id);save();
  modal(item.name,item.text,[['Keep the memory',close]]);
 }
 const classMode=currentMode;
 currentMode=function(){const mode=classMode();const c=D.classes.find(x=>x.id===progress().classId);
  return available(c)?Object.assign({},mode,{damage:mode.damage*c.drain,stamina:mode.stamina*c.stamina,restore:mode.restore+c.food}):mode;};
 function wardrobe(){modal('Winter wardrobe','Find seasonal secrets to unlock these roles. Your old class and story are still here.',
  D.classes.filter(available).map((c,i)=>[c.name+' — '+c.description,()=>{if(progress().secrets.length<i+1){say('Find '+(i+1)+' Christmas secrets first.');return;}progress().classId=c.id;save();close();say(c.name+' equipped.');}]).concat([['Wanderer',()=>{progress().classId='Wanderer';save();close();}],['Back',close]]));}
 const locations=[[-4.1,.96,7.8],[0,.2,-3],[4,.3,-4],[4,1,6],[-2,.3,-7],[3,.9,11]];
 // Replace preliminary lore targets with actual persistent secrets.
 const oldTargets=targets;
 targets=function(){if(!week())return oldTargets();return oldTargets().filter(x=>!x.name.startsWith('A winter')).concat(
  D.secrets.flatMap((item,i)=>available(item)?[{name:item.name,p:locations[i],fn:()=>discover(item.id)}]:[]),
  [{name:'Winter Dispatches',p:[1.7,.8,1],fn:dispatches},{name:'Winter wardrobe',p:[-1,.8,1],fn:wardrobe},{name:'Christmas decisions',p:[0,1,13],fn:()=>modal('Christmas at the spare room',
   'Every ending asks you to follow the winter clues first.',
   D.endings.filter(available).map(e=>[e.title,()=>{if(!ready(e.id)){say('Discover the required Christmas secrets before choosing this ending.');return;}
    modal(e.title,e.text,[['Choose this ending',()=>finish(e.id)],['Not yet',close]]);}]).concat([['Back',close]]))}]);};
 function dispatches(){
  const open=D.weeks.filter(available);
  modal('Ashfield / Winter Dispatches','Read the released chapters. Earlier investigations remain available.',
   open.map(ch=>['Week '+ch.week+' · '+ch.title,()=>chapter(ch,false)]).concat([['Close',close]]));
 }
 function chapter(ch,route){
  modal(ch.title,route?ch.route:ch.description,[[route?'Read description':'Show route',()=>chapter(ch,!route)],['All dispatches',dispatches],['Close',close]]);
  const cover=document.createElement('img');cover.src=ch.image;cover.alt=ch.title+' artwork';
  Object.assign(cover.style,{width:'min(100%, 350px)',maxHeight:'190px',objectFit:'cover',borderRadius:'6px',display:'block',margin:'10px auto'});
  $('modal').prepend(cover);
 }
 let previousWeek=-1;
 function applyWeek(){
  const active=week();
  if(active===previousWeek)return;
  previousWeek=active;
  for(const a of D.anomalies)if(available(a)&&anomalyDefinitions[a.base])Object.assign(anomalyDefinitions[a.base],{title:a.title,text:a.text});
  if(active>=3&&advancedEngine?.anomalies)winterPool(advancedEngine.anomalies);
 }

 const parentVisual=createAnomalyVisuals;
 function winterPool(pool){if(!pool.christmasHat){
  const T=THREE,red=new T.MeshStandardMaterial({color:0x6b2927,roughness:1}),ivory=new T.MeshStandardMaterial({color:0xb6b7a1,roughness:1});
  const hat=new T.Mesh(new T.ConeGeometry(.18,.4,7),red);hat.position.set(0,2.12,0);hat.rotation.z=.25;pool.groups.watcher.add(hat);
  const trim=new T.Mesh(new T.TorusGeometry(.15,.035,4,8),ivory);trim.position.set(0,1.96,0);trim.rotation.x=Math.PI/2;pool.groups.watcher.add(trim);pool.christmasHat=true;
 }return pool;}
 createAnomalyVisuals=function(engine){const pool=parentVisual(engine);return week()>=3?winterPool(pool):pool;};
 applyWeek();
 const clock=document.createElement('div');clock.id='christmas-game-clock';clock.setAttribute('aria-label','In-game day and time');
 Object.assign(clock.style,{position:'absolute',top:'14px',left:'14px',padding:'8px 12px',background:'#101d18df',color:'#eee8cf',font:'16px monospace',zIndex:'4',pointerEvents:'none'});gameScene.append(clock);
 const parentMove=updateMovement;updateMovement=function(dt){applyWeek();parentMove(dt);const hour=clockTime();clock.textContent='DAY '+(Math.floor((s.worldSeconds||0)/720)+1)+' · '+String(Math.floor(hour)%24).padStart(2,'0')+':'+String(Math.floor(hour*60)%60).padStart(2,'0');clock.style.display=week()&&s.started&&!s.ending?'block':'none';};
 window.SpareRoomChristmasGameplay=Object.freeze({ready,finish,discover,progress,week,dispatches,data:D});
})();

