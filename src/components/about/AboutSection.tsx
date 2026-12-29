"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "./about.css";

const disciplines = [
  {
    title: "Engineering",
    text: "I trace how a processor executes instructions and how circuits carry signals.",
  },
  {
    title: "Development",
    text: "I use React to show when a form is sending and when a submission succeeds.",
  },
  {
    title: "Creativity",
    text: "In INTEL-X, a moving mask reveals a second portrait as the visitor explores the scene.",
  },
  {
    title: "Leadership",
    text: "I work with society members to organise workshops and explain technical ideas to peers.",
  },
];

function AboutPortrait() {
  return (
    <figure className="about-portrait">
      <div className="about-frame">
        <div className="about-mask">
          <Image
            src="/assets/hero/id-photo.webp"
            alt="Portrait of Sristi Singh in a black blazer"
            width={480}
            height={480}
            unoptimized
          />
        </div>
      </div>
      <figcaption>
        SRISTI SINGH / EEC · TIET
      </figcaption>
    </figure>
  );
}

function AboutIntroduction() {
  return (
    <div className="about-intro">
      <p className="about-label">THE HUMAN SIDE</p>
      <h3>More than just code.</h3>
      <div>
        <p>
          When I flip a switch, I want to know two things. Where does the current flow? How can someone tell the circuit is working? My engineering coursework helps me answer the first question. Designing interfaces keeps me thinking about the second.
        </p>
        <p>
          During my internship at NHPC, I studied how offices communicate across an enterprise network. At college, I work with LEAD Society and Code Metrics on technical events.
        </p>
        <p>
          I like making progress visible. In Obscura CTF, teams can see which challenges they’ve solved. In this portfolio, an LED lights up when you complete the circuit.
        </p>
      </div>
    </div>
  );
}

function DisciplineStrip() {
  const [active, setActive] = useState(0);
  return (
    <div className="about-disciplines">
      <div role="group" aria-label="Areas of interest" className="about-options">
        {disciplines.map(({ title }, index) => (
          <button
            type="button"
            key={title}
            aria-pressed={active === index}
            aria-controls="about-description"
            onKeyDown={(event) => {
              const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
              if (!buttons || event.altKey || event.ctrlKey || event.metaKey) return;
              const next = {
                ArrowRight: (index + 1) % buttons.length,
                ArrowLeft: (index + buttons.length - 1) % buttons.length,
                Home: 0,
                End: buttons.length - 1,
              }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              buttons[next].focus();
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(index);
            }}
            onFocus={() => setActive(index)}
            onClick={() => setActive(index)}
          >
            <span>0{index + 1} — </span>{title}
          </button>
        ))}
      </div>
      <div id="about-description" aria-live="polite" aria-atomic="true">
        {disciplines.map(({ title, text }, index) => (
          <p key={title} aria-hidden={active !== index}>{text}</p>
        ))}
      </div>
    </div>
  );
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.revealed = "true";
      observer.disconnect();
    }, { threshold: 0.12 });
    observer.observe(section);

    const motion = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const reset = () => {
      section.style.removeProperty("--portrait-x");
      section.style.removeProperty("--portrait-y");
    };
    const follow = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType !== "mouse") return;
      const rect = section.getBoundingClientRect();
      section.style.setProperty("--portrait-x", `${((event.clientX - rect.left) / rect.width - .5) * 12}px`);
      section.style.setProperty("--portrait-y", `${((event.clientY - rect.top) / rect.height - .5) * 10}px`);
    };
    section.addEventListener("pointermove", follow);
    section.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      observer.disconnect();
      section.removeEventListener("pointermove", follow);
      section.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);

  return (
    <section ref={sectionRef} id="about" tabIndex={-1} className="about-section" aria-labelledby="about-title">
      <div className="about-inner">
        <div className="about-kicker">
          <h2 id="about-title">02 — ABOUT ME</h2>
          <span>BEYOND THE SCREEN</span>
        </div>
        <div className="about-composition">
          <div className="about-backdrop" aria-hidden="true">
            <span>SRISTI</span>
            <span>SINGH</span>
          </div>
          <div className="about-lead">
            <p className="about-statement">
              <span>I THINK.</span>{" "}
              <span>I DESIGN.</span>{" "}
              <span>I BUILD.</span>
            </p>
            <p className="about-tagline">FROM CIRCUITS TO INTERFACES.</p>
          </div>
          <AboutPortrait />
          <AboutIntroduction />
        </div>
        <DisciplineStrip />
      </div>
    </section>
  );
}
