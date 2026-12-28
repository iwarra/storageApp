import { useState } from 'react'
import type { Credentials } from './authApi.ts'

// A shared account for people who want to try the project
const email = import.meta.env.VITE_DEMO_EMAIL
const password = import.meta.env.VITE_DEMO_PASSWORD

type DemoAccountBannerProps = {
  onAutofill: (credentials: Credentials) => void
}

function DemoAccountBanner({ onAutofill }: DemoAccountBannerProps) {
  const [isClosed, setIsClosed] = useState(false)

  if (isClosed || !email || !password) return null

  return (
    <aside className="demo-banner" aria-label="Demo account">
      <button type="button" onClick={() => onAutofill({ email, password })}>
        Autofill credentials
      </button>
      <p>
        Email: <strong>{email}</strong> | Password: <strong>{password}</strong>
      </p>
      <button
        type="button"
        className="demo-banner-close"
        aria-label="Close"
        onClick={() => setIsClosed(true)}
      >
        ×
      </button>
    </aside>
  )
}

export default DemoAccountBanner
