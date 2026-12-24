import { getCountries, parsePhoneNumberFromString } from 'libphonenumber-js/max'

export const countries = getCountries().filter((code) => code !== 'AC' && code !== 'TA')
export const required = new Set(['firstName', 'email', 'phone', 'country'])
export const limits = {
  firstName: 80,
  company: 150,
  designation: 120,
  email: 254,
  phone: 32,
  country: 2,
  nature: 200,
  requirement: 300,
  additional: 2000,
}

function validEmail(value) {
  const parts = value.split('@')
  if (parts.length !== 2) return false
  const [name, domain] = parts
  const labels = domain.split('.')
  return (
    name.length <= 64 &&
    /^[a-z0-9!#$%&'*+/=?^_{}|~-]+(?:\.[a-z0-9!#$%&'*+/=?^_{}|~-]+)*$/i.test(name) &&
    labels.length >= 2 &&
    labels.every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part)) &&
    /^[a-z]{2,63}$/i.test(labels.at(-1))
  )
}

function validPhone(value, region) {
  if (!countries.includes(region) || !/^\+?[\d ().-]+$/.test(value)) return false
  const number = parsePhoneNumberFromString(value, { defaultCountry: region, extract: false })
  return number?.country === region && number.isValid()
}

// Run the same checks in the form and again on the server. No client result is trusted.
export function validateEnquiry(data) {
  const errors = {}
  for (const [field, max] of Object.entries(limits)) {
    const raw = data[field] === undefined ? '' : data[field]
    if (
      typeof raw !== 'string' ||
      raw.length > max ||
      /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(raw) ||
      (field !== 'additional' && /[\r\n\t]/.test(raw))
    ) {
      errors[field] = 'Enter valid text up to ' + max + ' characters.'
      continue
    }
    const value = raw.trim()
    if (!value && !required.has(field)) continue
    switch (field) {
      case 'firstName':
        if (!/^\p{L}[\p{L}\p{M} .’ʼ'\u200C\u200D-]*$/u.test(value))
          errors.firstName = 'Enter your first name.'
        break
      case 'email':
        if (!validEmail(value)) errors.email = 'Enter a valid email address.'
        break
      case 'phone':
        if (!validPhone(value, data.phoneRegion))
          errors.phone = 'Enter a valid number for the selected dialling code.'
        break
      case 'country':
        if (!countries.includes(value)) errors.country = 'Select your country.'
        break
    }
  }
  return errors
}
