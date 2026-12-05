import React, { useEffect, useRef, useState } from 'react';
import './Cutscene.css';

type CutsceneProps = { chapter: number; onClose: () => void };
type Memory = { title: string; place: string; pages: string[] };

// These moments precede the chapter dialogue, including when a memory is replayed.
const memories: Record<number, Memory> = {
  1: {
    title: 'A familiar melody',
    place: 'SOMEWHERE IN A MORNING',
    pages: [
      'A few notes drift through the café, as familiar as the scent of coffee.',
      'For a moment, Beep is somewhere else: a kitchen, a window, and a song just out of reach.',
    ],
  },
  2: {
    title: 'The photograph',
    place: 'A FIND IN THE OLD CITY',
    pages: [
      'Among the ivy and forgotten things, a little photograph catches the light.',
      'Pip carries it carefully back to the café. Some things feel too precious to leave behind.',
    ],
  },
  3: {
    title: 'A message left behind',
    place: 'BENEATH THE FLOORBOARDS',
    pages: [
      'A loose floorboard gives way to a small, dust-covered discovery.',
      'Juniper brushes it clean. On its surface, a few handwritten words wait to be read.',
    ],
  },
  4: {
    title: 'The last little memory',
    place: 'A QUIET MOMENT',
    pages: [
      'The café grows still. Outside, the last light settles softly over the city.',
      'A memory gathers at the edge of silence, waiting for Beep to find the words.',
    ],
  },
};

function Kitchen() {
  return <>
    <rect width="320" height="180" fill="#b98669"/><rect y="125" width="320" height="55" fill="#8f5c46"/>
    <path d="M0 139h320M0 157h320M50 125v14m110 0v18m102-32v14M72 157v23m127-23v23" stroke="#704736" strokeWidth="2"/>
    <rect x="22" y="17" width="113" height="91" fill="#6b493c"/><rect x="27" y="22" width="103" height="81" fill="#f2cb89"/>
    <rect x="32" y="27" width="93" height="71" fill="#cce1bd"/><path d="M32 80h14V69h12V56h13v42H32zm52 18V72h10V60h13v17h18v21z" fill="#90b38b"/>
    <path d="M78 27v71M32 62h93" stroke="#765447" strokeWidth="5"/><path d="M35 30h39v29H35zM82 30h40v29H82z" fill="#fff0c1" opacity=".28"/>
    <path d="M130 105l50 69H90L57 105z" fill="#ffd990" opacity=".2"/>
    <rect x="0" y="108" width="320" height="8" fill="#5b392f"/><rect x="0" y="116" width="320" height="10" fill="#d5a077"/>
    <rect x="180" y="60" width="102" height="48" fill="#75503c"/><rect x="185" y="65" width="92" height="38" fill="#d3a177"/>
    <path d="M231 65v38" stroke="#79523d" strokeWidth="3"/><rect x="218" y="81" width="4" height="5" fill="#f5d399"/><rect x="240" y="81" width="4" height="5" fill="#f5d399"/>
    <rect x="197" y="88" width="26" height="20" fill="#e5c692"/><rect x="201" y="83" width="18" height="7" fill="#795444"/><rect x="204" y="94" width="12" height="4" fill="#9a694c"/>
    <rect x="250" y="94" width="17" height="14" fill="#eecf9e"/><path d="M267 97h5v7h-5" fill="none" stroke="#eecf9e" strokeWidth="3"/>
    <g className="cutscene-steam" fill="#fff0c9"><rect x="253" y="81" width="3" height="7"/><rect x="257" y="75" width="3" height="7"/><rect x="262" y="83" width="3" height="6"/></g>
    <g className="cutscene-notes" fill="#f9e6ae"><path d="M149 38h3v14h-3v3h-5v-4h5zm13-11h3v12h-3v3h-5v-4h5z"/><rect x="165" y="27" width="5" height="3"/></g>
    <rect x="5" y="126" width="75" height="41" fill="#aa7456"/><path d="M8 130h69v33H8zM42 130v33" fill="none" stroke="#704839" strokeWidth="3"/><rect x="34" y="143" width="4" height="5" fill="#e8b975"/><rect x="48" y="143" width="4" height="5" fill="#e8b975"/>
    <rect x="293" y="32" width="14" height="76" fill="#76503d"/><rect x="286" y="38" width="27" height="5" fill="#e4b17b"/><rect x="290" y="25" width="8" height="13" fill="#779675"/><rect x="301" y="29" width="8" height="9" fill="#e7c68e"/>
  </>;
}

