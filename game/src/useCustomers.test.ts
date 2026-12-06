import { act, renderHook } from '@testing-library/react';
import useCustomers, { advance, createSimulation } from './useCustomers';

test('customers gradually arrive, use purchased amenities and can relax outside', () => {
  const sim = createSimulation();
  const options = { items: [{ kind: 'study' as const, x: 0, y: 1, rotated: false }], sales: 0, express: false, gardenSeats: 1 };
  expect(sim.visitors).toHaveLength(0);
  for (let i = 0; i < 23; i++) advance(sim, options);
  expect(sim.visitors).toHaveLength(0);
  let usedStudy = false;
  let lounged = false;
  for (let i = 0; i < 650; i++) {
    advance(sim, options);
    usedStudy ||= sim.visitors.some(visitor => visitor.phase === 'seated' && visitor.amenity === 'study' && visitor.x === visitor.seat.x && visitor.y === visitor.seat.y);
    lounged ||= sim.outside.length > 0;
  }
  expect(usedStudy).toBe(true);
  expect(lounged).toBe(true);
});

test('rising popularity fills the outside queue when the café is busy', () => {
  const sim = createSimulation();
  for (let i = 0; i < 300; i++) advance(sim, { items: [], sales: 100, express: false, gardenSeats: 0 });
  expect(sim.waiting).toBeGreaterThan(0);
});

test('express hatch serves real waiting customers', () => {
  const sim = createSimulation();
  sim.waiting = 3;
  sim.tick = 31;
  const sales = advance(sim, { items: [], sales: 100, express: true, gardenSeats: 0 });
  expect(sales).toBe(1);
  expect(sim.waiting).toBeLessThan(3);
});

test('each café has its own persistent visitors and roster', () => {
  jest.useFakeTimers();
  const onSale = jest.fn();
  const { result, unmount } = renderHook(() => useCustomers(onSale, { layouts: [{ items: [], expansion: 0 }, { items: [], expansion: 0 }], sales: 0, express: false, gardenSeats: 0 }));
  act(() => { jest.advanceTimersByTime(12000); });
  const [first, second] = result.current.customersByCafe;
  expect(first.length).toBeGreaterThan(0);
  expect(second.length).toBeGreaterThan(0);
  expect(first.every(cat => ['Mochi', 'Pip', 'Juniper'].includes(cat.name))).toBe(true);
  expect(second.every(cat => ['Clover', 'Olive', 'Biscuit'].includes(cat.name))).toBe(true);
  expect(first.every(cat => !second.some(other => other.id === cat.id || other.name === cat.name))).toBe(true);
  unmount();
  jest.useRealTimers();
});

test('queue identities survive until served or admitted', () => {
  const sim = createSimulation();
  sim.waiting = 3;
  const options = { items: [], sales: 0, express: false, gardenSeats: 0 };
  advance(sim, options);
  const waiting = sim.queue.map(cat => cat.id);
  advance(sim, options);
  expect(sim.queue.map(cat => cat.id)).toEqual(waiting);
  expect(sim.waiting).toBe(sim.queue.length);
});

test('customers use an upstairs amenity only with a connected stair pair', () => {
  const run = (connected: boolean) => {
    const sim = createSimulation();
    const items: import('./tycoon').PlacedItem[] = [
      { kind: 'study', x: 2, y: 2, floor: 'roof', rotated: false },
      { kind: 'stairs', x: 5, y: 1, floor: 'ground', rotated: false },
      ...(connected ? [{ kind: 'stairs' as const, x: 5, y: 1, floor: 'roof' as const, rotated: false }] : []),
    ];
    const options = { items, sales: 0, express: false, gardenSeats: 0 };
    for (let i = 0; i < 24; i++) advance(sim, options);
    const visitor = sim.visitors[0];
    visitor.x = 290; visitor.y = 270; visitor.phase = 'ordering'; visitor.waypoint = null; visitor.wait = 1;
    let reachedRoof = false;
    for (let i = 0; i < 70; i++) {
      advance(sim, options);
      if (sim.visitors.some(cat => cat.floor === 'roof' && cat.phase === 'seated' && cat.x === cat.seat.x && cat.y === cat.seat.y)) reachedRoof = true;
    }
    return reachedRoof;
  };
  expect(run(false)).toBe(false);
  expect(run(true)).toBe(true);
});