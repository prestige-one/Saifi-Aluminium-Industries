import { limits, validateEnquiry } from '../../../components/enquiry'

const maxBytes = 16384
const invalid = (status) => Response.json({ valid: false }, { status })

export async function POST(request) {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    return invalid(415)
  if (!request.body) return invalid(400)
  if (Number(request.headers.get('content-length')) > maxBytes) return invalid(413)
  let data
  try {
    const reader = request.body.getReader()
    const decoder = new TextDecoder('utf-8', { fatal: true })
    let body = '',
      size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        return invalid(413)
      }
      body += decoder.decode(value, { stream: true })
    }
    data = JSON.parse(body + decoder.decode())
  } catch {
    return invalid(400)
  }
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).some((key) => key !== 'phoneRegion' && !Object.hasOwn(limits, key))
  )
    return invalid(400)
  const errors = validateEnquiry(data)
  if (Object.keys(errors).length) return Response.json({ valid: false, errors }, { status: 422 })

  // Preview only. Discard the payload without storing, logging or forwarding it.
  return Response.json({ valid: true, preview: true })
}
