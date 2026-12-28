import { useId, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { required, slots } from "./circuit";

const traces = "M107 150h40l35-35h57m132 0h95l34 34v7m0 48v46l-24 24H369m-88 0h-73l-69-69h-32";

export function CircuitBoard({status, flow, powered}: {status: string; flow: boolean; powered: boolean}) {
  const current = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (!flow) return;
    const tween = gsap.to(current.current, { strokeDashoffset: -30, duration: 1.45, ease: "none", repeat: -1, paused:true });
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
          <stop stopColor="#29292a"/><stop offset=".5" stopColor="#19191b"/><stop offset="1" stopColor="#111113"/>
        </linearGradient>
        <linearGradient id={id+"-gold"} x2=".4" y2="1">
          <stop stopColor="#a17942"/><stop offset=".45" stopColor="#f6d8a1"/><stop offset="1" stopColor="#97703a"/>
        </linearGradient>
        <linearGradient id={id+"-copper"} x2=".27" y2="1">
          <stop stopColor="#a36d42"/><stop offset=".32" stopColor="#e7bb82"/>
          <stop offset=".62" stopColor="#ae7447"/><stop offset="1" stopColor="#d7ab73"/>
        </linearGradient>
        <filter id={id+"-grain"} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="2" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
        <pattern id={id+"-grid"} width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" filter={paint("grain")} opacity=".085"/>
        </pattern>
        <g id={id+"-pad"}>
          <circle r="10" fill={paint("gold")} stroke="#09090a" strokeWidth="3"/>
          <path d="M-8 0a8 8 0 0 1 11-7" stroke="#fff3ce" fill="none" strokeWidth="1.3"/>
          <circle r="6" fill="none" stroke="#765432"/>
          <circle r="4" fill="#070708" stroke="#644223"/>
        </g>
      </defs>
      <rect x="3" y="8" width="644" height="349" rx="18" fill="#393634" stroke="#0b0b0c"/>
      <path d="M17 355H633" stroke="#161513"/>
      <rect x="3" y="3" width="644" height="349" rx="18" fill={paint("mask")} stroke="#716e66"/>
      <rect x="5" y="5" width="640" height="345" rx="16" fill={paint("grid")}/>
      <path d="M4 180V21Q4 4 21 4H560" stroke="#ffffff30" fill="none"/>
      {[28,622].flatMap(x => [28,327].map(y =>
        <circle key={x+"-"+y} cx={x} cy={y} r="10" fill="#080809" stroke={paint("gold")} strokeWidth="4"/>
      ))}
      <g stroke="#b18c52" fill="none" opacity=".19">
        {Array.from({length:6}, (_,i) => (
          <g key={i} transform={`translate(0 ${i*7})`}>
            <path d="M18 64h90l35-35h110l21 21h115m-362 186h44l55 55h90l20-20h38M430 206h60l28 28h92l19 19"/>
            <circle cx="389" cy="50" r="2"/><circle cx="274" cy="271" r="2"/>
          </g>
        ))}
      </g>
      <path d={traces} stroke="#070709" strokeWidth="8" fill="none" strokeLinejoin="round"/>
      <g stroke={paint("copper")} strokeWidth="5" fill="none" strokeLinejoin="round">
        <path d={traces}/>
        <path d={traces} transform="translate(-1.5 -1.5)" stroke="#fff1ce70" strokeWidth=".9"/>
        {flow && <path ref={current} d={traces} stroke="#fff0c4" strokeWidth="1.8" strokeLinecap="round" opacity=".65" strokeDasharray="7 23"/>}
      </g>
      <g fill="#101012" stroke="#ada899" strokeDasharray="5 5" strokeWidth="1.6">
        <rect x="255" y="95" width="100" height="40" rx="13"/>
        <path d="M524 208a37 37 0 1 0-48 0Z" fill="none"/>
        <rect x="295" y="249" width="60" height="50" rx="4"/>
      </g>
      <rect x="53" y="120" width="70" height="115" rx="6" fill="#363639" stroke="#777579"/>
      {[150,205].map(y => <g key={y}>
        <path d={`M80 ${y}h43`} stroke="#ba8654" strokeWidth="5"/>
        <circle cx="80" cy={y} r="17" fill={paint("gold")} stroke="#151517" strokeWidth="5"/>
        <path d={`M72 ${y+8}l16-16`} stroke="#40341f" strokeWidth="4"/>
      </g>)}
      {[[107,150],[107,205],...required.flatMap(slot => slots[slot].pads)].map(([x,y]) =>
        <use key={x+"-"+y} href={"#"+id+"-pad"} x={x} y={y}/>
      )}
      <rect x="332" y="20" width="260" height="41" rx="5" fill={powered ? "#302618" : "#09090a"} stroke={powered ? "#aa8753" : "#494743"}/>
      {powered && <circle cx="348" cy="41" r="8" fill="#ffbc4738"/>}
      <circle cx="348" cy="41" r="4" fill={powered ? "#ffe6a4" : "#907b59"}/>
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


