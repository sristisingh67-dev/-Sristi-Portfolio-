export const required = ["Resistor", "LED", "Switch"] as const;
export const parts = [...required, "Capacitor", "Transistor", "Integrated circuit", "Inductor"] as const;
export type Part = typeof parts[number];
export type Slot = typeof required[number];
type Point = readonly [number, number];

// Ordered from the positive supply to the return.
export const slots: Record<Slot, { pads: [Point, Point]; radius: number }> = {
  Resistor: { pads: [[239,115],[371,115]], radius: 78 },
  LED: { pads: [[500,156],[500,204]], radius: 62 },
  Switch: { pads: [[369,274],[281,274]], radius: 65 },
};

export function center(slot: Slot) {
  const [a,b] = slots[slot].pads;
  return { x: (a[0]+b[0])/2, y: (a[1]+b[1])/2 };
}

export function nearby(x: number, y: number) {
  return required.find(slot => Math.hypot(center(slot).x-x, center(slot).y-y) <= slots[slot].radius);
}

const resistance = 220;
type Placement = { ohms?: number; part: Part; terminals: Point[]; reversed: boolean };
export type Assembly = Partial<Record<Slot, Placement>>;

export function snap(part: Part, slot: Slot, reversed: boolean): Placement | undefined {
  if (part !== slot || (slot === "LED" && reversed)) return;
  const terminals = [...slots[slot].pads];
  if (reversed) terminals.reverse();
  return { part, terminals, reversed, ohms: part === "Resistor" ? resistance : undefined };
}

export function evaluate(board: Assembly, closed: boolean) {
  const ready = required.every(slot => {
    const item = board[slot];
    if (!item || item.part !== slot || item.terminals.length !== 2) return false;
    if (slot === "Resistor" && item.ohms !== resistance) return false;
    if (slot === "LED" && item.reversed) return false;
    return slots[slot].pads.every(([x,y],i) => {
      const pin = item.terminals[item.reversed ? 1-i : i];
      return pin?.[0] === x && pin[1] === y;
    });
  });
  const powered = ready && closed;
  const status = powered ? "CONNECTION ESTABLISHED" : ready ? "READY TO POWER"
    : required.some(slot => board[slot]) ? "CIRCUIT INCOMPLETE" : "STANDBY";
  return { ready, powered, status };
}

