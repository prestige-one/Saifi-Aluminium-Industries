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
  'tower',
  'villa',
  'industry-architecture',
  'sfa-office-interiors',
]
const images = Object.fromEntries(photos.map((key) => [key, '/' + key + '.webp']))
export const photoAlt = {
  'sfa-office-interiors': 'Aluminium-framed glass partitions enclosing a meeting room',
  villa: 'Aluminium-framed sliding glass doors opening onto a courtyard',
  'industry-architecture': 'Glazed corner of a contemporary commercial building',
  louvers: 'Metal sunshades on a glazed building façade',
}
export default { ...images, logo: '/logo.png', symbol: '/Saifi-S.svg', studio: images.sky }
