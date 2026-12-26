import { useEffect, useRef } from 'react'
import copy from './content.json'
import EnquiryForm from './EnquiryForm'

export default function Dialog({ close }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog ref={ref} className="sfa-modal" onClose={close} aria-labelledby="sfa-enquiry-title">
      <button className="sfa-close" onClick={() => ref.current.close()}>
        Close
      </button>
      <small>Business Enquiries</small>
      <h2 id="sfa-enquiry-title">{copy.contact.button}</h2>
      <EnquiryForm />
    </dialog>
  )
}
