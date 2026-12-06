import React from 'react';
import './Neighborhood.css';
import { GardenItem, GardenKind } from './tycoon';
import { OutdoorCustomer } from './useCustomers';
import AnimatedCat from './AnimatedCat';

type NeighborhoodProps = {
  waiting: number;
  cafes: number;
  express: boolean;
  garden: GardenItem[];
  building: boolean;
  selected: GardenKind;
  onTile: (x: number, y: number) => void;
  isNight: boolean;
  weather: 'sunny' | 'rainy' | 'cloudy';
  outside: number;
  queueVisitors: OutdoorCustomer[];
  gardenVisitors: OutdoorCustomer[];
  tick: number;
  onCat: (name: string) => void;
};

const TILE_WIDTH = 90;
const TILE_HEIGHT = 53;
const GARDEN_X = 380;
const GARDEN_Y = 420;

function Cat({ x, y, visitor, lounging = false, onCat, building }: { x: number; y: number; visitor: OutdoorCustomer; lounging?: boolean; onCat: (name: string) => void; building: boolean }) {
  return <g className="outdoor-position" style={{ transform: `translate(${x}px, ${y}px)` }}>
    <g className="outdoor-interactive" role={building ? undefined : 'button'} tabIndex={building ? undefined : 0} aria-label={building ? undefined : `Talk to ${visitor.name} ${lounging ? 'in the garden' : 'in the queue'}`} onClick={() => { if (!building) onCat(visitor.name); }} onKeyDown={event => {
      if (!building && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onCat(visitor.name); }
    }}>
    <title>{visitor.name}</title>
    <g transform="scale(.75)"><AnimatedCat name={visitor.name} direction={lounging ? 'threequarter' : 'front'} action={lounging ? 'sip' : 'idle'}/></g>
    <rect x="-20" y="-17" width="40" height="42" fill="transparent"/>
    </g>
    {!building && <g className="outdoor-name" pointerEvents="none"><rect x="-28" y="-34" width="56" height="14" fill="#51483b"/><rect x="-26" y="-36" width="52" height="12" fill="#fff0cf"/><text y="-27" textAnchor="middle">{visitor.name}</text></g>}
  </g>;
}

const queueChats: [string, string][] = [
  ['Coffee smells wonderful!', 'I can hardly wait!'],
  ['A lovely day for a cup.', 'Even better with friends.'],
  ['What will you order?', 'Something warm, please!'],
];
const gardenChats: [string, string][] = [
  ['This garden is so peaceful.', 'Let’s stay a little longer.'],
  ['The coffee tastes better outside.', 'And the company too!'],
  ['Listen to the leaves!', 'It feels just like home.'],
];

function Speech({ x, y, text }: { x: number; y: number; text: string }) {
  const lines: string[] = [];
  text.split(' ').forEach(word => {
    if (!lines.length || `${lines[lines.length - 1]} ${word}`.length > 24) lines.push(word);
    else lines[lines.length - 1] += ` ${word}`;
  });
  const bubbleX = Math.max(8, Math.min(780, x - 90));
  const bubbleY = Math.max(10, y - 79);
  return <g className="outdoor-speech" transform={`translate(${bubbleX} ${bubbleY})`} pointerEvents="none" aria-hidden="true"><rect width="180" height={lines.length > 1 ? 34 : 24} fill="#563d30"/><rect x="3" y="3" width="174" height={lines.length > 1 ? 28 : 18} fill="#fff0c9"/>{lines.map((line, i) => <text key={i} x="8" y={14 + i * 11}>{line}</text>)}</g>;
}

