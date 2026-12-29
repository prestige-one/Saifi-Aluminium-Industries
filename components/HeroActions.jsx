'use client'

import Link from 'next/link'
import content from './content.json'
import { useSite } from './SiteFrame'

export default function HeroActions({ href = content.products.href, label = 'Explore Our Solutions' }) {
  const { contact: enquire } = useSite()
  return (
    <div className="sfa-actions">
      <Link prefetch={false} className="sfa-primary" href={href}>
        {label}
      </Link>
      <button className="sfa-outline" onClick={enquire}>
        Get in Touch
      </button>
    </div>
  )
}
