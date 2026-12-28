import { useState } from "react";
import { Power } from "lucide-react";
import { journey } from "@/data/journey";
import { OscilloscopeDisplay } from "./OscilloscopeDisplay";
import { RotaryKnob } from "./RotaryKnob";
import s from "./Journey.module.css";

type Props = {index:number; select:(i:number)=>void; visible:boolean; reduced:boolean};

export function Oscilloscope({index, select, visible, reduced}: Props) {
  const [power, setPower] = useState(true);
  const [memory, setMemory] = useState(false);
  const [amplitude, setAmplitude] = useState(6);
  const [time, setTime] = useState(4);
  const [trigger, replay] = useState(0);
  return <div className={s.case} role="group" aria-label="Personal signal analyser" data-power={power}>
    <div className={s.brand}><strong>SS. — Signal Series</strong><span>Personal Signal Analyser</span><b>SS–06</b></div>
    <OscilloscopeDisplay {...{power,memory,amplitude,time,trigger,visible,reduced}} item={journey[index]}/>
    <div className={s.bank}>
      <RotaryKnob label="Channel select" value={index} set={select} max={5} large/>
      <RotaryKnob label="Amplitude" value={amplitude} set={setAmplitude} max={10}/>
      <RotaryKnob label="Time / div" value={time} set={setTime} max={10}/>
    </div>
    <div className={s.channels}>
      {journey.map((item,i) => <button key={item.id} aria-label={"Channel "+item.channel+" — "+item.category}
        aria-pressed={i===index} onClick={() => select(i)}>{item.channel}</button>)}
    </div>
    <div className={s.deck}>
      <button className={s.power} aria-label="Power" aria-pressed={power} onClick={() => setPower(!power)}><Power size={17}/></button>
      <button className={s.toggle} role="switch" aria-label="Memory mode" aria-checked={memory}
        onClick={() => setMemory(!memory)}>Signal<i/>Memory</button>
      <button className={s.trigger} disabled={!power} onClick={() => replay(n => n+1)}>Trigger</button>
      <div aria-hidden className={s.ports}><i/><i/></div>
    </div>
    <div className={s.base}><i/>Six channels</div>
  </div>;
}
