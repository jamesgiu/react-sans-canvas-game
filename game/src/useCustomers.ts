import { useEffect, useRef, useState } from 'react';

export type Customer = {
  id: number;
  name: 'Mochi' | 'Pip' | 'Juniper';
  x: number;
  y: number;
  phase: 'arriving' | 'queue' | 'ordering' | 'seated' | 'leaving';
  speech?: string;
};

type Point = { x: number; y: number };
type Visitor = Customer & {
  waypoint: Point | null;
  wait: number;
  seat: Point;
};
type Conversation = { first: number; second: number; age: number; lines: [string, string] };
type Simulation = {
  visitors: Visitor[];
  nextId: number;
  tick: number;
  nextArrival: number;
  nextChat: number;
  conversation: Conversation | null;
};

const TICK_MS = 250;
const STEP = 20;
const CLEARANCE = 56;
const ENTRANCE: Point = { x: 650, y: 490 };
const NAMES: Customer['name'][] = ['Mochi', 'Pip', 'Juniper'];
const SEATS: Point[] = [{ x: 90, y: 310 }, { x: 610, y: 290 }, { x: 490, y: 370 }];
const CHATS: [string, string][] = [
  ['Lovely day for coffee, isn’t it?', 'It really is. I’m glad you came!'],
  ['Have you seen the garden lately?', 'There are new little leaves everywhere.'],
  ['This place feels like home.', 'Especially with friends and a warm cup.'],
  ['I found the nicest sunbeam today.', 'Save a little sunshine for me!'],
];

// Small, repeatable variations avoid relying on random calls during React renders.
function variation(id: number, salt: number, count: number): number {
  let value = Math.imul(id + 17, 0x45d9f3b) ^ Math.imul(salt + 1, 0x27d4eb2d);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) % count;
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function samePoint(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

function insideFurniture(point: Point): boolean {
  return (point.x >= 110 && point.x <= 230 && point.y >= 280 && point.y <= 360) ||
    (point.x >= 470 && point.x <= 590 && point.y >= 280 && point.y <= 340) ||
    (point.x >= 40 && point.x <= 170 && point.y >= 430 && point.y <= 470);
}

function queuePosition(index: number): Point {
  return { x: 290 + index * 60, y: 270 };
}

// Each move covers at most two grid cells. Check the entire simultaneous
// transition, not just its endpoints, so customers cannot pass through one another.
function movesClear(start: Point, end: Point, otherStart: Point, otherEnd: Point): boolean {
  const rx = start.x - otherStart.x;
  const ry = start.y - otherStart.y;
  const vx = end.x - start.x - (otherEnd.x - otherStart.x);
  const vy = end.y - start.y - (otherEnd.y - otherStart.y);
  const speedSquared = vx * vx + vy * vy;
  const t = speedSquared === 0 ? 0 : Math.max(0, Math.min(1, -(rx * vx + ry * vy) / speedSquared));
  return Math.hypot(rx + vx * t, ry + vy * t) >= CLEARANCE;
}

// Find a short route around other customers on the café floor. Different IDs
// choose different neighbor orders, while fixed grid bounds keep routes safe.
function nextStep(start: Point, goal: Point, obstacles: Point[], id: number): Point {
  if (samePoint(start, goal)) return start;
  const key = (point: Point) => `${point.x},${point.y}`;
  const startKey = key(start);
  const open: Point[] = [start];
  const scores = new Map<string, number>([[startKey, 0]]);
  const previous = new Map<string, string>();
  const points = new Map<string, Point>([[startKey, start]]);
  const directions = variation(id, 3, 2)
    ? [{ x: 0, y: -STEP }, { x: -STEP, y: 0 }, { x: 0, y: STEP }, { x: STEP, y: 0 }]
    : [{ x: -STEP, y: 0 }, { x: 0, y: -STEP }, { x: STEP, y: 0 }, { x: 0, y: STEP }];
  const heuristic = (p: Point) => (Math.abs(p.x - goal.x) + Math.abs(p.y - goal.y)) / STEP;

  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      if (scores.get(key(open[i]))! + heuristic(open[i]) < scores.get(key(open[best]))! + heuristic(open[best])) best = i;
    }
    const current = open.splice(best, 1)[0];
    const currentKey = key(current);
    if (samePoint(current, goal)) {
      const path: Point[] = [];
      let cursor = currentKey;
      while (cursor !== startKey) {
        path.push(points.get(cursor)!);
        cursor = previous.get(cursor)!;
      }
      // Only combine collinear cells, so the CSS transition follows the route.
      const first = path[path.length - 1];
      const second = path[path.length - 2];
      return second && (second.x === start.x || second.y === start.y) ? second : first;
    }
    for (const direction of directions) {
      const next = { x: current.x + direction.x, y: current.y + direction.y };
      if (next.x < 30 || next.x > 710 || next.y < 250 || next.y > 490 || insideFurniture(next) ||
          obstacles.some(obstacle => distance(next, obstacle) < CLEARANCE)) continue;
      const nextKey = key(next);
      const score = scores.get(currentKey)! + 1;
      if (score >= (scores.get(nextKey) ?? Infinity)) continue;
      scores.set(nextKey, score);
      previous.set(nextKey, currentKey);
      points.set(nextKey, next);
      if (!open.some(point => key(point) === nextKey)) open.push(next);
    }
  }
  return start;
}

