const photos = [
  'sky',
  'night',
  'sand',
  'extrusion-line',
  'extrusion-line-small',
  'louvers',
  'rail',
  'solar',
  'engineering',
  'finish',
  'profile',
  'hero',
  'villa',
  'tower',
]
const images = Object.fromEntries(photos.map((key) => [key, '/' + key + '.webp']))
export default { ...images, logo: '/logo.png', symbol: '/Saifi-S.svg', studio: images.sky }