function Photograph() {
  return <>
    <rect width="320" height="180" fill="#5c756a"/><rect y="105" width="320" height="75" fill="#687b60"/>
    <path d="M0 97V43h28V25h26v72zm60 0V33h23V17h31v80zm117 0V32h21V14h30v83zm61 0V47h19V29h43v68h20v14H0z" fill="#435c55"/>
    <path d="M9 55h8v13H9zm28-17h8v13h-8zm34 10h8v13h-8zm19-20h8v13h-8zm97 16h8v13h-8zm23-19h8v13h-8zm41 35h8v13h-8zm24-21h8v13h-8z" fill="#a4af83"/>
    <path d="M0 112h320v13H0z" fill="#495f4d"/><path d="M0 150h320v30H0z" fill="#56694f"/>
    <path d="M0 145h52v-7h30v7h34v-6h39v6h43v-7h39v7h43v-6h40v9H0z" fill="#81906a"/>
    <g fill="#a9bb84"><rect x="15" y="115" width="5" height="20"/><rect x="10" y="119" width="15" height="5"/><rect x="289" y="107" width="5" height="29"/><rect x="281" y="114" width="18" height="5"/><rect x="70" y="132" width="4" height="13"/><rect x="65" y="136" width="14" height="4"/></g>
    <g transform="translate(110 42) rotate(-7 50 55)"><rect x="5" y="7" width="104" height="119" fill="#35473e" opacity=".45"/><rect width="104" height="119" fill="#f4ddb1"/><rect x="6" y="6" width="92" height="85" fill="#b7795e"/><rect x="11" y="11" width="82" height="75" fill="#dbc99c"/><rect x="11" y="62" width="82" height="24" fill="#8ca17c"/><rect x="19" y="20" width="28" height="38" fill="#f0d7a8"/><path d="M19 38h28M33 20v38" stroke="#ad8969" strokeWidth="3"/><path d="M64 49h17v6h4v22H60V55h4z" fill="#735344"/><rect x="66" y="39" width="13" height="13" fill="#b78a6d"/><rect x="65" y="37" width="15" height="5" fill="#6a5044"/><rect x="21" y="97" width="39" height="3" fill="#c4a780"/><rect x="21" y="104" width="25" height="3" fill="#d4b994"/></g>
    <g fill="#d1d99f"><rect x="32" y="51" width="3" height="3"/><rect x="268" y="84" width="3" height="3"/><rect x="230" y="23" width="2" height="2"/></g>
  </>;
}

function Chip() {
  return <>
    <rect width="320" height="180" fill="#5a3e34"/><path d="M0 0h320v38H0zm0 48h320v39H0zm0 49h320v37H0zm0 47h320v36H0z" fill="#805c46"/>
    <path d="M0 35h320v4H0zm0 49h320v4H0zm0 47h320v4H0z" fill="#3e302a"/><path d="M45 0v35m125-35v35m94 13v36M96 48v36m76 13v34M50 144v36m190-36v36" stroke="#674837" strokeWidth="3"/>
    <path d="M16 14h54m38 12h26m83-14h74M32 66h47m91 8h46m36-17h45M9 113h58m184 1h55M15 163h46m165-3h66" stroke="#a77b59" strokeWidth="2"/>
    <path d="M87 49h157v87H87z" fill="#372c27"/><path d="M93 54h145v76H93z" fill="#49362d"/><path d="M102 57h129v66H102z" fill="#2e2a26"/>
    <rect x="122" y="69" width="83" height="53" fill="#1f302c"/><rect x="126" y="65" width="83" height="53" fill="#7b9d86"/><rect x="131" y="70" width="73" height="43" fill="#a9c2a0"/>
    <path d="M138 77h24v4h-24zm0 8h39v4h-39zm0 8h29v4h-29z" fill="#617b68"/><path d="M178 83h15v16h-15z" fill="#5a7566"/><path d="M181 86h9v10h-9z" fill="#d7d4a0"/>
    <path d="M136 61v-5m10 5v-5m10 5v-5m10 5v-5m10 5v-5m10 5v-5m10 5v-5M136 118v5m10-5v5m10-5v5m10-5v5m10-5v5m10-5v5m10-5v5" stroke="#d5bb78" strokeWidth="4"/>
    <g className="cutscene-dust" fill="#e8cc92"><rect x="85" y="36" width="3" height="3"/><rect x="231" y="47" width="2" height="2"/><rect x="213" y="145" width="3" height="3"/><rect x="107" y="137" width="2" height="2"/></g>
    <path d="M23 102l10-7 12 4 6 13-9 12-15-3zM265 24l9-4 9 6-2 12-11 3-8-7z" fill="#a77b59" opacity=".55"/>
  </>;
}

