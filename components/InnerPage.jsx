import SiteFrame, { Header } from './SiteFrame'
import '../styles/inner.css'

export default function InnerPage({ bannerClass, image, label, title, description, children }) {
  return (
    <SiteFrame>
      <div id="top" className={`sfa-inner-banner ${bannerClass}`}>
        <img
          className="sfa-inner-shot"
          src={image}
          width="2172"
          height="724"
          fetchPriority="high"
          alt=""
        />
        <Header />
        <div className="sfa-wrap sfa-title">
          <small>{label}</small>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      <main className="sfa-inner-content">{children}</main>
    </SiteFrame>
  )
}
