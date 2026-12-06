import React from 'react';
import './AnimatedCat.css';

export type CatDirection = 'front' | 'back' | 'left' | 'right' | 'threequarter';
export type CatAction = 'walk' | 'idle' | 'order' | 'sip';

export function catPalette(name: string): [string, string, string] {
  if (['Pip', 'Olive', 'Miso'].includes(name)) return ['#c8c9b9', '#828d82', '#f3ead2'];
  if (['Juniper', 'Biscuit', 'Willow'].includes(name)) return ['#a77c69', '#6d5149', '#e8c3a3'];
  return ['#e6a779', '#a66c50', '#f9d4ad'];
}

/** Articulated SVG animation: the 100-step CSS cycles interpolate parts, not hand-drawn frames. */
export default function AnimatedCat({ name, direction, action }: { name: string; direction: CatDirection; action: CatAction }) {
  const [fur, shade, light] = catPalette(name);
  const back = direction === 'back';
  const side = direction === 'left' || direction === 'right';
  const threequarter = direction === 'threequarter';
  return <g className={`animated-cat animated-cat--${action}`} data-cat-action={action} data-cat-direction={direction} aria-hidden="true" pointerEvents="none">
    <path d="M-23 23h46v5h-46z" fill="#674b3b" opacity=".22"/>
    <g transform={direction === 'left' ? 'scale(-1 1)' : undefined}>
      <g className="animated-cat-tail"><path d="M13 11h10V7h5V1h5v9h-5v5H13z" fill={shade}/><path d="M23 8h5V3h3v7h-5v3h-3z" fill={fur}/></g>
      <g className="animated-cat-body">
        <path d="M-18 4h36v5h4v15h-5v4h-34v-4h-5V9h4z" fill={shade}/>
        <path d="M-16 5h32v4h4v12h-4v4h-32v-4h-4V9h4z" fill={fur}/>
        {!back && <path d="M-7 12h14v11H-7z" fill={light} opacity=".65"/>}
        <g className="animated-cat-head">
          <path d="M-19-20h7v4h5v-3H7v3h5v-4h7v21h-3v6h-32V1h-3z" fill={shade}/>
          <path d="M-16-17h4v5h5v-4H7v4h5v-5h4V1h-3v4h-26V1h-3z" fill={fur}/>
          {!back && <path d="M-15-16h3v4h-3z M12-16h3v4h-3z" fill="#e8a08d"/>}
          {back ? <path d="M-7-12h14v3H-7z" fill={shade} opacity=".4"/> : side ? <><path d="M7-5h4v4H7z" fill="#443d37"/><path d="M13 0h5v3h-5z" fill={light}/><path d="M16 1h3v2h-3z" fill="#80564c"/></> : <><g className="animated-cat-eyes"><path d={threequarter ? 'M-8-5h4v4h-4z M8-5h4v4H8z' : 'M-10-5h4v4h-4z M6-5h4v4H6z'} fill="#443d37"/></g><path d={threequarter ? 'M3 0h5v3H3z' : 'M-2 0h4v3h-4z'} fill="#80564c"/><path d="M-4 3h8v2h-8z" fill={light}/></>}
        </g>
        <g className="animated-cat-paw animated-cat-paw--left"><path d="M-16 18h8v7h-8z" fill={light}/></g>
        <g className="animated-cat-paw animated-cat-paw--right"><path d="M8 18h8v7H8z" fill={light}/></g>
        {action === 'sip' && <g className="animated-cat-cup"><path d="M-7 10h14v11H-7z M7 12h4v6H7v-2h2v-2H7z" fill="#fff1cc"/><path d="M-5 11H5v4H-5z" fill="#a96b48"/></g>}
        {action === 'order' && <path className="animated-cat-wave" d="M12 5h5v-8h4v11h-9z" fill={light}/>}
      </g>
    </g>
  </g>;
}