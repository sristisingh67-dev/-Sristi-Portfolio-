"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildIdeas, categories, skillDetails, skills, type Skill } from "@/data/skills";
import { projectRoles, technologyKeys } from "@/data/projectTechnologies";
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
  board.style.setProperty("--tilt-x", `${-y * 2.4}deg`);
  board.style.setProperty("--tilt-y", `${x * 3}deg`);
}

function pressKey(event: MouseEvent<HTMLDivElement>) {
  if (!(event.target instanceof Element) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const face = event.target.closest("button:not([aria-disabled=true])")?.firstElementChild;
  if (!face) return;
  // A quick tap or keyboard activation should still reach full travel.
  face.animate([
    { transform: "translateY(11%)", boxShadow: "var(--pressed-shadow)", offset: 0.16 },
    { transform: "translateY(11%)", boxShadow: "var(--pressed-shadow)", offset: 0.32 },
  ], { duration: 185, easing: "cubic-bezier(.32,0,.28,1)" });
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
  const [category, setCategory] = useState<Skill["category"] | null>(null);
  const [alternate, setAlternate] = useState(false);
  const keys = technologyKeys(allSkills ? null : project.id, category, alternate);
  const filtered = !allSkills || !!category;
  const [choice, setChoice] = useState("React");
  const [idea, setIdea] = useState(-1);
  const available = keys.filter((item) => item.enabled);
  const skill = available.find((item) => item.name === choice) ?? available[0];
  const suggestion = !filtered ? buildIdeas[idea] : undefined;
  const detail = suggestion ?? skill;
  const info = skillDetails[skill.name];
  const related = projects.filter(item => projectRoles[item.id]?.[skill.name]);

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
          if (!choices.length) return;
          const face = gsap.utils.random(choices).firstElementChild;
          idle = gsap.to(face, {
            "--idle-press": "4%", duration: 0.22, ease: "sine.inOut",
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
          opacity: 0, y: 12, duration: 0.44, stagger: 0.06,
        })
        .from(".toolkit-rise", {
          opacity: 0, y: 20, duration: 0.58,
        }, 0.08)
        .from(keys, {
          opacity: 0, y: -6, duration: 0.3,
          stagger: (i) => Math.floor(i / 7) * 0.055 + (i % 7) * 0.018,
        }, 0.14)
        .from(".toolkit-panel", { opacity: 0, y: 10, duration: 0.4 }, 0.22);

      ScrollTrigger.create({
        trigger: section,
        start: "top 92%",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          if (visible && !entered) entrance.play();
          else if (!visible) entrance.pause();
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

  function filter(value: Skill["category"] | null) {
    setCategory(value);
    setAlternate(false);
    setIdea(-1);
  }

  function nextCategory() {
    if (allSkills && !category) {
      setAlternate(!alternate);
      setChoice(alternate ? "GSAP" : "Lucide React");
      setIdea(-1);
      return;
    }
    if (allSkills && category) {
      const names = Object.keys(categories) as Skill["category"][];
      filter(names[(names.indexOf(category) + 1) % names.length]);
      return;
    }
    const rest = available.slice(available.indexOf(skill) + 1);
    select(rest.find(item => item.category !== skill.category) ?? available[0]);
  }

  function chooseProject(index: number) {
    setIdea(-1);
    selectProject(index);
  }

  const fnLabel = allSkills && !category
    ? alternate ? "Show primary keys" : "Show more skills"
    : "Next skill category";

  return (
    <section id="skills" tabIndex={-1} ref={sectionRef} className="toolkit" aria-labelledby="toolkit-heading">
      <div className="toolkit-inner">
        <p className="toolkit-label">03 — MY SKILLS &amp; TECHNOLOGIES</p>
        <h2 id="toolkit-heading">Behind the Build<span>.</span></h2>
        <p>The tools behind my ideas.</p>
        <div className="toolkit-controls">
          <div className="toolkit-selector" role="group" aria-label="Exploration mode">
            <button type="button" aria-pressed={allSkills} onClick={() => { setIdea(-1); showAll(); }}>My Toolkit</button>
            <button type="button" aria-pressed={!allSkills} onClick={() => chooseProject(active)}>Project Stacks</button>
          </div>
          <div className="toolkit-filters" role="group" aria-label={allSkills ? "Skill categories" : "Project stack"}>
            {allSkills ? <>
              <button type="button" aria-pressed={!category} onClick={() => filter(null)}>All Skills</button>
              {(Object.keys(categories) as Skill["category"][]).map(id =>
                <button type="button" key={id} aria-pressed={category === id} onClick={() => filter(id)}>{categories[id]}</button>
              )}
            </> : projects.map((item,i) =>
              <button key={item.id} type="button" aria-pressed={i === active} onClick={() => chooseProject(i)}>{item.title}</button>
            )}
          </div>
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
                  data-lit={filtered && item.enabled || undefined}
                  style={{ "--key-delay": `${(Math.floor(i / 7) + i % 7) * 13}ms` } as React.CSSProperties}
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
                aria-label={fnLabel} title={fnLabel}>
                <span>Fn</span>
              </button>
              <button type="button" className="toolkit-key toolkit-space toolkit-gold"
                aria-label={filtered ? "Next skill" : "Show a build idea"}
                onClick={() => {
                  if (!filtered) setIdea((i) => (i + 1) % buildIdeas.length);
                  else select(available[(available.indexOf(skill) + 1) % available.length]);
                }}>
                <span>LET&apos;S BUILD SOMETHING</span>
              </button>
            </div>
            <div className="toolkit-hint">
              <span>Select a key to see where it fits.</span>
              {allSkills && !category && <button type="button" onClick={nextCategory}>Fn · {fnLabel}</button>}
            </div>
          </div>
          <div className="toolkit-panel">
            <div aria-live="polite" aria-atomic="true">
              <div className="toolkit-detail" key={allSkills ? detail.name : project.id + skill.name}>
                <p className="toolkit-label">
                  {suggestion ? "Build idea" : skill.category}
                  <span>{number(suggestion ? idea + 1 : available.indexOf(skill) + 1)} / {number(suggestion ? buildIdeas.length : available.length)}</span>
                </p>
                <h3>{detail.name === "DSA" ? "Data Structures and Algorithms" : detail.name === "Networking" ? "Network Architecture" : detail.name}</h3>
                <p>{detail.description}</p>
                {!suggestion && <>
                  <dl>
                    <dt>{allSkills ? info.context ?? "Application" : project.title}</dt>
                    <dd>{allSkills ? info.application : projectRoles[project.id][skill.name]}</dd>
                    <dt>Concepts</dt><dd>{info.concepts}</dd>
                  </dl>
                  {related.length > 0 && <div className="toolkit-related">
                    {allSkills ? related.map(item => <Link key={item.id} href={`/projects/${item.id}`}>{item.title} ↗</Link>)
                      : <Link href={`/projects/${project.id}`}>Explore Project ↗</Link>}
                  </div>}
                </>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