function LastMemory() {
  return <>
    <rect width="320" height="180" fill="#303c42"/><rect x="45" y="13" width="230" height="133" fill="#493e3a"/><rect x="51" y="19" width="218" height="121" fill="#66777a"/>
    <rect x="56" y="24" width="208" height="111" fill="#8a9290"/><rect x="56" y="80" width="208" height="55" fill="#cb9b7c"/>
    <rect x="181" y="39" width="22" height="22" fill="#f4d5a5"/><rect x="186" y="34" width="12" height="32" fill="#f4d5a5"/><rect x="176" y="44" width="32" height="12" fill="#f4d5a5"/>
    <path d="M56 119V91h20V78h17v20h19V73h22v26h14V85h18v34zm111 0V93h18V78h20v21h20V86h20v15h19v18z" fill="#66746b"/>
    <path d="M56 118h208v17H56z" fill="#596b60"/><path d="M157 24v111M56 78h208" stroke="#493e3a" strokeWidth="6"/>
    <path d="M0 0h47v180H0zm273 0h47v180h-47z" fill="#55463d"/><path d="M0 0h39v111H28V95H18V74H0zm320 0h-39v111h11V95h10V74h18z" fill="#82705b"/>
    <path d="M0 143h320v37H0z" fill="#49372f"/><path d="M0 143h320v6H0z" fill="#a77955"/><rect x="0" y="149" width="320" height="4" fill="#2f2927"/>
    <g transform="translate(127 119)"><path d="M9 12h48v6h7v17h-7v6H9v-6H2V18h7z" fill="#263a37"/><path d="M12 9h42v5h7v18h-7v5H12v-5H5V14h7z" fill="#a8bea5"/><path d="M16 14h34v5H16z" fill="#d5dfbd"/><path d="M13 25h40v5H13z" fill="#6f9180"/><rect x="29" y="18" width="8" height="4" fill="#e4c990"/></g>
    <g className="cutscene-stars" fill="#fce4b1"><rect x="86" y="42" width="3" height="3"/><rect x="123" y="58" width="2" height="2"/><rect x="228" y="48" width="3" height="3"/><rect x="240" y="70" width="2" height="2"/></g>
    <path d="M19 141v-24h5v-10h5v11h5v23m-17-19h20v5H17zm270 19v-31h5v-9h5v14h5v26m-20-19h23v5h-23z" fill="#829376"/>
  </>;
}

function Illustration({ chapter }: { chapter: number }) {
  return <svg viewBox="0 0 320 180" shapeRendering="crispEdges" aria-hidden="true" focusable="false" className="cutscene-art">
    {chapter === 1 ? <Kitchen/> : chapter === 2 ? <Photograph/> : chapter === 3 ? <Chip/> : <LastMemory/>}
    <path d="M0 0h320v5H0zm0 175h320v5H0zM0 0h5v180H0zm315 0h5v180h-5z" fill="#302a26" opacity=".3"/>
  </svg>;
}

export default function Cutscene({ chapter, onClose }: CutsceneProps) {
  const [page, setPage] = useState(0);
  const dialogRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const memory = memories[chapter];

  useEffect(() => { setPage(0); }, [chapter]);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    nextRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
      } else if (event.key === 'Tab' && dialogRef.current) {
        const buttons = Array.from(dialogRef.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
        if (!buttons.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    };
    const keepFocus = (event: FocusEvent) => {
      if (dialogRef.current && event.target instanceof Node && !dialogRef.current.contains(event.target)) nextRef.current?.focus();
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('focusin', keepFocus);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('focusin', keepFocus);
      if (previous?.isConnected) previous.focus();
      else document.querySelector<HTMLElement>('.journal-button, .next-dialogue')?.focus();
    };
  }, []);

  if (!memory) return null;
  const currentPage = Math.min(page, memory.pages.length - 1);
  const isLast = currentPage === memory.pages.length - 1;

  return <div className="cutscene-backdrop">
    <section ref={dialogRef} className="cutscene-dialog" role="dialog" aria-modal="true" aria-labelledby="cutscene-title" aria-describedby="cutscene-narration">
      <header className="cutscene-header">
        <div><div className="cutscene-kicker">✦ &nbsp; A MEMORY STIRS</div><h2 id="cutscene-title">{memory.title}</h2></div>
        <button type="button" className="cutscene-close" onClick={onClose} aria-label="Close memory">×</button>
      </header>
      <div className="cutscene-frame">
        <Illustration chapter={chapter}/>
        <div className="cutscene-place" aria-hidden="true">✦ &nbsp; {memory.place}</div>
        <div className="cutscene-glimmer cutscene-glimmer-one" aria-hidden="true"/><div className="cutscene-glimmer cutscene-glimmer-two" aria-hidden="true"/>
      </div>
      <div className="cutscene-story">
        <div className="cutscene-story-heading"><span>AN ECHO OF BEFORE</span><span>{String(currentPage + 1).padStart(2, '0')} / {String(memory.pages.length).padStart(2, '0')}</span></div>
        <p id="cutscene-narration" aria-live="polite" aria-atomic="true">{memory.pages[currentPage]}</p>
        <div className="cutscene-actions">
          <button type="button" className="cutscene-skip" onClick={onClose}>Skip memory</button>
          <div className="cutscene-dots" aria-hidden="true">{memory.pages.map((_, index) => <span key={index} className={index === currentPage ? 'is-current' : ''}/>)}</div>
          <button ref={nextRef} type="button" className="cutscene-next" onClick={() => isLast ? onClose() : setPage(currentPage + 1)}>{isLast ? 'Return to the story' : 'Next'} <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </section>
  </div>;
}