'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Remove the homepage restriction once the inner pages have been reviewed.
export function useHomepagePreview() {
  return usePathname() === '/'
}

export default function InnerPageLink({ children, href }) {
  if (useHomepagePreview()) {
    return (
      <button type="button" className="sfa-link" disabled>
        {children}
      </button>
    )
  }
  return (
    <Link className="sfa-link" href={href} prefetch={false}>
      {children}
    </Link>
  )
}
