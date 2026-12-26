'use client'
import Link from 'next/link'
import { useSite } from './SiteFrame'
import FactoryImage from './FactoryImage'
import Showcase from './Showcase'
import Hero from './Hero'
import Manufacturing from './Manufacturing'
import Sustainability from './Sustainability'
import Group from './Group'
import copy from './content.json'

const { links, about, products, industries, manufacturing, values, group } = copy
export default function Home() {
  const { enquiring, contact } = useSite()
  return (
    <>
      <Hero enquire={contact} />
      <main>
        <section id="about" className="sfa-pad">
          <div className="sfa-wrap sfa-intro">
            <FactoryImage />
            <div>
              <small>{links[1]}</small>
              <h2>{about.heading}</h2>
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <Link prefetch={false} className="sfa-link" href="/about-us">
                {about.cta}
              </Link>
            </div>
          </div>
        </section>
        <Group content={group} />
        <Showcase section={products} blocked={enquiring} />
        <Manufacturing content={manufacturing} />
        <Showcase industry section={industries} blocked={enquiring} />
        <Sustainability label={links[5]} content={values} />
      </main>
    </>
  )
}
