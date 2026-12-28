import { useId } from "react";

import type { Part } from "./circuit";

export function ElectronicPart({ name, closed = false }: { name: Part; closed?: boolean }) {
  const id = useId();
  const metal = `url(#${id})`;
  const shell = `url(#${id}-shell)`;
  const pins = (xs: number[]) => xs.map(x =>
    <rect key={x} x={x} y="34" width="4" height="48" rx="1" fill={metal}/>
  );
  const shapes = {
    Inductor: <>
      <path d="M4 45h112" stroke={metal} strokeWidth="5"/>
      <rect x="22" y="32" width="76" height="26" rx="5" fill={shell}/>
      {Array.from({length:9},(_,i) => <g key={i} transform={`translate(${26+i*8} 0)`}>
        <path d="M0 29l6 32" stroke="#ac572c" strokeWidth="7" strokeLinecap="round"/>
        <path d="M2 34l2 11" stroke="#edb677" strokeWidth="3"/>
      </g>)}
    </>,
    Resistor: <>
      <rect x="3" y="43" width="114" height="4" fill={`url(#${id}-wire)`}/>
      <path d="M28 45q0-16 14-12q18 4 36 0q14-4 14 12t-14 12q-18-4-36 0q-14 4-14-12" fill="#dcba88"/>
      {["#ac2518","#ac2518","#55301c","#c69d42"].map((fill,i) =>
        <rect key={i} x={[39,49,59,76][i]} y={i===0||i===3?33:35} width="5" height={i===0||i===3?24:20} fill={fill}/>
      )}
      <path d="M28 45q0-16 14-12q18 4 36 0q14-4 14 12t-14 12q-18-4-36 0q-14 4-14-12" fill={`url(#${id}-round)`}/>
    </>,
    Capacitor: <>
      {pins([49,67])}
      <rect x="37" y="10" width="46" height="55" rx="6" fill={shell}/>
      <path d="M69 14v49" stroke="#b4b2a8" strokeWidth="9" strokeDasharray="14 2"/>
      <ellipse cx="60" cy="13" rx="22" ry="6" fill={metal}/>
      <path d="M49 10l22 6m0-6-22 6" stroke="#545457"/>
    </>,
    LED: <>
      <path d="M52 83V37h6m10 37V35h-5" stroke="#aaa8a3" strokeWidth="5" fill="none"/>
      <path d="M51 82V38m16 35V39" stroke="#fffaf0" strokeWidth="1.6"/>
      <path d="M60 31h16l-5 10h-6Z" fill={metal}/>
      <path d="M55 37q3-9 12-5" stroke="#f8db9d" fill="none"/>
      <path d="M39 54V30a21 21 0 0 1 42 0v24Z" fill={`url(#${id}-resin)`} stroke="#eda754"/>
      <path d="M46 37v-8q0-9 9-13" stroke="#fff9" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <rect x="35" y="50" width="50" height="8" rx="3" fill={`url(#${id}-resin)`} stroke="#e99d43"/>
    </>,
    "Integrated circuit": <>
      {Array.from({length:8},(_,i) => <rect key={i} x={22+i*10} y="14" width="6" height="62" fill={metal}/>)}
      <rect x="15" y="24" width="90" height="42" rx="4" fill={shell} stroke="#68676a"/>
      <circle cx="25" cy="56" r="3" fill="#080809"/>
      <path d="M15 39a6 6 0 0 1 0 12" fill="#070708"/>
    </>,
    Transistor: <>
      {pins([44,58,72])}
      <path d="M34 50V25C34 5 86 5 86 25V50Z" fill={shell} stroke="#777579"/>
      <path d="M34 25h52v25H34Z" fill="#29292c"/>
      <path d="M38 27h44" stroke="#535357"/>
    </>,
    Switch: <>
      {pins([38,58,78])}
      <rect x="22" y="33" width="76" height="32" rx="4" fill={shell}/>
      <rect x="17" y="28" width="86" height="24" rx="3" fill={metal}/>
      <rect x="32" y="31" width="56" height="15" rx="3" fill="#090909"/>
      <path d="M20 29H99M35 46H84" stroke="#fff9"/>
      <path d="M37 38H81" stroke={closed ? "#e2bb77" : "#585654"} strokeWidth="3"/>
      <g data-slider="" style={{transform:closed ? "translateX(25px)" : "translateX(0)"}}><rect x="36" y="12" width="24" height="30" rx="3" fill={shell} stroke="#555"/>
      <path d="M41 16v20m6-20v20m6-20v20" stroke="#939195" strokeWidth="2"/></g>
    </>,
  };
  return (
    <svg viewBox="0 0 120 90" role="img" aria-label={name}>
      <defs>
        <linearGradient id={id+"-wire"} x2="0" y2="1">
          <stop stopColor="#807e79"/><stop offset=".34" stopColor="#fffdf6"/><stop offset="1" stopColor="#656366"/>
        </linearGradient>
        <linearGradient id={id+"-resin"}>
          <stop stopColor="#9c4710" stopOpacity=".95"/><stop offset=".32" stopColor="#ffbd59" stopOpacity=".5"/>
          <stop offset=".8" stopColor="#cc6212" stopOpacity=".68"/><stop offset="1" stopColor="#693109"/>
        </linearGradient>
        <linearGradient id={id+"-round"} x2="0" y2="1">
          <stop stopColor="#241301" stopOpacity=".55"/><stop offset=".27" stopColor="#fff" stopOpacity=".5"/>
          <stop offset=".47" stopOpacity="0"/><stop offset=".9" stopColor="#201304" stopOpacity=".65"/>
          <stop offset="1" stopOpacity=".25"/>
        </linearGradient>
        <linearGradient id={id} x2=".8" y2=".3">
          <stop stopColor="#666367"/><stop offset=".5" stopColor="#f6f2e8"/><stop offset="1" stopColor="#88868a"/>
        </linearGradient>
        <linearGradient id={id+"-shell"}>
          <stop stopColor="#161618"/><stop offset=".28" stopColor="#49494e"/><stop offset=".85" stopColor="#111114"/><stop offset="1" stopColor="#333336"/>
        </linearGradient>
      </defs>
      {shapes[name]}
    </svg>
  );
}