function Cafe({ x, y, express = false }: { x: number; y: number; express?: boolean }) {
  return <g transform={`translate(${x} ${y})`} aria-hidden="true">
    <path d="M8 41h288v193H8z" fill="#765649" />
    <path d="M14 37h276v189H14z" fill={express ? '#e9bc91' : '#f1d2a4'} />
    <path d="M4 35h296v15H4z M15 25h274v11H15z M29 16h246v10H29z" fill="#795444" />
    <path d="M25 29h254v6H25z M39 20h226v5H39z" fill="#c58463" />
    <path d="M31 57h250v52H31z" fill="#755043" />
    <path d="M37 63h238v40H37z" fill="#f7e7c4" />
    <text x="156" y="89" textAnchor="middle" className="neighborhood-shop-name">{express ? 'EXPRESS' : 'THE LAST DROP'}</text>
    <path d="M19 111h266v11H19z" fill="#765043" />
    <path d="M20 121h264l-10 34H30z" fill={express ? '#7e9f87' : '#d98870'} />
    <path d="M57 121h37l-4 34H51z M130 121h37v34h-37z M203 121h37l6 34h-39z" fill="#f5e1bc" />
    <path d="M30 154h244v7H30z" fill="#765043" />
    <path d="M30 165h94v52H30z M181 165h94v52h-94z" fill="#755043" />
    <path d="M35 170h84v42H35z M186 170h84v42h-84z" fill="#a9d1c5" />
    <path d="M35 195h84v17H35z M186 195h84v17h-84z" fill="#7ca791" />
    <path d="M74 170h5v42h-5z M225 170h5v42h-5z M35 187h84v4H35z M186 187h84v4h-84z" fill="#765043" />
    <path d="M130 160h45v66h-45z" fill="#765043" /><path d="M135 165h35v61h-35z" fill="#a87555" />
    <path d="M140 170h25v28h-25z" fill="#b9d8c6" /><path d="M140 203h25v18h-25z" fill="#c9946b" /><path d="M159 199h4v5h-4z" fill="#f7dda2" />
    <path d="M0 226h304v9H0z M7 235h290v6H7z" fill="#775745" />
    <path d="M38 207h15v5H38z M191 207h15v5h-15z" fill="#f7dfa8" />
  </g>;
}

function GardenDecoration({ kind }: { kind: GardenKind }) {
  if (kind === 'flower') return <g aria-hidden="true">
    <path d="M-19 15h38v5h-38z" fill="#5f855d" />
    <g className="garden-foliage">
    <path d="M-12 15V1h3v14z M0 15V-5h3v20z M12 15V2h3v13z" fill="#5d885c" />
    <path d="M-16 0h4v-4h4v4h4v4h-4v4h-4V4h-4z M-4-7h4v-4h4v4h4v4H4v4H0v-4h-4z M8 1h4v-4h4v4h4v4h-4v4h-4V5H8z" fill="#e99994" />
    <path d="M-12 0h4v4h-4z M0-7h4v4H0z M12 1h4v4h-4z" fill="#f9d785" />
    </g>
  </g>;
  if (kind === 'tree') return <g aria-hidden="true">
    <path d="M-6 18h12V-8H-6z" fill="#916547" /><path d="M-2 18h4V-8h-4z" fill="#b7875c" />
    <g className="garden-foliage">
    <path d="M-22-12h5v-10h8v-7H9v7h9v10h5V2h-7v6H-16V2h-6z" fill="#507d59" />
    <path d="M-17-16h6v-8H8v5h8v9h4v8h-8v5h-24v-5h-7v-9h2z" fill="#80ad70" />
    <path d="M-12-18h7v4h-7z M6-14h8v4H6z M-4-24h7v4h-7z" fill="#b1cd8d" />
    </g>
  </g>;
  if (kind === 'patio') return <g aria-hidden="true">
    <path d="M-35-15h70v37h-70z" fill="#bb8b68" /><path d="M-32-12h64v30h-64z" fill="#e2bc8e" />
    <path d="M-32-3h64v2h-64z M-32 8h64v2h-64z M-10-12v30h2v-30z M12-12v30h2v-30z" fill="#c99e77" />
    <path d="M-2-29h4v37h-4z" fill="#8b664f" /><path d="M-28-19h56l-7-10h-42z" fill="#c97768" /><path d="M-10-29h20l5 10h-30z" fill="#f5e1bc" />
    <path d="M-13 7h26v5h-26z M-2 12h4v7h-4z" fill="#775745" />
  </g>;
  return <g aria-hidden="true">
    <path d="M-30-10h60v6h-60z M-27-4h54v5h-54z M-30 3h60v7h-60z" fill="#805c46" />
    <path d="M-27-8h54v3h-54z M-27 4h54v3h-54z" fill="#d3a372" />
    <path d="M-25 10h5v9h-5z M20 10h5v9h-5z" fill="#70503e" />
  </g>;
}

