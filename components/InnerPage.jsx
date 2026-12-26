import '../styles/inner.css'

export default function InnerPage({ bannerClass, image, overlay, label, title, description, children }) {
  return (
    <>
      <div id="top" className={`sfa-inner-banner ${bannerClass}`}>
        <img
          className="sfa-inner-shot"
          src={image}
          width="2172"
          height="724"
          fetchPriority="high"
          alt=""
        />
        {overlay}
        <div className="sfa-wrap sfa-title">
          <small>{label}</small>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      <main className="sfa-inner-content">{children}</main>
    </>
  )
}
