import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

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
