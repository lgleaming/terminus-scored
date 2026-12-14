// Terminus classroom scoring • 2026-12-14 • GPL-2.0
const tracker=(()=>{
 const missions=[
 ['practice',3,'Spell Casting Academy','Put a practice dummy in the Box.'],
 ['mvBoulder',3,'Hidden Passage','Reveal the passage in the DankRoom.'],
 ['pullLever',3,'Secret Library','Uncover the hidden room in the Library.'],
 ['research',4,'Research Assistant','Search the history book for the Librarian’s requested term.'],
 ['artisan',5,'Artisan’s Apprentice','Make the original Gear and all five requested copies.'],
 ['rmLargeBoulder',3,'Clearing the Path','Open the route to the Farm.'],
 ['CornCopied',3,'Feed the Family','Give the Farmer what he asks for.'],
 ['touchPlank',3,'Broken Bridge','Repair the bridge.'],
 ['HouseMade',3,'A New Home','Rebuild the CryingMan’s home.'],
 ['rmBrambles',3,'Through the Brambles','Clear the way to the troll cave.'],
 ['childRescued',5,'The Rescue','Free the child and send her home.'],
 ['openSlide',3,'Past the Trolls','Open the way to the Slide.'],
 ['secret',4,'The Secret Password','Find the password line with a targeted search of the kernel files.'],
 ['sudoComplete',5,'Paradise','Reach Paradise.']
 ];
 const key='terminus.scored.named.v2:'+location.pathname.replace(/index\.html$/,'');
 const el=id=>document.getElementById(id);
 let save={},available=true,terminal;
 try{save=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){available=false}
 let identity=save.identity,awayCount=save.awayCount||0,hiddenAt=null,printing=false;
 // 2026-12-14 • Store only aggregate totals. Never inspect another window.
 const totals=save.totals||{focus:{n:0,ms:0},width:{n:0,ms:0}};
 let focused=document.hasFocus(),previous=null,suspended=false,dirty=false;
 const running={focus:null,width:null};
 function update(name,on,elapsed,limit,pause){
   let part=running[name],total=totals[name];
   if(part){
     part.ms+=elapsed;
     if(part.ms>=limit){
       if(!part.counted){part.counted=true;total.n++;total.ms+=part.ms}
       else total.ms+=elapsed;
       dirty=true;
     }
   }
   if(!pause)running[name]=on?(part||{ms:0,counted:false}):null;
 }
 function duration(ms){
   const seconds=Math.floor(ms/1000);
   return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
 }
 function observe(){
   if(!identity)return;
   const now=performance.now(),elapsed=previous===null?0:Math.max(0,now-previous);
   const paused=document.hidden||printing||suspended;
   const narrow=screen.availWidth>0&&window.outerWidth>0&&window.outerWidth<screen.availWidth*.8;
   update('focus',!paused&&!focused,elapsed,3000,false);
   update('width',narrow,elapsed,10000,paused);
   previous=paused?null:now;
   for(const name of ['focus','width']){
     const t=totals[name];
     el(name+'Count').textContent=t.n;
     el(name+'Time').textContent=duration(t.ms);
   }
 }
 function record(){observe();if(dirty){persist();dirty=false}}
 function activity(){
   observe();
   if(!identity)return;
   el('signature').textContent=identity.name+'  •  Period '+identity.period+'  •  Session '+identity.id;
   el('away').textContent='Game hidden and reopened: '+(awayCount?'Yes':'No')+'  ·  Count: '+awayCount;
 }
 let extras=save.extras||{},count=save.count||0,active=save.active||0,last=0;
 const seen=new Set(save.seen||[]);
 // Active time, added December 14, 2026. No wall-clock gaps between visits.
 let until=0,checkpoint=0;
 function tick(){
   const now=Date.now();
   if(last) active+=Math.max(0,Math.min(now,until)-last);
   last=now<until?now:0;
   const sec=Math.floor(active/1000);
   el('elapsed').textContent=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
   el('paused').textContent=last?'':' (paused)';
 }
 function resumeClock(){
   if(!identity||printing||document.hidden)return;
   tick();last=Date.now();until=last+90000;
   el('paused').textContent='';
 }
 function stopClock(){
   if(!identity)return;
   tick();last=until=0;persist();
 }
 function restore(s){
   for(const flag of save.flags||[]) s.applyState(flag,true);
   if(s.params.touchGear&&!s.params.FiveGearsCopied){
     for(const gear of extras.copies||[]) ArtisanShop.cp(['Gear',gear]);
   }
   if(extras.practice){
     const dummy=PracticeRoom.removeItem(extras.practice);
     if(dummy) Box.addItem(dummy);
   }
   const room=window[save.room];
   s.currentRoom=room instanceof Room?room:save.room==='House'&&s.params.HouseMade?Clearing.getChildFromName('House'):Home;
   return s.currentRoom;
 }
 function persist(){
   try{localStorage.setItem(key,JSON.stringify({totals,identity,awayCount,flags:Object.keys(state.params),room:current_room.room_name,extras,count,active,seen:[...seen]}))}
   catch(e){available=false}
 }
 function result(room,cmd,args,text){
   if(cmd!=='grep'||!args[0]||!text)return;
   if(room===Library&&args[1]==='HistoryOfTerminus'&&args[0]==='DarkWizard'&&text.includes('DarkWizard'))extras.research=true;
   if(room===MoreKernelFiles&&/password=IHTFP/.test(text))extras.secret=true;
 }
 function after(room,input){
   if(!input.trim())return;
   resumeClock(); count++;
   const [cmd,src,dest]=input.trim().split(/\s+/);
   if(room.commands.includes(cmd)&&typeof room[cmd]==='function'&&cmd!=='IHTFP')seen.add(cmd);
   const dummy=Box.items.find(i=>/^PracticeDummy[1-5]$/.test(i.itemname));
   if(dummy)extras.practice=dummy.itemname;
   if(room===ArtisanShop&&cmd==='cp'&&state.params.touchGear&&dest&&/^gear[1-5]$/.test(dest)&&
      (src==='Gear'||(extras.copies||[]).includes(src))&&room.getItemFromName(dest)!==-1){
      extras.copies=[...new Set([...(extras.copies||[]),dest])];
      if(extras.copies.length===5&&state.params.FiveGearsCopied)extras.artisan=true;
   }
   persist();render();
 }
 function render(){
   activity();
   let score=0,done=0;
   el('rows').replaceChildren();
   for(const [id,points,title,goal] of missions){
     const ok=!!(extras[id]||state.params[id]);
     if(ok){score+=points;done++}
     const row=document.createElement('div');
     row.className='mission'+(ok?' earned':'');
     row.innerHTML='<span>'+(ok?'[✓]':'[ ]')+'</span><div><strong>'+title+'</strong><small>'+goal+'</small></div><b>'+(ok?points:0)+' / '+points+'</b>';
     el('rows').append(row);
   }
   el('showProgress').textContent='Progress ['+score+'/50]';
   el('points').textContent=score+' / 50';
   el('meter').value=score;
   el('summary').textContent=done+' of 14 missions complete';
   el('stats').textContent=count+' commands entered · '+seen.size+' recognized commands tried';
   el('saved').textContent=available?'Progress saves in this browser profile. Use the same device and link next time.':'Saving unavailable. Print your report before leaving.';
 }
 function init(){
   terminal=$('#term').terminal();
   const panel=el('progressPanel');
   el('showProgress').onclick=()=>{
     terminal.disable();render();panel.showModal();panel.scrollTop=0;el('closePanel').focus();
   };
   panel.onclose=()=>{el('showProgress').blur();terminal.enable();$('#term').click()};
   el('closePanel').onclick=()=>{panel.close();el('showProgress').blur();terminal.enable();$('#term').click()};
   const start=el('startPanel');
   for(const k of ['keydown','keyup','keypress'])window.addEventListener(k,e=>{if(panel.open||start.open)e.stopPropagation()},true);
   start.oncancel=e=>e.preventDefault();
   if(!identity){
     terminal.disable();start.showModal();el('student').focus();
   }
   el('startForm').onsubmit=e=>{
     e.preventDefault();
     if(identity)return;
     const name=el('student').value.trim(),period=el('period').value.trim();
     if(!name||!period){el(!name?'student':'period').focus();return}
     const id=Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
     identity={name,period,id};resumeClock();persist();render();start.close();terminal.enable();$('#term').click();
   };
   document.addEventListener('visibilitychange',()=>{
     if(!identity||printing)return;
     focused=document.hasFocus();
     observe();
     if(document.hidden){hiddenAt=Date.now();stopClock()}
     else if(hiddenAt!==null){
       hiddenAt=null;awayCount++;resumeClock();persist();activity();
     }
   });
   window.addEventListener('blur',()=>{focused=false;record()});
   window.addEventListener('focus',()=>{focused=true;record()});
   window.addEventListener('resize',record);
   window.addEventListener('pageshow',()=>{suspended=false;focused=document.hasFocus();observe()});
   window.addEventListener('pagehide',()=>{suspended=true;hiddenAt=null;observe();stopClock()});
   window.addEventListener('beforeprint',()=>{printing=true;activity();stopClock();panel.querySelector('footer').textContent='Student progress report · '+new Date().toLocaleString()});
   window.addEventListener('afterprint',()=>{printing=false;focused=document.hasFocus();observe();resumeClock()});
   el('reportForm').onsubmit=e=>{e.preventDefault();window.print()};
   for(const event of ['keydown','pointerdown','wheel','touchstart','pageshow'])window.addEventListener(event,resumeClock,{capture:true,passive:true});
   tick();resumeClock();
   setInterval(()=>{
     if(!identity||printing||document.hidden)return;
     tick();
     observe();
     if(dirty||active-checkpoint>=5000){dirty=false;checkpoint=active;persist()}
   },1000);
   render();
 }
 return {restore,init,result,after};
})();
