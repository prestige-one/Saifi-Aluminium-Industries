import InnerPage from '../../components/InnerPage'
import PageIntro from '../../components/PageIntro'
import copy from '../../components/content.json'
import './products.css'

export const metadata = {
  title: 'Aluminium Products & Industrial Solutions | Saifi Aluminium',
  description:
    'Explore the product vision of Saifi Aluminium Industries, focused on aluminium profiles, architectural applications and industrial material solutions.',
}

const profiles = [
  {
    title: 'Aluminium Extrusions',
    description:
      'Aluminium extrusion enables the development of versatile profiles for structural, architectural and industrial applications. Our proposed extrusion portfolio is focused on dimensional precision, material performance and application-specific requirements.',
    image: '/profile-types.webp',
    alt: 'Corner bracket joining two extruded aluminium rails',
  },
  {
    title: 'Architectural Aluminium Profiles',
    description:
      'Designed around the evolving requirements of contemporary architecture, aluminium profiles offer functional versatility, structural efficiency and design flexibility for building façades, windows, doors and glazing applications.',
    image: '/villa.webp',
    alt: 'Aluminium frames supporting floor-to-ceiling glazing',
  },
  {
    title: 'Industrial Aluminium Profiles',
    description:
      'Industrial aluminium profiles support a wide range of engineering applications, from machinery frameworks to modular structures and specialised components.',
    image: '/automotive-profile.webp',
    alt: 'Vertical CNC end mill machining a flat aluminium component',
  },
]

function ProductCopy({ number, title, children }) {
  return (
    <div className="sfa-entry">
      <small>{number}</small>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

export default function ProductsPage() {
  return (
    <InnerPage
      bannerClass="sfa-products-banner"
      image="/products-hero.webp"
      label={copy.links[2]}
      title={
        <>
          Versatility in Material. <br />
          Precision in Form
        </>
      }
      description="Aluminium solutions for the evolving demands of modern industry."
    >
      <PageIntro
        label={copy.products.label}
        title={
          <>
            Material Solutions <br />
            for a Changing World
          </>
        }
      >
        <p>
          Aluminium has become an essential material across a diverse range of industries, offering a
          distinctive combination of lightweight performance, durability, adaptability and recyclability.
        </p>
        <p>
          Saifi Aluminium Industries envisions a diversified product portfolio developed around these
          inherent material advantages, with a focus on engineering requirements, architectural
          applications and industrial performance.
        </p>
        <p>
          Our product strategy is guided by the ambition to address the specific requirements of
          businesses, contractors, consultants and industrial partners.
        </p>
      </PageIntro>
      <section className="sfa-pad sfa-products">
        <div className="sfa-wrap sfa-profiles">
          {profiles.map(({ title, description, image, alt }, index) => (
            <article key={title}>
              <figure>
                <img src={image} alt={alt} loading="lazy" decoding="async" />
              </figure>
              <ProductCopy number={`0${index + 1}`} title={title}>
                {description}
              </ProductCopy>
            </article>
          ))}
        </div>
      </section>
      <section className="sfa-pad sfa-custom">
        <div className="sfa-wrap sfa-custom-profile">
          <ProductCopy
            number="04"
            title={
              <>
                Custom Aluminium <br />
                Solutions
              </>
            }
          >
            Application-specific aluminium solutions bring together material selection, profile design
            and engineering considerations to address individual project requirements.
          </ProductCopy>
          <img
            src="/custom-section.webp"
            width="1536"
            height="1024"
            loading="lazy"
            decoding="async"
            alt="Aluminium window profile with its cross-section drawing"
          />
        </div>
      </section>
      <section className="sfa-pad">
        <div className="sfa-wrap sfa-facade">
          <ProductCopy
            number="05"
            title={
              <>
                Aluminium <br />
                Surface Finishing
              </>
            }
          />
          <p>
            Surface finishing enhances aluminium’s appearance, durability and suitability for different
            environmental and application requirements. Processes such as anodising and powder coating
            offer distinct functional and aesthetic advantages.
          </p>
          <img
            src="/finish-facade-2172.webp"
            srcSet="/finish-facade-1200.webp 1200w, /finish-facade-2172.webp 2172w"
            sizes="(max-width: 800px) 124vw, (max-width: 1333px) 90vw, 1200px"
            width="2172"
            height="724"
            loading="lazy"
            decoding="async"
            alt="Six metallic finishes on vertical aluminium fins along a glass façade"
          />
        </div>
      </section>
    </InnerPage>
  )
}
