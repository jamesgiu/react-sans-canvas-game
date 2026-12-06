import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Neighborhood from './Neighborhood';

const props = {
  waiting: 2, outside: 2, cafes: 2, express: false,
  garden: [{ kind: 'bench' as const, x: 0, y: 0 }, { kind: 'patio' as const, x: 1, y: 0 }],
  building: false, selected: 'flower' as const, onTile: jest.fn(), isNight: false, weather: 'sunny' as const,
  queueVisitors: [{ id: 1, name: 'Mochi' }, { id: 2, name: 'Pip' }],
  gardenVisitors: [{ id: 3, name: 'Clover' }, { id: 4, name: 'Olive' }],
  tick: 0, onCat: jest.fn(),
};

test('shows actual outdoor cats, conversations and supports talking by keyboard', () => {
  const { rerender } = render(<Neighborhood {...props}/>);
  expect(screen.getByText('Coffee smells wonderful!')).toBeInTheDocument();
  expect(screen.getByText('This garden is so')).toBeInTheDocument();
  expect(screen.getByText('peaceful.')).toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole('button', { name: /talk to clover in the garden/i }), { key: 'Enter' });
  expect(props.onCat).toHaveBeenCalledWith('Clover');
  rerender(<Neighborhood {...props} tick={12}/>);
  expect(screen.getByText('I can hardly wait!')).toBeInTheDocument();
  expect(screen.getByText('Let’s stay a little')).toBeInTheDocument();
  expect(screen.getByText('longer.')).toBeInTheDocument();
  rerender(<Neighborhood {...props} queueVisitors={[]} gardenVisitors={[]} waiting={0} outside={0}/>);
  expect(screen.queryByRole('button', { name: /talk to/i })).not.toBeInTheDocument();
});

test('garden tiles remain keyboard accessible while building', () => {
  render(<Neighborhood {...props} building/>);
  expect(screen.queryByRole('button', { name: /talk to/i })).not.toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole('button', { name: /garden tile 1, 1/i }), { key: ' ' });
  expect(props.onTile).toHaveBeenCalledWith(0, 0);
});