import React from 'react';
import { dimensions, EXPANSION_COSTS, ItemKind, ITEMS, STAFF, StaffKind, Tycoon, saleValue, tycoonRate } from './tycoon';
import './TycoonPanel.css';

type Props = {
  state: Tycoon;
  business: Tycoon;
  beans: number;
  building: boolean;
  selected: ItemKind;
  rotated: boolean;
  removing: boolean;
  onBuilding: (building: boolean) => void;
  onSelect: (kind: ItemKind) => void;
  onRotate: () => void;
  onRemoving: () => void;
  onExpand: () => void;
  onHire: (kind: StaffKind) => void;
  message: string;
};

export default function TycoonPanel({ state, business, beans, building, selected, rotated, removing, onBuilding, onSelect, onRotate, onRemoving, onExpand, onHire, message }: Props) {
  const { width, height } = dimensions(state.expansion);
  return <section className="tycoon" aria-labelledby="tycoon-title">
    <div className="tycoon-heading"><div><span className="tycoon-kicker">✦ &nbsp; MAKE IT YOURS</span><h2 id="tycoon-title">Café management</h2><p>Design directly in your shop, then welcome the cats back in.</p></div><button className="build-toggle" onClick={() => onBuilding(!building)} aria-pressed={building}>{building ? '✓ Done building' : '✎ Build & decorate'}</button></div>
    {building && <div className="build-controls">
      <div className="tycoon-subheading"><span>01</span><div><h3>Build and furnish</h3><p>Walls block paths; doors are walkable. To connect floors, place stairs at the same tile on each floor.</p></div></div>
      <div className="furniture-list">{(Object.keys(ITEMS) as ItemKind[]).map(kind => <button key={kind} className={`furniture-option ${!removing && selected === kind ? 'selected' : ''}`} aria-pressed={!removing && selected === kind} onClick={() => onSelect(kind)}><span className="furniture-icon">{ITEMS[kind].icon}</span><span className="furniture-copy"><strong>{ITEMS[kind].name}</strong><small>{ITEMS[kind].description}</small></span><b>✺ {ITEMS[kind].cost}</b></button>)}</div>
      <div className="plan-actions"><button onClick={onRotate} aria-pressed={rotated}>↻ Rotate {rotated ? '90°' : '0°'}</button><button className={removing ? 'active' : ''} onClick={onRemoving} aria-pressed={removing}>⌫ {removing ? 'Removing' : 'Remove item'}</button><button onClick={onExpand} disabled={state.expansion >= EXPANSION_COSTS.length || beans < EXPANSION_COSTS[state.expansion]}>{state.expansion >= EXPANSION_COSTS.length ? 'Fully expanded' : `Expand · ${EXPANSION_COSTS[state.expansion]} beans`}</button><span className="room-size">{width} × {height} TILES</span></div>
      <p className="plan-message" role="status">{message}</p>
    </div>}
    <div className="staff-section"><div className="tycoon-subheading"><span>✦</span><div><h3>Meet your team</h3><p>Hire helpers for a one-time cost. No wages.</p></div></div><div className="staff-list">{(Object.keys(STAFF) as StaffKind[]).map(kind => <div className="staff-card" key={kind}><span className="staff-icon">{STAFF[kind].icon}</span><div><strong>{STAFF[kind].name} <small>× {state.staff[kind]}</small></strong><p>{STAFF[kind].description}</p></div><button onClick={() => onHire(kind)} disabled={beans < STAFF[kind].cost || state.staff[kind] >= 100} aria-label={`Hire ${STAFF[kind].name} for ${STAFF[kind].cost} beans`}>✺ {STAFF[kind].cost}</button></div>)}</div></div>
    <div className="tycoon-summary"><span>✺ <strong>{saleValue(business)} beans</strong> per customer</span><span>♨ <strong>+{Number(tycoonRate(business).toFixed(1))} / sec</strong> from team, cafés &amp; machines</span></div>
  </section>;
}