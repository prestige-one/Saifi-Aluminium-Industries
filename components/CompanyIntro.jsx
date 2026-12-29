import InnerPageLink from './InnerPageLink'
import FactoryImage from './FactoryImage'
import copy from './content.json'

export default function CompanyIntro() {
  const { about, links } = copy
  return (
    <section id="about" className="sfa-pad">
      <div className="sfa-wrap sfa-intro">
        <FactoryImage />
        <div>
          <small>{links[1]}</small>
          <h2>{about.heading}</h2>
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <InnerPageLink href="/about-us">{about.cta}</InnerPageLink>
        </div>
      </div>
    </section>
  )
}
