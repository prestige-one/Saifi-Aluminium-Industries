import InnerPage from '../../components/InnerPage'
import EnquiryForm from '../../components/EnquiryForm'
import ContactDetails from '../../components/ContactDetails'
import copy from '../../components/content.json'
import './contact.css'

export const metadata = {
  title: 'Contact Saifi Aluminium Industries | Business Enquiries UAE',
  description:
    'Connect with Saifi Aluminium Industries for aluminium requirements, industrial collaborations and business partnership enquiries in the UAE.',
}

export default function ContactPage() {
  return (
    <InnerPage
      bannerClass="sfa-contact-banner"
      image="/contact-executive.webp"
      label={copy.links[7]}
      title={
        <>
          Let’s Shape the <br />
          Future Together
        </>
      }
      description="At Saifi Aluminium Industries, we believe that meaningful industrial progress begins with collaboration."
    >
      <section className="sfa-pad">
        <div className="sfa-wrap sfa-reach">
          <div className="sfa-contact-copy">
            <h2>
              Business &amp; Partnership <br />
              Enquiries
            </h2>
            <p>
              Whether you are exploring aluminium requirements, potential business partnerships, future
              manufacturing opportunities or technical collaborations, we welcome the opportunity to
              connect.
            </p>
            <div className="sfa-office">
              <div className="sfa-office-id">
                <img src="/Saifi-S.svg" alt="" width="35" height="52" />
                <div>
                  <h3>Saifi Aluminium Industries</h3>
                  <p>{copy.hero[4]}</p>
                </div>
              </div>
              <div className="sfa-location">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                United Arab Emirates
              </div>
              <ContactDetails className="sfa-office-contacts" />
            </div>
          </div>
          <section
            className="sfa-inline-enquiry"
            id="sfa-contact-enquiry"
            tabIndex={-1}
            aria-labelledby="sfa-inline-title"
          >
            <h2 id="sfa-inline-title">Connect With Us</h2>
            <p>
              Connect with our team to discuss your requirements and explore opportunities with Saifi
              Aluminium Industries.
            </p>
            <EnquiryForm inline />
          </section>
        </div>
      </section>
    </InnerPage>
  )
}
