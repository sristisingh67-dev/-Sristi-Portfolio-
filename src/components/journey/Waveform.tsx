import type { Experience } from "@/data/journey";

function signal(type: Experience["waveform"], x: number) {
  const t = 2*Math.PI*x;
  switch (type) {
    case "sine": return Math.sin(t);
    case "square": return x%1 < .5 ? 1 : -1;
    case "triangle": return 2*Math.asin(Math.sin(t))/Math.PI;
    case "pulse": return x%1 < .16 ? 1 : -.45;
    case "composite": return .58*Math.sin(t)+.28*Math.sin(3*t+.7)+.14*Math.sin(5*t);
    case "complex": return .46*Math.sin(t)+.29*Math.sin(2.5*t)+.16*Math.sin(7*t+.5)+.09*Math.cos(11*t);
  }
}

export function Waveform({type,amplitude,time}:{type:Experience["waveform"]; amplitude:number; time:number}) {
  const cycles = 1.1 + time*.38;
  const path = Array.from({length:801}, (_,i) => {
    const y = 150 - (26+10*amplitude)*signal(type,i*cycles/800);
    return (i ? "L" : "M")+i+" "+y.toFixed(2);
  }).join("");
  return <svg viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden>
    <path d={path} pathLength="1" stroke="currentColor" fill="none" strokeWidth="2"
      vectorEffect="non-scaling-stroke" strokeLinejoin="round"/>
  </svg>;
}
