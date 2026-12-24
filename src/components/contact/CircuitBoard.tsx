import { useId, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { required, slots } from "./circuit";

const traces = "M107 150h40l35-35h57m132 0h95l34 34v7m0 48v46l-24 24H369m-88 0h-73l-69-69h-32";

export function CircuitBoard({status, flow}: {status: string; flow: boolean}) {
  const current = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (!flow) return;
    const tween = gsap.to(current.current, { strokeDashoffset: -30, duration: .7, ease: "none", repeat: -1 });
    const observer = new IntersectionObserver(([entry]) => {
      tween.paused(!entry.isIntersecting);
    });
    observer.observe(current.current!);
    return () => { observer.disconnect(); tween.kill(); };
  }, [flow]);
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg viewBox="0 0 650 360" aria-hidden="true">
      <defs>
        <linearGradient id={id+"-mask"} x2=".7" y2="1">
          <stop stopColor="#303032"/><stop offset=".5" stopColor="#19191b"/><stop offset="1" stopColor="#111113"/>
        </linearGradient>
        <linearGradient id={id+"-gold"} x2=".4" y2="1">
          <stop stopColor="#a17942"/><stop offset=".45" stopColor="#f6d8a1"/><stop offset="1" stopColor="#97703a"/>
        </linearGradient>
        <pattern id={id+"-grid"} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r=".7" fill="#ffffff20"/>
        </pattern>
        <g id={id+"-pad"}>
          <circle r="10" fill={paint("gold")} stroke="#09090a" strokeWidth="3"/>
          <circle r="4" fill="#070708"/>
        </g>
      </defs>
      <rect x="3" y="8" width="644" height="349" rx="18" fill="#39332a"/>
      <rect x="3" y="3" width="644" height="349" rx="18" fill={paint("mask")} stroke="#696257"/>
      <rect x="5" y="5" width="640" height="345" rx="16" fill={paint("grid")}/>
      {[28,622].flatMap(x => [28,327].map(y =>
        <circle key={x+"-"+y} cx={x} cy={y} r="10" fill="#080809" stroke={paint("gold")} strokeWidth="4"/>
      ))}
      <g stroke="#b18c52" fill="none" opacity=".34">
        {Array.from({length:6}, (_,i) => (
          <g key={i} transform={`translate(0 ${i*7})`}>
            <path d="M18 64h90l35-35h110l21 21h115m-362 186h44l55 55h90l20-20h38M430 206h60l28 28h92l19 19"/>
            <circle cx="389" cy="50" r="2"/><circle cx="274" cy="271" r="2"/>
          </g>
        ))}
      </g>
      <g stroke={paint("gold")} strokeWidth="5" fill="none" strokeLinejoin="round">
        <path d={traces}/>
        {flow && <path ref={current} d={traces} stroke="#fff0c4" strokeWidth="3" strokeDasharray="5 25"/>}
      </g>
      <g fill="#101012" stroke="#ada899" strokeDasharray="5 5" strokeWidth="1.6">
        <rect x="255" y="95" width="100" height="40" rx="13"/>
        <path d="M524 208a37 37 0 1 0-48 0Z"/>
        <rect x="295" y="249" width="60" height="50" rx="4"/>
      </g>
      <rect x="53" y="120" width="70" height="115" rx="6" fill="#363639" stroke="#777579"/>
      {[150,205].map(y => <g key={y}>
        <circle cx="80" cy={y} r="17" fill={paint("gold")} stroke="#151517" strokeWidth="5"/>
        <path d={`M72 ${y+8}l16-16`} stroke="#40341f" strokeWidth="4"/>
      </g>)}
      {[[107,150],[107,205],...required.flatMap(slot => slots[slot].pads)].map(([x,y]) =>
        <use key={x+"-"+y} href={"#"+id+"-pad"} x={x} y={y}/>
      )}
      <rect x="332" y="20" width="260" height="41" rx="5" fill="#09090a" stroke="#494743"/>
      <circle cx="348" cy="41" r="4" fill="var(--color-champagne-gold)"/>
      <g fill="var(--text-primary)" fontFamily="var(--font-mono)" fontWeight="500" fontSize="17" textAnchor="middle">
        <text x="79" y="48" fontFamily="var(--font-display)" fontWeight="700" fontSize="30">SS.</text>
        <text x="470" y="47" fill="var(--color-warm-gold)">{status}</text>
        <text x="87" y="109">5V DC</text><text x="38" y="156">+</text><text x="38" y="211">−</text>
        <text x="305" y="162">R1 · 220Ω</text><text x="305" y="222">SW1</text>
        <text x="573" y="186">LED</text><text x="451" y="160">A +</text><text x="451" y="211">K −</text>
      </g>
      {Array.from({length:16},(_,i) => <rect key={i} x={401+i*12} y="326" width="8" height="23" rx="2" fill={paint("gold")}/>)}
    </svg>
  );
}


