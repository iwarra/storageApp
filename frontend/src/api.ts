const apiUrl = import.meta.env.VITE_API_URL

if (!apiUrl) {
  throw new Error(
    'VITE_API_URL is not set. Add it to frontend/.env.local or to the Netlify environment.',
  )
}

async function get(path: string, signal: AbortSignal): Promise<void> {
  const response = await fetch(`${apiUrl}${path}`, { signal })

  if (!response.ok) {
    throw new Error(`${path} responded with ${response.status}`)
  }
}

// The API checks
export const checkApi = (signal: AbortSignal) => get('/health', signal)
export const checkDatabase = (signal: AbortSignal) => get('/health/db', signal)
