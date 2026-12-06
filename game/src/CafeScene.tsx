import React, { useEffect, useRef, useState } from 'react';
import './CafeScene.css';
import './sprites/sprites.css';
import { Customer } from './useCustomers';
import { Floor, Tycoon } from './tycoon';
import { BuildTiles, PlacedFurnishings } from './SceneFurnishings';
import AnimatedCat from './AnimatedCat';

type CafeSceneProps = {
  onCat: (name: string) => void;
  onBrew: () => void;
  onUpgrade: (index: number) => void;
  onJournal: () => void;
  levels: number[];
  brewCount: number;
  saleCount: number;
  customers: Customer[];
  tycoon: Tycoon;
  building: boolean;
  onBuildTile: (x: number, y: number) => void;
  isNight: boolean;
  weather: 'sunny' | 'rainy' | 'cloudy';
  floor: Floor;
  cafeIndex: number;
};

function SceneButton({ label, onClick, children, className = '' }: {
  label: string; onClick: () => void; children: React.ReactNode; className?: string;
}) {
  return <g className={`scene-interactive ${className}`} role="button" tabIndex={0} aria-label={label}
    onClick={onClick} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(); }
    }}><title>{label}</title>{children}</g>;
}

function PixelCat({ customer, onCat, salePulse }: {
  customer: Customer;
  onCat: (name: string) => void; salePulse: number;
}) {
  const { name, x, y, phase, speech, direction, moving } = customer;
  const bubbleX = x > 620 ? -172 : x < 120 ? -20 : -90;
  const words = speech?.split(' ') || [];
  const lines: string[] = [];
  words.forEach(word => {
    if (!lines.length || `${lines[lines.length - 1]} ${word}`.length > 24) lines.push(word);
    else lines[lines.length - 1] += ` ${word}`;
  });
  return <g className="customer-position" style={{ transform: `translate(${x}px, ${y}px)` }}>
      <SceneButton label={`Talk to ${name}`} onClick={() => onCat(name)} className="pixel-cat">
        <g key={salePulse} className={salePulse ? 'cat-reaction' : undefined}>
        <AnimatedCat name={name} direction={phase === 'ordering' && !moving ? 'threequarter' : direction || 'front'} action={moving ? 'walk' : phase === 'seated' ? 'sip' : phase === 'ordering' ? 'order' : 'idle'}/>
        </g>
        <rect x="-28" y="-24" width="56" height="58" fill="transparent"/>
      </SceneButton>
      <g className="cat-name" pointerEvents="none"><path d="M-28-39h56v14h-56z" fill="#51483b"/><path d="M-26-41h52v14h-52z" fill="#fff0cf"/><text y="-31" textAnchor="middle">{name}</text></g>
      {speech && <g className="customer-speech" transform={`translate(${bubbleX} -78)`} pointerEvents="none"><rect width="180" height={lines.length > 1 ? 34 : 24} fill="#563d30"/><rect x="3" y="3" width="174" height={lines.length > 1 ? 28 : 18} fill="#fff0c9"/>{lines.map((line, i) => <text key={i} x="8" y={14 + i * 11}>{line}</text>)}</g>}
      {phase === 'ordering' && !speech && <g className="order-bubble" pointerEvents="none"><rect x="-19" y="-46" width="38" height="18" fill="#563d30"/><rect x="-16" y="-49" width="32" height="18" fill="#fff0c9"/><text y="-36" textAnchor="middle">☕ !</text></g>}
  </g>;
}

