"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildIdeas, skills } from "@/data/skills";
import { technologyKeys } from "@/data/projectTechnologies";
import { useProjectSelection } from "@/components/ProjectSelection";
import projects from "../../../public/projects/projects.json";
import "./skills.css";

const number = (value: number) => String(value).padStart(2, "0");

function resetTilt(board: HTMLDivElement) {
  board.style.removeProperty("--tilt-x");
  board.style.removeProperty("--tilt-y");
}

function tiltBoard(event: PointerEvent<HTMLDivElement>) {
  const board = event.currentTarget;
  if (event.pointerType !== "mouse" ||
    !window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
    resetTilt(board);
    return;
  }
  const bounds = board.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  board.style.setProperty("--tilt-x", `${-y * 5}deg`);
  board.style.setProperty("--tilt-y", `${x * 5}deg`);
}

function pressKey(event: MouseEvent<HTMLDivElement>) {
  if (!(event.target instanceof Element) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const face = event.target.closest("button:not([aria-disabled=true])")?.firstElementChild;
  // Release from full travel even for a quick tap or Enter activation.
  face?.animate([
    { transform: "translateY(13%)", offset: 0 },
    { transform: "translateY(13%)", offset: 0.2 },
  ], { duration: 240, easing: "ease-out" });
}

function navigateKeys(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || !(event.target instanceof HTMLButtonElement)) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
  const current = buttons.indexOf(event.target);
  const space = buttons.length - 1;
  const columns = 7;
  const rowStart = current - current % columns;
  const rowEnd = Math.min(rowStart + columns - 1, space);
  let next: number;
  switch (event.key) {
    case "ArrowLeft": next = Math.max(rowStart, current - 1); break;
    case "ArrowRight": next = Math.min(rowEnd, current + 1); break;
    case "ArrowUp": next = current === space ? space - 4 : current - columns; break;
    case "ArrowDown": next = Math.min(current + columns, space); break;
    case "Home": next = rowStart; break;
    case "End": next = rowEnd; break;
    default: return;
  }
  event.preventDefault();
  event.stopPropagation();
  const step = event.key === "Home" ? 1 : event.key === "End" ? -1 : Math.sign(next - current);
  const vertical = event.key === "ArrowUp" || event.key === "ArrowDown";
  while (step && buttons[next]?.ariaDisabled === "true") {
    next += vertical ? step * columns : step;
    if (!vertical && (next < rowStart || next > rowEnd)) return;
    if (next > space) next = space;
  }
  buttons[next]?.focus();
}

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { active, selectProject, allSkills, showAll } = useProjectSelection();
  const project = projects[active];
  const keys = technologyKeys(allSkills ? null : project.id);
  const [choice, setChoice] = useState("React");
  const [idea, setIdea] = useState(-1);
  const available = keys.filter((item) => item.enabled);
  const skill = available.find((item) => item.name === choice) ?? available[0];
  const suggestion = allSkills ? buildIdeas[idea] : undefined;
  const detail = suggestion ?? skill;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || allSkills) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".toolkit-key[data-lit] > span",
        { filter: "brightness(0.55)" },
        { filter: "brightness(1)", duration: 0.32, stagger: 0.035, clearProps: "filter" });
    }, section);
    return () => media.revert();
  }, [active, allSkills]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const board = section.querySelector<HTMLElement>(".toolkit-board")!;
      const keys = Array.from(board.querySelectorAll("button"));
      let visible = false;
      let entered = false;
      let hovering = false;
      let timer: number | undefined;
      let idle: gsap.core.Tween | undefined;

      function stopIdle() {
        window.clearTimeout(timer);
        idle?.revert();
        idle = undefined;
      }

      function scheduleIdle() {
        stopIdle();
        if (!visible || !entered || hovering || document.hidden || board.matches(":focus-within")) return;
        timer = window.setTimeout(() => {
          const choices = keys.filter((key) => key.getAttribute("aria-pressed") === "false" && key.ariaDisabled !== "true");
          const face = gsap.utils.random(choices).firstElementChild;
          idle = gsap.to(face, {
            "--idle-press": "9%", duration: 0.18, ease: "sine.inOut",
            repeat: 1, yoyo: true, onComplete: scheduleIdle,
          });
        }, gsap.utils.random(5500, 9000));
      }

      // Keep entrance transforms separate from pointer tilt and key travel.
      const entrance = gsap.timeline({
        paused: true,
        defaults: { ease: "power3.out", clearProps: "transform,opacity" },
        onComplete: () => {
          entered = true;
          scheduleIdle();
        },
      });
      entrance
        .from(".toolkit-inner > .toolkit-label, .toolkit-inner > h2", {
          opacity: 0, y: 18, duration: 0.6, stagger: 0.08,
        })
        .from(".toolkit-rise", {
          opacity: 0, y: 48, rotationX: 14, transformPerspective: 1400, duration: 0.92,
        }, 0.18)
        .from(keys, {
          opacity: 0, y: -14, duration: 0.42,
          stagger: (i) => Math.floor(i / 7) * 0.09 + (i % 7) * 0.045,
        }, 0.36)
        .from(".toolkit-panel", { opacity: 0, y: 16, duration: 0.5 });

      ScrollTrigger.create({
        trigger: section,
        start: "top 92%",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          if (visible) entrance.play();
          scheduleIdle();
        },
      });

      const listeners = new AbortController();
      const options = { signal: listeners.signal };
      board.addEventListener("pointerenter", () => {
        hovering = true;
        stopIdle();
      }, options);
      board.addEventListener("pointerleave", () => {
        hovering = false;
        scheduleIdle();
      }, options);
      board.addEventListener("focusin", () => {
        stopIdle();
        if (!entered) entrance.progress(1);
      }, options);
      board.addEventListener("focusout", scheduleIdle, options);
      document.addEventListener("visibilitychange", scheduleIdle, options);
      return () => {
        listeners.abort();
        stopIdle();
      };
    }, section);
    return () => media.revert();
  }, []);

  function select(item: typeof skill) {
    if (!item.enabled) return;
    setChoice(item.name);
    setIdea(-1);
  }

  function nextCategory() {
    const rest = available.slice(available.indexOf(skill) + 1);
    select(rest.find((item) => item.category !== skill.category) ?? available[0]);
  }

  function chooseView(index: number) {
    setIdea(-1);
    if (index === projects.length) showAll();
    else selectProject(index);
  }

  return (
    <section ref={sectionRef} className="toolkit" aria-labelledby="toolkit-heading">
      <div className="toolkit-inner">
        <p className="toolkit-label">02 — SKILLS &amp; TECHNOLOGIES</p>
        <h2 id="toolkit-heading">Behind the Build<span>.</span></h2>
        <p>Explore the languages, frameworks and tools powering each of my projects.</p>
        <div className="toolkit-selector" role="group" aria-label="Filter technologies">
          {[...projects.map((item) => item.title.replace(/ Page$/, "")), "All Skills"].map((label, i) => (
            <button key={label} type="button" aria-pressed={i === (allSkills ? projects.length : active)}
              onClick={() => chooseView(i)}>
              {label}
            </button>
          ))}
        </div>
        <div className="toolkit-layout">
          <div className="toolkit-rise">
            <div
              className="toolkit-board"
              role="group"
              aria-label="Skill keyboard"
              onPointerMove={tiltBoard}
              onPointerLeave={(event) => resetTilt(event.currentTarget)}
              onPointerCancel={(event) => resetTilt(event.currentTarget)}
              onClick={pressKey}
              onKeyDown={navigateKeys}
            >
              {keys.map((item, i) => (
                <button
                  key={skills[i].name}
                  type="button"
                  className="toolkit-key"
                  data-group={skills[i].category}
                  data-lit={!allSkills && item.enabled || undefined}
                  aria-label={item.name}
                  title={item.name}
                  aria-disabled={!item.enabled}
                  tabIndex={item.enabled ? 0 : -1}
                  aria-pressed={!suggestion && skill === item}
                  onClick={() => select(item)}
                >
                  <span><small>{item.original ?? number(i + 1)}</small>{item.legend}</span>
                </button>
              ))}
              <button type="button" className="toolkit-key toolkit-gold" onClick={nextCategory}
                aria-label="Next skill category" title="Next category">
                <span>Fn</span>
              </button>
              <button type="button" className="toolkit-key toolkit-space toolkit-gold"
                onClick={() => {
                  if (allSkills) setIdea((i) => (i + 1) % buildIdeas.length);
                  else select(available[(available.indexOf(skill) + 1) % available.length]);
                }}>
                <span>LET&apos;S BUILD SOMETHING</span>
              </button>
            </div>
          </div>
          <div className="toolkit-panel">
            <p className="toolkit-project">
              {project.title} <span>{number(active + 1)} / {number(projects.length)}</span>
            </p>
            <div aria-live="polite" aria-atomic="true">
              <div className="toolkit-detail" key={detail.description}>
                <p className="toolkit-label">
                  {suggestion ? "Build idea" : skill.category}
                  <span>{suggestion ? number(idea + 1) : number(keys.indexOf(skill) + 1)} / {number(suggestion ? buildIdeas.length : skills.length)}</span>
                </p>
                <h3>{detail.name}</h3>
                <p>{detail.description}</p>
              </div>
            </div>
            <p className="toolkit-hint">Explore my skills, one keystroke at a time.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
