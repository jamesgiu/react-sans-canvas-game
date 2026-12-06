export type ItemKind = 'table' | 'plant' | 'sofa' | 'vending' | 'window' | 'toilet' | 'study' | 'bookshelf' | 'beanbag' | 'wall' | 'door' | 'stairs';
export type Floor = 'ground' | 'basement' | 'roof';
export type StaffKind = 'barista' | 'waiter' | 'janitor';
export type PlacedItem = { kind: ItemKind; x: number; y: number; rotated: boolean; floor?: Floor };
export type GardenKind = 'flower' | 'tree' | 'patio' | 'bench';
export type GardenItem = { kind: GardenKind; x: number; y: number };
export type CafeLayout = { expansion: number; items: PlacedItem[]; basement?: boolean; roof?: boolean };
export type Tycoon = CafeLayout & { staff: Record<StaffKind, number>; branches: CafeLayout[]; express: boolean; garden: GardenItem[] };

export const ITEMS: Record<ItemKind, { name: string; icon: string; cost: number; description: string }> = {
  table: { name: 'Table', icon: '▦', cost: 15, description: '+1 bean per customer' },
  plant: { name: 'Plant', icon: '✿', cost: 8, description: 'Adds a little greenery' },
  sofa: { name: 'Sofa', icon: '▰', cost: 25, description: 'A cozy two-tile seat' },
  vending: { name: 'Vending machine', icon: '▣', cost: 40, description: '+0.1 beans and cups / sec' },
  window: { name: 'Window', icon: '⊞', cost: 12, description: 'Place on the back wall' },
  toilet: { name: 'Toilet', icon: '◉', cost: 24, description: 'A practical customer amenity' },
  study: { name: 'Study nook', icon: '▤', cost: 22, description: 'A quiet spot to study' },
  bookshelf: { name: 'Bookshelf', icon: '▥', cost: 18, description: 'A little library for visitors' },
  beanbag: { name: 'Beanbag', icon: '●', cost: 12, description: 'A place to relax' },
  wall: { name: 'Wall', icon: '▰', cost: 4, description: 'Blocks movement; leave room for a door' },
  door: { name: 'Door', icon: '▯', cost: 8, description: 'A walkable opening between rooms' },
  stairs: { name: 'Staircase', icon: '▨', cost: 20, description: 'Match its position on another floor' },
};
export const GARDEN_ITEMS: Record<GardenKind, { name: string; cost: number; icon: string }> = {
  flower: { name: 'Flowers', cost: 6, icon: '✿' }, tree: { name: 'Tree', cost: 16, icon: '♣' },
  patio: { name: 'Patio table', cost: 22, icon: '☂' }, bench: { name: 'Garden bench', cost: 14, icon: '▰' },
};
export const BRANCH_COSTS = [120, 300];
export const EXPRESS_COST = 75;
export const STAFF: Record<StaffKind, { name: string; icon: string; cost: number; description: string }> = {
  barista: { name: 'Barista', icon: '♨', cost: 35, description: '+0.2 beans and cups / sec' },
  waiter: { name: 'Waiter', icon: '☕', cost: 30, description: '+1 bean per customer' },
  janitor: { name: 'Janitor', icon: '✧', cost: 25, description: '+1 bean per customer for every 2 plants or windows' },
};
export const EXPANSION_COSTS = [60, 140];
export const dimensions = (expansion: number) => ({ width: 12 + expansion * 2, height: 7 + expansion });
export const FLOOR_COSTS = { basement: 80, roof: 100 };
export const freshTycoon = (): Tycoon => ({ expansion: 0, items: [], staff: { barista: 0, waiter: 0, janitor: 0 }, branches: [], express: false, garden: [] });
export const itemCells = (item: PlacedItem) => item.kind === 'sofa'
  ? [{ x: item.x, y: item.y }, { x: item.x + (item.rotated ? 0 : 1), y: item.y + (item.rotated ? 1 : 0) }]
  : [{ x: item.x, y: item.y }];

