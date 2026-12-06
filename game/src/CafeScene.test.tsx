import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import CafeScene from './CafeScene';
import { freshTycoon } from './tycoon';
import { Customer } from './useCustomers';

const tycoon = { ...freshTycoon(), items: [{ kind: 'window' as const, x: 0, y: 0, rotated: false }] };
const cat: Customer = { id: 1, name: 'Mochi', x: 200, y: 300, phase: 'arriving', direction: 'left', moving: true };
const props = { onCat: jest.fn(), onBrew: jest.fn(), onUpgrade: jest.fn(), onJournal: jest.fn(), levels: [0, 0, 0], brewCount: 0, saleCount: 0, customers: [cat], tycoon, building: false, onBuildTile: jest.fn(), isNight: false, weather: 'sunny' as const, floor: 'ground' as const, cafeIndex: 0 };

test('cat poses track direction, movement and actions', () => {
  const { container, rerender } = render(<CafeScene {...props}/>);
  const sprite = () => container.querySelector('[data-cat-action]');
  expect(sprite()).toHaveAttribute('data-cat-direction', 'left');
  expect(sprite()).toHaveAttribute('data-cat-action', 'walk');
  rerender(<CafeScene {...props} customers={[{ ...cat, moving: false, phase: 'ordering' }]}/>);
  expect(sprite()).toHaveAttribute('data-cat-action', 'order');
  expect(sprite()).toHaveAttribute('data-cat-direction', 'threequarter');
  rerender(<CafeScene {...props} customers={[{ ...cat, moving: false, phase: 'seated', direction: 'back' }]}/>);
  expect(sprite()).toHaveAttribute('data-cat-action', 'sip');
  expect(sprite()).toHaveAttribute('data-cat-direction', 'back');
  fireEvent.keyDown(screen.getByRole('button', { name: /talk to mochi/i }), { key: 'Enter' });
  expect(props.onCat).toHaveBeenCalledWith('Mochi');
});

test('Beep returns to idle after brewing and weather updates placed windows', () => {
  jest.useFakeTimers();
  const { container, rerender, unmount } = render(<CafeScene {...props}/>);
  expect(container.querySelector('[data-beep-action]')).toHaveAttribute('data-beep-action', 'idle');
  rerender(<CafeScene {...props} brewCount={1} weather="rainy" isNight/>);
  expect(container.querySelector('[data-beep-action]')).toHaveAttribute('data-beep-action', 'brew');
  expect(container.querySelector('[data-furniture="window"] [data-weather]')).toHaveAttribute('data-weather', 'rainy');
  expect(container.querySelector('[data-furniture="window"] [data-time]')).toHaveAttribute('data-time', 'night');
  act(() => { jest.advanceTimersByTime(1400); });
  expect(container.querySelector('[data-beep-action]')).toHaveAttribute('data-beep-action', 'idle');
  unmount();
  jest.useRealTimers();
});