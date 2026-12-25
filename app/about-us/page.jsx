import InnerPage from '../../components/InnerPage'
import FactoryImage from '../../components/FactoryImage'
import { CoreValues, Heritage, Leadership } from './AboutSections'
import './about.css'

export const metadata = {
  title: 'About Saifi Aluminium Industries | A Saifi Group Venture',
  description:
    'Discover the vision, mission and business heritage behind Saifi Aluminium Industries, a new industrial venture by Saifi Group.',
}

function Aim({ title, children }) {
  return (
    <article className="sfa-aim">
      <img
        src="/vision-mission-2172.webp"
        srcSet="/vision-mission-1368.webp 1368w, /vision-mission-2172.webp 2172w"
        sizes="(max-width: 800px) 180vw, (max-width: 1333px) 90vw, 1176px"
        width="2172"
        height="724"
        alt=""
        loading="lazy"
        decoding="async"
      />
      <h2>{title}</h2>
      <p>{children}</p>
    </article>
  )
}

export default function AboutPage() {
  return (
    <InnerPage
      bannerClass="sfa-about-banner"
      image="/about-hero.webp"
      label="About Us"
      title={
        <>
          An Industrial Vision
          <br />
          for a New Generation
        </>
      }
    >
      <section className="sfa-pad">
        <div className="sfa-story sfa-wrap">
          <div>
            <h2>Our Story</h2>
            <p>
              Saifi Aluminium Industries is a strategic business venture by Saifi Group, established with
              the vision of contributing to the advancement of the aluminium industry.
            </p>
            <p>
              Drawing upon the Group’s business heritage dating back to 1968, Saifi Aluminium Industries
              represents an expansion into a sector that plays a fundamental role in modern architecture,
              infrastructure, engineering and technological development.
            </p>
            <p>
              Our journey begins with a clear ambition: to build an industrial enterprise where
              engineering excellence, material innovation and responsible manufacturing form the
              foundations of long-term growth.
            </p>
            <p>
              As industries evolve and demand for versatile, efficient and durable materials continues to
              grow, Saifi Aluminium Industries aims to develop solutions that respond to the changing
              requirements of businesses and the built environment.
            </p>
          </div>
          <FactoryImage />
        </div>
      </section>
      <Heritage />
      <section className="sfa-about-vision sfa-pad">
        <div className="sfa-wrap sfa-goals">
          <Aim title="Our Vision">
            To advance the aluminium industry through engineering excellence, technological innovation
            and responsible manufacturing, creating enduring value for industries, communities and future
            generations.
          </Aim>
          <Aim title="Our Mission">
            To develop quality-focused aluminium solutions through modern manufacturing practices,
            continuous innovation and collaborative partnerships, creating long-term value for customers,
            industries and stakeholders.
          </Aim>
        </div>
      </section>
      <CoreValues />
      <section className="sfa-craft sfa-pad">
        <div className="sfa-wrap sfa-precise">
          <img
            className="sfa-plan"
            src="/precision.svg"
            width="800"
            height="468"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <div className="sfa-belief">
            <small>Our Philosophy</small>
            <h2>
              Progress Through
              <br />
              Precision
            </h2>
            <p>
              We believe that industrial excellence begins with an uncompromising approach to the
              fundamentals: material integrity, engineering precision, operational discipline and a
              commitment to continuous improvement. These principles form the foundation upon which Saifi
              Aluminium Industries is being built.
            </p>
          </div>
        </div>
      </section>
      <Leadership />
    </InnerPage>
  )
}
