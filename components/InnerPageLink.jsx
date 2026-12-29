'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Remove the homepage restriction once the inner pages have been reviewed.
export function useHomepagePreview() {
  return usePathname() === '/'
}

export default function InnerPageLink({ children, className = 'sfa-link', href, onNavigate }) {
  if (useHomepagePreview()) {
    return (
      <button type="button" className={className} disabled>
        {children}
      </button>
    )
  }
  return (
    <Link className={className} href={href} prefetch={false} onNavigate={onNavigate}>
      {children}
    </Link>
  )
}
