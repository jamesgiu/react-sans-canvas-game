import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { worldAt } from './world';

beforeEach(() => {
  localStorage.clear();
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-01-01T00:00:00Z'));
});
afterEach(() => jest.useRealTimers());

test('brews coffee, buys upgrades, and earns idle cups', () => {
  render(<App />);
  expect(document.querySelector('canvas')).not.toBeInTheDocument();
  const brew = screen.getByRole('button', { name: /brew a cup/i });
  const upgrade = screen.getByRole('button', { name: /buy drip machine for 10 beans/i });
  expect(upgrade).toBeDisabled();
  for (let i = 0; i < 10; i++) fireEvent.click(brew);
  expect(upgrade).toBeEnabled();
  fireEvent.click(upgrade);
  expect(screen.getByText('0.2 CUPS / SEC FROM UPGRADES')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /buy drip machine for 16 beans/i })).toBeDisabled();
  act(() => { jest.advanceTimersByTime(5000); });
  const controls = screen.getByRole('complementary', { name: /coffee shop controls/i });
  expect(within(controls).getByText('11')).toBeInTheDocument();
});

test('cat chats return to the story, and memories unlock in order', () => {
  render(<App />);
  act(() => { jest.advanceTimersByTime(6000); });
  const cat = screen.getAllByRole('button', { name: /talk to/i })[0];
  fireEvent.click(cat);
  fireEvent.click(screen.getByRole('button', { name: /return to the story/i }));
  expect(screen.getByText(/morning, beep/i)).toBeInTheDocument();
  const next = screen.getByRole('button', { name: /continue the story/i });
  fireEvent.click(next);
  fireEvent.click(next);
  expect(next).toBeDisabled();
  const brew = screen.getByRole('button', { name: /brew a cup/i });
  for (let i = 0; i < 100; i++) fireEvent.click(brew);
  // Advance through all chapters to the final reveal.
  for (let i = 0; i < 10; i++) {
    fireEvent.click(next);
    const skip = screen.queryByRole('button', { name: /skip memory/i });
    if (skip) fireEvent.click(skip);
  }
  expect(screen.getByText(/uploaded their consciousness/i)).toBeInTheDocument();
  fireEvent.click(next);
  expect(screen.getByText(/I was them, all along/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /memory journal$/i }));
  expect(screen.getByRole('dialog', { name: /memory journal/i })).toHaveTextContent('The last little memory');
});

test('restores a save and awards capped offline earnings', () => {
  localStorage.setItem('little-last-coffee-save-v1', JSON.stringify({ beans: 3, cups: 10, levels: [1, 0, 0], chapter: 0, line: 0, savedAt: Date.now() - 10 * 60 * 60 * 1000 }));
  render(<App />);
  const controls = screen.getByRole('complementary', { name: /coffee shop controls/i });
  expect(within(controls).getByText('5,763')).toBeInTheDocument();
  expect(within(controls).getByText('5,770')).toBeInTheDocument();
});

test('café objects brew, buy upgrades, and open the journal with mouse and keyboard', () => {
  render(<App />);
  const machine = screen.getByRole('button', { name: /make coffee at the machine/i });
  const beep = screen.getByRole('button', { name: /ask beep to make coffee/i });
  const drip = screen.getByRole('button', { name: /buy drip machine upgrade/i });
  fireEvent.click(drip);
  expect(screen.getByText(/drip machine needs 10 beans/i)).toBeInTheDocument();
  fireEvent.keyDown(machine, { key: 'Enter' });
  fireEvent.keyDown(beep, { key: ' ' });
  for (let i = 0; i < 8; i++) fireEvent.click(machine);
  fireEvent.click(drip);
  expect(screen.getByText(/drip machine upgraded/i)).toBeInTheDocument();
  expect(screen.getByText('0.2 CUPS / SEC FROM UPGRADES')).toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole('button', { name: /open memory journal from the bookshelf/i }), { key: 'Enter' });
  expect(screen.getByRole('dialog', { name: /memory journal/i })).toBeInTheDocument();
  expect(document.querySelector('canvas')).not.toBeInTheDocument();
});

