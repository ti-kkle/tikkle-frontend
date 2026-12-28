'use client';
import {useRef,type PointerEvent} from 'react';
import {useTranslations} from 'next-intl';
import {getCell} from '../model/mandalart';
import {resolvePalette, textColor} from '../model/custom-palettes';
import {useFitGridText} from '../hooks/use-fit-grid-text';
import type {YearData} from '../model/types';
interface Props{data:YearData;year:number;full:boolean;onCell:(group:number,index:number)=>void;onSwipe:(direction:-1|1)=>void;sector:number}
export function GoalGrid({data,year,full,onCell,onSwipe,sector}:Props){
  const t=useTranslations(),start=useRef<{x:number;y:number;id:number}|null>(null),suppressUntil=useRef(0);
  const palette = resolvePalette(data);
  const board = useRef<HTMLDivElement>(null);
  useFitGridText(board, data, full);
  function down(e:PointerEvent){if(!full&&e.isPrimary&&(e.pointerType!=='mouse'||e.button===0))start.current={x:e.clientX,y:e.clientY,id:e.pointerId};}
  function up(e:PointerEvent){const origin=start.current;if(!origin||origin.id!==e.pointerId)return;start.current=null;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
    if(!full&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4){suppressUntil.current=Date.now()+350;onSwipe(dx<0?1:-1);}}
  function cell(group:number,index:number){
    const item=getCell(data,group,index),core=group===4&&index===4;
    return <button type="button" key={`${group}-${index}`} className={`cell ${index===4?'center ':''}${(index===4||group===4)&&!core?'sector-label ':''}${core?'core ':''}${!item.text?'empty':''}`}
      data-cell={`${group},${index}`} disabled={core} aria-label={core?String(year):item.text||t('empty_goal_edit')}
      title={core?String(year):item.text||undefined}
      style={item.done?{background:palette.completed,color:data.customPalette ? textColor(palette.completed) : 'var(--color-gray-950)'}:undefined}
      onClick={()=>{if(Date.now()>=suppressUntil.current)onCell(group,index);}}>
      <span className="cell-text" aria-hidden="true">{core?year:item.text||((full||index===4)?'':'-')}</span>
    </button>;
  }
  return <div ref={board} className="board" onPointerDown={down} onPointerUp={up} onPointerCancel={()=>{start.current=null;}}>
    {full?Array.from({length:9},(_,g)=><div className="group" key={g}>{Array.from({length:9},(_,i)=>cell(g,i))}</div>):Array.from({length:9},(_,i)=>cell(sector,i))}
  </div>;
}
