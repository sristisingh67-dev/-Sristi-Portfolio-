import { useRef } from "react";
import s from "./Journey.module.css";

type Props = {
  label: string;
  value: number;
  max: number;
  set: (n: number) => void;
  large?: boolean;
};

export function RotaryKnob({label, value, max, set, large}: Props) {
  const drag = useRef<{x:number; y:number; start:number; moved:boolean; id:number} | null>(null);
  function change(n: number) {
    set(Math.max(0, Math.min(n,max)));
  }
  function advance() {
    set(value === max ? 0 : value+1);
  }

  return <div className={s.dial} data-large={large}>
    <span>{label}</span>
    <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={1}
      aria-valuemax={max+1} aria-valuenow={value+1}
      aria-valuetext={large ? "Channel 0"+(value+1) : undefined}
      onKeyDown={e => {
        switch (e.key) {
          case "ArrowUp": case "ArrowRight": change(value+1); break;
          case "ArrowDown": case "ArrowLeft": change(value-1); break;
          case "Home": change(0); break;
          case "End": change(max); break;
          case " ": case "Enter": advance(); break;
          default: return;
        }
        e.preventDefault();
      }}
      onPointerDown={e => {
        if (e.button || drag.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {x:e.clientX,y:e.clientY,start:value,moved:false,id:e.pointerId};
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX-d.x, dy = d.y-e.clientY;
        if (Math.hypot(dx,dy) < 5 && !d.moved) return;
        d.moved = true;
        change(d.start + Math.round((Math.abs(dx)>Math.abs(dy) ? dx : dy)/(large ? 18 : 10)));
      }}
      onPointerUp={e => {
        if (drag.current?.id !== e.pointerId) return;
        if (!drag.current.moved) advance();
        drag.current = null;
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onClick={e => { if (!e.detail) advance(); }}>
      {Array.from({length:max+1}, (_,i) => <i key={i} style={{transform:`rotate(${-135+i*270/max}deg)`}}/>)}
      <b style={{transform:`rotate(${-135+value*270/max}deg)`}}/>
    </div>
  </div>;
}
