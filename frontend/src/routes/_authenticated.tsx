import { useQuery } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  linkOptions,
  Outlet,
  redirect,
  useLocation,
  useNavigate,
  useParams,
  useSearch,
} from '@tanstack/react-router'
import { ChevronLeft, LogOut, Search } from 'lucide-react'
import { useRef } from 'react'
import { z } from 'zod'

import Dialog from '../components/Dialog.tsx'
import Header from '../components/Header.tsx'
import { boxQuery } from '../features/boxes/queries.ts'

export const Route = createFileRoute('/_authenticated')({
  validateSearch: z.object({ add: z.boolean().optional().catch(undefined) }),
  beforeLoad: async ({ context, location }) => {
    const hadSession = context.auth.hasSession()
    await context.auth.restore()

    if (!context.auth.hasSession()) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href,
          sessionEnded: hadSession || undefined,
        },
      })
    }
  },
  component: Layout,
})

function Layout() {
  const { auth } = Route.useRouteContext()
  const { code, locationId } = useParams({ strict: false })
  const { q = '' } = useSearch({ strict: false })
  const isLabel = useLocation({
    select: ({ pathname }) => pathname.endsWith('/label'),
  })
  const { data: box } = useQuery({ ...boxQuery(code ?? ''), enabled: !!code })
  const searchDialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()

  const logout = async () => {
    auth.logout()
    await navigate({ to: '/login' })
  }

  const home = linkOptions({ to: '/home' })
  const back =
    code && isLabel
      ? {
          label: 'Box',
          link: linkOptions({ to: '/boxes/$code', params: { code } }),
        }
      : box
        ? {
            label: box.locationName,
            link: linkOptions({
              to: '/locations/$locationId',
              params: { locationId: box.locationId },
            }),
          }
        : code || locationId !== undefined || q
          ? { label: 'Locations', link: home }
          : undefined

  return (
    <>
      <Header
        inline
        start={
          back ? (
            <Link {...back.link} className="back-link min-w-0">
              <ChevronLeft aria-hidden className="shrink-0" />
              <span className="sr-only">Back to </span>
              <span className="truncate">{back.label}</span>
            </Link>
          ) : (
            <Link
              to="/home"
              className="text-boxy-ink flex min-h-11 items-center gap-3 text-2xl font-bold no-underline"
            >
              <img src="/favicon.svg" alt="" className="size-8" />
              Boxy
            </Link>
          )
        }
      >
        <button
          type="button"
          aria-label="Search items"
          title="Search items"
          aria-haspopup="dialog"
          className="header-button"
          onClick={() => searchDialog.current?.showModal()}
        >
          <Search aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Log out"
          title="Log out"
          className="header-button"
          onClick={logout}
        >
          <LogOut aria-hidden />
        </button>
      </Header>
      <Outlet />

      <Dialog ref={searchDialog} title="Search items">
        <search>
          <form
            key={q}
            className="form"
            action={(data) => {
              searchDialog.current?.close()
              return navigate({
                to: '/home',
                search: { q: String(data.get('q')).trim() },
              })
            }}
          >
            <label htmlFor="search-q">Item name</label>
            <input
              id="search-q"
              type="search"
              name="q"
              defaultValue={q}
              maxLength={100}
              required
              pattern=".*\S.*"
              title="Enter an item name."
            />
            <button type="submit">Search</button>
            <button type="button" onClick={() => searchDialog.current?.close()}>
              Cancel
            </button>
          </form>
        </search>
      </Dialog>
    </>
  )
}
