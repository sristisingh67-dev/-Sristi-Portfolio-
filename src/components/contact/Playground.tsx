import { useRef, useState, type PointerEvent } from "react";
import { Body, Sleeping } from "matter-js";
import { useReducedMotion } from "framer-motion";
import { RotateCcw, RotateCw } from "lucide-react";
import { center, nearby, parts, required, slots, snap, type Assembly, type Part, type Slot } from "./circuit";
import { usePhysics, clamp } from "./usePhysics";
import { CircuitBoard } from "./CircuitBoard";
import { ElectronicPart } from "./ElectronicPart";
import styles from "./Contact.module.css";

type Props = {
  paused: boolean;
  board: Assembly;
  setBoard: (board: Assembly) => void;
  powered: boolean;
  ready: boolean;
  status: string;
  toggle: () => void;
  reset: () => void;
};

type Drag = { dx:number; dy:number; id: number; x: number; y: number; t: number; vx: number; vy: number; moved: boolean };

export function Playground({paused,board,setBoard,powered,ready,status,toggle,reset}: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = !!useReducedMotion();
  const { bodies: bodiesRef, held: heldRef, resume } = usePhysics(stage,board,reduced,paused);
  const drag = useRef<Drag | null>(null);
  const [selected,select] = useState<Part>();
  const [flips,flip] = useState<Partial<Record<Part,boolean>>>({});
  const [hover,highlight] = useState<Slot>();
  const [message,say] = useState("");

  function choose(name: Part) {
    select(name);
    say("");
  }

  function install(slot: Slot, name = selected) {
    if (!name) return say("Select a component first.");
    if (board[slot]) return say("That slot is occupied.");
    const placement = snap(name,slot,!!flips[name]);
    if (!placement) {
      say(name === slot ? "LED reversed. Rotate 180° to align the anode (+)." : `This slot needs the ${slot}.`);
      return;
    }
    setBoard({...board,[slot]:placement});
    select(undefined);
    say("");
  }

  function remove(slot: Slot) {
    const next = {...board};
    delete next[slot];
    setBoard(next);
    choose(slot);
  }

  function point(e: PointerEvent) {
    const rect = stage.current!.getBoundingClientRect();
    return {x:(e.clientX-rect.left)*650/rect.width,y:(e.clientY-rect.top)*510/rect.height};
  }

  function start(e: PointerEvent<HTMLButtonElement>, name: Part) {
    if (paused || e.button !== 0 || drag.current || !bodiesRef.current.has(name)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    const body = bodiesRef.current.get(name)!;
    const {position} = body;
    heldRef.current = name;
    Sleeping.set(body,false);
    Body.setStatic(body,true);
    drag.current = {id:e.pointerId,...p,dx:position.x-p.x,dy:360+position.y-p.y,t:e.timeStamp,vx:0,vy:0,moved:false};
    choose(name);
  }

  function move(e: PointerEvent<HTMLButtonElement>, name: Part) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const {x,y} = point(e);
    if (!d.moved && Math.hypot(d.x-x,d.y-y)<5) return;
    const body = bodiesRef.current.get(name)!;
    if (!d.moved) {
      Body.setAngle(body,0);
      body.collisionFilter.mask = 0;
      d.moved = true;
    }
    const dt = Math.max(8,e.timeStamp-d.t);
    Object.assign(d,{x,y,vx:(x-d.x)*16/dt,vy:(y-d.y)*16/dt,t:e.timeStamp});
    const target = nearby(x+d.dx,y+d.dy) ?? nearby(x,y);
    highlight(target);
    const magnet = target && !board[target] && snap(name,target,!!flips[name]) ? center(target) : null;
    const distance = magnet ? Math.min(Math.hypot(x-magnet.x,y-magnet.y),
      Math.hypot(x+d.dx-magnet.x,y+d.dy-magnet.y)) : Infinity;
    const t = target ? clamp((slots[target].radius-distance)/38,0,1) : 0;
    const pull = t*t*(3-2*t);
    const px = clamp((x+d.dx)*(1-pull)+(magnet?.x ?? 0)*pull,46,604);
    const py = clamp((y+d.dy)*(1-pull)+(magnet?.y ?? 0)*pull,36,474);
    const el = e.currentTarget;
    el.style.left = px/6.5+"%";
    el.style.top = py/5.1+"%";
    el.style.transform = "translate(-50%,-50%)";
    Body.setPosition(body,{x:px,y:clamp(py-360,46,104)});
  }

  function end(e: PointerEvent<HTMLButtonElement>,name: Part) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    heldRef.current = null;
    highlight(undefined);
    const body = bodiesRef.current.get(name)!;
    Body.setStatic(body,false);
    resume.current();
    if (!d.moved) return;
    if (reduced) Body.setPosition(body,{ x:51+parts.indexOf(name)*91,y:88 });
    body.collisionFilter.mask = 0xffffffff;
    const {x,y} = point(e);
    const release = e.type === "pointerup";
    const toss = release && y >= 360 && !reduced && e.timeStamp-d.t < 90;
    Body.setVelocity(body,{x:toss ? clamp(d.vx*.65,-5,5) : 0,y:toss ? clamp(d.vy*.65,-4,4) : 0});
    Body.setAngularVelocity(body,toss ? clamp(d.vx*.005,-.045,.045) : 0);
    const slot = nearby(x+d.dx,y+d.dy) ?? nearby(x,y);
    if (release && slot) install(slot,name);
    else if (release && y < 360) say("Release over a matching slot.");
  }

  const prompt = ready ? (powered ? "Switch off to open the circuit." : "Tap the switch to power the LED.")
    : selected ? selected + (selected === "LED" ? (flips.LED ? " · Reversed" : " · Anode to +") : "") +
      (required.some(s => s === selected) ? " · Choose a slot." : " · No matching slot.")
    : "Drag a part, or select it and tap its slot. Tap again to remove.";

  return <div className={styles.lab}>
    <div ref={stage} className={styles.stage}>
      <CircuitBoard status={status} powered={powered} flow={powered && !reduced && !paused}/>
      {required.map(slot => {
        const {x,y} = center(slot);
        const item = board[slot];
        const control = slot === "Switch" && item;
        const valid = selected && snap(selected,slot,!!flips[selected]);
        const label = !item ? "Place "+slot : control ? (powered ? "Open switch" : "Close switch") : "Remove "+slot;
        return <button key={slot} type="button" aria-label={label} title={label}
          disabled={!!control && !ready}
          aria-pressed={control ? powered : undefined}
          className={styles.slot} data-slot={slot}
          data-feedback={hover === slot || (!hover && valid && !item) ? valid && !item ? "valid" : "invalid" : undefined}
          style={{left:x/6.5+"%",top:y/5.1+"%"}}
          onClick={() => !item ? install(slot) : control ? toggle() : remove(slot)}>
          {item && <svg viewBox="-80 -45 160 90" aria-hidden>
            {slot === "Resistor" && <g transform={item.reversed ? "rotate(180)" : undefined}>
              <path d="M-66 0H66" stroke="#ccc" strokeWidth="4"/>
              <svg x="-60" y="-45" width="120" height="90"><ElectronicPart name={slot}/></svg>
            </g>}
            {slot === "Switch" && <>
              <path d="M-44 0h5v27l7 7H0v-9M44 0h-5v27l-7 7H17v-9" stroke="#c6c3bb" strokeWidth="4" fill="none" strokeLinejoin="round"/>
              <svg x="-53" y="-36" width="106" height="80"><ElectronicPart name={slot} closed={powered}/></svg>
            </>}
            {slot === "LED" && <>
              <path d="M0-24v15M0 24V9" stroke="#dedad1" strokeWidth="5"/>
              <path d="M-7 12V3H7V12Z M-2-12h4v9h-4Z" fill="#d7c2a5"/>
              <defs>
                <radialGradient id="contact-amber" cx=".42" cy=".37" r=".65">
                  <stop stopColor={powered ? "#fffcec" : "#ffc87788"}/>
                  <stop offset=".62" stopColor={powered ? "#ffca56" : "#cb67197a"}/>
                  <stop offset="1" stopColor={powered ? "#d97916" : "#6d320e"}/>
                </radialGradient>
              </defs>
              <circle r="20" fill="url(#contact-amber)" stroke="#dc9443" strokeWidth="3"
                className={powered ? styles.lit : undefined}/>
              <circle r="15" fill="none" stroke="#ffbf6c66"/>
              {powered && <circle r="9" fill="#fff9dc"/>}
              <path d="M-12-4q3-10 14-9" stroke="#fff9" strokeWidth="4" fill="none"/>
              <path d="M-11 16h22" stroke="#552e12" strokeWidth="3"/>
            </>}
          </svg>}
        </button>;
      })}
      {parts.map((name,i) => <button key={name} type="button" data-part={name}
        className={styles.part} aria-label={"Select "+name} aria-pressed={selected===name}
        hidden={Object.values(board).some(p => p.part===name)}
        style={{left:(51+i*91)/6.5+"%",top:"85%"}}
        onClick={e => {
          if (e.detail) return;
          choose(name);
          stage.current?.querySelector<HTMLButtonElement>(`[data-slot="${name}"]`)?.focus({preventScroll:true});
        }}
        onContextMenu={e => e.preventDefault()}
        onPointerDown={e => start(e,name)} onPointerMove={e => move(e,name)}
        onPointerUp={e => end(e,name)} onPointerCancel={e => end(e,name)}
        onLostPointerCapture={e => end(e,name)}>
        <span style={{transform:flips[name] ? "rotate(180deg)" : undefined}}><ElectronicPart name={name}/></span>
      </button>)}
    </div>
    <div className={styles.tools}>
      <p role="status"><span className="sr-only">{status}. </span>{message || prompt}</p>
      <button type="button" disabled={!selected} onClick={() => {
        if (selected) flip({...flips,[selected]:!flips[selected]});
        say("");
      }}><RotateCw size={14}/>Rotate 180°</button>
      {board.Switch && <button type="button" onClick={() => remove("Switch")}>Remove switch</button>}
      <button type="button" onClick={reset}><RotateCcw size={14}/>Reset Circuit</button>
    </div>
  </div>;
}

