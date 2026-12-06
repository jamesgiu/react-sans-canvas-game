import { useEffect, useRef, useState } from 'react';
import { Floor, PlacedItem } from './tycoon';
import { findRoomRoute, RoomPoint } from './roomRouting';

export type Customer = {
  id: number;
  name: string;
  x: number;
  y: number;
  phase: 'arriving' | 'queue' | 'ordering' | 'seated' | 'leaving';
  speech?: string;
  floor?: Floor;
  direction?: 'front' | 'back' | 'left' | 'right';
  moving?: boolean;
};

type Point = { x: number; y: number };
type Visitor = Customer & {
  waypoint: Point | null;
  wait: number;
  seat: Point;
  amenity?: string;
  route?: RoomPoint[];
  targetFloor?: Floor;
};
type Conversation = { first: number; second: number; age: number; lines: [string, string] };
export type OutdoorCustomer = { id: number; name: Customer['name'] };
type Simulation = {
  visitors: Visitor[];
  nextId: number;
  tick: number;
  nextArrival: number;
  nextChat: number;
  conversation: Conversation | null;
  waiting: number;
  queue: OutdoorCustomer[];
  outside: (OutdoorCustomer & { until: number })[];
  cafeIndex: number;
};

const TICK_MS = 250;
const STEP = 20;
const CLEARANCE = 56;
const ENTRANCE: Point = { x: 650, y: 490 };
const ROSTERS = [['Mochi', 'Pip', 'Juniper'], ['Clover', 'Olive', 'Biscuit'], ['Maple', 'Miso', 'Willow']];
type Options = { items: PlacedItem[]; sales: number; express: boolean; gardenSeats: number; expansion?: number };
type NetworkOptions = { layouts: { items: PlacedItem[]; expansion: number }[]; sales: number; express: boolean; gardenSeats: number };
const roomPoint = (x: number, y: number, floor: Floor = 'ground'): RoomPoint => ({ x: Math.max(0, Math.round((x - 61) / 58)), y: Math.max(1, Math.round((y - 270) / 40) + 1), floor });
const roomPosition = (point: RoomPoint): Point => ({ x: 61 + point.x * 58, y: 270 + (point.y - 1) * 40 });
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
      if (next.x < 30 || next.x > 710 || next.y < 250 || next.y > 490 ||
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

export function createSimulation(cafeIndex = 0): Simulation {
  return { visitors: [], nextId: cafeIndex * 1000000 + 1, tick: 0, nextArrival: 24 + cafeIndex * 12, nextChat: 0, conversation: null, waiting: 0, queue: [], outside: [], cafeIndex };
}

// This mutable simulation belongs solely to the effect, never to React state.
// It returns purchase events separately from the rendered snapshot.
export function advance(sim: Simulation, options: Options): number {
  sim.tick++;
  let sales = 0;
  const names = ROSTERS[sim.cafeIndex % ROSTERS.length];

  sim.outside = sim.outside.filter(visitor => visitor.until > sim.tick).slice(0, options.gardenSeats);
  // Keep the queue in sync even if a simulation is initialized with a waiting count.
  while (sim.queue.length < sim.waiting) {
    const id = sim.nextId++;
    sim.queue.push({ id, name: names[variation(id, 0, names.length)] });
  }
  if (sim.queue.length > sim.waiting) sim.queue.length = sim.waiting;
  if (sim.tick >= sim.nextArrival) {
    if (sim.waiting < 30) {
      const id = sim.nextId++;
      sim.queue.push({ id, name: names[variation(id, 0, names.length)] });
      sim.waiting++;
    }
    sim.nextArrival = sim.tick + Math.max(12, 44 - Math.floor(options.sales / 4) * 2);
  }
  if (options.express && sim.waiting > 0 && sim.tick % 32 === 0) { sim.waiting--; sim.queue.shift(); sales++; }
  if (sim.waiting > 0 && sim.visitors.length < names.length &&
      !sim.visitors.some(visitor => visitor.phase === 'leaving') &&
      sim.visitors.every(visitor => distance(visitor, ENTRANCE) >= CLEARANCE)) {
    sim.waiting--;
    const { id, name } = sim.queue.shift()!;
    const amenities = options.items.filter(item => ['table', 'sofa', 'toilet', 'study', 'bookshelf', 'beanbag'].includes(item.kind));
    const amenity = amenities.length ? amenities[variation(id, 8, amenities.length)] : undefined;
    sim.visitors.push({
      id, name, ...ENTRANCE, phase: 'arriving', wait: 0,
      seat: amenity ? roomPosition({ x: amenity.x, y: amenity.y, floor: amenity.floor || 'ground' }) : ENTRANCE,
      amenity: amenity?.kind,
      targetFloor: amenity?.floor || 'ground', floor: 'ground', direction: 'front',
      waypoint: { x: 570 + variation(id, 1, 3) * STEP, y: 430 + variation(id, 2, 2) * STEP },
    });
  }

  const line = sim.visitors.filter(visitor => visitor.phase === 'arriving' || visitor.phase === 'queue' || visitor.phase === 'ordering');
  const counterOccupied = sim.visitors.some(visitor => !line.includes(visitor) && distance(visitor, queuePosition(0)) < CLEARANCE);
  const starts = new Map(sim.visitors.map(visitor => [visitor.id, { x: visitor.x, y: visitor.y }]));
  for (const visitor of sim.visitors) {
    visitor.moving = false;
    if (visitor.route && visitor.route.length > 0) {
      const currentRoom = roomPoint(visitor.x, visitor.y, visitor.floor);
      const goal = visitor.phase === 'leaving' ? roomPoint(610, 470) : roomPoint(visitor.seat.x, visitor.seat.y, visitor.targetFloor);
      const refreshed = findRoomRoute(options.items, options.expansion || 0, currentRoom, goal);
      if (!refreshed) continue;
      visitor.route = refreshed.slice(1);
      if (!visitor.route.length) continue;
      const step = visitor.route.shift()!;
      const next = roomPosition(step);
      visitor.direction = next.x > visitor.x ? 'right' : next.x < visitor.x ? 'left' : next.y > visitor.y ? 'front' : 'back';
      visitor.x = next.x;
      visitor.y = next.y;
      visitor.floor = step.floor;
      visitor.moving = true;
      continue;
    }
    if (visitor.route && visitor.phase === 'leaving') {
      visitor.route = undefined;
      visitor.waypoint = null;
      visitor.x = ENTRANCE.x;
      visitor.y = ENTRANCE.y;
      continue;
    }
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
      visitor.moving = next.x !== visitor.x || next.y !== visitor.y;
      visitor.direction = next.x > visitor.x ? 'right' : next.x < visitor.x ? 'left' : next.y > visitor.y ? 'front' : next.y < visitor.y ? 'back' : visitor.direction;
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
        const start = roomPoint(visitor.x, visitor.y);
        const destination = roomPoint(visitor.seat.x, visitor.seat.y, visitor.targetFloor);
        const route = visitor.amenity ? findRoomRoute(options.items, options.expansion || 0, start, destination) : null;
        visitor.phase = route ? 'seated' : 'leaving';
        visitor.route = route ? route.slice(1) : undefined;
        if (route) { const position = roomPosition(start); visitor.x = position.x; visitor.y = position.y; }
        visitor.wait = 24 + variation(visitor.id, 6, 13);
      }
    } else if (visitor.phase === 'seated') {
      if (--visitor.wait <= 0) {
        visitor.phase = 'leaving';
        const route = findRoomRoute(options.items, options.expansion || 0, roomPoint(visitor.x, visitor.y, visitor.floor), roomPoint(610, 470));
        visitor.route = route ? route.slice(1) : undefined;
        if (!route) { visitor.phase = 'seated'; visitor.wait = 8; }
      }
    }
  }
  sim.visitors = sim.visitors.filter(visitor => {
    const hasLeft = visitor.phase === 'leaving' && visitor.waypoint === null && samePoint(visitor, ENTRANCE);
    if (hasLeft && options.gardenSeats > sim.outside.length) sim.outside.push({ id: visitor.id, name: visitor.name, until: sim.tick + 48 });
    return !hasLeft;
  });

  // Nearby customers exchange two lines, with at most one bubble visible at a time.
  for (const visitor of sim.visitors) delete visitor.speech;
  for (const visitor of sim.visitors) if (visitor.phase === 'seated' && samePoint(visitor, visitor.seat) && visitor.amenity) {
    visitor.speech = ({ toilet: 'A quick break!', study: 'Time to study.', bookshelf: 'A good book!', beanbag: 'So cozy!', table: 'Coffee time!', sofa: 'A comfy spot!' } as Record<string, string>)[visitor.amenity];
  }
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

