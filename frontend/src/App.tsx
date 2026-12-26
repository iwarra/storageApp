import { useEffect, useState } from 'react'
import { checkApi, checkDatabase } from './api'

type Status = 'checking' | 'ok' | 'error'

const statusText: Record<Status, string> = {
  checking: 'Checking…',
  ok: 'OK',
  error: 'Failed',
}

type StatusRowProps = {
  label: string
  check: (signal: AbortSignal) => Promise<void>
}

function StatusRow({ label, check }: StatusRowProps) {
  const [status, setStatus] = useState<Status>('checking')

  useEffect(() => {
    const controller = new AbortController()

    const run = async () => {
      try {
        await check(controller.signal)
        setStatus('ok')
      } catch {
        if (!controller.signal.aborted) setStatus('error')
      }
    }

    run()
    return () => controller.abort()
  }, [check])

  return (
    <li>
      {label}: <strong>{statusText[status]}</strong>
    </li>
  )
}

function App() {
  return (
    <main>
      <h1>Boxy status</h1>
      <ul>
        <StatusRow label="API" check={checkApi} />
        <StatusRow label="Database (through the API)" check={checkDatabase} />
      </ul>
    </main>
  )
}

export default App
