export default {
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  devIndicators: false,
  async headers() {
    return [
      {
        source: '/saifi-hero-guide.pdf',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex' },
          { key: 'Content-Disposition', value: 'inline; filename="Saifi-Hero-Guide.pdf"' },
        ],
      },
      {
        source: '/:asset*.:ext(webp|woff2|svg|png)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
    ]
  },
}
