import { dimensions, PlacedItem } from './tycoon';
import { findRoomRoute, RoomPoint } from './roomRouting';

// Permit the planned kinds and floor field before tycoon.ts is extended.
const item = (kind: string, x: number, y: number, floor?: RoomPoint['floor']): PlacedItem =>
  ({ kind, x, y, rotated: false, ...(floor === undefined ? {} : { floor }) } as PlacedItem);
const point = (x: number, y: number, floor: RoomPoint['floor'] = 'ground'): RoomPoint => ({ x, y, floor });

test('a complete wall barrier blocks a route, but a door in it permits passage', () => {
  const { height } = dimensions(0);
  const wall = Array.from({ length: height - 1 }, (_, index) => item('wall', 3, index + 1));
  const start = point(1, 2);
  const target = point(5, 2);
  expect(findRoomRoute(wall, 0, start, target)).toBeNull();

  const doorway = wall.map(part => part.y === 2 ? item('door', 3, 2) : part);
  expect(findRoomRoute(doorway, 0, start, target)).toEqual([
    start, point(2, 2), point(3, 2), point(4, 2), target,
  ]);
});

test('stairs require a matching stair on both floors at the same coordinate', () => {
  const start = point(2, 2);
  const target = point(2, 2, 'basement');
  expect(findRoomRoute([item('stairs', 2, 2)], 0, start, target)).toBeNull();
  expect(findRoomRoute([item('stairs', 2, 2), item('stairs', 3, 2, 'basement')], 0, start, target)).toBeNull();
  expect(findRoomRoute([item('stairs', 2, 2), item('stairs', 2, 2, 'basement')], 0, start, target))
    .toEqual([start, target]);
});

test('basement and roof connect only through paired ground stairs', () => {
  const basement = point(1, 1, 'basement');
  const roof = point(1, 1, 'roof');
  const stairs = [item('stairs', 1, 1, 'basement'), item('stairs', 1, 1, 'roof')];
  expect(findRoomRoute(stairs, 0, basement, roof)).toBeNull();
  expect(findRoomRoute([...stairs, item('stairs', 1, 1, 'ground')], 0, basement, roof))
    .toEqual([basement, point(1, 1), roof]);
});

test('routes can travel between different stair locations on the ground floor', () => {
  const stairs = [item('stairs', 1, 1, 'basement'), item('stairs', 1, 1),
    item('stairs', 3, 1), item('stairs', 3, 1, 'roof')];
  expect(findRoomRoute(stairs, 0, point(1, 1, 'basement'), point(3, 1, 'roof'))).toEqual([
    point(1, 1, 'basement'), point(1, 1), point(2, 1), point(3, 1), point(3, 1, 'roof'),
  ]);
});

test('walls are floor-specific and amenities remain walkable', () => {
  const items = [item('wall', 1, 1, 'roof'), item('table', 1, 1), item('sofa', 2, 1)];
  expect(findRoomRoute(items, 0, point(0, 1), point(2, 1))).toEqual([
    point(0, 1), point(1, 1), point(2, 1),
  ]);
  expect(findRoomRoute(items, 0, point(1, 1, 'roof'), point(1, 1, 'roof'))).toBeNull();
});

test('validates endpoints and uses expansion dimensions', () => {
  const { width, height } = dimensions(1);
  const last = point(width - 1, height - 1);
  expect(findRoomRoute([], 1, last, last)).toEqual([last]);
  expect(findRoomRoute([], 0, last, last)).toBeNull();
  expect(findRoomRoute([], 1, point(0, 0), last)).toBeNull();
  expect(findRoomRoute([], 1, point(0, 1), point(width, 1))).toBeNull();
  expect(findRoomRoute([], 1, point(0.5, 1), last)).toBeNull();
  expect(findRoomRoute([item('wall', 0, 1)], 1, point(0, 1), last)).toBeNull();
  expect(findRoomRoute([item('wall', 1, 1)], 1, point(0, 1), point(1, 1))).toBeNull();
});

test('finds a shortest four-way detour without mutating arguments', () => {
  const items = Object.freeze([Object.freeze(item('wall', 1, 1)), Object.freeze(item('plant', 1, 2))]);
  const start = Object.freeze(point(0, 1));
  const target = Object.freeze(point(2, 1));
  const route = findRoomRoute(items as unknown as PlacedItem[], 0, start, target);
  expect(route).toEqual([start, point(0, 2), point(1, 2), point(2, 2), target]);
  expect(items).toEqual([item('wall', 1, 1), item('plant', 1, 2)]);
  expect(start).toEqual(point(0, 1));
  expect(target).toEqual(point(2, 1));
});