function createSimulation(): Simulation {
  return { visitors: [], nextId: 1, tick: 0, nextArrival: 1, nextChat: 0, conversation: null };
}

// This mutable simulation belongs solely to the effect, never to React state.
// It returns purchase events separately from the rendered snapshot.
function advance(sim: Simulation): number {
  sim.tick++;
  let sales = 0;

    if (sim.tick >= sim.nextArrival && sim.visitors.length < NAMES.length &&
      !sim.visitors.some(visitor => visitor.phase === 'leaving') &&
      sim.visitors.every(visitor => distance(visitor, ENTRANCE) >= CLEARANCE)) {
    const available = NAMES.filter(name => !sim.visitors.some(visitor => visitor.name === name));
    const id = sim.nextId++;
    const name = available[variation(id, 0, available.length)];
    sim.visitors.push({
      id, name, ...ENTRANCE, phase: 'arriving', wait: 0,
      seat: SEATS[NAMES.indexOf(name)],
      waypoint: { x: 570 + variation(id, 1, 3) * STEP, y: 430 + variation(id, 2, 2) * STEP },
    });
    sim.nextArrival = sim.tick + 8 + variation(id, 4, 5);
  }

  const line = sim.visitors.filter(visitor => visitor.phase === 'arriving' || visitor.phase === 'queue' || visitor.phase === 'ordering');
  const counterOccupied = sim.visitors.some(visitor => !line.includes(visitor) && distance(visitor, queuePosition(0)) < CLEARANCE);
  const starts = new Map(sim.visitors.map(visitor => [visitor.id, { x: visitor.x, y: visitor.y }]));
  for (const visitor of sim.visitors) {
    // Waypoints are optional; waiting for an occupied one can gridlock the door.
    if (visitor.waypoint && sim.visitors.some(other => other !== visitor && distance(other, visitor.waypoint!) < CLEARANCE)) {
      visitor.waypoint = null;
    }
    let target: Point;
    const lineIndex = line.indexOf(visitor);
    if (lineIndex !== -1) {
      target = visitor.phase === 'arriving' && visitor.waypoint ? visitor.waypoint : queuePosition(lineIndex + (counterOccupied ? 1 : 0));
    } else {
      target = visitor.waypoint || (visitor.phase === 'seated' ? visitor.seat : ENTRANCE);
    }

    if (!samePoint(visitor, target)) {
      const obstacles = sim.visitors.filter(other => other !== visitor).map(other => ({ x: other.x, y: other.y }));
      let next = nextStep(visitor, target, obstacles, visitor.id);
      const clear = (end: Point) => sim.visitors.every(other => other === visitor ||
        movesClear(starts.get(visitor.id)!, end, starts.get(other.id)!, other));
      // A one-cell step may still be safe when a longer one is not.
      if (!clear(next)) {
        next = { x: visitor.x + Math.sign(next.x - visitor.x) * STEP, y: visitor.y + Math.sign(next.y - visitor.y) * STEP };
        if (!clear(next)) next = visitor;
      }
      visitor.x = next.x;
      visitor.y = next.y;
    }

    if (!samePoint(visitor, target)) continue;
    if (visitor.waypoint) {
      visitor.waypoint = null;
    } else if (visitor.phase === 'arriving') {
      visitor.phase = 'queue';
    } else if (visitor.phase === 'queue' && lineIndex === 0 && !counterOccupied) {
      visitor.phase = 'ordering';
      visitor.wait = 4 + variation(visitor.id, 5, 5);
    } else if (visitor.phase === 'ordering') {
      if (--visitor.wait <= 0) {
        sales++;
        visitor.phase = 'seated';
        visitor.wait = 24 + variation(visitor.id, 6, 13);
      }
    } else if (visitor.phase === 'seated') {
      if (--visitor.wait <= 0) {
        visitor.phase = 'leaving';
        visitor.waypoint = { x: 570 + variation(visitor.id, 7, 3) * STEP, y: 430 + variation(visitor.id, 8, 2) * STEP };
      }
    }
  }
  sim.visitors = sim.visitors.filter(visitor => visitor.phase !== 'leaving' || visitor.waypoint !== null || !samePoint(visitor, ENTRANCE));

  // Nearby customers exchange two lines, with at most one bubble visible at a time.
  for (const visitor of sim.visitors) delete visitor.speech;
  if (sim.conversation) {
    const first = sim.visitors.find(visitor => visitor.id === sim.conversation!.first);
    const second = sim.visitors.find(visitor => visitor.id === sim.conversation!.second);
    if (!first || !second || first.phase === 'leaving' || second.phase === 'leaving' || distance(first, second) > 180 || sim.conversation.age >= 12) {
      sim.conversation = null;
      sim.nextChat = sim.tick + 12;
    } else {
      const speaker = sim.conversation.age < 6 ? first : second;
      speaker.speech = sim.conversation.lines[sim.conversation.age < 6 ? 0 : 1];
      sim.conversation.age++;
    }
  }
  if (!sim.conversation && sim.tick >= sim.nextChat) {
    const candidates = sim.visitors.filter(visitor => visitor.phase === 'queue' || visitor.phase === 'ordering' ||
      (visitor.phase === 'seated' && samePoint(visitor, visitor.seat)));
    for (let i = 0; i < candidates.length && !sim.conversation; i++) {
      for (let j = i + 1; j < candidates.length; j++) {
        if (distance(candidates[i], candidates[j]) <= 160) {
          const lines = CHATS[variation(candidates[i].id + candidates[j].id, sim.tick, CHATS.length)];
          sim.conversation = { first: candidates[i].id, second: candidates[j].id, age: 1, lines };
          candidates[i].speech = lines[0];
          break;
        }
      }
    }
  }
  return sales;
}

export default function useCustomers(onSale: () => void): Customer[] {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const onSaleRef = useRef(onSale);
  useEffect(() => { onSaleRef.current = onSale; }, [onSale]);

  useEffect(() => {
    const sim = createSimulation();
    const timer = window.setInterval(() => {
      const sales = advance(sim);
      // Copy only the public fields; future simulation ticks must not mutate state.
      setCustomers(sim.visitors.map(({ id, name, x, y, phase, speech }) => ({ id, name, x, y, phase, speech })));
      for (let i = 0; i < sales; i++) onSaleRef.current();
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  return customers;
}