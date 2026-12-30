import CompanyIntro from '../components/CompanyIntro'
import Group from '../components/Group'
import Manufacturing from '../components/Manufacturing'
import Sustainability from '../components/Sustainability'
import CompanyGoals from '../components/CompanyGoals'
import BuildingApplications from '../components/BuildingApplications'
import ServiceGrid from '../components/ServiceGrid'
import PageBanner from '../components/PageBanner'
import HeroActions from '../components/HeroActions'
import copy from '../components/content.json'
import '../styles/production-hero.css'
import '../styles/cladding-home.css'

export const metadata = {
  title: 'Saifi Aluminium Industries | Architectural Aluminium & Glass UAE',
  description:
    'Aluminium façades, glass systems and architectural metalwork made in Umm Al Quwain, with installation and maintenance for building projects across the UAE.',
}

const services = [
  {
    name: 'Aluminium Manufacturing',
    image: 'sfa-fabrication',
    text: 'Façades, frames and custom metalwork.',
  },
  {
    name: 'Glass Manufacturing',
    image: 'sfa-glazing',
    text: 'Reflective glass and insulating glass units.',
  },
  {
    name: 'Installation & Maintenance',
    image: 'sfa-installation',
    text: 'Glazing, aluminium systems, ceilings and partitions.',
  },
  {
    name: 'Contracting Services',
    image: 'sfa-contracting',
    text: 'Exterior cladding and metal erection works.',
  },
]

export default function Page() {
  return (
    <>
      <PageBanner
        as="section"
        id="home"
        bannerClass="sfa-production-hero sfa-cladding-hero"
        image="/sfa-factory-team-hero.webp"
        portrait="/sfa-factory-team-portrait.webp"
        imageSize={[3344, 1882]}
        label={copy.name}
        title={copy.hero[4]}
        description="We manufacture, supply, install and maintain aluminium façades, glass systems and architectural metalwork."
      >
        <HeroActions href="#saifi-services" label="Explore Our Services" />
      </PageBanner>
      <main className="sfa-cladding-home">
        <CompanyIntro />
        <Group content={{ ...copy.group, cta: 'Read More' }} featured />
        <Manufacturing content={copy.manufacturing} inspection>
          <CompanyGoals vision={copy.manufacturing.intro} />
        </Manufacturing>
        <section className="sfa-pad" id="saifi-services">
          <div className="sfa-wrap">
            <small>What We Do</small>
            <h2>Products &amp; Services</h2>
            <ServiceGrid services={services} />
          </div>
        </section>
        <BuildingApplications />
        <Sustainability label={copy.links[5]} content={copy.values} />
      </main>
    </>
  )
}
