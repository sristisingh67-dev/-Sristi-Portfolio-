"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useInView, useReducedMotion } from "framer-motion";
import { journey } from "@/data/journey";
import { Oscilloscope } from "./Oscilloscope";
import s from "./Journey.module.css";

export function JourneySection() {
  const [index, select] = useState(0);
  const root = useRef<HTMLElement>(null);
  const visible = useInView(root);
  const reduced = !!useReducedMotion();
  const step = (delta: number) => select(i => (i + delta + journey.length) % journey.length);

  return <section id="journey" ref={root} tabIndex={-1} aria-labelledby="journey-title"
    className={s.section} data-visible={visible}>
    <header className={s.heading}>
      04 — Experience &amp; Achievements
      <h2 id="journey-title">Signals of<br/><span>Self.</span></h2>
      <p>Every experience leaves a signal.</p>
    </header>
    <div className={s.details}>
      <div className={s.pages} aria-live="polite" aria-atomic="true">
        {journey.map((item,i) => <article key={item.id} aria-hidden={index !== i}>
          <span>CH {item.channel} — {item.category}</span>
          <h3>{item.title}</h3>
          {item.name && <strong>{item.name}</strong>}
          {item.date && <time>{item.date}</time>}
          <p>{item.description}</p>
          {!!item.details.length && <ul>{item.details.map(line => <li key={line}>{line}</li>)}</ul>}
          {item.document && <a href={item.document} target="_blank" rel="noopener noreferrer">View supporting document ↗</a>}
          {!item.document && item.image && (item.id === "certifications" || item.id === "achievements") &&
            <a href={item.image} target="_blank" rel="noopener noreferrer">View full-size image ↗</a>}
        </article>)}
      </div>
      <div className={s.paging}>
        <button aria-label="Previous experience" onClick={() => step(-1)}><ArrowLeft size={18}/></button>
        {journey[index].channel} / 06
        <button aria-label="Next experience" onClick={() => step(1)}><ArrowRight size={18}/></button>
      </div>
    </div>
    <Oscilloscope index={index} select={select} visible={visible} reduced={reduced}/>
  </section>;
}
