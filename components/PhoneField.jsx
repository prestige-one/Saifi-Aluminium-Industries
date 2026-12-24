import { useState } from 'react'
import { getCountryCallingCode } from 'libphonenumber-js/max'
import { countries } from './enquiry'

const names = new Intl.DisplayNames(['en'], { type: 'region' })
export const regions = countries
  .map((code) => ({
    code,
    name: names.of(code),
    dial: '+' + getCountryCallingCode(code),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'))

export default function PhoneField(props) {
  const [region, setRegion] = useState('AE')
  return (
    <div className="sfa-phone">
      <div className="sfa-dial">
        <img src={'/flags/' + region.toLowerCase() + '.svg'} width="24" height="18" alt="" />
        <span aria-hidden="true">+{getCountryCallingCode(region)}</span>
        <select
          name="phoneRegion"
          aria-label="Phone country code"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          {regions.map(({ code, name, dial }) => (
            <option key={code} value={code}>
              {name} ({dial})
            </option>
          ))}
        </select>
      </div>
      <input {...props} type="tel" inputMode="tel" autoComplete="tel-national" />
    </div>
  )
}
