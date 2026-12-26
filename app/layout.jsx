import SiteFrame from '../components/SiteFrame'
import '../styles/style.css'
import '../styles/finish.css'
import '../styles/cinema.css'
import '../styles/hero.css'
import '../styles/manufacturing.css'
import '../styles/sustainability.css'
import '../styles/site.css'
import '../styles/enquiry.css'
import '../styles/mobile-menu.css'

export const metadata = {
  title: 'Saifi Aluminium Industries | Aluminium Solutions UAE',
  description:
    'Discover Saifi Aluminium Industries, a new venture by Saifi Group focused on aluminium manufacturing, industrial innovation and engineering solutions.',
  icons: { icon: '/Saifi-S.svg' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href="/archivo.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <div id="sfa-root">
          <SiteFrame>{children}</SiteFrame>
        </div>
      </body>
    </html>
  )
}
