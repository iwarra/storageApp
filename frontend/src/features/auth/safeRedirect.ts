// Only paths within the app are followed. Browsers read "//" and "/\" as another site
export function safeRedirect(path: string | undefined): string {
  const isLocalPath =
    path && /^\/(?![/\\])/.test(path) && !/[\t\r\n]/.test(path)
  return isLocalPath ? path : '/home'
}
