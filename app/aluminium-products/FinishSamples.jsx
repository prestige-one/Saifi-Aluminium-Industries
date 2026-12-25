'use client'

import { useState } from 'react'

// Each origin zooms into a different strip of the same illustrative photograph.
const samples = [
  { name: 'Champagne', color: '#ebdeca', origin: '0% -2%', zoom: 4.6 },
  { name: 'Silver', color: '#bdc0c1', origin: '3% 13%', zoom: 3.1 },
  { name: 'Pewter', color: '#85878a', origin: '20% 47%', zoom: 3.1 },
  { name: 'Copper', color: '#a4795c', origin: '49% 53%', zoom: 3.1 },
  { name: 'Bronze', color: '#716058', origin: '76% 65%', zoom: 3.1 },
  { name: 'Graphite', color: '#373a3d', origin: '100% 87%', zoom: 4.1 },
]

export default function FinishSamples({ children }) {
  const [active, setActive] = useState(null)
  return (
    <div className="sfa-wrap sfa-samples">
      <figure>
        <img
          src="/finish.webp"
          width="623"
          height="623"
          loading="lazy"
          decoding="async"
          alt={active ? active.name + ' finish detail' : 'Illustrative brushed aluminium finishes'}
          style={
            active ? { transformOrigin: active.origin, transform: `scale(${active.zoom})` } : undefined
          }
        />
      </figure>
      <div>
        {children}
        <div className="sfa-palette" role="group" aria-label="Illustrative finish previews">
          {samples.map((sample) => (
            <button
              key={sample.name}
              type="button"
              style={{ '--sfa-metal': sample.color }}
              aria-label={sample.name + ' finish preview'}
              aria-pressed={active === sample}
              onClick={() => setActive(active === sample ? null : sample)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
