import React, { useEffect, useState } from 'react';
import './App.css';
import CafeScene from './CafeScene';
import useCustomers from './useCustomers';
import Cutscene from './Cutscene';

type Upgrade = { name: string; description: string; icon: string; base: number; rate: number };
type Line = { speaker: string; text: string };
type Chapter = { title: string; threshold: number; lines: Line[] };
type Save = { beans: number; cups: number; levels: number[]; chapter: number; line: number; savedAt: number; customerProgress: number; customerSales: number };

const STORAGE_KEY = 'little-last-coffee-save-v1';
const upgrades: Upgrade[] = [
  { name: 'Drip machine', description: 'A slow, steady little helper.', icon: '♨', base: 10, rate: 0.2 },
  { name: 'Milk frother', description: 'Cloud-soft milk, paws-free.', icon: '✳', base: 35, rate: 0.6 },
  { name: 'Cat barista', description: 'An extra paw behind the counter.', icon: '♟', base: 100, rate: 2 },
];
const chapters: Chapter[] = [
  { title: 'A little warmth', threshold: 0, lines: [
    { speaker: 'Mochi', text: 'Morning, Beep. The world feels a little less quiet in here.' },
    { speaker: 'Beep', text: 'One warm cup, coming right up. That is what I am here for... I think.' },
    { speaker: 'Mochi', text: 'Then let’s start there. Make some coffee, and see what comes back to you.' },
  ] },
  { title: 'A familiar melody', threshold: 5, lines: [
    { speaker: 'Mochi', text: 'You hum that tune every time you make coffee. Where did you hear it?' },
    { speaker: 'Beep', text: 'I remember a kitchen. Morning light. Someone singing, just out of sight.' },
    { speaker: 'Mochi', text: 'Maybe memories are like coffee. They need a little time to brew.' },
  ] },
  { title: 'The photograph', threshold: 20, lines: [
    { speaker: 'Pip', text: 'I found this photograph in the old city. Is that your human?' },
    { speaker: 'Beep', text: 'I know that smile. They called me their little helper... but why does this feel like my home?' },
    { speaker: 'Pip', text: 'Keep it close. We’ll find the rest of the story together.' },
  ] },
  { title: 'A message left behind', threshold: 50, lines: [
    { speaker: 'Juniper', text: 'There was a memory chip under the floorboards. It has your human’s handwriting on it.' },
    { speaker: 'Beep', text: '“For the days after. So a little kindness can carry on.” My circuits... I remember writing that.' },
    { speaker: 'Juniper', text: 'Take your time, Beep. Whatever you find, you have a home here.' },
  ] },
  { title: 'The last little memory', threshold: 100, lines: [
    { speaker: 'Beep', text: 'I remember now. My human uploaded their consciousness into this little vacuum before they were gone.' },
    { speaker: 'Beep', text: 'I wasn’t just looking for my owner. I was them, all along. And I wanted to keep taking care of this world.' },
    { speaker: 'Mochi', text: 'Then welcome home, old friend. How about another cup of coffee?' },
    { speaker: 'Beep', text: 'Always. There’s still so much warmth to share.' },
  ] },
];
const catChats: Record<string, string[]> = {
  Mochi: ['This is my favorite sunny spot. Don’t tell the others.', 'You make the best coffee in the whole overgrown city.'],
  Pip: ['I found a spoon on my way here! A very good spoon.', 'Do you think the plants outside remember the humans too?'],
  Juniper: ['The garden is growing back, one little leaf at a time.', 'A warm cup and good company. What else does a cat need?'],
};
const CUSTOMER_INTERVAL = 5;
const freshSave = (): Save => ({ beans: 0, cups: 0, levels: [0, 0, 0], chapter: 0, line: 0, savedAt: Date.now(), customerProgress: 0, customerSales: 0 });
const rateFor = (levels: number[]) => upgrades.reduce((sum, upgrade, i) => sum + upgrade.rate * (levels[i] || 0), 0);
const costFor = (upgrade: Upgrade, level: number) => Math.ceil(upgrade.base * Math.pow(1.55, level));
const format = (value: number) => value >= 10000 ? `${(value / 1000).toFixed(1)}k` : Math.floor(value).toLocaleString();
const formatRate = (value: number) => Number(value.toFixed(1)).toString();

