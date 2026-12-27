import {getCell} from '../mandalart/model/mandalart';
import {palettes} from '../mandalart/model/palettes';
import type {YearData} from '../mandalart/model/types';
export async function exportPNG(year:number,data:YearData,fallbackTitle:string):Promise<void>{
  const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=2100;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');
  const palette=palettes[data.palette];ctx.fillStyle='#f9f9f9';ctx.fillRect(0,0,1800,2100);
  ctx.fillStyle='#000';ctx.font='bold 80px Arial';ctx.fillText(String(year),100,150);
  ctx.font='32px Arial';ctx.fillStyle='#777';ctx.fillText(data.title||fallbackTitle,100,215,1600);
  const size=1600,gap=20,group=(size-gap*2)/3,pad=8,cgap=5,cs=(group-pad*2-cgap*2)/3;
  ctx.fillStyle='#f0f0f0';ctx.fillRect(90,300,1620,1620);
  for(let g=0;g<9;g++)for(let i=0;i<9;i++){
    const c=getCell(data,g,i),core=g===4&&i===4;
    const x=100+g%3*(group+gap)+pad+i%3*(cs+cgap),y=310+Math.floor(g/3)*(group+gap)+pad+Math.floor(i/3)*(cs+cgap);
    ctx.fillStyle=c.done?palette.completed:core?palette.core:(i===4||g===4)?palette.title:'#fff';
    ctx.beginPath();ctx.roundRect(x,y,cs,cs,12);ctx.fill();
    ctx.fillStyle=core?'#fff':'#111';ctx.font=`${i===4?'bold ':''}23px Arial`;ctx.textAlign='center';
    const lines:string[]=[];let line='';for(const ch of core?String(year):c.text){
      if(ch==='\n'||ctx.measureText(line+ch).width>cs-18){lines.push(line);line=ch==='\n'?'':ch;}else line+=ch;
    }if(line)lines.push(line);lines.slice(0,5).forEach((l,j)=>ctx.fillText(l,x+cs/2,y+cs/2+(j-(Math.min(lines.length,5)-1)/2)*28+8));
  }
  ctx.textAlign='left';ctx.font='22px Arial';ctx.fillStyle='#888';ctx.fillText(`© ${new Date().getFullYear()} tikkle`,100,2010);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Export failed')),'image/png'));
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`mandalart-${year}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
