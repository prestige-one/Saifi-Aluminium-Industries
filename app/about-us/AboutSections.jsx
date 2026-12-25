import copy from '../../components/content.json'

export function Heritage() {
  return (
    <section className="sfa-lineage sfa-pad">
      <svg viewBox="0 0 820 420" fill="none" strokeWidth=".8" aria-hidden="true">
        {Array.from({ length: 38 }, (_, i) => (
          <path
            key={i}
            d={`M-80 ${55 + i * 6.7} Q153 ${408 + i * 1.2} 395 ${230 + i * 3.7} T802 ${-52 + i * 10}`}
            stroke={i === 6 ? '#edbe50' : '#acbbc7'}
            opacity={i === 6 ? 0.7 : 0.11 + i * 0.003}
          />
        ))}
      </svg>
      <div className="sfa-wrap sfa-origin">
        <time className="sfa-year" dateTime="1968">
          1968
        </time>
        <div className="sfa-rooted">
          <small>Saifi Group Heritage</small>
          <h2>
            An Established Legacy.
            <br />A New Industrial Frontier
          </h2>
          <p>{copy.group.body[0]}</p>
        </div>
      </div>
    </section>
  )
}

const icons = [
  <>
    <path d="M6 9h36v6H6z M10 9V4 M11 15v17l7 6v-9l-3-3V15 M30 15v11l-3 3v9l7-6V15 M26 8h11v9H26z M41 12h5" />
    <path stroke="#c49509" d="M8 42h30M14 39v6m18-6v6M19 9v3m4-3v3" />
  </>,
  <>
    <path d="M24 3c7 5 13 6 17 7v12c0 9-6 17-17 23C13 39 7 31 7 22V10c4-1 11-2 17-7Z" />
    <path d="m16 23 6 6 11-12" stroke="#c49509" strokeWidth="2.3" />
  </>,
  <>
    <path d="m24 3 19 11-19 11L5 14Z M5 14v20l19 11 19-11V14M24 25v20" />
    <path d="m5 24 19 11 19-11m-28-4 18-11M15 9l18 11v9" stroke="#c49509" />
  </>,
  <>
    <path d="M38 9A19 19 0 1 0 43 26M13 35Q22 22 33 16M22 28C10 14 29 12 39 10c-1 17-6 24-17 18Z" />
    <path d="M30 5q9 2 12 11m-7-1 7 1 1-7" stroke="#c49509" />
  </>,
]

export function CoreValues() {
  return (
    <section className="sfa-pad">
      <div className="sfa-wrap sfa-core">
        <h2>Our Core Values</h2>
        <div className="sfa-four">
          {copy.values.items.map(([name, description], i) => (
            <article key={name}>
              <svg
                viewBox="0 0 48 48"
                width="46"
                height="46"
                stroke="#2a3037"
                strokeWidth="1.55"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                aria-hidden="true"
              >
                {icons[i]}
              </svg>
              <h3>{name}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Leadership() {
  return (
    <section className="sfa-pad">
      <div className="sfa-wrap sfa-letter">
        <div>
          <h2>
            <small>Leadership Message</small>
          </h2>
          <blockquote className="sfa-words">“{copy.group.body[1]}”</blockquote>
          <div className="sfa-sign">{copy.name}</div>
        </div>
        <figure>
          <img
            src="/leadership-1440.webp"
            srcSet="/leadership-768.webp 768w, /leadership-1440.webp 1440w"
            sizes="(max-width: 800px) 90vw, (max-width: 1333px) 42vw, 548px"
            width="1440"
            height="960"
            loading="lazy"
            decoding="async"
            alt="Sunlight falling across aluminium profiles in a factory hall"
          />
        </figure>
      </div>
    </section>
  )
}
