'use client'

import { useState } from 'react'

const mission =
  'To help builders deliver durable façades by manufacturing, installing and maintaining aluminium and glass systems to their project specifications.'

export default function CompanyGoals({ vision }) {
  const [selected, select] = useState(0)
  return (
    <div className="sfa-company-goals">
      <div role="group" aria-label="Company goals">
        {['Our Vision', 'Our Mission'].map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => select(i)}
            aria-pressed={selected === i}
            aria-controls="sfa-goal-description"
          >
            {label}
          </button>
        ))}
      </div>
      <p id="sfa-goal-description" aria-live="polite">
        <span aria-hidden={selected !== 0}>{vision}</span>
        <span aria-hidden={selected !== 1}>{mission}</span>
      </p>
    </div>
  )
}