test('customers arrive, queue, and buy without clicking', () => {
  render(<App />);
  expect(screen.queryAllByRole('button', { name: /talk to/i })).toHaveLength(0);
  act(() => { jest.advanceTimersByTime(20000); });
  expect(screen.getAllByRole('button', { name: /talk to/i }).length).toBeGreaterThan(0);
  const saved = JSON.parse(localStorage.getItem('little-last-coffee-save-v1')!);
  expect(saved.customerSales).toBeGreaterThan(0);
  expect(saved.beans).toBe(saved.customerSales);
  expect(saved.cups).toBe(saved.customerSales);
});

test('memory cutscenes can be skipped and replayed from the journal', () => {
  localStorage.setItem('little-last-coffee-save-v1', JSON.stringify({ beans: 0, cups: 5, levels: [0, 0, 0], chapter: 0, line: 2, savedAt: Date.now() }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /continue the story/i }));
  expect(screen.getByRole('dialog', { name: /a familiar melody/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /skip memory/i }));
  fireEvent.click(screen.getByRole('button', { name: /memory journal$/i }));
  fireEvent.click(screen.getByRole('button', { name: /replay memory/i }));
  expect(screen.getByRole('dialog', { name: /a familiar melody/i })).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog', { name: /a familiar melody/i })).not.toBeInTheDocument();
});

test('designs and expands the café, hires staff, and restores the floor plan', () => {
  localStorage.setItem('little-last-coffee-save-v1', JSON.stringify({ beans: 500, cups: 0, levels: [0, 0, 0], chapter: 0, line: 0, savedAt: Date.now() }));
  const { unmount } = render(<App />);
  expect(screen.queryByRole('button', { name: /floor row 2 column 1/i })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /build & decorate/i }));
  expect(screen.getByRole('button', { name: /floor row 2 column 2, empty/i })).toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole('button', { name: /floor row 5 column 4, empty/i }), { key: 'Enter' });
  expect(document.querySelector('[data-furniture="table"]')).toBeInTheDocument();
  expect(screen.getByText('2 beans')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /floor row 5 column 4, table/i }));
  expect(screen.getByRole('status')).toHaveTextContent('Choose empty floor tiles');
  fireEvent.click(screen.getByRole('button', { name: /sofa.*25/i }));
  fireEvent.click(screen.getByRole('button', { name: /rotate/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 4 column 5, empty/i }));
  expect(screen.getByRole('button', { name: /floor row 5 column 5, sofa/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /window.*12/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 5 column 6, empty/i }));
  expect(screen.getByRole('status')).toHaveTextContent('back-wall');
  fireEvent.click(screen.getByRole('button', { name: /wall row 1 column 1, empty/i }));
  fireEvent.click(screen.getByRole('button', { name: /hire waiter/i }));
  fireEvent.click(screen.getByRole('button', { name: /hire barista/i }));
  fireEvent.click(screen.getByRole('button', { name: /expand · 60/i }));
  expect(screen.getByText('3 beans')).toBeInTheDocument();
  expect(screen.getByText('14 × 8 TILES')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /done building/i }));
  expect(document.querySelector('[data-furniture="sofa"]')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /floor row 5 column 5/i })).not.toBeInTheDocument();
  unmount();
  render(<App />);
  expect(document.querySelector('[data-furniture="sofa"]')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /build & decorate/i }));
  expect(screen.getByRole('button', { name: /floor row 5 column 5, sofa/i })).toBeInTheDocument();
  expect(screen.getByText('14 × 8 TILES')).toBeInTheDocument();
  expect(screen.getByText('3 beans')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /remove item/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 5 column 5, sofa/i }));
  expect(screen.getByRole('button', { name: /floor row 4 column 5, empty/i })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Half its cost was refunded');
});

test('tycoon bonuses apply to offline sales and passive earnings', () => {
  localStorage.setItem('little-last-coffee-save-v1', JSON.stringify({ beans: 0, cups: 0, levels: [0, 0, 0], chapter: 0, line: 0, savedAt: Date.now() - 10000, tycoon: {
    expansion: 0, items: [{ kind: 'table', x: 0, y: 1, rotated: false }, { kind: 'vending', x: 1, y: 1, rotated: false }], staff: { barista: 1, waiter: 1, janitor: 0 },
  } }));
  render(<App />);
  const saved = JSON.parse(localStorage.getItem('little-last-coffee-save-v1')!);
  expect(saved.beans).toBeCloseTo(9); // Two 3-bean sales, plus 10 seconds at 0.3/sec.
  expect(saved.cups).toBeCloseTo(5);
  expect(saved.customerSales).toBe(2);
});

