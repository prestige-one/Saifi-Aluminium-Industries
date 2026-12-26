import InnerPage from '../../components/InnerPage'
import HeroLoop from '../../components/HeroLoop'
import PageIntro from '../../components/PageIntro'
import { IndustryGrid, IndustryClosing } from '../../components/IndustrySections'
import copy from '../../components/content.json'
import './manufacturing.css'

export const metadata = {
  title: 'Aluminium Manufacturing Vision | Saifi Aluminium Industries',
  description:
    'Explore Saifi Aluminium Industries’ approach to aluminium manufacturing, production technology, quality management and engineering innovation.',
}

const production = [
  {
    title: 'Advanced Production Technology',
    description:
      'Our vision is to embrace modern manufacturing technologies that support production efficiency, dimensional accuracy and consistent product quality.',
    image: '/manufacturing-production.webp',
    alt: 'Automated handling equipment above rows of aluminium profiles',
  },
  {
    title: 'Material Integrity',
    description:
      'The performance of every aluminium product begins with its material composition. Our approach places importance on material selection, technical specifications and suitability for intended applications.',
    image: '/manufacturing-billets.webp',
    alt: 'Stacked cylindrical aluminium billets',
  },
]
const operations = [
  {
    title: 'Engineering & Innovation',
    description:
      'By embracing evolving engineering methodologies and industrial technologies, we seek to develop manufacturing capabilities that respond to changing market requirements.',
    image: '/manufacturing-design.webp',
    alt: 'Aluminium profile resting on a technical drawing',
  },
  {
    title: 'Operational Excellence',
    description:
      'Our ambition is to build an industrial operation founded on efficiency, workplace safety, accountability and responsible resource management.',
    image: '/manufacturing-operations.webp',
    alt: 'Long production lines inside a manufacturing hall',
  },
]

export default function ManufacturingPage() {
  return (
    <InnerPage
      bannerClass="sfa-manufacturing-banner"
      image="/manufacturing-hero.webp"
      overlay={<HeroLoop src="/manufacturing-pour.mp4" />}
      label={copy.links[4]}
      title={
        <>
          Where Engineering <br />
          Meets Industrial Ambition
        </>
      }
      description="Building the foundations of a precision-driven manufacturing enterprise."
    >
      <PageIntro
        label={copy.manufacturing.label}
        title={
          <>
            Manufacturing <br />
            for the Future
          </>
        }
      >
        <p>
          The aluminium industry continues to evolve through advancements in production technology,
          material engineering and manufacturing efficiency.
        </p>
        <p>
          At Saifi Aluminium Industries, our manufacturing vision is centred on establishing an
          industrial framework that brings these elements together, with quality, consistency and
          operational excellence at its core.
        </p>
        <p>
          Our approach is guided by the objective of developing manufacturing capabilities that respond
          to modern industrial requirements while supporting sustainable, long-term business growth.
        </p>
      </PageIntro>
      <IndustryGrid items={production} />
      <section className="sfa-pad sfa-metrology">
        <div className="sfa-wrap">
          <div>
            <small>03</small>
            <h2>Quality Management</h2>
            <p>
              We aim to establish structured quality management practices across the production
              lifecycle, with an emphasis on inspection, process control and continuous improvement.
            </p>
          </div>
        </div>
      </section>
      <IndustryGrid items={operations} start={4} />
      <IndustryClosing
        title={
          <>
            A Foundation for <br />
            Industrial Growth
          </>
        }
      >
        Every stage of our development reflects a long-term commitment to building a manufacturing
        enterprise that can evolve alongside the needs of modern industries.
      </IndustryClosing>
    </InnerPage>
  )
}
