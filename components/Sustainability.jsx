import React from 'react'

const symbols = [
  <>
    <circle cx="24" cy="24" r="16" />
    <path d="M24 2v13m0 18v13M2 24h13m18 0h13" />
    <circle cx="24" cy="24" r="4" fill="currentColor" stroke="none" />
  </>,
  <>
    <path d="M24 3c5 4 11 6 17 7v12c0 11-10 19-17 23C17 41 7 33 7 22V10c6-1 12-3 17-7Z" />
    <path d="m16 23 6 6 11-12" />
  </>,
  <>
    <path d="m24 3 20 11-20 11L4 14 24 3Zm-14 18-6 3 20 11 20-11-6-3M10 31l-6 3 20 11 20-11-6-3" />
  </>,
  <>
    <path d="M11 36C1 13 28 14 41 4c1 17-2 40-26 35M4 45l26-26m-10 10v-7m-4 11h10" />
    <path d="M5 26a20 20 0 0 1 22-22M43 21a20 20 0 0 1-22 23" opacity=".65" />
  </>,
]

export default function Sustainability({ label, content }) {
  return (
    <section id="sustainability" className="sfa-pad" aria-labelledby="sfa-sustain-title">
      <div className="sfa-wrap">
        <small>{label}</small>
        <h2 id="sfa-sustain-title">{content.heading}</h2>
        <ul className="sfa-principles">
          {content.items.map(([title, body], i) => (
            <li key={title}>
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {symbols[i]}
              </svg>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