test('builds a garden, express hatch, and independent second café that persist', () => {
  localStorage.setItem('little-last-coffee-save-v1', JSON.stringify({ beans: 500, cups: 0, levels: [0, 0, 0], chapter: 0, line: 0, savedAt: Date.now() }));
  const { unmount } = render(<App />);
  expect(document.querySelector('[data-furniture]')).not.toBeInTheDocument();
  expect(screen.queryAllByRole('button', { name: /talk to/i })).toHaveLength(0);
  fireEvent.click(screen.getByRole('button', { name: /neighborhood & garden/i }));
  fireEvent.click(screen.getByRole('button', { name: /open another café/i }));
  fireEvent.click(screen.getByRole('button', { name: /open express hatch/i }));
  fireEvent.click(screen.getByRole('button', { name: /decorate garden/i }));
  fireEvent.click(screen.getByRole('button', { name: /patio table · 22/i }));
  fireEvent.click(screen.getByRole('button', { name: /garden tile 1, 1, empty/i }));
  expect(screen.getByRole('status')).toHaveTextContent('Patio table placed');
  fireEvent.click(screen.getByRole('button', { name: /^☕ café$/i }));
  fireEvent.click(screen.getByRole('button', { name: /café 2/i }));
  fireEvent.click(screen.getByRole('button', { name: /build & decorate/i }));
  fireEvent.click(screen.getByRole('button', { name: /beanbag.*12/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 2 column 1, empty/i }));
  expect(document.querySelector('[data-furniture="beanbag"]')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /original café/i }));
  expect(document.querySelector('[data-furniture="beanbag"]')).not.toBeInTheDocument();
  unmount();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /café 2/i }));
  expect(document.querySelector('[data-furniture="beanbag"]')).toBeInTheDocument();
  const saved = JSON.parse(localStorage.getItem('little-last-coffee-save-v1')!);
  expect(saved.tycoon.express).toBe(true);
  expect(saved.tycoon.garden).toEqual([{ kind: 'patio', x: 0, y: 0 }]);
  expect(saved.tycoon.branches[0].items[0].kind).toBe('beanbag');
});

test('day and weather cycles change independently over time', () => {
  expect(worldAt(0)).toEqual({ isNight: false, weather: 'sunny' });
  expect(worldAt(90000)).toEqual({ isNight: false, weather: 'cloudy' });
  expect(worldAt(120000)).toEqual({ isNight: true, weather: 'cloudy' });
  expect(worldAt(180000)).toEqual({ isNight: true, weather: 'rainy' });
  expect(worldAt(240000)).toEqual({ isNight: false, weather: 'rainy' });
});

test('builds and restores separate floors with walls, doors and paired stairs', () => {
  localStorage.setItem('little-last-coffee-save-v1', JSON.stringify({ beans: 500, cups: 0, levels: [0, 0, 0], chapter: 0, line: 0, savedAt: Date.now() }));
  const { unmount } = render(<App/>);
  fireEvent.click(screen.getByRole('button', { name: /build & decorate/i }));
  fireEvent.click(screen.getByRole('button', { name: /wall blocks movement/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 2 column 1, empty/i }));
  fireEvent.click(screen.getByRole('button', { name: /door a walkable/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 3 column 1, empty/i }));
  fireEvent.click(screen.getByRole('button', { name: /staircase match/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 2 column 2, empty/i }));
  fireEvent.click(screen.getByRole('button', { name: /unlock basement/i }));
  fireEvent.click(screen.getByRole('button', { name: /floor row 2 column 2, empty/i }));
  expect(document.querySelectorAll('[data-furniture="stairs"]')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: /unlock rooftop/i }));
  expect(screen.getByRole('button', { name: /ground floor/i })).toBeInTheDocument();
  unmount();
  render(<App/>);
  const saved = JSON.parse(localStorage.getItem('little-last-coffee-save-v1')!);
  expect(saved.tycoon.basement).toBe(true);
  expect(saved.tycoon.roof).toBe(true);
  expect(saved.tycoon.items.map((item: { kind: string; floor: string }) => [item.kind, item.floor])).toEqual([['wall', 'ground'], ['door', 'ground'], ['stairs', 'ground'], ['stairs', 'basement']]);
});
