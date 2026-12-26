import InnerPage from '../../components/InnerPage'
import PageIntro from '../../components/PageIntro'
import { IndustryClosing } from '../../components/IndustrySections'
import copy from '../../components/content.json'
import './sustainability.css'

export const metadata = {
  title: 'Sustainable Aluminium Manufacturing | Saifi Aluminium',
  description:
    'Discover Saifi Aluminium Industries’ sustainability vision, focused on material efficiency, aluminium recyclability and responsible industrial growth.',
}

function Principle({ icon, title, children }) {
  return (
    <article>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {icon}
      </svg>
      <div>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </article>
  )
}

function PrinciplePair({ image, alt, width, height, children }) {
  return (
    <div className="sfa-sustain-row">
      <figure>
        <img src={image} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      </figure>
      <div>{children}</div>
    </div>
  )
}

export default function SustainabilityPage() {
  return (
    <InnerPage
      bannerClass="sfa-sustainability-banner"
      image="/sustainability-hero.webp"
      label={copy.links[5]}
      title={
        <>
          A Material for Tomorrow. <br />A Responsibility Today
        </>
      }
    >
      <PageIntro
        className="sfa-purpose"
        title={
          <>
            Responsible <br />
            Manufacturing <br />
            Begins With Vision
          </>
        }
      >
        <p>
          The future of industrial development depends on the ability to balance economic progress with
          responsible resource management.
        </p>
        <p>
          Aluminium offers significant potential in this transition. Its recyclability, durability and
          adaptability make it an important material in the development of more resource-efficient
          products and industrial systems.
        </p>
        <p>
          At Saifi Aluminium Industries, sustainability is an integral consideration in our vision for
          future manufacturing operations.
        </p>
      </PageIntro>
      <section className="sfa-pad sfa-sustain-principles">
        <div className="sfa-wrap">
          <PrinciplePair
            image="/sustainability-profiles.webp"
            alt="Cut aluminium profiles beside short offcuts collected for recycling"
            width={1536}
            height={1024}
          >
            <Principle
              title="Material Efficiency"
              icon={
                <>
                  <path d="M4 7h30v26H4zM4 20h30M19 20v13M24 7v13" />
                  <path stroke="#d6a400" strokeWidth="2.1" d="m8 13 3 3 7-7M28 25h2m-2 4h2" />
                </>
              }
            >
              Our ambition is to encourage efficient material utilisation and minimise avoidable waste
              through considered manufacturing practices.
            </Principle>
            <Principle
              title="Circularity &amp; Recycling"
              icon={
                <>
                  <ellipse rx="11" ry="11" cx="14" cy="20" />
                  <ellipse rx="11" ry="11" cx="26" cy="20" />
                  <path
                    stroke="#d6a400"
                    strokeWidth="2.1"
                    d="M20 10.78a11 11 0 0 1 0 18.44 11 11 0 0 1 0-18.44Z"
                  />
                </>
              }
            >
              Aluminium’s ability to be repeatedly recycled creates opportunities to support circular
              material practices and responsible resource management.
            </Principle>
          </PrinciplePair>
          <PrinciplePair
            image="/sustainability-solar.webp"
            alt="Rows of solar panels on an industrial rooftop at sunrise"
            width={1086}
            height={722}
          >
            <Principle
              title="Energy-Conscious Manufacturing"
              icon={
                <>
                  <path d="M11.5 7a15 15 0 0 0-1 25m18-25a15 15 0 0 1 1 25" />
                  <path stroke="#d6a400" strokeWidth="1.9" d="m23 3-13 19h9l-2 14 13-20h-9Z" />
                </>
              }
            >
              As we develop our industrial capabilities, we aim to evaluate technologies and processes
              that support energy efficiency and responsible production.
            </Principle>
            <Principle
              title="Responsible Industrial Growth"
              icon={
                <>
                  <path d="M4 33h32M7 29V18h6v11m4 0V13h6v16m4 0V7h6v22" />
                  <path stroke="#d6a400" strokeWidth="2.1" d="m4 9 3 3 8-8" />
                </>
              }
            >
              Our approach to sustainability is guided by a long-term perspective, recognising the
              importance of environmental responsibility, workplace safety and continuous improvement.
            </Principle>
          </PrinciplePair>
        </div>
      </section>
      <IndustryClosing
        title={
          <>
            Our Commitment <br />
            to the Future
          </>
        }
      >
        We aspire to build an industrial enterprise where progress is measured not only by production
        capabilities but also by the responsibility with which those capabilities are developed.
      </IndustryClosing>
    </InnerPage>
  )
}
