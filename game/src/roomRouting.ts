import { dimensions, PlacedItem } from './tycoon';

export type RoomPoint = { x: number; y: number; floor: 'ground' | 'basement' | 'roof' };

// The optional floor is already understood here, including for legacy items.
// This intersection remains compatible when PlacedItem gains the field.
const itemFloor = (item: PlacedItem): RoomPoint['floor'] =>
  (item as PlacedItem & { floor?: RoomPoint['floor'] }).floor ?? 'ground';

const pointKey = ({ x, y, floor }: RoomPoint): string => `${floor}:${x},${y}`;

export function findRoomRoute(
  items: PlacedItem[],
  expansion: number,
  start: RoomPoint,
  target: RoomPoint,
): RoomPoint[] | null {
  const { width, height } = dimensions(expansion);
  const floors: RoomPoint['floor'][] = ['ground', 'basement', 'roof'];
  const validPoint = (point: RoomPoint): boolean =>
    floors.includes(point.floor) && Number.isInteger(point.x) && Number.isInteger(point.y) &&
    point.x >= 0 && point.x < width && point.y >= 1 && point.y < height;

  const walls = new Set<string>();
  const stairs = new Set<string>();
  items.forEach(item => {
    // ItemKind will be extended with these kinds by the caller's integration.
    const kind: string = item.kind;
    const key = pointKey({ x: item.x, y: item.y, floor: itemFloor(item) });
    if (kind === 'wall') walls.add(key);
    if (kind === 'stairs') stairs.add(key);
  });

  const walkable = (point: RoomPoint): boolean => validPoint(point) && !walls.has(pointKey(point));
  if (!walkable(start) || !walkable(target)) return null;

  const first: RoomPoint = { ...start };
  const queue: RoomPoint[] = [first];
  const previous = new Map<string, { point: RoomPoint; parent: string | null }>();
  previous.set(pointKey(first), { point: first, parent: null });

  for (let index = 0; index < queue.length; index++) {
    const current = queue[index];
    const currentKey = pointKey(current);
    if (currentKey === pointKey(target)) {
      const path: RoomPoint[] = [];
      let key: string | null = currentKey;
      while (key !== null) {
        const entry: { point: RoomPoint; parent: string | null } = previous.get(key)!;
        path.push(entry.point);
        key = entry.parent;
      }
      return path.reverse();
    }

    const neighbors: RoomPoint[] = [
      { ...current, x: current.x + 1 },
      { ...current, x: current.x - 1 },
      { ...current, y: current.y + 1 },
      { ...current, y: current.y - 1 },
    ];
    if (stairs.has(currentKey)) {
      const otherFloors: RoomPoint['floor'][] = current.floor === 'ground'
        ? ['basement', 'roof']
        : ['ground'];
      otherFloors.forEach(floor => {
        const neighbor = { ...current, floor };
        if (stairs.has(pointKey(neighbor))) neighbors.push(neighbor);
      });
    }

    neighbors.forEach(neighbor => {
      const key = pointKey(neighbor);
      if (walkable(neighbor) && !previous.has(key)) {
        previous.set(key, { point: neighbor, parent: currentKey });
        queue.push(neighbor);
      }
    });
  }
  return null;
}