export function canPlace(state: CafeLayout, item: PlacedItem): boolean {
  const { width, height } = dimensions(state.expansion);
  const occupied = new Set(state.items.filter(existing => (existing.floor || 'ground') === (item.floor || 'ground')).flatMap(existing => itemCells(existing).map(cell => `${cell.x},${cell.y}`)));
  return itemCells(item).every(cell => cell.x >= 0 && cell.x < width && cell.y >= 0 && cell.y < height &&
    (item.kind === 'window' ? cell.y === 0 : cell.y > 0) && !occupied.has(`${cell.x},${cell.y}`));
}

// Old saves have no tycoon data; malformed additions are ignored rather than losing the story.
export function loadTycoon(data: unknown): Tycoon {
  const result = freshTycoon();
  if (!data || typeof data !== 'object') return result;
  const saved = data as Partial<Tycoon>;
  if (Number.isInteger(saved.expansion) && saved.expansion! >= 0 && saved.expansion! <= EXPANSION_COSTS.length) result.expansion = saved.expansion!;
  result.basement = saved.basement === true;
  result.roof = saved.roof === true;
  if (saved.staff && typeof saved.staff === 'object') {
    (Object.keys(STAFF) as StaffKind[]).forEach(kind => {
      const count = saved.staff![kind];
      if (Number.isSafeInteger(count) && count >= 0 && count <= 100) result.staff[kind] = count;
    });
  }
  if (Array.isArray(saved.items)) saved.items.slice(0, 100).forEach(item => {
    if (item && (item.floor === undefined || item.floor === 'ground' || (item.floor === 'basement' && result.basement) || (item.floor === 'roof' && result.roof)) && Object.prototype.hasOwnProperty.call(ITEMS, item.kind) && Number.isInteger(item.x) && Number.isInteger(item.y) &&
      typeof item.rotated === 'boolean' && canPlace(result, item)) result.items.push(item);
  });
  if (Array.isArray(saved.branches)) saved.branches.slice(0, BRANCH_COSTS.length).forEach(branch => {
    const layout: CafeLayout = { expansion: Number.isInteger(branch?.expansion) && branch.expansion >= 0 && branch.expansion <= EXPANSION_COSTS.length ? branch.expansion : 0, items: [], basement: branch?.basement === true, roof: branch?.roof === true };
    if (Array.isArray(branch?.items)) branch.items.slice(0, 100).forEach((item: PlacedItem) => {
      if (item && (item.floor === undefined || item.floor === 'ground' || (item.floor === 'basement' && layout.basement) || (item.floor === 'roof' && layout.roof)) && Object.prototype.hasOwnProperty.call(ITEMS, item.kind) && Number.isInteger(item.x) && Number.isInteger(item.y) && typeof item.rotated === 'boolean' && canPlace(layout, item)) layout.items.push(item);
    });
    result.branches.push(layout);
  });
  result.express = saved.express === true;
  if (Array.isArray(saved.garden)) saved.garden.slice(0, 18).forEach(item => {
    if (item && Object.prototype.hasOwnProperty.call(GARDEN_ITEMS, item.kind) && Number.isInteger(item.x) && item.x >= 0 && item.x < 6 && Number.isInteger(item.y) && item.y >= 0 && item.y < 3 && !result.garden.some(existing => existing.x === item.x && existing.y === item.y)) result.garden.push(item);
  });
  return result;
}

const allItems = (state: Tycoon) => [...state.items, ...state.branches.flatMap(branch => branch.items)];
export const tycoonRate = (state: Tycoon) => state.staff.barista * 0.2 + state.branches.length * 0.2 + allItems(state).filter(item => item.kind === 'vending').length * 0.1;
export const saleValue = (state: Tycoon) => 1 + allItems(state).filter(item => item.kind === 'table').length + state.staff.waiter +
  state.staff.janitor * Math.floor(allItems(state).filter(item => item.kind === 'plant' || item.kind === 'window').length / 2);