function Neighborhood({ waiting, cafes, express, garden, building, selected, onTile, isNight, weather, outside, queueVisitors, gardenVisitors, tick, onCat }: NeighborhoodProps) {
  const waitingCount = Number.isFinite(waiting) ? Math.max(0, Math.floor(waiting)) : 0;
  const cafeCount = Number.isFinite(cafes) ? Math.max(0, Math.floor(cafes)) : 0;
  const visibleQueue = Math.min(waitingCount, 12);
  const tiles = Array.from({ length: 18 }, (_, index) => {
    const x = index % 6;
    const y = Math.floor(index / 6);
    return { x, y, item: garden.find(item => item.x === x && item.y === y) };
  });
  const queue = queueVisitors.slice(0, 12).map((visitor, i) => ({ visitor, x: 90 + (i % 3) * 85, y: 433 + Math.floor(i / 3) * 42 }));
  const seats = tiles.filter(({ item }) => item && (item.kind === 'patio' || item.kind === 'bench'));
  const seated = gardenVisitors.slice(0, Math.min(outside, seats.length)).map((visitor, i) => {
    const { x, y, item } = seats[i];
    return { visitor, x: GARDEN_X + x * TILE_WIDTH + TILE_WIDTH / 2 + (item?.kind === 'patio' ? 20 : 0), y: GARDEN_Y + y * TILE_HEIGHT + (item?.kind === 'patio' ? 29 : 17) };
  });
  const conversation = (people: typeof queue, lines: [string, string][]) => {
    if (people.length < 2 || building) return null;
    const turn = Math.floor(tick / 12);
    // Alternate two nearby speakers, then leave a short pause between exchanges.
    if (turn % 3 === 2) return null;
    const pairs = people.flatMap((first, i) => people.slice(i + 1).filter(second => Math.hypot(first.x - second.x, first.y - second.y) <= 150).map(second => [first, second]));
    if (!pairs.length) return null;
    const pair = pairs[Math.floor(turn / 3) % pairs.length];
    const speaker = pair[turn % 3];
    return <Speech x={speaker.x} y={speaker.y} text={lines[Math.floor(turn / 3) % lines.length][turn % 3]}/>;
  };

  return <section className="neighborhood" aria-label="Café neighborhood">
    <div className="neighborhood-header">
      <div><span className="neighborhood-eyebrow">A LITTLE WORLD OUTSIDE</span><h2>Our neighborhood</h2></div>
      <div className="neighborhood-status" aria-label={`${cafeCount} ${cafeCount === 1 ? 'café' : 'cafés'}, ${waitingCount} waiting, ${weather}, ${isNight ? 'night' : 'day'}`}>
        <span>{cafeCount} {cafeCount === 1 ? 'café' : 'cafés'}</span><span>{waitingCount} waiting</span><span>{isNight ? '☾' : '☀'} {weather}</span>
      </div>
    </div>
    <svg className="neighborhood-scene" viewBox="0 0 960 620" role="group" aria-label={`Neighborhood scene. ${waitingCount} cats waiting${waitingCount > 12 ? ', showing 12' : ''}. ${building ? `Garden building mode: choose a tile for ${selected}.` : 'Garden view.'}`}>
      <g>
        <rect width="960" height="620" fill={isNight ? '#455b70' : weather === 'sunny' ? '#bce2d7' : '#b5c8c4'} />
        <path d="M0 176h64v-44h41v-28h41v72h48v-53h46v-33h47v86h53v-58h42v58h50v-76h43v-24h42v100h50v-56h47v56h48v-82h52v82h44v-49h54v49h50v-70h48v70h50v-54h50v54h50v-43h47v43h43v74H0z" fill={isNight ? '#657786' : '#94b7a5'} />
        <path d="M0 226h960v93H0z" fill="#7ea77e" /><path d="M0 285h960v40H0z" fill="#759b70" />
        <path d="M0 310h960v310H0z" fill="#d9c49c" /><path d="M0 314h960v7H0z" fill="#b69b79" />
        <path d="M0 350h960v4H0z M0 612h960v8H0z" fill="#c3aa85" />
        <path d="M57 70h15V58h34v12h19v10H57z M697 77h14V64h33v13h19v10h-66z" fill="#f5edda" opacity=".8" />
        {weather !== 'sunny' && <g className="neighborhood-clouds" fill={isNight ? '#8793a0' : '#e5e9dd'}>
          <path d="M109 65h20V51h21V41h31v10h22v14h18v12H109z M597 55h18V43h20V32h31v11h23v12h20v12H597z M788 115h17v-12h20V92h29v11h22v12h18v12H788z" />
        </g>}
        {isNight && <g fill="#f9e3a7"><path d="M866 31h30v6h-30z M860 37h36v24h-36z M866 61h30v6h-30z" /><path d="M887 29h14v28h-14z" fill="#455b70" /><path d="M46 35h4v4h-4z M323 43h4v4h-4z M546 82h4v4h-4z M928 90h4v4h-4z" /></g>}
        <Cafe x={35} y={72} />
        {cafeCount > 1 && <g transform="translate(365 130) scale(.43)"><Cafe x={0} y={0}/></g>}
        {cafeCount > 2 && <g transform="translate(490 166) scale(.34)"><Cafe x={0} y={0}/></g>}
        {express && <g><path d="M52 238h75v37H52z" fill="#654b3e"/><path d="M57 242h65v25H57z" fill="#b7d5c3"/><path d="M48 269h83v7H48z" fill="#a96e4e"/><text x="90" y="259" textAnchor="middle" className="express-label">EXPRESS</text></g>}
        <g>
          <path d="M611 165h45v116h-45z" fill="#87694d" /><path d="M592 149h84v48h-84z M600 136h68v15h-68z" fill="#658f66" /><path d="M602 145h57v37h-57z" fill="#91b97e" />
          <path d="M726 211h116v75H726z" fill="#cbad86" /><path d="M717 204h134v12H717z" fill="#94765b" /><path d="M738 224h92v47h-92z" fill="#a9cebe" /><path d="M781 224h5v47h-5z" fill="#94765b" />
        </g>
        <path d="M37 337h291v260H37z" fill="#c8ae89" /><path d="M42 342h281v250H42z" fill="#ead8b4" />
        <path d="M362 337h568v260H362z" fill="#6e916b" /><path d="M368 343h556v248H368z" fill="#9cbd85" />
        <path d="M372 389h548v5H372z" fill="#759b70" />
        <text x="57" y="374" className="neighborhood-area-title">THE QUEUE</text>
        <text x="382" y="374" className="neighborhood-area-title">THE GARDEN</text>
        <text x="57" y="397" className="neighborhood-area-subtitle">{waitingCount > 12 ? `12 of ${waitingCount} waiting` : `${waitingCount} waiting for coffee`}</text>
        <text x="382" y="397" className="neighborhood-area-subtitle">{building ? `PLACING: ${selected.toUpperCase()}` : 'A LITTLE SPACE TO UNWIND'}</text>
        <path d="M343 350h5v234h-5z" fill="#f3e5c4" />
        {visibleQueue === 0 && <text x="180" y="486" textAnchor="middle" className="neighborhood-empty">A quiet moment...</text>}
        {tiles.map(({ x, y }) => <rect key={`${x}-${y}`} x={GARDEN_X + x * TILE_WIDTH} y={GARDEN_Y + y * TILE_HEIGHT} width={TILE_WIDTH} height={TILE_HEIGHT} fill={(x + y) % 2 ? '#a8c591' : '#b6cf9e'} stroke="#85aa79" strokeWidth="2" />)}
        {tiles.map(({ x, y, item }) => item && <g key={`${x}-${y}`} transform={`translate(${GARDEN_X + x * TILE_WIDTH + TILE_WIDTH / 2} ${GARDEN_Y + y * TILE_HEIGHT + 27})`}><GardenDecoration kind={item.kind}/></g>)}
        {queue.map(({ visitor, x, y }) => <Cat key={`queue-${visitor.id}`} x={x} y={y} visitor={visitor} onCat={onCat} building={building}/>)}
        {seated.map(({ visitor, x, y }) => <Cat key={`garden-${visitor.id}`} x={x} y={y} visitor={visitor} onCat={onCat} building={building} lounging/>)}
        {conversation(queue, queueChats)}
        {conversation(seated, gardenChats)}
        {isNight && <rect width="960" height="620" fill="#263658" opacity=".22" pointerEvents="none" />}
        {weather === 'rainy' && <g className="neighborhood-rain" fill="#d7eef0" opacity=".75" pointerEvents="none">
          {Array.from({ length: 42 }, (_, i) => <path key={i} d={`M${(i * 83) % 960} ${(i * 47) % 330}h3v12h-3z`} />)}
        </g>}
      </g>
      {building && tiles.map(({ x, y, item }) => {
        const label = `Garden tile ${x + 1}, ${y + 1}${item ? `, currently ${item.kind}` : ', empty'}. Place ${selected}`;
        return <g key={`${x}-${y}`} className="neighborhood-tile" role="button" tabIndex={0} aria-label={label}
          onClick={() => onTile(x, y)} onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onTile(x, y); }
          }}>
          <title>{label}</title>
          <rect x={GARDEN_X + x * TILE_WIDTH + 2} y={GARDEN_Y + y * TILE_HEIGHT + 2} width={TILE_WIDTH - 4} height={TILE_HEIGHT - 4} />
          <path d={`M${GARDEN_X + x * TILE_WIDTH + 43} ${GARDEN_Y + y * TILE_HEIGHT + 20}v13m-6-6h13`} />
        </g>;
      })}
    </svg>
    <div className="neighborhood-footer" aria-live="polite">
      <span className="neighborhood-dot" />
      {building ? `BUILD MODE · Choose a garden tile to place ${selected}.` : 'The queue and garden each have their own little corner.'}
    </div>
  </section>;
}

export default Neighborhood;