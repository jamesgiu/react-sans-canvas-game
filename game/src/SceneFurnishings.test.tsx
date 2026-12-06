import React from 'react';
import { render } from '@testing-library/react';
import { PlacedFurnishings } from './SceneFurnishings';
import { freshTycoon, PlacedItem } from './tycoon';

const items: PlacedItem[] = [
  { kind: 'window', x: 0, y: 0, rotated: false },
  { kind: 'window', x: 1, y: 0, rotated: false },
  { kind: 'table', x: 2, y: 1, rotated: false },
];
const state = { ...freshTycoon(), items };

describe('placed windows', () => {
  test.each(['sunny', 'cloudy', 'rainy'] as const)('renders %s weather during day and night', weather => {
    const { container, rerender } = render(<svg><PlacedFurnishings state={state} weather={weather} isNight={false}/></svg>);

    for (const isNight of [false, true]) {
      rerender(<svg><PlacedFurnishings state={state} weather={weather} isNight={isNight}/></svg>);
      const windows = container.querySelectorAll('[data-furniture="window"] > [data-weather]');
      expect(windows).toHaveLength(2);
      windows.forEach(window => {
        expect(window).toHaveAttribute('data-weather', weather);
        expect(window).toHaveAttribute('data-time', isNight ? 'night' : 'day');
        expect(window.querySelector('.window-city')).toBeInTheDocument();
        expect(Boolean(window.querySelector('.window-sun'))).toBe(!isNight && weather === 'sunny');
        expect(Boolean(window.querySelector('.window-clouds'))).toBe(weather !== 'sunny');
        expect(Boolean(window.querySelector('.window-rain'))).toBe(weather === 'rainy');
        expect(Boolean(window.querySelector('.window-moon'))).toBe(isNight && weather !== 'rainy');
        expect(Boolean(window.querySelector('.window-stars'))).toBe(isNight && weather === 'sunny');
        expect(Boolean(window.querySelector('.window-city-lights'))).toBe(isNight);
        expect(window.querySelector('.window-weather-view')).toHaveAttribute('overflow', 'hidden');
      });
    }
  });

  test('updates every window without changing other furniture', () => {
    const { container, rerender } = render(<svg><PlacedFurnishings state={state} weather="sunny" isNight={false}/></svg>);
    const windows = Array.from(container.querySelectorAll('[data-furniture="window"] > [data-weather]'));
    const table = container.querySelector('[data-furniture="table"]')!;
    const tableBefore = table.outerHTML;
    const daytimeSky = windows[0].querySelector('.window-weather-view > rect')!.getAttribute('fill');

    rerender(<svg><PlacedFurnishings state={state} weather="rainy" isNight/></svg>);
    const updatedWindows = Array.from(container.querySelectorAll('[data-furniture="window"] > [data-weather]'));
    expect(updatedWindows).toEqual(windows);
    updatedWindows.forEach(window => {
      expect(window).toHaveAttribute('data-weather', 'rainy');
      expect(window).toHaveAttribute('data-time', 'night');
      expect(window.querySelector('.window-rain')).toBeInTheDocument();
      expect(window.querySelector('.window-sun')).not.toBeInTheDocument();
      expect(window.querySelector('.window-weather-view > rect')).not.toHaveAttribute('fill', daytimeSky);
      expect(window.querySelector('clipPath')).not.toBeInTheDocument();
    });
    expect(container.querySelector('[data-furniture="table"]')).toBe(table);
    expect(table.outerHTML).toBe(tableBefore);

    rerender(<svg><PlacedFurnishings state={state} weather="cloudy" isNight={false}/></svg>);
    updatedWindows.forEach(window => {
      expect(window).toHaveAttribute('data-weather', 'cloudy');
      expect(window).toHaveAttribute('data-time', 'day');
      expect(window.querySelector('.window-clouds')).toBeInTheDocument();
      expect(window.querySelector('.window-rain')).not.toBeInTheDocument();
    });
  });
});