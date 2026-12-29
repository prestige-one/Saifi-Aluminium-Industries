'use client'

import Showcase from './Showcase'
import { useSite } from './SiteFrame'

const applications = {
  label: 'Applications',
  heading: 'Where Our Products Are Used',
  numbered: false,
  items: [
    ['Residential Buildings', 'villa'],
    ['Commercial & Retail', 'industry-architecture'],
    ['Hotels & Mixed-Use', 'tower'],
    ['Office Interiors', 'sfa-office-interiors'],
  ],
}

export default function BuildingApplications() {
  const { enquiring } = useSite()
  return <Showcase section={applications} industry blocked={enquiring} />
}
