// Reserved for inner pages. Keep the current scroll position and fragment.
export default function Placeholder({ children, className }) {
  return (
    <a className={className} href="#" aria-disabled="true" onClick={(e) => e.preventDefault()}>
      {children}
    </a>
  )
}
