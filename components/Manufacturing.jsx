import InnerPageLink from './InnerPageLink'
import ProfileScan from './ProfileScan'

function PanelInspection() {
  return (
    <figure className="sfa-panel-inspection">
      <img
        src="/sfa-panel-scan.webp"
        width="1536"
        height="1024"
        alt="Optical inspection of a perforated aluminium façade panel"
        decoding="async"
        loading="lazy"
      />
      <svg viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M593 655L1110 514" stroke="white" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </figure>
  )
}

export default function Manufacturing({ content, children, inspection = false }) {
  return (
    <section
      id="manufacturing"
      className={inspection ? 'sfa-inspection sfa-pad' : undefined}
      aria-labelledby="sfa-vision-title"
    >
      <div className={inspection ? 'sfa-wrap sfa-intro' : 'sfa-wrap sfa-vision'}>
        {inspection && <PanelInspection />}
        <div className="sfa-process">
          <small>{content.label}</small>
          <h2 id="sfa-vision-title">{content.heading}</h2>
          {children ?? <p>{content.intro}</p>}
          <InnerPageLink href={content.href}>{content.cta}</InnerPageLink>
        </div>
        {!inspection && <ProfileScan />}
      </div>
    </section>
  )
}
