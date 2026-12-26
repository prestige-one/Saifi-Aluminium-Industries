import InnerPage from '../../components/InnerPage'
import { IndustryGrid, IndustryClosing } from '../../components/IndustrySections'
import PageIntro from '../../components/PageIntro'
import copy from '../../components/content.json'
import './industries.css'

export const metadata = {
  title: 'Industrial Aluminium Applications | Saifi Aluminium Industries',
  description:
    'Discover aluminium applications across architecture, construction, engineering, infrastructure, transportation and renewable energy.',
}

const sectors = [
  {
    title: 'Architecture & Construction',
    description:
      'Aluminium offers architects, developers and construction professionals the flexibility to create contemporary buildings that balance aesthetics, functionality and material performance. Potential applications include architectural façades, curtain wall systems, windows, doors, partitions and structural profiles.',
    image: '/industry-architecture.webp',
    alt: 'Aluminium curtain wall framing on a glazed building',
  },
  {
    title: 'Industrial & Mechanical Engineering',
    description:
      'Aluminium’s adaptability and lightweight characteristics support a broad range of industrial engineering applications. Potential applications include machinery frameworks, modular systems, equipment components and specialised industrial profiles.',
    image: '/industry-mechanical.webp',
    alt: 'Pneumatic gripper mounted on an aluminium machine frame',
  },
  {
    title: 'Infrastructure & Transportation',
    description:
      'As cities expand and transportation systems evolve, material efficiency remains a significant consideration in the development of modern infrastructure. Aluminium offers opportunities for lightweight, durable and adaptable components across selected infrastructure and transportation applications.',
    image: '/industry-transport.webp',
    alt: 'Passenger train on an elevated urban railway',
  },
  {
    title: 'Renewable Energy',
    description:
      'The development of renewable energy infrastructure continues to create demand for versatile and durable materials. Aluminium can support applications such as solar panel mounting structures, equipment frameworks and energy-related infrastructure.',
    image: '/industry-solar.webp',
    alt: 'Aluminium rail and clamp supporting a solar panel',
  },
]

export default function IndustriesPage() {
  return (
    <InnerPage
      bannerClass="sfa-industries-banner"
      image="/industries-hero.webp"
      label={copy.links[3]}
      title={
        <>
          Aluminium for a <br />
          World in Progress
        </>
      }
    >
      <PageIntro
        label={copy.industries.label}
        title={
          <>
            Supporting the <br />
            Evolving Needs of <br />
            Modern Industries
          </>
        }
      >
        <p>
          From the architecture of cities to the development of advanced engineering systems, aluminium
          continues to shape the way industries design, manufacture and build.
        </p>
        <p>
          Its distinctive combination of strength-to-weight performance, corrosion resistance,
          versatility and recyclability makes it a valuable material across numerous applications.
        </p>
        <p>
          Saifi Aluminium Industries aims to develop aluminium solutions aligned with the requirements of
          a diverse industrial landscape.
        </p>
      </PageIntro>
      <IndustryGrid items={sectors} />
      <IndustryClosing
        title={
          <>
            Building Industry <br />
            Partnerships
          </>
        }
      >
        Our vision is to establish collaborative relationships with businesses, engineering professionals
        and industrial stakeholders, developing a deeper understanding of their material requirements and
        future ambitions.
      </IndustryClosing>
    </InnerPage>
  )
}
