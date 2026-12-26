// Illustrative contact details only, without live links.
export default function ContactDetails({ className }) {
  return (
    <div className={className}>
      <div>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 3h2l2 5-2.3 2.3a16 16 0 0 0 6 6L16 14l5 2v2a3 3 0 0 1-3.4 3A18 18 0 0 1 3 6.4 3 3 0 0 1 6 3Z" />
        </svg>
        +971 4 000 0000
      </div>
      <div>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="m3 6 9 7 9-7" />
        </svg>
        info@saifi.example
      </div>
      <div className="sfa-menu-socials">
        <svg viewBox="0 0 24 24" role="img" aria-label="LinkedIn">
          <circle cx="5" cy="5" r="2.1" />
          <path d="M3.1 9h3.8v12H3.1zM9.5 9h3.6v1.65C14 9.36 15.15 8.7 17 8.7c3.5 0 4.3 2.17 4.3 5.58V21h-3.8v-6.15c0-1.48-.15-3-2-3s-2.2 1.38-2.2 2.9V21H9.5z" />
        </svg>
        <svg viewBox="0 0 24 24" role="img" aria-label="Instagram">
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="17.7" cy="6.4" r="1.3" />
        </svg>
        <svg viewBox="0 0 24 24" role="img" aria-label="Facebook">
          <path d="M14 22v-9h3.2l.55-3.65H14V7.1C14 6 14.44 5 16 5h2V1.9a22 22 0 0 0-3.05-.25C11.65 1.65 10 3.6 10 6.8v2.55H6.6V13H10v9Z" />
        </svg>
      </div>
    </div>
  )
}
