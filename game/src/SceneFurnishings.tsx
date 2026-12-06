import React from 'react';
import { dimensions, itemCells, ITEMS, PlacedItem, Tycoon } from './tycoon';
import './WindowWeather.css';

// Positions are independent of expansion, so previously placed objects never move.
const TILE_WIDTH = 58;
const TILE_HEIGHT = 40;
const tilePosition = (x: number, y: number) => ({ x: 32 + x * TILE_WIDTH, y: y === 0 ? 25 : 250 + (y - 1) * TILE_HEIGHT });
const FIXTURES = [
  { x: 580, y: 420, width: 143, height: 72 },
];

export function isFixedFixture(x: number, y: number): boolean {
  if (y === 0) return false;
  const position = tilePosition(x, y);
  return FIXTURES.some(rect => position.x + TILE_WIDTH - 4 > rect.x && position.x + 4 < rect.x + rect.width &&
    position.y + TILE_HEIGHT - 4 > rect.y && position.y + 4 < rect.y + rect.height);
}

type Weather = 'sunny' | 'cloudy' | 'rainy';

function Furniture({ item, weather, isNight }: { item: PlacedItem; weather: Weather; isNight: boolean }) {
  const position = tilePosition(item.x, item.y);
  const wide = item.kind === 'sofa' && !item.rotated;
  const tall = item.kind === 'sofa' && item.rotated;
  return <g transform={`translate(${position.x} ${position.y})`} pointerEvents="none" data-furniture={item.kind}>
    {item.kind === 'window' && <g data-weather={weather} data-time={isNight ? 'night' : 'day'}>
      <rect x="5" y="2" width="48" height="58" fill="#694b3b"/>
      <svg x="9" y="6" width="40" height="50" viewBox="0 0 40 50" overflow="hidden" className="window-weather-view">
        <rect width="40" height="50" fill={isNight ? (weather === 'rainy' ? '#344a60' : '#455b78') : weather === 'sunny' ? '#a9dbd5' : weather === 'cloudy' ? '#b9c9c6' : '#8faeb5'}/>
        {isNight ? <g className="window-night-sky" fill="#fbe6ac">
          {weather !== 'rainy' && <path className="window-moon" d="M27 3a6 6 0 1 0 7 9 5 5 0 0 1-7-9z"/>}
          {weather === 'sunny' && <path className="window-stars" d="M5 5h2v2H5z M16 11h2v2h-2z M36 17h2v2h-2z M10 19h2v2h-2z"/>}
        </g> : weather === 'sunny' && <g className="window-sun" fill="#ffe29a"><circle cx="30" cy="10" r="5"/><path d="M29 2h2v2h-2z M29 16h2v2h-2z M22 9h2v2h-2z M36 9h2v2h-2z"/></g>}
        {weather !== 'sunny' && <g className="window-clouds" fill={isNight ? '#8293a2' : weather === 'rainy' ? '#d0dada' : '#eef0e4'}>
          <path d="M1 12h3V9h4V7h7v2h4v3h3v4H1z M23 19h3v-3h4v-2h6v2h4v7H23z"/>
        </g>}
        <path className="window-city" d="M0 36h5V25h7v11h5V30h6v6h3V22h7v14h7v14H0z" fill={isNight ? '#394c5b' : '#7ea68d'}/>
        {isNight && <path className="window-city-lights" d="M7 29h2v2H7z M18 33h2v2h-2z M28 26h2v2h-2z M30 32h2v2h-2z" fill="#f3d795"/>}
        {weather === 'rainy' && <path className="window-rain" d="M9-24l-3 6 M19-24l-3 6 M29-24l-3 6 M39-24l-3 6 M4-12l-3 6 M14-12l-3 6 M24-12l-3 6 M34-12l-3 6 M9 0L6 6 M19 0l-3 6 M29 0l-3 6 M39 0l-3 6 M4 12l-3 6 M14 12l-3 6 M24 12l-3 6 M34 12l-3 6 M9 24l-3 6 M19 24l-3 6 M29 24l-3 6 M39 24l-3 6 M4 36l-3 6 M14 36l-3 6 M24 36l-3 6 M34 36l-3 6 M9 48l-3 6 M19 48l-3 6 M29 48l-3 6 M39 48l-3 6" fill="none" stroke="#d9f1f1" strokeWidth="1.5"/>}
      </svg>
      <path d="M27 6h4v50h-4z M9 29h40v4H9z" fill="#795b46"/><path d="M3 58h52v5H3z" fill="#a77b57"/>
    </g>}
    {item.kind === 'table' && <g><rect x="7" y="12" width="44" height="26" fill="#76503a"/><rect x="5" y="6" width="48" height="25" fill="#a56f4c"/><rect x="9" y="8" width="40" height="19" fill="#e6ba89"/><path d="M12 11h34v2H12z" fill="#f7d8ac"/><path d="M26 14h10v8H26z" fill="#fff0cb"/><path d="M28 15h6v3h-6z" fill="#9d694a"/><path className="furniture-steam" d="M29 12v-3h2V6h2v3h-2v3z" fill="#fff4da"/></g>}
    {item.kind === 'plant' && <g><path d="M19 22h20l-3 15H22z" fill="#a85e42"/><path d="M21 22h16v4H21z" fill="#e29b6b"/><g className="furniture-leaves"><path d="M27 23V5h4v18z M27 16h-7V9h5v4h2z M31 12h5V6h5v8H31z" fill="#567f56"/><path d="M25 5h8v8h-8z M18 7h6v5h-6z M37 4h6v5h-6z" fill="#9abe7f"/></g></g>}
    {item.kind === 'vending' && <g><rect x="10" y="3" width="38" height="35" fill="#4d695c"/><rect x="13" y="1" width="32" height="32" fill="#88a893"/><rect x="16" y="4" width="23" height="17" fill="#d5e0bb"/><path d="M19 7h5v9h-5z M27 7h5v9h-5z M35 7h3v9h-3z" fill="#c68c62"/><rect x="18" y="25" width="18" height="5" fill="#536e5d"/><rect className="furniture-light" x="40" y="8" width="3" height="5" fill="#f2cb78"/></g>}
    {item.kind === 'sofa' && <g><rect x="3" y="7" width={wide ? 110 : 52} height={tall ? 70 : 30} fill="#794d3d"/><rect x="6" y="3" width={wide ? 104 : 46} height={tall ? 66 : 27} fill="#c98d6a"/><rect x="10" y="8" width={wide ? 96 : 38} height={tall ? 54 : 17} fill="#efd0a3"/><path d={tall ? 'M10 35h38v3H10z' : `M${wide ? 56 : 27} 8h3v17h-3z`} fill="#c98d6a"/></g>}
    {item.kind === 'toilet' && <g><rect x="12" y="3" width="34" height="12" fill="#8aa398"/><rect x="15" y="5" width="28" height="8" fill="#e6ece0"/><path d="M15 15h28v12h-4v8H19v-8h-4z" fill="#e6ece0"/><ellipse cx="29" cy="21" rx="9" ry="5" fill="#9cc2bb"/></g>}
    {item.kind === 'study' && <g><rect x="5" y="7" width="48" height="27" fill="#82583e"/><rect x="8" y="9" width="42" height="17" fill="#d5a77a"/><path d="M16 13h12v10H16z M30 13h12v10H30z" fill="#f7e7c2"/><path d="M28 13h2v10h-2z" fill="#8d654a"/></g>}
    {item.kind === 'bookshelf' && <g><rect x="7" y="2" width="44" height="35" fill="#79533d"/><rect x="11" y="5" width="36" height="28" fill="#c4976c"/><path d="M14 7h5v11h-5z M20 6h6v12h-6z M27 8h5v10h-5z M34 6h6v12h-6z M14 22h7v10h-7z M23 21h5v11h-5z M30 23h7v9h-7z" fill="#769679"/><path d="M10 18h38v3H10z" fill="#79533d"/></g>}
    {item.kind === 'beanbag' && <g><path d="M11 27h3V15h4V9h22v6h4v12h3v7H11z" fill="#ad6b5c"/><path d="M15 24h3V16h4v-4h14v4h4v8h3v6H15z" fill="#e2a38b"/><path d="M21 19h12v2H21z" fill="#f3c5a5"/></g>}
    {item.kind === 'wall' && <g><rect x={item.rotated ? 24 : 0} y={item.rotated ? 0 : 13} width={item.rotated ? 10 : 58} height={item.rotated ? 40 : 14} fill="#624431"/><rect x={item.rotated ? 26 : 0} y={item.rotated ? 0 : 13} width={item.rotated ? 6 : 58} height={item.rotated ? 40 : 8} fill="#c79a6e"/></g>}
    {item.kind === 'door' && <g><rect x={item.rotated ? 23 : 0} y={item.rotated ? 0 : 12} width={item.rotated ? 12 : 58} height={item.rotated ? 40 : 16} fill="#754e38"/><rect x={item.rotated ? 25 : 16} y={item.rotated ? 10 : 14} width={item.rotated ? 8 : 26} height={item.rotated ? 20 : 12} fill="#e9c895"/><path d="M24 18h10v4H24z" fill="#f7e6bd"/></g>}
    {item.kind === 'stairs' && <g><rect x="5" y="3" width="48" height="34" fill="#654c3e"/><path d="M9 5h40v5H9z M9 12h40v5H9z M9 19h40v5H9z M9 26h40v5H9z" fill="#deb98a"/><path d="M9 10h40v2H9z M9 17h40v2H9z M9 24h40v2H9z" fill="#ac7b56"/></g>}
  </g>;
}

