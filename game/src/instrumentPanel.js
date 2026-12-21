// Draw the flight instruments, cockpit framing, guidance, and live field cards.
import {drawSwathBar,swathOffsets} from './swathBar.js';
export function createInstrumentPanel(canvas){const ctx=canvas.getContext('2d');
 function draw(data){const ratio=devicePixelRatio||1,W=innerWidth,H=innerHeight;canvas.width=W*ratio;canvas.height=H*ratio;ctx.scale(ratio,ratio);const s=data.state,agl=Math.max(0,s.position.y-data.heightAt(s.position.x,s.position.z)-1),wind=data.wind,off=swathOffsets(s.position,s.heading,data.swath,wind,agl);ctx.clearRect(0,0,W,H);
 if(data.view==='cockpit'){ctx.fillStyle='#1f2722';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(19,0);ctx.lineTo(80,H-150);ctx.lineTo(0,H-150);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(W,0);ctx.lineTo(W-19,0);ctx.lineTo(W-80,H-150);ctx.lineTo(W,H-150);ctx.closePath();ctx.fill();ctx.fillStyle='#222a25';ctx.beginPath();ctx.moveTo(0,H-160);ctx.quadraticCurveTo(W/2,H-215,W,H-160);ctx.lineTo(W,H-145);ctx.lineTo(0,H-145);ctx.fill();ctx.strokeStyle='#9b895e';ctx.stroke();}
 const barW=Math.min(360,W*.35);drawSwathBar(ctx,(W-barW)/2,16,barW,off,8);
 const degrees=((s.heading*180/Math.PI)%360+360)%360;
 ctx.fillStyle='rgba(18,25,22,.9)';ctx.fillRect(W/2-140,72,280,26);
 ctx.strokeStyle='#9b895e';ctx.strokeRect(W/2-140,72,280,26);
 ctx.font='bold 10px sans-serif';ctx.textAlign='center';
 for(let tick=Math.ceil((degrees-65)/5)*5;tick<=degrees+65;tick+=5){
   const bearing=(tick+360)%360,x=W/2+(tick-degrees)*2;
   ctx.fillStyle='#ddcfaa';ctx.fillRect(x,94,1,bearing%15?2:4);
   if(bearing%15===0)ctx.fillText(({0:'N',90:'E',180:'S',270:'W'})[bearing]||String(bearing).padStart(3,'0'),x,91);
 }
 ctx.fillStyle='#ffc253';ctx.beginPath();ctx.moveTo(W/2-6,72);ctx.lineTo(W/2+6,72);ctx.lineTo(W/2,81);ctx.fill();
 const pills=[['BOOM ON',data.spraying,'#567344'],['DRIFT SAFE',Math.abs(off.drift)<=8,'#567344'],
   ['GUST FRONT',wind.speed>data.baseWind+1,'#edac39'],['RIVER WARN',data.riverWarn,'#edac39'],['STALL',s.speed<24&&!s.landed,'#bc2927']];
 ctx.font='bold 11px sans-serif';ctx.textAlign='center';
 pills.forEach(([label,on,color],i)=>{
   const x=W/2-260+i*105;ctx.fillStyle=on?color:'#26302a';ctx.fillRect(x,H-185,100,22);
   ctx.fillStyle=!on?'#8d9880':color==='#edac39'?'#241b0e':'#fff0bd';ctx.fillText(label,x+50,H-170);
 });
 ctx.fillStyle='rgba(24,30,27,.96)';ctx.fillRect(0,H-150,W,150);ctx.fillStyle='#b99a58';ctx.fillRect(0,H-150,W,3);
 const start=Math.max(65,W/2-330),spacing=110,Y=H-76;
 function dial(x,title,value,labels,angle,kind){const y=Y,r=51;ctx.save();ctx.beginPath();ctx.arc(x,y,r-3,0,Math.PI*2);ctx.clip();ctx.fillStyle='#101714';ctx.fillRect(x-r,y-r,r*2,r*2);
 if(kind==='attitude'){
   ctx.save();ctx.translate(x,y);ctx.rotate(-s.roll);ctx.translate(0,s.pitch*180/Math.PI*1.45);
   ctx.fillStyle='#527d8a';ctx.fillRect(-90,-100,180,100);
   ctx.fillStyle='#8a6a49';ctx.fillRect(-90,0,180,100);
   ctx.fillStyle='#fff4d4';ctx.fillRect(-50,-1,100,2);
   ctx.font='bold 9px sans-serif';ctx.textAlign='center';
   for(const mark of [-20,-10,10,20]){
     const py=-mark*1.45;
     ctx.fillRect(-29,py,16,1.5);ctx.fillRect(13,py,16,1.5);
     ctx.fillText((mark>0?'+':'−')+Math.abs(mark),0,py+3);
   }
   ctx.restore();ctx.beginPath();ctx.moveTo(x-22,y);ctx.lineTo(x-7,y);ctx.lineTo(x,y+4);
   ctx.lineTo(x+7,y);ctx.lineTo(x+22,y);
   ctx.strokeStyle='#23241c';ctx.lineWidth=5;ctx.stroke();
   ctx.strokeStyle='#ffca5c';ctx.lineWidth=2.5;ctx.stroke();
 }
 ctx.restore();ctx.strokeStyle='#a58d56';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.textAlign='center';ctx.font='8px sans-serif';ctx.lineWidth=1;labels.forEach((label,i)=>{const a=kind==='heading'?-Math.PI/2+i*Math.PI*2/labels.length:kind==='vsi'?Math.PI+(i-2)*Math.PI*.65/2:Math.PI*.75+i*Math.PI*1.5/(labels.length-1);ctx.strokeStyle='#bbad85';ctx.beginPath();ctx.moveTo(x+Math.cos(a)*43,y+Math.sin(a)*43);ctx.lineTo(x+Math.cos(a)*48,y+Math.sin(a)*48);ctx.stroke();ctx.fillStyle='#e1d8b8';const labelR=kind==='vsi'?30:34;ctx.fillText(label,x+Math.cos(a)*labelR,y+Math.sin(a)*labelR+3);});
 if(kind!=='attitude'&&kind!=='turn'){ctx.strokeStyle='#f2c368';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(angle)*25,y+Math.sin(angle)*25);ctx.stroke();ctx.fillStyle='#e8cc89';ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.fill();}
 if(kind==='turn'){
   ctx.save();ctx.translate(x,y);ctx.rotate(s.roll);
   ctx.strokeStyle='#efcf89';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-17,-1);ctx.lineTo(-5,3);ctx.lineTo(0,-2);ctx.lineTo(5,3);ctx.lineTo(17,-1);ctx.moveTo(0,-2);ctx.lineTo(0,8);ctx.stroke();
   ctx.restore();ctx.strokeStyle='#cfc39c';ctx.strokeRect(x-22,y+14,44,7);ctx.fillStyle='#d9caa6';ctx.beginPath();ctx.arc(x+Math.max(-17,Math.min(17,s.roll*22)),y+17.5,3,0,Math.PI*2);ctx.fill();
 }
 ctx.fillStyle='#f3e3b3';ctx.font='bold 9px sans-serif';ctx.fillText(title,x,y-57);
 ctx.font='bold 10px sans-serif';
 if(kind==='heading'){
   ctx.fillStyle='#101714';ctx.fillRect(x-15,y+11,30,14);
   ctx.fillStyle='#f3e3b3';ctx.fillText(value,x,y+22);
 }else ctx.fillText(value,x,y+41);}
 const clamp=v=>Math.max(0,Math.min(1,v)),sweep=v=>Math.PI*.75+clamp(v)*Math.PI*1.5;
 dial(start,'AIRSPEED',Math.round(s.speed*1.943)+' KT',['0','30','60','90','120'],sweep(s.speed/65));dial(start+spacing,'ATTITUDE','',[],0,'attitude');dial(start+2*spacing,'ALTITUDE',Math.round(agl*3.281)+' FT',['0','25','50','75','100'],sweep(agl/30));dial(start+3*spacing,'TURN / SLIP','',['L','2','0','2','R'],0,'turn');dial(start+4*spacing,'HEADING',Math.round(degrees)%360+'°',['N','E','S','W'],-Math.PI/2+s.heading,'heading');dial(start+5*spacing,'VERT SPEED',Math.round(s.verticalSpeed*197)+' FPM',['−2','−1','0','1','2'],Math.PI+Math.max(-1,Math.min(1,s.verticalSpeed/10))*Math.PI*.65,'vsi');
 function tape(x,title,value,step){
   const y=H-132,height=112;
   ctx.fillStyle='#101916';ctx.fillRect(x,y,48,height);ctx.strokeStyle='#a58d56';ctx.strokeRect(x,y,48,height);
   ctx.textAlign='center';ctx.font='9px sans-serif';
   for(let n=Math.floor(value/step)-3;n<=Math.floor(value/step)+3;n++){
     const offset=56-(n*step-value)*1.9;
     if(offset<19||offset>height-7||Math.abs(offset-56)<16)continue;
     ctx.fillStyle='#d9d0b2';ctx.fillText(String(n*step),x+24,y+offset+3);ctx.fillRect(x+3,y+offset,7,1);
   }
   ctx.strokeStyle='#f0c06b';ctx.strokeRect(x+2,y+46,44,20);ctx.fillStyle='#f4d68c';
   ctx.font='bold 10px sans-serif';ctx.fillText(Math.round(value),x+24,y+60);
   ctx.font='bold 9px sans-serif';ctx.fillText(title,x+24,y+10);
 }
 tape(Math.max(12,start-104),'KT',s.speed*1.943,10);tape(Math.min(W-60,start+5*spacing+56),'FT',agl*3.281,10);
 ctx.fillStyle='rgba(18,25,22,.82)';ctx.fillRect(10,H-176,300,22);
 ctx.textAlign='left';ctx.font='bold 11px sans-serif';ctx.fillStyle='#e1c888';ctx.fillText(`FUEL  ${Math.round(data.fuel*100)}%   CHT  ${Math.round(260+s.throttle*120)}°   PRESS  ${data.spraying?'42':'0'} PSI   HOPPER  ${Math.round(data.hopper*100)}%`,18,H-158);
 const mx=W-190,my=80,mw=160,mh=160;ctx.fillStyle='rgba(18,25,22,.88)';ctx.fillRect(mx-10,my-25,mw+20,mh+40);ctx.fillStyle='#d2c18c';ctx.fillText('FIELD / LIVE',mx,my-9);const grid=data.coverage.cells;ctx.fillStyle='#574737';ctx.fillRect(mx,my,mw,mh);ctx.fillStyle='#b9d5a6';for(let j=0;j<96;j+=2)for(let i=0;i<96;i+=2)if(grid[j*96+i])ctx.fillRect(mx+i/96*mw,my+j/96*mh,3,3);ctx.fillStyle='#4f7f7c';ctx.fillRect(mx+mw-9,my,9,mh);ctx.strokeStyle='#dfc78c';for(let y=0;y<mh;y+=10){ctx.beginPath();ctx.moveTo(mx+mw-19,my+y);ctx.lineTo(mx+mw-10,my+Math.max(0,y-8));ctx.stroke();}
 const local=data.field.local(s.position.x,s.position.z);
 const fraction=(value,size)=>Math.max(0,Math.min(1,.5+value/size));
 ctx.fillStyle='#ffc45b';ctx.fillRect(mx+fraction(local.x,data.field.size.x)*mw-3,my+fraction(local.z,data.field.size.z)*mh-3,6,6);
 ctx.strokeStyle='#d3b574';ctx.strokeRect(mx,my,mw,mh);
 ctx.fillStyle='rgba(18,25,22,.87)';ctx.fillRect(18,70,170,132);ctx.fillStyle='#e1c888';ctx.fillText('SORTIE CHECKLIST',30,90);const steps=[['TAKEOFF',!s.landed],['LINE UP',!s.landed],['PAINT ≥ '+data.target+'%',data.coverage.coveragePercent()>=data.target],['LAND',data.landed],['DEBRIEF',false]];steps.forEach(([name,done],i)=>{ctx.fillStyle=done?'#aad197':'#c5b994';ctx.fillText(`${done?'✓':'□'}  ${name}`,30,110+i*18);});
 const job=data.job;
 ctx.fillStyle='rgba(18,25,22,.9)';ctx.fillRect(mx-10,250,180,68);
 ctx.fillStyle='#efcf89';ctx.fillText(job.number+' / '+job.field.name.toUpperCase(),mx,266);
 ctx.fillStyle='#f3e7c5';ctx.fillText((job.field.crop+' · '+job.field.hazardType).toUpperCase(),mx,281);
 ctx.fillText('PAINT '+data.coverage.coveragePercent().toFixed(1)+'% / '+data.target+'%',mx,296);
 ctx.fillText(data.navigation,mx,311);
 if(data.radio&&!data.radioChoice){
   ctx.fillStyle='rgba(25,31,26,.96)';ctx.fillRect(18,220,310,104);ctx.fillStyle='#ebcf87';
   ctx.fillText('DISPATCH / '+job.field.name.toUpperCase(),30,240);
   ctx.fillStyle='#f3e7c5';ctx.font='10px sans-serif';
   ctx.fillText('INSPECTOR: Wind is rising. Watch for '+job.field.hazardType+'.',30,258);
   ctx.font='bold 11px sans-serif';ctx.fillText('[1] Extend to the headland row +$'+job.bonus,30,280);
   ctx.fillText('[2] Hold off for the gust front',30,303);
 }
 }
 return {draw,clear(){ctx.clearRect(0,0,canvas.width,canvas.height);}};}
