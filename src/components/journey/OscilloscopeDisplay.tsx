import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import type { Experience } from "@/data/journey";
import { Waveform } from "./Waveform";
import s from "./Journey.module.css";

type Props = {
  item: Experience;
  power:boolean;
  visible:boolean;
  reduced:boolean;
  memory:boolean;
  amplitude:number;
  time:number;
  trigger:number;
};

export function OscilloscopeDisplay({item,power,visible,reduced,memory,amplitude,time,trigger}:Props) {
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef({memory:false,channel:"",power:false,trigger:0});
  useLayoutEffect(() => {
    if (!visible || !power) {
      previous.current.power = false;
      return;
    }
    const last = previous.current;
    const boot = !last.power;
    const reverse = !boot && last.memory && !memory && last.channel === item.id;
    const acquire = boot || last.channel !== item.id || trigger !== last.trigger;
    previous.current = {power,memory,channel:item.id,trigger};
    if (reduced) return;
    const context = gsap.context(() => {
      const tl = gsap.timeline({defaults:{ease:"power2.inOut"}});
      const photo = "."+s.photo, scan = "."+s.scan, trace = "."+s.trace;
      const hidden = "inset(0% 0% 100% 0%)", shown = "inset(0% 0% 0% 0%)";
      if (boot) tl.from("."+s.live,{scaleY:.04,opacity:0,duration:.24});
      if (acquire) tl.fromTo("path",{strokeDasharray:1,strokeDashoffset:1},
        {strokeDashoffset:0,duration:memory ? .24 : .55,ease:"power1.inOut"});
      if (memory || reverse) {
        tl.set(photo,{clipPath:reverse ? shown : hidden,opacity:1},0)
          .set(trace,{opacity:reverse ? 0 : 1},0)
          .set("."+s.acquired,{opacity:1},0)
          .set("."+s.number,{opacity:0},0);
        const start = reverse ? 0 : tl.duration() + .1;
        tl.set("."+s.acquired,{opacity:reverse ? 1 : 0},start)
          .set("."+s.decoding,{opacity:reverse ? 0 : 1},start)
          .to(photo,{clipPath:reverse ? hidden : shown,duration:.5},start)
          .to(trace,{opacity:reverse ? 1 : 0,duration:.5},start)
          .fromTo(scan,{top:reverse ? "100%" : "0%",opacity:.8},
            {top:reverse ? "0%" : "100%",duration:.5,immediateRender:false},start)
          .set(scan,{opacity:0})
          .set("."+s.decoding,{opacity:0})
          .set("."+s.number,{opacity:memory ? 1 : 0});
      }
    },root);
    return () => context.revert();
  },[item.id,power,visible,memory,reduced,trigger]);

  return <div className={s.bezel} ref={root}>
    <div className={s.glass} data-memory={memory} aria-hidden={!power}>
      <div className={s.live}>
        <div className={s.trace}><Waveform type={item.waveform} amplitude={amplitude} time={time}/></div>
        <div className={s.photo} aria-hidden={!memory}>
          {item.image ? <Image src={item.image} alt={item.alt} fill unoptimized style={{objectFit:"contain"}}/> :
            <div><b>{item.category}</b><span>{item.title}</span></div>}
        </div>
        <i className={s.scan}/>
        <div className={s.readout}><span>CH {item.channel}</span><span>● Run</span></div>
        <div className={s.readout}>
          <div><span className={s.acquired} aria-hidden={memory}>Signal acquired</span><span className={s.decoding} aria-hidden>Decoding memory</span>
            <span className={s.number} aria-hidden={!memory}>Memory {item.channel} / 06</span></div>
          <span>{memory ? "Memory" : "Signal"} mode</span>
        </div>
      </div>
    </div>
  </div>;
}
