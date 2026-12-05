import React, { useEffect, useRef, useState } from 'react';
import './CafeScene.css';
import { Customer } from './useCustomers';

type CafeSceneProps = {
  onCat: (name: string) => void;
  onBrew: () => void;
  onUpgrade: (index: number) => void;
  onJournal: () => void;
  levels: number[];
  brewCount: number;
  saleCount: number;
  customers: Customer[];
};

function SceneButton({ label, onClick, children, className = '' }: {
  label: string; onClick: () => void; children: React.ReactNode; className?: string;
}) {
  return <g className={`scene-interactive ${className}`} role="button" tabIndex={0} aria-label={label}
    onClick={onClick} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(); }
    }}><title>{label}</title>{children}</g>;
}

function Cup({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0 2h17v4h-2v7H3V6H0z" fill="#69483b"/><path d="M2 0h13v9H4V7H2z" fill="#fff1cc"/>
    <path d="M4 2h9v3H4z" fill="#a96b48"/><path d="M15 2h5v5h-5V5h3V4h-3" fill="#fbe8c5"/>
    <path d="M6 -3h2v-3h2v-3h2v4h-2v3H6z" fill="#fff3d4" className="pixel-steam"/>
  </g>;
}

function Plant({ x, y, large = false }: { x: number; y: number; large?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${large ? 1.25 : 1})`}>
    <path d="M-15 5h30v5h-3v13H9v4H-9v-4h-3V10h-3z" fill="#744737"/>
    <path d="M-12 5h24v5H9v12H-9V10h-3z" fill="#c97750"/><path d="M-9 12h18v3H-9z" fill="#e99c6b"/>
    <g className="plant-leaves"><path d="M-2 6v-23h4V6z M-2-3h-8v-4h-5v-8h6v4h5v5h2z M2-8h7v-5h5v-8h-6v4H4v5H2z" fill="#446c50"/>
      <path d="M-15-16h7v4h4v5h-7v-4h-4z M7-22h7v8H9v4H5v-7h2z M-2-25h5v5h4v7H2v4h-5v-8h-3v-5h4z" fill="#79a46e"/>
      <path d="M-13-15h4v3h-4z M9-21h3v5H9z M-1-24h3v6h-3z" fill="#b2ca85"/></g>
  </g>;
}

function PixelCat({ customer, fur, shade, light, onCat, salePulse }: {
  customer: Customer; fur: string; shade: string; light: string;
  onCat: (name: string) => void; salePulse: number;
}) {
  const { name, x, y, phase, speech } = customer;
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
        <path d="M-25 23h50v6h-50z" fill="#6b493c" opacity=".24"/>
        <path d="M15 9h12v-4h6v-9h-5v6h-8v-3h-5z" fill={shade} className="pixel-tail"/>
        <path d="M-19 4h38v5h5v17h-5v4h-38v-4h-5V9h5z" fill={shade}/>
        <path d="M-18 4h36v5h4v14h-5v4h-34v-4h-5V9h4z" fill={fur}/>
        <path d="M-20-19h7v4h5v-3H8v3h5v-4h7v20h-3v6H-17V1h-3z" fill={shade}/>
        <path d="M-17-16h4v5h5v-4H8v4h5v-5h4V1h-3v4h-28V1h-3z" fill={fur}/>
        <path d="M-15-14h3v4h-3z M12-14h3v4h-3z" fill="#e8a08d"/>
        <path d="M-11-3h4v4h-4z M7-3h4v4H7z" fill="#443d37"/><path d="M-3 1h6v3H1v2h-2V4h-2z" fill={light}/>
        <path d="M-16 17h8v6h-8z M8 17h8v6H8z" fill={light} opacity=".8"/>
        {phase === 'seated' && <g className="cat-drink"><path d="M-8 12h16v11H-8z" fill="#fff1cc"/><path d="M-6 13h12v4H-6z" fill="#a96b48"/><path d="M8 14h4v6H8v-2h2v-2H8z" fill="#fff1cc"/></g>}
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

function CafeScene({ onCat, onBrew, onUpgrade, onJournal, levels, brewCount, saleCount, customers }: CafeSceneProps) {
  // A mounted or restored count is not a new sale; only a subsequent increase reacts.
  const previousSale = useRef(saleCount);
  const [salePulse, setSalePulse] = useState(0);
  useEffect(() => {
    if (Number.isFinite(saleCount) && Number.isFinite(previousSale.current) && saleCount > previousSale.current) {
      setSalePulse(pulse => pulse + 1);
    }
    previousSale.current = saleCount;
  }, [saleCount]);

  const drip = Math.max(0, Math.floor(levels[0] || 0));
  const frother = Math.max(0, Math.floor(levels[1] || 0));
  const helpers = Math.max(0, Math.floor(levels[2] || 0));

  return <div className="scene cafe-scene" aria-label="The Last Drop coffee shop, viewed from above">
    <svg viewBox="0 0 760 520" role="group" aria-label="Interactive café. Select the coffee machine to brew, the cats to talk, and the furnishings to explore.">
      <defs>
        <pattern id="pixel-floor" width="96" height="48" patternUnits="userSpaceOnUse"><rect width="96" height="48" fill="#c89168"/><path d="M0 0h96v3H0z M0 24h96v3H0z M46 3h3v21h-3z M0 27h3v21H0z M94 27h2v21h-2z" fill="#aa7456"/><path d="M8 8h29v2H8z M56 16h26v2H56z M15 33h31v2H15z M64 41h21v2H64z" fill="#e2ad7d" opacity=".7"/></pattern>
        <pattern id="pixel-rug" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#bd7562"/><path d="M10 3h4v4h4v4h4v3h-4v4h-4v4h-4v-4H6v-4H2v-3h4V7h4z" fill="#d99a7c"/><path d="M10 9h4v6h-4z" fill="#edc39a"/></pattern>
      </defs>
      {/* Wooden floor and the little slice of the world beyond the shop. */}
      <rect width="760" height="520" fill="#5a5945"/><rect x="8" y="8" width="744" height="504" fill="url(#pixel-floor)"/>
      <path d="M8 8h744v105H8z" fill="#e6d3ae"/><path d="M8 8h744v8H8z" fill="#644d3f"/><path d="M8 103h744v10H8z" fill="#87634a"/><path d="M8 100h744v4H8z" fill="#f6e6c6"/>
      {/* Windows are built from little blocks, including the overgrown city outside. */}
      <g><path d="M28 22h180v68H28z" fill="#71503d"/><path d="M34 28h168v56H34z" fill="#a8d1c5"/>
        <path d="M34 67h15V49h15v18h9V39h20v28h10V53h18v14h12V43h20v24h11V52h17v15h21v17H34z" fill="#85aa9a"/>
        <path d="M34 75h14v-7h9v-6h10v6h10v7h11v-8h12v-6h11v8h12v6h15v-9h11v-5h12v7h9v7h12v-8h11v8h9v9H34z" fill="#638e70"/>
        <path d="M48 36h17v3H48z M151 34h22v3h-22z" fill="#e4eee0"/><path d="M115 28h6v56h-6z M34 53h168v5H34z" fill="#735542"/><path d="M25 88h186v6H25z" fill="#a77b57"/></g>
      <g><path d="M557 22h174v68H557z" fill="#71503d"/><path d="M563 28h162v56H563z" fill="#aed4c6"/>
        <path d="M563 70h13V51h18v19h8V42h17v28h11V53h16v17h10V39h20v31h11V52h18v18h20v14H563z" fill="#87a998"/>
        <path d="M563 75h11v-7h10v-6h9v7h10v6h11v-8h9v-6h12v7h9v7h11v-9h10v-5h12v7h10v7h12v-8h12v-5h9v7h5v15H563z" fill="#648e6c"/>
        <path d="M641 28h6v56h-6z M563 53h162v5H563z" fill="#735542"/><path d="M554 88h180v6H554z" fill="#a77b57"/></g>
      {/* Clickable memory shelf, filled with books and little keepsakes. */}
      <SceneButton label="Open memory journal from the bookshelf" onClick={onJournal}>
        <path d="M239 20h283v72H239z" fill="#694b3b"/><path d="M245 25h271v60H245z" fill="#a57959"/><path d="M245 53h271v5H245z M245 81h271v5H245z" fill="#694b3b"/>
        <path d="M255 30h7v23h-7z" fill="#d9a36c"/><path d="M264 28h8v25h-8z" fill="#78957c"/><path d="M274 32h6v21h-6z" fill="#e5c193"/><path d="M282 27h8v26h-8z" fill="#bd7560"/><path d="M292 31h7v22h-7z" fill="#d7b989"/>
        <path d="M313 34h24v17h-24z" fill="#e8d5b0"/><path d="M316 37h18v11h-18z" fill="#91ad99"/><path d="M321 40h5v5h-5z" fill="#f6d590"/>
        <path d="M358 35h18v16h-18z" fill="#d2a27c"/><path d="M361 31h12v5h-12z" fill="#e7c29a"/><path d="M395 28h7v25h-7z M405 31h8v22h-8z M416 27h7v26h-7z" fill="#d5b28a"/><path d="M427 30h8v23h-8z" fill="#72917c"/>
        <path d="M457 31h23v21h-23z" fill="#edd8b3"/><path d="M460 34h17v15h-17z" fill="#b9876b"/><path d="M465 38h7v7h-7z" fill="#efd4a7"/>
        <path d="M257 64h37v13h-37z" fill="#e9c79a"/><path d="M263 60h25v4h-25z" fill="#f8e6bf"/><path d="M308 64h12v14h-12z M324 61h14v17h-14z" fill="#ebdbb9"/><path d="M358 64h28v14h-28z" fill="#6c8c73"/><path d="M363 59h18v5h-18z" fill="#9eb792"/><path d="M408 64h28v14h-28z" fill="#d59b76"/><path d="M449 62h8v16h-8z M460 60h9v18h-9z M472 63h7v15h-7z" fill="#e5c194"/>
        <rect x="239" y="20" width="283" height="72" fill="transparent"/>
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
      {/* Rug, tables and chunky furniture are layered like a tiny dollhouse. */}
      <path d="M42 250h247v159H42z" fill="#905b4d"/><path d="M48 244h235v159H48z" fill="url(#pixel-rug)"/><path d="M55 251h221v145H55z" fill="none" stroke="#f1c79e" strokeWidth="4"/><path d="M62 258h207v131H62z" fill="none" stroke="#d9967d" strokeWidth="3"/>
      <path d="M100 291h126v73H100z" fill="#79513d"/><path d="M94 284h138v67H94z" fill="#9a6849"/><path d="M99 279h128v65H99z" fill="#e0b283"/><path d="M105 284h116v4H105z M105 335h116v4H105z" fill="#f4d0a1"/><path d="M109 293h102v2H109z M118 325h89v2h-89z" fill="#c99870"/>
      <Cup x={153} y={301}/><path d="M186 298h20v15h-20z" fill="#eee1bb"/><path d="M189 301h14v3h-14z M189 306h11v2h-11z" fill="#c3a47e"/>
      <path d="M467 286h125v74H467z" fill="#79513d"/><path d="M461 279h137v67H461z" fill="#9a6849"/><path d="M466 274h127v65H466z" fill="#deb080"/><path d="M472 280h115v4H472z M472 330h115v4H472z" fill="#f5d0a1"/><path d="M479 291h93v2h-93z M485 320h90v2h-90z" fill="#c99970"/>
      <Cup x={515} y={297}/><path d="M549 299h20v12h-20z" fill="#f4e3bf"/><path d="M552 301h14v7h-14z" fill="#d0a87e"/><path d="M554 302h3v3h-3z M561 305h3v3h-3z" fill="#916547"/>
      {/* Sofa, plants, woven welcome mat and small floor details. */}
      <path d="M35 436h146v52H35z" fill="#724d3e"/><path d="M40 423h136v52H40z" fill="#bc805f"/><path d="M45 427h126v34H45z" fill="#e6bd91"/><path d="M49 430h56v27H49z M111 430h56v27h-56z" fill="#f0d2a8"/><path d="M37 447h9v29h-9z M170 447h9v29h-9z" fill="#d79f77"/><path d="M53 464h109v5H53z" fill="#a66d53"/>
      <path d="M580 425h143v67H580z" fill="#73513f"/><path d="M585 420h133v65H585z" fill="#d6b38a"/><path d="M591 426h121v53H591z" fill="#b79570"/><path d="M595 430h113v3H595z M595 438h113v3H595z M595 446h113v3H595z M595 454h113v3H595z M595 462h113v3H595z M595 470h113v3H595z" fill="#ddc09a"/><text x="651" y="455" textAnchor="middle" className="mat-text">WELCOME</text>
      <path d="M603 501h103v11H603z" fill="#694b3c"/><path d="M609 501h91v4h-91z" fill="#e6c69d"/>
      <Plant x={36} y={189}/><Plant x={714} y={266} large/><Plant x={305} y={436}/>
      <path d="M665 337h37v45h-37z" fill="#87624a"/><path d="M669 333h29v42h-29z" fill="#c18a61"/><path d="M674 339h19v27h-19z" fill="#e8c89b"/><path d="M680 344h7v14h-7z M676 348h15v6h-15z" fill="#8daa79"/>
      <path d="M330 352h5v5h-5z M341 362h4v4h-4z M414 414h5v5h-5z M425 408h4v4h-4z" fill="#e9bd8f"/>
      {[...customers].sort((a, b) => a.y - b.y).map(customer => {
        const colors = customer.name === 'Mochi' ? ['#e6a779', '#a66c50', '#f9d4ad'] : customer.name === 'Pip' ? ['#c8c9b9', '#828d82', '#f3ead2'] : ['#a77c69', '#6d5149', '#e8c3a3'];
        return <PixelCat key={customer.id} customer={customer} fur={colors[0]} shade={colors[1]} light={colors[2]} onCat={onCat} salePulse={salePulse}/>;
      })}
      {/* Beep's movement is triggered by manual brewing, independently of idle sales. */}
      <g transform="translate(376 300)"><SceneButton label="Ask Beep to make coffee" onClick={onBrew}>
        <g key={`${brewCount}-${salePulse}`} className={brewCount || salePulse ? 'beep-brew' : 'beep-idle'}>
          <path d="M-29 21h58v6h-58z" fill="#674d3b" opacity=".25"/><path d="M-31-5h5v-6h52v6h5v25h-5v6h-52v-6h-5z" fill="#4e6d5f"/>
          <path d="M-27-8h54v5h5v15h-5v6h-54v-6h-5V-3h5z" fill="#91b29d"/><path d="M-20-5h40v4h5v10h-5v4h-40V9h-5V-1h5z" fill="#c3d6b7"/>
          <path d="M-12 0h24v9h-24z" fill="#56786b"/><path d="M-8 3h4v3h-4z M4 3h4v3H4z" fill="#fff1c5"/><path d="M20 2h4v4h-4z" fill="#f4c978"/>
          <path d="M-20 18h40v3h-40z" fill="#d6e0bf"/><rect x="-35" y="-14" width="70" height="43" fill="transparent"/>
        </g>
      </SceneButton></g>
      {salePulse > 0 && <g key={salePulse} className="sale-effects" pointerEvents="none" aria-hidden="true">
        <g className="sale-float"><path d="M349 253h51v20h-51z" fill="#5d4c3b"/><path d="M351 251h47v18h-47z" fill="#f7e8ba"/><path d="M356 256h8v8h-8z" fill="#d9a54e"/><path d="M358 254h4v2h-4z M358 264h4v2h-4z" fill="#d9a54e"/><text x="369" y="264">+1</text></g>
        <g className="sale-heart"><path d="M105 270h4v-4h5v4h4v5h-4v4h-5v-4h-4z" fill="#e48c78"/><path d="M585 252h4v-4h5v4h4v5h-4v4h-5v-4h-4z" fill="#e48c78"/></g>
      </g>}
    </svg>
    <div className="scene-label"><span className="live-dot"/> THE SHOP IS OPEN</div>
    <div className="scene-hint">✦ &nbsp; Tap the cats and café objects to explore</div>
  </div>;
}

export default CafeScene;