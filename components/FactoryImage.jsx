import images from './images'

export default function FactoryImage() {
  return (
    <figure>
      <img
        src={images['extrusion-line']}
        srcSet={`${images['extrusion-line-small']} 800w, ${images['extrusion-line']} 1440w`}
        sizes="(max-width: 800px) 90vw, (max-width: 1100px) 700px, (max-width: 1600px) 45vw, 720px"
        loading="lazy"
        decoding="async"
        width="1440"
        height="1080"
        alt="Aluminium profiles on a roller conveyor inside an extrusion factory"
      />
    </figure>
  )
}
