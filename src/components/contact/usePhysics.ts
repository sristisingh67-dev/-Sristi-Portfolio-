import { useEffect, useRef, type RefObject } from "react";
import { Bodies, Body, Composite, Engine, Sleeping } from "matter-js";
import { parts, type Part, type Assembly } from "./circuit";

const dimensions: Record<Part, [number,number]> = {
  Resistor: [88,22], LED: [40,59], Switch: [68,57],
  Capacitor: [38,59], Transistor: [42,57], "Integrated circuit": [71,50], Inductor: [89,30],
};
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo,v));

export function usePhysics(stage: RefObject<HTMLDivElement | null>, board: Assembly, reduced: boolean, paused: boolean) {
  const bodies = useRef(new Map<Part, Body>());
  const simulation = useRef<Engine | null>(null);
  const pause = useRef<(value: boolean) => void>(() => {});
  const resume = useRef(() => {});
  const held = useRef<Part | null>(null);

  useEffect(() => {
    const root = stage.current!;
    const engine = Engine.create({ enableSleeping: true });
    simulation.current = engine;
    const world = engine.world;
    engine.gravity.scale = .0011;
    const wall = { isStatic: true };
    Composite.add(world, [
      Bodies.rectangle(325, 177, 750, 60, wall),
      Bodies.rectangle(325, -27, 750, 60, wall),
      Bodies.rectangle(-30, 75, 60, 200, wall),
      Bodies.rectangle(680, 75, 60, 200, wall),
    ]);
    const map = bodies.current;
    const elements = parts.map((name,i) => {
      const [w,h] = dimensions[name];
      const body = Bodies.rectangle(51+i*91, reduced ? 88 : 50+(i%3)*10, w,h, {
        chamfer: { radius: name === "LED" ? 9 : 4 },
        friction: .68, frictionStatic: 1, restitution: .09, frictionAir: .018,
        density: name === "Switch" || name === "Inductor" ? .0017 : .001, sleepThreshold: 30,
      });
      Body.setAngle(body, (i%2 ? 1 : -1)*.13);
      if (!reduced) Body.setAngularVelocity(body, (i%2 ? 1 : -1)*.012);
      map.set(name,body);
      return { name, body, el: root.querySelector<HTMLElement>(`[data-part="${name}"]`)! };
    });
    let frame = 0, last = 0, elapsed = 0, active = false;
    function tick(now: number) {
      if (!active) return;
      elapsed += clamp(now-last, 0, 50);
      while (!reduced && elapsed >= 1000/60) {
        Engine.update(engine, 1000/60);
        elapsed -= 1000/60;
      }
      last = now;
      for (const {name,body,el} of elements) {
        if (held.current === name || el.hidden) continue;
        const { x,y } = body.position;
        const dx = Math.max(3-body.bounds.min.x, Math.min(647-body.bounds.max.x,0));
        const dy = Math.max(3-body.bounds.min.y, Math.min(147-body.bounds.max.y,0));
        if (dx || dy) Body.setPosition(body,{ x:x+dx, y:y+dy });
        el.style.left = body.position.x/6.5+"%";
        el.style.top = (360+body.position.y)/5.1+"%";
        el.style.transform = `translate(-50%,-50%) rotate(${body.angle}rad)`;
      }
      if (!reduced && elements.some(({body,el}) => !el.hidden && !body.isSleeping && !body.isStatic)) {
        frame = requestAnimationFrame(tick);
      }
    }
    let visible = false, blocked = false;
    function schedule() {
      active = visible && !blocked && !document.hidden;
      cancelAnimationFrame(frame);
      last = performance.now();
      if (active) frame = requestAnimationFrame(tick);
    }
    resume.current = schedule;
    pause.current = value => { blocked = value; schedule(); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(root);
    document.addEventListener("visibilitychange",schedule);
    return () => {
      document.removeEventListener("visibilitychange",schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
      map.clear();
      Composite.clear(world,false);
      Engine.clear(engine);
    };
  }, [stage,reduced]);

  useEffect(() => {
    pause.current(paused);
  }, [paused,reduced]);

  useEffect(() => {
    // Return detached parts above the tray floor.
    for (const [name,body] of bodies.current) {
      const mounted = Object.values(board).some(item => item.part === name);
      const world = simulation.current!.world;
      const present = world.bodies.includes(body);
      if (mounted && present) {
        Composite.remove(world,body);
      } else if (!mounted && !present) {
        Body.setAngle(body,0);
        const home = 51+parts.indexOf(name)*91;
        // Prefer a clear drop above the tray when other parts have moved.
        const x = reduced ? home : parts.map((_,i) => 51+i*91)
          .sort((a,b) => Math.abs(a-home)-Math.abs(b-home))
          .find(cx => world.bodies.every(other => other.isStatic ||
            other.bounds.min.y > 72 || other.bounds.max.x < cx-45 || other.bounds.min.x > cx+45)) ?? home;
        Body.setPosition(body,{x,y:reduced ? 88 : 40});
        Composite.add(world,body);
        Sleeping.set(body,false);
        Body.setAngularVelocity(body,0);
        Body.setVelocity(body,{x:0,y:0});
      }
    }
    resume.current();
  }, [board,reduced]);

  return { bodies, held, resume };
}