export function PlacedFurnishings({ state, weather, isNight }: { state: Tycoon; weather: Weather; isNight: boolean }) {
  return <g aria-label="Placed café furnishings">{state.items.map((item, index) => <Furniture key={`${item.x}-${item.y}-${index}`} item={item} weather={weather} isNight={isNight}/>)}</g>;
}

export function BuildTiles({ state, onTile, ground = true }: { state: Tycoon; onTile: (x: number, y: number) => void; ground?: boolean }) {
  const { width, height } = dimensions(state.expansion);
  return <g className="build-tiles" aria-label="Build in the café">{Array.from({ length: width * height }, (_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);
    const position = tilePosition(x, y);
    const item = state.items.find(existing => itemCells(existing).some(cell => cell.x === x && cell.y === y));
    const fixed = ground && !item && isFixedFixture(x, y);
    const label = `${y === 0 ? 'Wall' : 'Floor'} row ${y + 1} column ${x + 1}${item ? `, ${ITEMS[item.kind].name}` : fixed ? ', existing shop fixture' : ', empty'}`;
    return <g key={`${x}-${y}`} role="button" tabIndex={0} aria-label={label} className={`build-tile${fixed ? ' fixed-tile' : ''}`} onClick={() => onTile(x, y)} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onTile(x, y); }
    }}><title>{label}</title><rect x={position.x} y={position.y} width={TILE_WIDTH} height={y === 0 ? 63 : TILE_HEIGHT}/></g>;
  })}</g>;
}