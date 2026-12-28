import { useSyncExternalStore } from 'react'
import {
  getServerStatus,
  isServerAwaited,
  retryServer,
  subscribeToServerStatus,
} from '../api/wakeServer.ts'

function ServerLoader() {
  const status = useSyncExternalStore(subscribeToServerStatus, getServerStatus)
  const awaited = useSyncExternalStore(subscribeToServerStatus, isServerAwaited)

  // The live region stays in the page, so screen readers announce new text
  return (
    <div className="server-loader" role="status">
      {awaited && status === 'waking' && (
        <>
          <progress className="spinner" aria-label="Loading" />
          <p>Waking up the server, this can take up to a minute.</p>
        </>
      )}
      {awaited && status === 'unreachable' && (
        <>
          <p>The server still isn't answering.</p>
          <button type="button" onClick={retryServer}>
            Try again
          </button>
        </>
      )}
    </div>
  )
}

export default ServerLoader
