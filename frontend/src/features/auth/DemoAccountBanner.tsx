import { useState } from 'react'
import type { Credentials } from './api.ts'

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
      <h2>Try the demo account</h2>
      <dl>
        <dt>Email</dt>
        <dd>{email}</dd>
        <dt>Password</dt>
        <dd>{password}</dd>
      </dl>
      <button
        type="button"
        className="demo-banner-close"
        aria-label="Close"
        onClick={() => setIsClosed(true)}
      >
        ×
      </button>
      <button type="button" onClick={() => onAutofill({ email, password })}>
        Autofill credentials
      </button>
    </aside>
  )
}

export default DemoAccountBanner
