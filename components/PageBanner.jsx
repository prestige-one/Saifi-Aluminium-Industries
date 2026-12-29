import '../styles/inner.css'
export default function PageBanner({
  as: Tag = 'div',
  id = 'top',
  bannerClass,
  image,
  portrait,
  imageSize = [2172, 724],
  overlay,
  label,
  title,
  description,
  children,
}) {
  const shot = (
    <img
      className="sfa-inner-shot"
      src={image}
      width={imageSize[0]}
      height={imageSize[1]}
      fetchPriority="high"
      alt=""
    />
  )
  return (
    <Tag id={id} className={`sfa-inner-banner ${bannerClass}`}>
      {portrait ? (
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={portrait} />
          {shot}
        </picture>
      ) : (
        shot
      )}
      {overlay}
      <div className="sfa-wrap sfa-title">
        <small>{label}</small>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
    </Tag>
  )
}