function DripMachine({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0 3h26v27H0z" fill="#654b3e"/><path d="M2 0h22v25H2z" fill="#e7ddbe"/>
    <path d="M5 3h16v6H5z" fill="#7c9a83"/><path d="M6 11h14v11H6z" fill="#755a49"/>
    <path d="M8 13h10v7H8z" fill="#b9d1bb"/><path d="M9 17h8v3H9z" fill="#9a694e"/>
    <path d="M4 23h18v3H4z" fill="#b2b6a1"/><path d="M17 5h2v2h-2z" fill="#f9d27f"/>
  </g>;
}

function Frother({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M1 7h20v21H1z" fill="#665043"/><path d="M3 4h16v21H3z" fill="#a7bba4"/>
    <path d="M6 7h10v10H6z" fill="#f2e7cb"/><path d="M8 2h6v3H8z" fill="#e9d8b8"/>
    <path d="M6 19h10v3H6z" fill="#6b8a78"/><path d="M8 20h3v2H8z" fill="#f3c977"/>
    <path d="M19 11h4v8h-4v-3h2v-3h-2z" fill="#e2d5b9"/>
  </g>;
}

function Helper({ x, y, index }: { x: number; y: number; index: number }) {
  const colors = ['#d89b6d', '#a8aaa0', '#c8b188', '#a77965'];
  return <g transform={`translate(${x} ${y})`}><g className="helper-bob" style={{ animationDelay: `${index * -.4}s` }}>
    <path d="M-13-10h5v3h16v-3h5v18H-13z" fill="#644d40"/><path d="M-11-8h4v4H7v-4h4V6h-22z" fill={colors[index % colors.length]}/>
    <path d="M-7 0h3v3h-3z M4 0h3v3H4z" fill="#463c37"/><path d="M-2 3h4v2h-4z" fill="#f4c7a6"/>
    <path d="M-12 7h24v12H-12z" fill="#769482"/><path d="M-7 9h14v10H-7z" fill="#f3e7c8"/><path d="M-3 12h6v4h-6z" fill="#c88868"/>
  </g></g>;
}

function LevelBadge({ x, y, level }: { x: number; y: number; level: number }) {
  return <g transform={`translate(${x} ${y})`} pointerEvents="none">
    <rect width="66" height="16" fill="#55463b"/><rect x="2" y="2" width="62" height="12" fill="#f6e5bb"/>
    <text x="33" y="11" textAnchor="middle" className="level-text" textLength={String(level).length > 7 ? 58 : undefined} lengthAdjust="spacingAndGlyphs">LV {level}</text>
  </g>;
}

function CafeScene({ onCat, onBrew, onUpgrade, onJournal, levels, brewCount, saleCount, customers, tycoon, building, onBuildTile, isNight, weather, floor, cafeIndex }: CafeSceneProps) {
  // A mounted or restored count is not a new sale; only a subsequent increase reacts.
  const previousSale = useRef(saleCount);
  const previousBrew = useRef(brewCount);
  const [salePulse, setSalePulse] = useState(0);
  const [brewing, setBrewing] = useState(false);
  useEffect(() => {
    if (Number.isFinite(saleCount) && Number.isFinite(previousSale.current) && saleCount > previousSale.current) {
      setSalePulse(pulse => pulse + 1);
    }
    previousSale.current = saleCount;
  }, [saleCount]);
  useEffect(() => {
    const changed = brewCount > previousBrew.current;
    previousBrew.current = brewCount;
    if (!changed && salePulse === 0) return;
    setBrewing(true);
    const timer = window.setTimeout(() => setBrewing(false), 1400);
    return () => window.clearTimeout(timer);
  }, [brewCount, salePulse]);

  const drip = Math.max(0, Math.floor(levels[0] || 0));
  const frother = Math.max(0, Math.floor(levels[1] || 0));
  const helpers = Math.max(0, Math.floor(levels[2] || 0));

  return <div className="scene cafe-scene" aria-label="The Last Drop coffee shop, viewed from above">
    <svg viewBox="0 0 1000 600" role="group" aria-label={`Interactive café ${cafeIndex + 1}, ${floor} floor. Select the coffee machine to brew, the cats to talk, and the furnishings to explore.`}>
      <defs>
        <pattern id="pixel-floor" width="96" height="48" patternUnits="userSpaceOnUse"><rect width="96" height="48" fill={floor === 'roof' ? '#9eb38b' : floor === 'basement' ? '#9c8b7b' : ['#c89168', '#b4a088', '#b88e7f'][cafeIndex % 3]}/><path d="M0 0h96v3H0z M0 24h96v3H0z M46 3h3v21h-3z M0 27h3v21H0z M94 27h2v21h-2z" fill="#806751"/><path d="M8 8h29v2H8z M56 16h26v2H56z M15 33h31v2H15z M64 41h21v2H64z" fill="#e2ad7d" opacity=".45"/></pattern>
        <pattern id="pixel-rug" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#bd7562"/><path d="M10 3h4v4h4v4h4v3h-4v4h-4v4h-4v-4H6v-4H2v-3h4V7h4z" fill="#d99a7c"/><path d="M10 9h4v6h-4z" fill="#edc39a"/></pattern>
      </defs>
      {/* Wooden floor and the little slice of the world beyond the shop. */}
      <rect width="1000" height="600" fill="#5a5945"/><rect x="8" y="8" width="984" height="584" fill="url(#pixel-floor)"/>
      <path d="M8 8h984v105H8z" fill={floor === 'roof' ? (isNight ? '#566d80' : '#b5d7cb') : floor === 'basement' ? '#b5a68d' : ['#e6d3ae', '#c5d5bf', '#e7c7ba'][cafeIndex % 3]}/><path d="M8 8h984v8H8z" fill="#644d3f"/><path d="M8 103h984v10H8z" fill="#87634a"/><path d="M8 100h984v4H8z" fill="#f6e6c6"/>
      {floor === 'roof' && <g aria-hidden="true"><path d="M20 88h960v9H20z M30 60h8v37h-8z M90 60h8v37h-8z M150 60h8v37h-8z M210 60h8v37h-8z M270 60h8v37h-8z M330 60h8v37h-8z M390 60h8v37h-8z M450 60h8v37h-8z M510 60h8v37h-8z M570 60h8v37h-8z M630 60h8v37h-8z M690 60h8v37h-8z M750 60h8v37h-8z M810 60h8v37h-8z M870 60h8v37h-8z M930 60h8v37h-8z" fill="#6c7f69"/></g>}
      {floor === 'ground' && <>
      {/* The journal stays accessible without pre-furnishing the room. */}
      <SceneButton label="Open memory journal from the bookshelf" onClick={onJournal}>
        <rect x="695" y="75" width="45" height="20" fill="#805a40"/><text x="717" y="89" textAnchor="middle" className="counter-label">JOURNAL</text>
      </SceneButton>
      {/* Separate workstations: every purchased unit appears in its own display, never on top of the main machine. */}
      <path d="M32 125h696v98H32z" fill="#694a3b"/><path d="M38 131h684v81H38z" fill="#bc805b"/><path d="M38 196h684v16H38z" fill="#8b5a40"/>
      <path d="M46 137h668v55H46z" fill="#e5b789"/><path d="M46 137h668v5H46z" fill="#f4cfa2"/>
      <path d="M46 212h668v6H46z" fill="#d39b6c"/><path d="M64 202h65v4H64z M161 202h65v4h-65z M257 202h65v4h-65z M354 202h65v4h-65z M451 202h65v4h-65z M548 202h65v4h-65z M645 202h52v4h-52z" fill="#e5b184"/>
      <SceneButton label="Buy drip machine upgrade" onClick={() => onUpgrade(0)} className="upgrade-station">
        <rect x="50" y="143" width="144" height="46" fill="#d29c73"/><path d="M54 147h136v38H54z" fill="#efd0a0"/>
        {Array.from({ length: Math.min(drip, 4) }, (_, i) => <DripMachine key={i} x={59 + i * 31} y={151}/>)}
        {drip === 0 && <><path d="M66 158h22v17H66z M93 158h22v17H93z M120 158h22v17h-22z" fill="#d3ae88"/><text x="122" y="182" textAnchor="middle" className="station-empty">ADD DRIP MACHINES +</text></>}
        <rect x="50" y="143" width="144" height="46" fill="transparent"/>
      </SceneButton>
      <LevelBadge x={89} y={219} level={drip}/>
      <SceneButton label="Make coffee at the machine" onClick={onBrew} className="main-machine">
        <path d="M213 145h91v47h-91z" fill="#594a3e"/><path d="M218 139h81v48h-81z" fill="#789787"/><path d="M222 143h73v19h-73z" fill="#bdd1b7"/>
        <path d="M226 147h18v10h-18z" fill="#648675"/><path d="M228 149h4v4h-4z M237 149h4v4h-4z" fill="#f9dda0"/>
        <path d="M249 147h37v31h-37z" fill="#5b7467"/><path d="M254 151h27v4h-27z" fill="#d8e4c9"/><path d="M265 155h5v7h-5z" fill="#eee3c5"/>
        <path d="M258 163h19v12h-19z" fill="#f2e2c0"/><path d="M261 165h13v5h-13z" fill="#946043"/><path d="M224 179h69v5h-69z" fill="#d5dbbd"/>
        {brewing && <path className="furniture-steam" d="M263 159v-4h3v-4h3v4h-3v4z M272 157v-4h3v-3h3v4h-3v3z" fill="#fff1d2"/>}
        <path d="M286 148h5v5h-5z" fill="#f2bb6e"/><rect x="209" y="136" width="99" height="58" fill="transparent"/>
      </SceneButton>
      <text x="258" y="231" textAnchor="middle" className="counter-label">HOUSE ESPRESSO</text>
      <SceneButton label="Buy milk frother upgrade" onClick={() => onUpgrade(1)} className="upgrade-station">
        <rect x="326" y="143" width="130" height="46" fill="#d29c73"/><path d="M330 147h122v38H330z" fill="#efd0a0"/>
        {Array.from({ length: Math.min(frother, 4) }, (_, i) => <Frother key={i} x={337 + i * 28} y={151}/>)}
        {frother === 0 && <><path d="M343 158h18v17h-18z M369 158h18v17h-18z M395 158h18v17h-18z" fill="#d3ae88"/><text x="391" y="182" textAnchor="middle" className="station-empty">ADD FROTHERS +</text></>}
        <rect x="326" y="143" width="130" height="46" fill="transparent"/>
      </SceneButton>
      <LevelBadge x={358} y={219} level={frother}/>
      <SceneButton label="Buy cat barista upgrade" onClick={() => onUpgrade(2)} className="upgrade-station">
        <rect x="474" y="143" width="145" height="46" fill="#d29c73"/><path d="M478 147h137v38H478z" fill="#efd0a0"/>
        {Array.from({ length: Math.min(helpers, 4) }, (_, i) => <Helper key={i} x={495 + i * 32} y={160} index={i}/>)}
        {helpers === 0 && <><path d="M492 155h14v4h-14z M496 151h6v12h-6z" fill="#b98868"/><text x="548" y="173" textAnchor="middle" className="station-empty">HELP WANTED +</text></>}
        <rect x="474" y="143" width="145" height="46" fill="transparent"/>
      </SceneButton>
      <LevelBadge x={513} y={219} level={helpers}/>
      <path d="M643 151h55v31h-55z" fill="#b77e5c"/><path d="M647 155h47v23h-47z" fill="#f5dfb9"/><path d="M652 159h9v13h-9z M665 159h9v13h-9z M678 159h9v13h-9z" fill="#fff4d8"/><path d="M654 161h5v3h-5z M667 161h5v3h-5z M680 161h5v3h-5z" fill="#b78661"/>
      <path d="M580 425h143v67H580z" fill="#73513f"/><path d="M585 420h133v65H585z" fill="#d6b38a"/><path d="M591 426h121v53H591z" fill="#b79570"/><path d="M595 430h113v3H595z M595 438h113v3H595z M595 446h113v3H595z M595 454h113v3H595z M595 462h113v3H595z M595 470h113v3H595z" fill="#ddc09a"/><text x="651" y="455" textAnchor="middle" className="mat-text">WELCOME</text>
      <path d="M603 501h103v11H603z" fill="#694b3c"/><path d="M609 501h91v4h-91z" fill="#e6c69d"/>
      </>}
      <path d="M330 352h5v5h-5z M341 362h4v4h-4z M414 414h5v5h-5z M425 408h4v4h-4z" fill="#e9bd8f"/>
      <PlacedFurnishings state={tycoon} weather={weather} isNight={isNight}/>
      {[...customers].sort((a, b) => a.y - b.y).map(customer => {
        return <PixelCat key={customer.id} customer={customer} onCat={onCat} salePulse={salePulse}/>;
      })}
      {/* Beep's movement is triggered by manual brewing, independently of idle sales. */}
      {floor === 'ground' && <g transform="translate(376 105)"><SceneButton label="Ask Beep to make coffee" onClick={onBrew}>
        <g key={`${brewCount}-${salePulse}`} className={brewing ? 'beep-brew' : 'beep-idle'} data-beep-action={brewing ? 'brew' : 'idle'}>
          <foreignObject x="-24" y="-24" width="48" height="48" pointerEvents="none"><div className={brewing ? 'sprite-beep--brew' : 'sprite-beep'}/></foreignObject><rect x="-30" y="-25" width="60" height="50" fill="transparent"/>
        </g>
      </SceneButton></g>}
      {salePulse > 0 && <g key={salePulse} className="sale-effects" pointerEvents="none" aria-hidden="true">
        <g className="sale-float"><path d="M349 253h51v20h-51z" fill="#5d4c3b"/><path d="M351 251h47v18h-47z" fill="#f7e8ba"/><path d="M356 256h8v8h-8z" fill="#d9a54e"/><path d="M358 254h4v2h-4z M358 264h4v2h-4z" fill="#d9a54e"/><text x="369" y="264">+1</text></g>
        <g className="sale-heart"><path d="M105 270h4v-4h5v4h4v5h-4v4h-5v-4h-4z" fill="#e48c78"/><path d="M585 252h4v-4h5v4h4v5h-4v4h-5v-4h-4z" fill="#e48c78"/></g>
      </g>}
      {isNight && <rect width="1000" height="600" fill="#263658" opacity=".22" pointerEvents="none" aria-hidden="true"/>}
      {weather === 'rainy' && <text x="735" y="32" textAnchor="end" className="cafe-weather" pointerEvents="none" aria-hidden="true">☂ RAIN</text>}
      {building && <BuildTiles state={tycoon} onTile={onBuildTile} ground={floor === 'ground'}/>}
    </svg>
    <div className="scene-label"><span className="live-dot"/> {building ? 'BUILD MODE' : 'THE SHOP IS OPEN'}</div>
    <div className="scene-hint">✦ &nbsp; {building ? 'Choose a highlighted tile in the café' : 'Tap the cats and café objects to explore'}</div>
  </div>;
}

export default CafeScene;