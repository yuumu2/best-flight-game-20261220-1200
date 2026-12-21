// Present dispatch selection, workshop purchases and flight reports.
import {refits,services,feats,fields,valleys} from './campaignData.js';
import {jobs,settlement} from './campaignLedger.js';

export function createGameScreens(root,ledger,launch,fit){
  const state=ledger.state;
  let screen,selected=ledger.next();
  function button(label,action,disabled=false){
    const b=document.createElement('button');
    b.textContent=label;b.disabled=disabled;b.onclick=action;return b;
  }
  function enter(name){
    screen=name;root.replaceChildren();root.className=name.toLowerCase();document.body.dataset.screen=name;
  }
  function title(){
    enter('TITLE');
    root.innerHTML='<div class="title-card"><div class="eyebrow">MORROW M-9 / FIELD OPERATIONS · 1978</div><h1>DUSTLINE</h1><h2>LAST LIGHT AG SERVICE</h2><p>One pilot. One valley. A long day under a low sun.</p><p class="controls">W/S throttle · ↓ climb · ↑ descend · A/D or ←/→ roll<br>B spray · V view · P pause · M mute · 1/2 dispatch</p></div>';
    root.firstChild.append(button('PRESS SPACE TO BEGIN',()=>hangar()));
  }
  function hangar(job=ledger.next()){
    enter('HANGAR');selected=job;
    root.innerHTML=`<section class="hangar-panel"><div class="eyebrow">LAST LIGHT AG SERVICE / OPERATIONS</div>
      <h1>THE HANGAR</h1>
      <p class="census">${jobs.length} SORTIES · ${valleys.length} VALLEYS · ${fields.length} FIELDS · ${refits.length} REFITS · ${feats.length} FEATS</p>
      <p class="balance">AVAILABLE $${state.money} · LICENCE STRIKES ${state.strikes} · FEATS ${state.earned.length}/${feats.length}</p>
      <h3>CAMPAIGN LEDGER <span>${state.done.length} / ${jobs.length} COMPLETE</span></h3>
      <div class="ledger"></div><div class="layouts" aria-label="Field selection"></div><p class="assignment"></p>
      <h3>AIRCRAFT REFITS <span>${state.owned.length} / ${refits.length} OWNED · M-9 FIELDHAND</span></h3><div class="refit-grid"></div><div class="actions"></div></section>`;
    const panel=root.firstChild,rows=panel.querySelector('.ledger'),actions=panel.querySelector('.actions');
    const go=button('',()=>{enter('FLIGHT');launch(selected);});
    const layouts=panel.querySelector('.layouts');
    const choices=Array.from({length:2},(_,i)=>button('',()=>{
      select({...selected,field:selected.layouts[i]});
    }));
    layouts.append(...choices);
    function select(item){
      selected=item;
      choices.forEach((b,i)=>{
        const field=item.layouts[i];
        b.textContent=field.name+' · '+field.hazardType.toUpperCase();
        b.setAttribute('aria-pressed',String(field.id===item.field.id));
      });
      [...rows.children].forEach((row,i)=>{
        row.classList.toggle('selected',jobs[i].id===item.id);
        row.setAttribute('aria-pressed',String(jobs[i].id===item.id));
      });
      panel.querySelector('.assignment').textContent=[
        item.valley.name,item.field.crop,item.field.hazardType,item.windBase.toFixed(1)+' m/s',item.targetCoverage+'% target'
      ].join(' · ').toUpperCase();
      go.textContent='LAUNCH SORTIE '+item.number+' → '+item.field.name.toUpperCase();
    }
    for(const item of jobs){
      const title=item.id>12?item.name:item.field.name;
      const row=button(item.number+'  '+title.toUpperCase()+' · '+item.targetCoverage+'% / $'+item.pay+(state.done.includes(item.id)?' ✓':''),()=>select(item));
      row.className='ledger-row';
      const tag=document.createElement('small');
      tag.textContent=item.valley.name+' · '+item.layouts.map(f=>f.hazardType).join(' / ');
      row.append(tag);rows.append(row);
    }
    function purchase(item){
      const scroll=panel.scrollTop;
      ledger.buy(item);fit(state.owned);hangar(selected);
      root.firstChild.scrollTop=scroll;
    }
    for(const item of refits){
      const owned=state.owned.includes(item.id);
      const card=button(item.name+'\n'+(owned?'OWNED':'$'+item.price),()=>purchase(item),owned||state.money<item.price);
      card.title=item.modelNote;
      const effect=document.createElement('small');effect.textContent=item.effectText;card.append(effect);
      panel.querySelector('.refit-grid').append(card);
    }
    for(const item of services){
      if(item.id==='repair'&&state.condition>=1){
        actions.append(button('AIRFRAME OK',null,true));
        continue;
      }
      const key={fuel:'fuel',chemical:'hopper',repair:'condition'}[item.id];
      const level=key.toUpperCase()+' '+Math.round(state[key]*100)+'%';
      actions.append(button(item.name+' $'+item.price+'\n'+level,()=>purchase(item),state.money<item.price));
    }
    actions.append(go);select(job);
    const current=rows.querySelector('.selected');
    if(current)rows.scrollTop=current.offsetTop-rows.offsetTop;
  }
  function debrief(job,r){
    enter('DEBRIEF');
    const bill=settlement(job,r);
    const stamp=r.crashed?'CRASH':bill.penalty?'RIVER STRIKE':bill.passed?'CLEAN':'SHORT COVERAGE';
    root.innerHTML=`<section class="debrief-panel">
      <div class="eyebrow">${job.field.name} / SORTIE ${job.number} · ${job.valley.name} · ${job.field.crop} · ${job.field.hazardType}</div>
      <h1>FLIGHT DEBRIEF</h1><div class="debrief-grid"><div>
      <h3 class="coverage-total"><strong>COVERAGE ${Math.round(r.coverage)}%</strong> / ${job.targetCoverage}% TARGET</h3>
      <canvas width="320" height="230"></canvas><p>RED HATCH = MISSED GROUND</p>
      <h3>FEATS EARNED</h3><p class="earned-names">${r.earned?.join(' · ')||'None this flight'}</p></div>
      <div><h3>ALTITUDE / BOOM TRACE</h3><canvas width="320" height="110"></canvas>
      <p class="trace-key"><span style="color:#ffe39a">— ALT</span> · <span style="color:#b9eea5">▪ BOOM</span> · <span style="color:#ffb85b">▪ GUST</span></p><h3>TOUCHDOWN</h3>
      <p>Sink ${r.sink.toFixed(1)} m/s · Stop ${r.stop.toFixed(0)} m</p>
      <h3>PAY SLIP</h3><p>Contract $${bill.contract}<br>Coverage bonus +$${bill.bonus}
      <br>River penalty −$${bill.penalty}${bill.radio?'<br>Dispatch bonus +$'+bill.radio:''}
      <br><b class="net-pay">NET $${bill.net}</b></p><div class="stamp">${stamp}</div></div></div>
      <p class="coach">${r.crashed?'Pull up earlier and leave room for obstacles.':bill.penalty?'Give the protected bank more room.':bill.passed?'Keep the boom low and make each pass count.':'Cover the missed ground before returning to the strip.'}</p></section>`;
    const [map,graph]=Array.from(root.querySelectorAll('canvas'),el=>el.getContext('2d'));
    for(let y=0;y<96;y++)for(let x=0;x<96;x++){
      const hit=r.cells[y*96+x],u=x*320/96,v=y*230/96;
      map.fillStyle=hit?'#9ab88c':'#5d4538';map.fillRect(u,v,4,3);
      if(hit&&x%10===0){map.fillStyle='#72926c';map.fillRect(u,v,1,3);}
      if(!hit&&(x+y)%7===0){map.fillStyle='#d36955';map.fillRect(u,v,3,2);}
    }
    map.fillStyle='#4f7f7c';map.fillRect(307,0,13,230);map.strokeStyle='#dcc795';
    for(let y=0;y<240;y+=10){map.beginPath();map.moveTo(294,y);map.lineTo(307,y-9);map.stroke();}
    const ftY=ft=>99-ft/32*89;
    graph.fillStyle='#1d2822';graph.fillRect(0,0,320,110);
    graph.fillStyle='#364f37';graph.fillRect(34,ftY(16),282,ftY(12)-ftY(16));
    graph.font='9px sans-serif';graph.textAlign='right';graph.fillStyle='#ddcfaa';
    for(const ft of [0,16,32])graph.fillText(ft+' FT',30,ftY(ft)+3);
    graph.strokeStyle='#d9ba6c';graph.beginPath();
    r.trace.forEach((p,i)=>{
      const x=34+i/Math.max(1,r.trace.length-1)*282,y=ftY(Math.min(32,p.alt*3.28084));
      if(i)graph.lineTo(x,y);else graph.moveTo(x,y);
      if(p.boom){graph.fillStyle='#90bd83';graph.fillRect(x,102,3,5);}
      if(p.gust){graph.fillStyle='rgba(255,177,61,.38)';graph.fillRect(x-5,0,10,graph.canvas.height);}
    });
    graph.stroke();root.firstChild.append(button('SPACE / RETURN TO HANGAR',()=>hangar()));
  }
  function confirm(){
    if(screen==='TITLE'||screen==='DEBRIEF')hangar();
    else if(screen==='HANGAR'&&root.contains(document.activeElement))document.activeElement.click();
  }
  return {title,hangar,debrief,confirm,fly:()=>enter('FLIGHT'),get screen(){return screen;}};
}
