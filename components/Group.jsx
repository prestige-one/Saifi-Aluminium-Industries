import InnerPageLink from './InnerPageLink'
import React from 'react'

export default function Group({ content, featured = false }) {
  const body = content.body.map((p) => <p key={p}>{p}</p>)
  const action = <InnerPageLink href="/about-us#saifi-group">{content.cta}</InnerPageLink>
  if (featured) {
    return (
      <section id="group" className="sfa-group-feature" aria-labelledby="sfa-group-heading">
        <div className="sfa-wrap sfa-group-story">
          <div>
            <h2 id="sfa-group-heading">Saifi Group</h2>
            {body}
            {action}
          </div>
          <div className="sfa-group-date">
            <span>Since</span>
            <time className="sfa-metal-type" dateTime="1968">
              1968
            </time>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section id="group" className="sfa-pad" aria-labelledby="sfa-group-heading">
      <div className="sfa-wrap sfa-legacy">
        <div className="sfa-legacy-title">
          <small>Saifi Group</small>
          <h2 id="sfa-group-heading">{content.heading}</h2>
        </div>
        <div className="sfa-legacy-body">{body}</div>
        {action}
      </div>
    </section>
  )
}
