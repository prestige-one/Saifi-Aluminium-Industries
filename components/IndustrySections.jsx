import '../styles/industry-sections.css'

export function IndustryGrid({ items, start = 1 }) {
  return (
    <section className="sfa-pad sfa-sectors">
      <div className="sfa-wrap sfa-sector-grid">
        {items.map(({ title, description, image, alt }, index) => (
          <article key={title}>
            <img src={image} alt={alt} width="1254" height="618" loading="lazy" decoding="async" />
            <small>{String(start + index).padStart(2, '0')}</small>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function IndustryClosing({ title, children }) {
  return (
    <section className="sfa-pad">
      <div className="sfa-wrap sfa-preface sfa-collaboration">
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </section>
  )
}
