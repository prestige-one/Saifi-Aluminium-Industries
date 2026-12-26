export default function PageIntro({ label, title, children, className = '' }) {
  return (
    <section className="sfa-pad">
      <div className={`sfa-wrap sfa-preface ${className}`.trim()}>
        <div>
          {label && <small>{label}</small>}
          <h2>{title}</h2>
        </div>
        <div>{children}</div>
      </div>
    </section>
  )
}
