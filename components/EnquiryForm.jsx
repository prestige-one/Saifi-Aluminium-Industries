'use client'

import { useEffect, useRef, useState } from 'react'
import copy from './content.json'
import PhoneField, { regions } from './PhoneField'
import { limits, required, validateEnquiry } from './enquiry'

const { fields, cta } = copy.contact
const autocomplete = {
  firstName: 'given-name',
  email: 'email',
  company: 'organization',
  designation: 'organization-title',
  country: 'country',
}
const readForm = (form) => Object.fromEntries(new FormData(form))

function Field({ name, label, error }) {
  const id = 'sfa-enquiry-' + name
  const props = {
    id,
    name,
    required: required.has(name),
    autoComplete: autocomplete[name],
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? id + '-error' : undefined,
  }
  let input
  if (name === 'phone') input = <PhoneField {...props} maxLength={limits.phone} />
  else if (name === 'country')
    input = (
      <select {...props} defaultValue="">
        <option value="">Select country</option>
        {regions.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    )
  else if (name === 'additional') input = <textarea {...props} rows={3} maxLength={limits[name]} />
  else input = <input {...props} type={name === 'email' ? 'email' : 'text'} maxLength={limits[name]} />
  return (
    <div className="sfa-field" data-field={name}>
      <label htmlFor={id}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      {input}
      {error && (
        <p id={id + '-error'} className="sfa-error">
          {error}
        </p>
      )}
    </div>
  )
}

export default function EnquiryForm({ inline = false }) {
  const request = useRef(null)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  useEffect(() => () => request.current?.abort(), [])
  function showErrors(form, issues) {
    setErrors(issues)
    setStatus('idle')
    requestAnimationFrame(() => form.elements.namedItem(Object.keys(issues)[0])?.focus())
  }
  function change(e) {
    const name = e.target.name === 'phoneRegion' ? 'phone' : e.target.name
    if (status === 'failed' || status === 'preview') setStatus('idle')
    if (errors[name]) {
      const message = validateEnquiry(readForm(e.currentTarget))[name]
      setErrors({ ...errors, [name]: message })
    }
  }
  async function submit(e) {
    e.preventDefault()
    if (request.current) return
    const form = e.currentTarget
    const data = readForm(form)
    const issues = validateEnquiry(data)
    if (Object.keys(issues).length) return showErrors(form, issues)
    setErrors({})
    setStatus('checking')
    const controller = new AbortController()
    request.current = controller
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: controller.signal,
      })
      const result = await res.json()
      if (res.status === 422 && result.errors) return showErrors(form, result.errors)
      setStatus(res.ok && result.valid && result.preview ? 'preview' : 'failed')
    } catch {
      setStatus('failed')
    } finally {
      clearTimeout(timeout)
      request.current = null
    }
  }
  return (
    <form
      className="sfa-enquiry-form"
      method="post"
      action="/api/enquiries"
      noValidate
      onSubmit={submit}
      onChange={change}
    >
      {(inline || status !== 'preview') && (
        <>
          <fieldset disabled={status === 'checking'} className="sfa-fields">
            {Object.entries(fields).map(([name, label]) => (
              <Field key={name} name={name} label={label} error={errors[name]} />
            ))}
          </fieldset>
          {status === 'failed' && (
            <p role="alert" className="sfa-error">
              We couldn't validate your details. Please try again.
            </p>
          )}
        </>
      )}
      {status === 'preview' ? (
        <p
          role="status"
          className="sfa-notice"
          tabIndex={-1}
          ref={(node) => {
            node?.focus()
          }}
        >
          Preview only. Your details passed validation. Your enquiry has not been sent or saved.
        </p>
      ) : (
        <button className="sfa-primary" type="submit" disabled={status === 'checking'}>
          {status === 'checking' ? 'Checking…' : cta}
        </button>
      )}
    </form>
  )
}
