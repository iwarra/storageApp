import { Menu, Moon, Sun } from 'lucide-react'
import { useId, useRef, type MouseEvent, type ReactNode } from 'react'

type Props = {
  start: ReactNode
  children: ReactNode
  className?: string
  inline?: boolean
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

function ThemeToggle({ className }: { className: string }) {
  return (
    <button
      type="button"
      title="Switch theme"
      className={className}
      onClick={toggleTheme}
    >
      <Moon aria-hidden className="dark:hidden" />
      <Sun aria-hidden className="hidden dark:block" />
      <span className="ml-3 md:sr-only">
        <span className="dark:hidden">Dark theme</span>
        <span className="hidden dark:inline">Light theme</span>
      </span>
    </button>
  )
}

function Header({ start, children, className = '', inline }: Props) {
  const menuId = useId()
  const menu = useRef<HTMLDivElement>(null)

  const closeMenuOnChoice = ({ target }: MouseEvent) => {
    if ((target as Element).closest('a, button')) menu.current?.hidePopover()
  }

  return (
    <header className={`app-header ${className}`}>
      {start}
      {inline ? (
        <nav aria-label="Primary" className="flex shrink-0 gap-2">
          {children}
          <ThemeToggle className="header-button [&>span]:sr-only" />
        </nav>
      ) : (
        <nav aria-label="Primary" className="shrink-0">
          <button
            type="button"
            popoverTarget={menuId}
            aria-label="Menu"
            className="header-button md:hidden"
          >
            <Menu aria-hidden />
          </button>
          <div
            ref={menu}
            id={menuId}
            popover="auto"
            onClickCapture={closeMenuOnChoice}
            className="bg-boxy-surface fixed inset-auto top-30 right-6 m-0 w-56 flex-col rounded-2xl border-0 p-2 shadow-xl md:static md:flex md:w-auto md:flex-row md:items-center md:gap-8 md:overflow-visible md:bg-transparent md:p-0 md:shadow-none [&:popover-open]:flex"
          >
            {children}
            <ThemeToggle className="menu-item md:size-11 md:justify-center" />
          </div>
        </nav>
      )}
    </header>
  )
}

export default Header
