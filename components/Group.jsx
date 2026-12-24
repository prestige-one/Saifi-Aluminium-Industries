import Placeholder from './Placeholder'
import React from 'react'

export default function Group({ content }) {
  return (
    <section id="group" className="sfa-pad" aria-labelledby="sfa-group-heading">
      <div className="sfa-wrap sfa-legacy">
        <div className="sfa-legacy-title">
          <small>Saifi Group</small>
          <h2 id="sfa-group-heading">{content.heading}</h2>
        </div>
        <div className="sfa-legacy-body">
          {content.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <Placeholder className="sfa-link">{content.cta}</Placeholder>
      </div>
    </section>
  )
}