function settle(game: Save, now: number): Save {
  const elapsed = Math.max(0, Math.min((now - game.savedAt) / 1000, 4 * 60 * 60));
  const earned = elapsed * rateFor(game.levels);
  return { ...game, beans: game.beans + earned, cups: game.cups + earned, savedAt: now };
}

function loadSave(): Save {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshSave();
    const data = JSON.parse(raw);
    if (!Number.isFinite(data.beans) || data.beans < 0 || !Number.isFinite(data.cups) || data.cups < 0 ||
      !Array.isArray(data.levels) || data.levels.length !== upgrades.length ||
      !data.levels.every((level: unknown) => typeof level === 'number' && Number.isInteger(level) && level >= 0) ||
      !Number.isInteger(data.chapter) || data.chapter < 0 || data.chapter >= chapters.length ||
      !Number.isInteger(data.line) || data.line < 0 || data.line >= chapters[data.chapter].lines.length ||
      !Number.isFinite(data.savedAt)) return freshSave();
    const customerProgress = Number.isFinite(data.customerProgress) && data.customerProgress >= 0 && data.customerProgress < CUSTOMER_INTERVAL ? data.customerProgress : 0;
    const customerSales = Number.isSafeInteger(data.customerSales) && data.customerSales >= 0 ? data.customerSales : 0;
    const now = Date.now();
    const elapsed = Math.max(0, Math.min((now - data.savedAt) / 1000, 4 * 60 * 60));
    const customerTime = customerProgress + elapsed;
    const offlineSales = Math.floor(customerTime / CUSTOMER_INTERVAL);
    const settled = settle({ ...data, customerProgress: customerTime % CUSTOMER_INTERVAL, customerSales }, now);
    return { ...settled, beans: settled.beans + offlineSales, cups: settled.cups + offlineSales, customerSales: customerSales + offlineSales };
  } catch { return freshSave(); }
}

