/* First departure in the offline game. Continue and the existing story own their saves. */
(() => {
  if (!window.SPARE_ROOM_CHRISTMAS?.enabled) return;
  const seenKey = 'spare-room-first-transit-v1';
  let seen = false;
  try { seen = localStorage.getItem(seenKey) === '1'; } catch {}
  const enabled = () => window.SpareRoomWinterWeek?.() > 0;
  const length = 28;
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = n => { const a = clamp(n); return a*a*(3-2*a); };

  function journey(begin) {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', 'Night bus to Ashfield');
    dialog.style.cssText = 'position:fixed;inset:0;margin:0;border:0;padding:0;width:100%;max-width:none;height:100%;max-height:none;background:#10171b;color:#ece8d8;overflow:hidden';
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    const title = document.createElement('div');
    title.style.cssText = 'position:absolute;inset:63% 6% auto;text-align:center;opacity:0;font:clamp(1.3rem,4vw,3rem) Georgia,serif;letter-spacing:.06em';
    title.textContent = 'WELCOME TO ASHFIELD';
    const mission = document.createElement('div');
    mission.style.cssText = 'margin-top:.9em;font:clamp(.64rem,1.8vw,1.05rem)/1.7 system-ui;white-space:pre-line';
    mission.textContent = "SOLVE THE HOUSE'S MYSTERY.\nTRY NOT TO DIE.";
    title.append(mission);
    dialog.append(canvas, title);
    document.body.append(dialog);
    dialog.addEventListener('cancel', e => e.preventDefault());
    const end = () => {
      dialog.remove();
      seen = true;
      try { localStorage.setItem(seenKey,'1'); } catch {}
      begin();
    };
    const ctx = canvas.getContext('2d');
    if (!ctx || !dialog.showModal) { end(); return; }
    dialog.showModal();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const witness = Math.random() < .28;
    const ash = Math.random() < .24;
    const start = performance.now();
    let last = -100;
    function draw(now) {
      const t = (now-start)/1000;
      if (t >= length) { end(); return; }
      requestAnimationFrame(draw);
      if (now-last < 40) return;
      last = now;
      const width = Math.min(1200, Math.max(2, dialog.clientWidth));
      const height = Math.max(2, Math.round(width*dialog.clientHeight/Math.max(1,dialog.clientWidth)));
      if (canvas.width!==width || canvas.height!==height) { canvas.width=width; canvas.height=height; }
      ctx.setTransform(width/960,0,0,height/540,0,0);
      const rect = (x,y,w,h,c) => { ctx.fillStyle=c; ctx.fillRect(x,y,w,h); };
      const oval = (x,y,w,h,c) => { ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,2*Math.PI); ctx.fill(); };
      const sky=ctx.createLinearGradient(0,70,0,345);
      sky.addColorStop(0,'#17242e'); sky.addColorStop(1,'#64757b');
      rect(0,0,960,540,sky);
      const u=clamp((t-1.2)/18);
      const brake=clamp((u-.64)/.36);
      const moving=(u-.18*brake*brake)/.82;
      const distance=2060*moving;
      const pan=reduced?0:24*ease((t-3)/3)*(1-ease((t-10)/4));
      const at=(x,depth=1)=>x-distance*depth+pan;
      function trees(count, spacing, depth, ground, color) {
        for(let i=0;i<count;i++) {
          const x=at(i*spacing+25*Math.sin(i*3),depth);
          if(x < -50 || x>1010)continue;
          const h=34+26*(1+Math.sin(i*2.5));
          ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,ground-h);ctx.lineTo(x-13,ground);ctx.lineTo(x+14,ground);ctx.fill();
        }
      }
      trees(60,38,.27,300,'#46565c');
      rect(0,292,960,185,'#87959a');
      trees(72,43,.65,308,'#37474a');
      const stop=at(1500);
      rect(stop,237,4,88,'#41494a'); rect(stop-4,236,20,12,'#a8aa99');
      rect(stop+20,309,51,4,'#5c5850');
      for (const dx of [24,65])rect(stop+dx,313,3,11,'#494a45');
      if (ash) {
        for(let i=0;i<7;i++)oval(stop+54+i*8,325+2*Math.sin(i),14,2.4,'#596467');
        for(let i=0;i<10;i++)oval(stop+101+i*5.3,323-i*1.6+(i%2)*1.5,2.7-i*.12,1.1,'#414a4c');
      }
      if(witness){
        oval(stop-20,282,4.1,5.2,'#333c3d');rect(stop-24,287,8,19,'#333c3d');
        rect(stop-24,305,3,12,'#333c3d');rect(stop-19,305,3,12,'#333c3d');
      }
      const houseX=at(2540);
      rect(houseX-76,243,152,70,'#424c4e');
      ctx.fillStyle='#303a40';ctx.beginPath();ctx.moveTo(houseX-85,245);ctx.lineTo(houseX-10,207);ctx.lineTo(houseX+83,245);ctx.fill();
      rect(houseX+22,257,18,23,'#b7a27b');rect(houseX+30,257,2,23,'#64625a');rect(houseX+22,268,18,2,'#64625a');
      rect(houseX-26,272,19,41,'#333c3e');
      for(let i=0;i<25;i++) {
        const x=at(27+i*118,1.09);
        if(x>-15 && x<970)rect(x,186+15*Math.sin(i),4+i%5,147,'#445155');
      }
      for(let i=0;i<(reduced?8:27);i++){
        const x=(i*113.7-t*12+960)%960,y=70+((i*31+t*17)%273);
        rect(x,y,1.4,1.6,'#b0bcba');
      }
      // The glass and seat backs hold still as the verge passes behind them.
      rect(0,0,960,92,'#10191a'); rect(0,92,960,7,'#55574e');
      for(const x of [76,395,773])rect(x,94,8,260,'#4b514d');
      rect(0,350,960,9,'#64655a');rect(0,359,960,181,'#1c2b29');
      rect(36,410,247,130,'#182020');rect(695,418,241,122,'#161f20');
      const fade=1-Math.min(ease((t-.45)/1.7),1-ease((t-25.7)/2.3));
      rect(0,0,960,540,'rgba(0,0,0,'+fade+')');
      title.style.opacity=String(ease((t-21.4)/1.2)*(1-fade));
    }
    requestAnimationFrame(draw);
  }

  window.ashfieldFirstDeparture = begin => {
    if (seen || !enabled()) { begin(); return; }
    const board = () => journey(begin);
    modal('Ashfield Transit', 'The bus is idling beyond the booking office. A narrow path follows the kerb to the old return platform.', [
      ['Board the night bus', board],
      ['Walk to the return platform', () => modal('Last collection · 23:16', 'A punched stub is wedged behind the timetable glass. The address on the back is the House.', [['Walk back and board', board], ['Return to the office', () => window.ashfieldFirstDeparture(begin)]])],
      ['Back', titleScreen]
    ]);
  };

  const originals = targets;
  targets = function() {
    const items = originals.apply(this, arguments);
    if (!enabled() || !s.started) return items;
    const records = [
      ['Childhood photograph','Return stub','A ticket has slipped behind the frame. The clerk pencilled “coat lining” on the fare.'],
      ['Cassette tape','Coat lining','Beside the tape, a coat pocket holds the other torn half. Both halves say OUTWARD. The clerk wrote “file below”.'],
      ['deep-station-archive','Duplicate return','The torn edges meet. Tomorrow’s return is already signed. You recognise your own handwriting.']
    ];
    const step = Number.isInteger(s.returnRecord) ? s.returnRecord : 0;
    for(const [i,[anchor,name,line]] of records.entries()){
      const item = items.find(v=>v.id===anchor || v.name===anchor);
      if(!item || i>step)continue;
      items.push({id:'ashfield-stub-'+i,name,p:[item.p[0]+.45,item.p[1],item.p[2]],fn:()=>{
        s.returnRecord=Math.max(s.returnRecord||0,i+1);save();modal(name,line,[['Put it back',close]]);
      }});
    }
    return items;
  };
})();
