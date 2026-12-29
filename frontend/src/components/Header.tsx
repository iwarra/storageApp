import { Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = {
  start: ReactNode
  children?: ReactNode
  className?: string
}

const storageKey = 'color-scheme'

const toggleTheme = () => {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]',
  )!
  const system = window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
  const current = meta.content === 'light dark' ? system : meta.content
  const next = current === 'dark' ? 'light' : 'dark'

  if (next === system) localStorage.removeItem(storageKey)
  else localStorage.setItem(storageKey, next)

  meta.content = next === system ? 'light dark' : next
}

function ThemeToggle() {
  return (
    <button
      type="button"
      title="Switch theme"
      className="header-button"
      onClick={toggleTheme}
    >
      <Moon aria-hidden className="dark:hidden" />
      <Sun aria-hidden className="hidden dark:block" />
      <span className="sr-only">
        <span className="dark:hidden">Dark theme</span>
        <span className="hidden dark:inline">Light theme</span>
      </span>
    </button>
  )
}

function Header({ start, children, className = '' }: Props) {
  return (
    <header className={`app-header ${className}`}>
      {start}
      <nav aria-label="Primary" className="flex shrink-0 items-center gap-2">
        {children}
        <ThemeToggle />
      </nav>
    </header>
  )
}

export default Header