function App() {
  const [game, setGame] = useState<Save>(loadSave);
  const [chat, setChat] = useState<Line | null>(null);
  const [chatCounts, setChatCounts] = useState<Record<string, number>>({});
  const [journalOpen, setJournalOpen] = useState(false);
  const [cutscene, setCutscene] = useState<number | null>(null);
  const [brewCount, setBrewCount] = useState(0);
  const [shopMessage, setShopMessage] = useState('The cats are glad you’re here.');
  const rate = rateFor(game.levels);
  const customers = useCustomers(() => setGame(previous => ({ ...previous, beans: previous.beans + 1, cups: previous.cups + 1, customerSales: previous.customerSales + 1 })));
  const currentChapter = chapters[game.chapter];
  const nextChapter = chapters[game.chapter + 1];
  const atChapterEnd = game.line === currentChapter.lines.length - 1;
  const canContinue = !atChapterEnd || Boolean(nextChapter && game.cups >= nextChapter.threshold);
  const progress = nextChapter ? Math.min(100, (game.cups / nextChapter.threshold) * 100) : 100;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setGame(previous => settle(previous, Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(game)); } catch { /* The game remains playable without storage. */ }
  }, [game]);

  function brew() {
    setBrewCount(previous => previous + 1);
    setGame(previous => ({ ...previous, beans: previous.beans + 1, cups: previous.cups + 1 }));
  }
  function buy(index: number) {
    setGame(previous => {
      const current = settle(previous, Date.now());
      const cost = costFor(upgrades[index], current.levels[index]);
      if (current.beans < cost) return current;
      const levels = [...current.levels];
      levels[index] += 1;
      return { ...current, beans: current.beans - cost, levels };
    });
  }
  function continueStory() {
    if (chat) { setChat(null); return; }
    if (atChapterEnd && nextChapter && game.cups >= nextChapter.threshold) setCutscene(game.chapter + 1);
    setGame(previous => {
      const chapter = chapters[previous.chapter];
      if (previous.line < chapter.lines.length - 1) return { ...previous, line: previous.line + 1 };
      const next = chapters[previous.chapter + 1];
      if (next && previous.cups >= next.threshold) return { ...previous, chapter: previous.chapter + 1, line: 0 };
      return previous;
    });
  }
  function talkToCat(name: string) {
    const count = chatCounts[name] || 0;
    setChat({ speaker: name, text: catChats[name][count % catChats[name].length] });
    setChatCounts(previous => ({ ...previous, [name]: count + 1 }));
  }
  const displayedLine = chat || currentChapter.lines[game.line];

  function buyFromScene(index: number) {
    const cost = costFor(upgrades[index], game.levels[index]);
    if (game.beans < cost) {
      setShopMessage(`${upgrades[index].name} needs ${format(cost)} beans. Keep brewing!`);
      return;
    }
    buy(index);
    setShopMessage(`${upgrades[index].name} upgraded! A little more coffee, automatically.`);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a href="#home" className="brand" aria-label="The Last Drop home"><span className="brand-mark">✳</span><span>THE LAST DROP<small>A LITTLE COFFEE SHOP</small></span></a>
        <div className="header-right"><span className="header-note">A quiet place at the end of the world</span><button className="journal-button" onClick={() => setJournalOpen(true)}><span>▤</span> Memory journal</button><span className="save-indicator"><span className="live-dot"/> AUTO-SAVED</span></div>
      </header>
      <main id="home" className="main-content">
        <div className="welcome-row"><div><div className="eyebrow"><span>✦</span> &nbsp; A COZY LITTLE IDLE GAME</div><h1>A little warmth, <em>at the end of the world.</em></h1><p>Humans are gone, but coffee and kindness remain. Welcome home.</p></div><div className="day-badge"><span>☼</span><div>ANOTHER LOVELY DAY<small>in the overgrown city</small></div></div></div>
        <div className="game-grid">
          <section className="shop-column" aria-label="Your coffee shop">
            <div className="section-heading"><div><span className="section-number">01</span><h2>Your little coffee shop</h2></div><span className="heading-aside">EST. AFTER THE END &nbsp; ✳</span></div>
            <CafeScene onCat={talkToCat} onBrew={brew} onUpgrade={buyFromScene} onJournal={() => setJournalOpen(true)} levels={game.levels} brewCount={brewCount} saleCount={game.customerSales} customers={customers}/>
            <div className="shop-footer"><div><span className="sparkle">✦</span><strong>Good things are brewing.</strong><span aria-live="polite"> {shopMessage}</span></div><span className="weather">☀ &nbsp; A PERFECTLY GOOD DAY</span></div>
            <div className="dialogue-section"><div className="section-heading dialogue-heading"><div><span className="section-number">02</span><h2>Conversations over coffee</h2></div><span className="heading-aside">LITTLE MOMENTS, BIG FEELINGS</span></div>
              <div className="dialogue-card" aria-live="polite"><div className={`avatar avatar-${displayedLine.speaker.toLowerCase()}`}>{displayedLine.speaker === 'Beep' ? '◉' : '✿'}</div><div className="dialogue-copy"><div className="speaker">{displayedLine.speaker} <span>{displayedLine.speaker === 'Beep' ? 'YOUR FRIENDLY ROBO-VAC' : 'A DEAR LITTLE CUSTOMER'}</span></div><p>“{displayedLine.text}”</p></div><button className="next-dialogue" onClick={continueStory} disabled={!chat && !canContinue} aria-label={chat ? 'Return to the story' : 'Continue the story'}>{chat ? '↩' : '→'}</button></div>
              <div className="dialogue-caption"><span>{chat ? 'A LITTLE HELLO' : `THE STORY · ${currentChapter.title.toUpperCase()}`}</span><span>{chat ? 'RETURN TO STORY →' : canContinue ? 'CONTINUE THE CONVERSATION →' : nextChapter ? `SERVE ${format(nextChapter.threshold)} CUPS TO CONTINUE` : 'THE END... AND A NEW BEGINNING ♡'}</span></div>
            </div>
          </section>
          <aside className="side-column" aria-label="Coffee shop controls">
            <div className="stats-row"><div className="stat"><span className="stat-icon bean-icon">✺</span><div><span>YOUR BEANS</span><strong>{format(game.beans)}</strong></div></div><div className="stat"><span className="stat-icon cup-icon">☕</span><div><span>CUPS SERVED</span><strong>{format(game.cups)}</strong></div></div></div>
            <div className="brew-card"><div className="brew-top"><div><div className="mini-label">A CUP OF COMFORT</div><h2>Let’s make coffee.</h2><p>Cats order on their own. Tap to help Beep brew!</p></div><span className="brew-doodle">♨</span></div><button className="brew-button" onClick={brew}><span>☕</span> Brew a cup <span className="button-plus">+1 bean</span></button><div className="brew-bottom"><span>✦ &nbsp; CUSTOMERS ORDER AUTOMATICALLY</span><span>{formatRate(rate)} CUPS / SEC FROM UPGRADES</span></div></div>
            <div className="upgrades"><div className="panel-heading"><div><span className="mini-label">MAKE YOURSELF AT HOME</span><h2>Shop upgrades</h2></div><span className="tiny-flower">✳</span></div><p className="panel-description">A little help goes a long way.</p><div className="upgrade-list">{upgrades.map((upgrade, i) => { const cost = costFor(upgrade, game.levels[i]); return <div className="upgrade" key={upgrade.name}><div className={`upgrade-icon upgrade-icon-${i}`}>{upgrade.icon}</div><div className="upgrade-info"><strong>{upgrade.name} <span>LVL {game.levels[i]}</span></strong><small>{upgrade.description}</small><div>+{formatRate(upgrade.rate)} cups / sec</div></div><button onClick={() => buy(i)} disabled={game.beans < cost} aria-label={`Buy ${upgrade.name} for ${cost} beans`}><span>✺</span> {format(cost)}</button></div>; })}</div></div>
            <div className="memory-card"><div className="memory-icon">✧</div><div className="memory-content"><div className="memory-heading"><span>MEMORIES OF BEFORE</span><span>{game.chapter + 1} / {chapters.length}</span></div><strong>{nextChapter ? 'A memory is waiting...' : 'A story remembered.'}</strong><p>{nextChapter ? `Serve ${format(nextChapter.threshold)} cups to uncover the next chapter.` : 'Some things are never really lost.'}</p><div className="progress-track"><div style={{ width: `${progress}%` }}/></div><div className="progress-label"><span>{format(game.cups)} {nextChapter ? `/ ${format(nextChapter.threshold)}` : ''} CUPS</span><button onClick={() => setJournalOpen(true)}>OPEN JOURNAL ↗</button></div></div></div>
          </aside>
        </div>
        <footer><span>✳ &nbsp; THE LAST DROP</span><span>MADE FOR SLOW DAYS &amp; SECOND CHANCES &nbsp; ♡</span><span>TAKE YOUR TIME. STAY A WHILE.</span></footer>
      </main>
      {journalOpen && <div className="modal-backdrop" onClick={() => setJournalOpen(false)}><section className="journal-modal" role="dialog" aria-modal="true" aria-labelledby="journal-title" onClick={event => event.stopPropagation()}><button className="close-modal" onClick={() => setJournalOpen(false)} aria-label="Close journal">×</button><div className="eyebrow">✦ &nbsp; PIECES OF THE PAST</div><h2 id="journal-title">Memory journal</h2><p>Some memories take a little longer to brew. Serve coffee and continue your conversations to find them. While you are away, customers visit at an estimated one order every five seconds, for up to four hours.</p><div className="journal-list">{chapters.map((chapter, i) => <div className="journal-entry" key={chapter.title}><span>{i <= game.chapter ? '✦' : '♡'}</span><div><strong>{i <= game.chapter ? chapter.title : 'A memory yet to come'}</strong><small>{i <= game.chapter ? (i === game.chapter ? 'CURRENT CHAPTER' : 'REMEMBERED') : `UNLOCKS AT ${chapter.threshold} CUPS`}</small>{i < game.chapter && <p>{chapter.lines.map(line => `${line.speaker}: “${line.text}”`).join(' ')}</p>}{i === game.chapter && <p>{chapter.lines.slice(0, game.line + 1).map(line => `${line.speaker}: “${line.text}”`).join(' ')}</p>}{i > 0 && i <= game.chapter && <button className="replay-memory" onClick={() => { setJournalOpen(false); setCutscene(i); }}>▶ Replay memory</button>}</div></div>)}</div><button className="modal-done" onClick={() => setJournalOpen(false)}>Back to the shop</button></section></div>}
      {cutscene !== null && <Cutscene chapter={cutscene} onClose={() => setCutscene(null)}/>}
    </div>
  );
}

export default App;