export default function useCustomers(onSale: () => void, options: NetworkOptions): { customersByCafe: Customer[][]; waiting: number; outside: number; queueVisitors: OutdoorCustomer[]; gardenVisitors: OutdoorCustomer[]; tick: number } {
  const [customersByCafe, setCustomersByCafe] = useState<Customer[][]>([]);
  const [waiting, setWaiting] = useState(0);
  const [outside, setOutside] = useState(0);
  const [queueVisitors, setQueueVisitors] = useState<OutdoorCustomer[]>([]);
  const [gardenVisitors, setGardenVisitors] = useState<OutdoorCustomer[]>([]);
  const [tick, setTick] = useState(0);
  const onSaleRef = useRef(onSale);
  const optionsRef = useRef(options);
  useEffect(() => { onSaleRef.current = onSale; }, [onSale]);
  useEffect(() => { optionsRef.current = options; }, [options]);

  useEffect(() => {
    const simulations: Simulation[] = [];
    let elapsedTicks = 0;
    const timer = window.setInterval(() => {
      const { layouts, sales: totalSales, express, gardenSeats } = optionsRef.current;
      while (simulations.length < layouts.length) simulations.push(createSimulation(simulations.length));
      let sales = 0;
      simulations.forEach((sim, index) => {
        const otherOccupants = simulations.reduce((count, other) => count + (other === sim ? 0 : other.outside.length), 0);
        sales += advance(sim, { items: layouts[index]?.items || [], expansion: layouts[index]?.expansion, sales: totalSales, express: index === 0 && express, gardenSeats: Math.max(0, gardenSeats - otherOccupants) });
      });
      elapsedTicks++;
      // Copy only the public fields; future simulation ticks must not mutate state.
      setCustomersByCafe(simulations.map(sim => sim.visitors.map(({ id, name, x, y, phase, speech, floor, direction, moving }) => ({ id, name, x, y, phase, speech, floor, direction, moving }))));
      setWaiting(simulations.reduce((sum, sim) => sum + sim.waiting, 0));
      setOutside(simulations.reduce((sum, sim) => sum + sim.outside.length, 0));
      setQueueVisitors(simulations.flatMap(sim => sim.queue.map(({ id, name }) => ({ id, name }))));
      setGardenVisitors(simulations.flatMap(sim => sim.outside.map(({ id, name }) => ({ id, name }))));
      setTick(elapsedTicks);
      for (let i = 0; i < sales; i++) onSaleRef.current();
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  return { customersByCafe, waiting, outside, queueVisitors, gardenVisitors, tick };
}