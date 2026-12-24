"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "./about.css";

const disciplines = [
  {
    title: "Engineering",
    text: "My studies connect electrical systems with computing. At NHPC, I saw how those connections work across an enterprise network.",
  },
  {
    title: "Development",
    text: "I build interactive websites and explore how artificial intelligence can help me make sense of data.",
  },
  {
    title: "Creativity",
    text: "I use typography, motion and space to guide the eye and give each interface its own character.",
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
          I&apos;m Sristi Singh, an Electrical and Computer Engineering student at
          Thapar Institute of Engineering &amp; Technology, driven by curiosity
          and a passion for creating meaningful digital experiences.
        </p>
        <p>
          I enjoy bringing technology and creativity together through web
          development, artificial intelligence and digital design. My internship
          at NHPC introduced me to enterprise networking, while my involvement
          in college technical societies has strengthened my collaboration,
          leadership and problem-solving skills.
        </p>
        <p>
          I&apos;m constantly exploring new technologies, challenging myself and
          turning ideas into reality. For me, building something is not just
          about making it work — it&apos;s about making it matter.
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
            <p className="about-tagline">Driven by curiosity. Inspired by possibilities.</p>
          </div>
          <AboutPortrait />
          <AboutIntroduction />
        </div>
        <DisciplineStrip />
      </div>
    </section>
  );
}
