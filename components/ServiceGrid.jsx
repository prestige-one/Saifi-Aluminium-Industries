export default function ServiceGrid({ services, className = 'sfa-service-grid' }) {
  return (
    <div className={className}>
      {services.map(({ name, image, text }) => (
        <article key={name}>
          <div>
            <img src={'/' + image + '.webp'} loading="lazy" alt="" />
          </div>
          <h3>{name}</h3>
          <p>{text}</p>
        </article>
      ))}
    </div>
  )
}
