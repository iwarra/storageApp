import { createFileRoute, Link } from '@tanstack/react-router'
import { Check, Plus, Search, User } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState } from 'react'
import Header from '../components/Header.tsx'

export const Route = createFileRoute('/')({
  component: WelcomePage,
})

const sectionLinks = [
  { href: '#how', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#qr', label: 'QR labels' },
  { href: '#faq', label: 'FAQ' },
]

const stories = [
  {
    title: 'Moving',
    text: 'Thirty brown boxes that all look the same, and one of them holds the kettle.',
  },
  {
    title: 'Attics',
    text: 'What you put up there in spring is a mystery by December.',
  },
  {
    title: 'Rented storage',
    text: 'Check what is in the unit before you drive across town.',
  },
  {
    title: 'Summer storage',
    text: 'Students pack up in June and want their things back in August.',
  },
]

const steps = [
  {
    title: 'Add a location',
    text: 'Attic, basement, storage unit: name the places where you keep things.',
  },
  {
    title: 'Add a box',
    text: 'Describe what it is for. It gets its own short code.',
  },
  {
    title: 'Stick on the label',
    text: 'Print it and put it on the side you can see.',
  },
  {
    title: 'Search or scan',
    text: 'Type an item name, or point your camera at the box.',
  },
]

const freeFeatures = [
  'Locations with box and item counts',
  'Boxes with short codes',
  'Items with quantity and description',
  'Search across all locations',
  'Moving items and boxes',
  'QR codes with printable labels',
]

const premiumFeatures = [
  'Tags and tag filtering',
  'Photos of your items',
  'Read-only sharing',
]

const questions = [
  {
    question: 'Is it free?',
    answer:
      'Yes. Everything listed under Free features is free. Premium features are not available yet.',
  },
  {
    question: 'Do I need an app?',
    answer:
      'No. Boxy runs in your browser, and your phone camera reads the labels.',
  },
  {
    question: 'Can I reset my password?',
    answer: 'Not yet. Keep your password somewhere safe.',
  },
  {
    question: 'Can I share the contents of a box?',
    answer:
      'Not yet. Your boxes are private to your account. Read-only sharing is coming with Premium.',
  },
]

const boxContents = [
  { name: 'Winter gloves', quantity: 2 },
  { name: 'Scarves', quantity: 3 },
  { name: 'Ski jacket', quantity: 1 },
  { name: 'Wool hats', quantity: 4 },
]

const corners = [
  'self-start justify-self-start rounded-tl-xl border-t-3 border-l-3 [--x:1] [--y:1]',
  'self-start justify-self-end rounded-tr-xl border-t-3 border-r-3 [--x:-1] [--y:1]',
  'self-end justify-self-end rounded-br-xl border-r-3 border-b-3 [--x:-1] [--y:-1]',
  'self-end justify-self-start rounded-bl-xl border-b-3 border-l-3 [--x:1] [--y:-1]',
]

const year = new Date().getFullYear()
const searchQuery = 'winter gloves'
const finalStep = searchQuery.length + 3

const searchFrame = (step: number) => ({
  typed: searchQuery.slice(0, step),
  showName: step > searchQuery.length,
  showPath: step > searchQuery.length + 1,
  isDone: step >= finalStep,
})

const stepDelay = (step: number) => {
  if (step === 0) return 500
  if (step < searchQuery.length) return 130
  if (step === searchQuery.length) return 600
  if (step === searchQuery.length + 1) return 700
  return 2400
}

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function useSearchAnimation() {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [step, setStep] = useState(() =>
    prefersReducedMotion() ? finalStep : 0,
  )

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setIsVisible(true)
        observer.disconnect()
      },
      { threshold: 0.6 },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible || step >= finalStep) return
    const timer = setTimeout(() => setStep(step + 1), stepDelay(step))
    return () => clearTimeout(timer)
  }, [isVisible, step])

  return { ref, ...searchFrame(step) }
}

const shell = 'mx-auto w-full max-w-7xl px-6 lg:px-16'
const sectionSpace = 'py-20 lg:py-32'
const heading =
  'font-boxy text-boxy-ink m-0 text-[2rem] leading-tight font-bold tracking-tight text-balance lg:text-5xl'
const subheading = 'text-boxy-ink m-0 text-xl font-bold'
const copy = 'text-boxy-muted text-[1.0625rem] leading-7 text-pretty'
const primaryButton =
  'bg-boxy-primary hover:bg-boxy-primary-hover inline-flex min-h-14 items-center justify-center rounded-2xl px-8 font-semibold text-white no-underline'
const logo =
  'text-boxy-ink flex min-h-11 items-center gap-3 text-2xl font-bold no-underline'
const fadeIn = 'transition duration-900 motion-reduce:transition-none'
const hidden = 'translate-y-3 opacity-0'
const codeChip =
  'bg-boxy-kraft-soft text-boxy-kraft-ink font-code rounded-[10px] px-3 py-1.5 text-lg font-semibold tracking-widest'

function WelcomePage() {
  const search = useSearchAnimation()
  const { auth } = Route.useRouteContext()
  const isLoggedIn = auth.hasSession()
  const accountLabel = isLoggedIn ? 'My locations' : 'Log in'

  return (
    <div
      id="top"
      className="bg-boxy-bg text-boxy-ink font-boxy overflow-x-clip text-left text-base"
    >
      <Header
        className="max-w-7xl lg:px-16"
        start={
          <a href="#top" className={logo}>
            <img src="/favicon.svg" alt="" className="size-8" />
            Boxy
          </a>
        }
      >
        <div className="mr-6 hidden gap-8 md:flex">
          {sectionLinks.map(({ href, label }) => (
            <a key={href} href={href} className="menu-item">
              {label}
            </a>
          ))}
        </div>
        <Link
          to={isLoggedIn ? '/home' : '/login'}
          aria-label={accountLabel}
          title={accountLabel}
          className="header-button mr-0"
        >
          <User aria-hidden />
        </Link>
      </Header>

      <title>Boxy · Find what's in every box</title>
      <main>
        <section
          className={`${shell} grid items-center gap-12 pt-8 pb-20 lg:min-h-[47rem] lg:grid-cols-[1.2fr_1fr] lg:pb-24`}
        >
          <div className="flex flex-col items-start gap-8 sm:max-lg:items-center sm:max-lg:text-center">
            <h1 className="font-boxy text-boxy-ink m-0 text-5xl leading-[1.08] font-bold tracking-tight text-balance lg:text-6xl xl:text-7xl">
              Know what is in every box without opening it
            </h1>
            <p className="text-boxy-muted max-w-md text-xl leading-8">
              Give every box a code, list what's inside, and find it again in
              seconds.
            </p>
            {isLoggedIn ? (
              <Link to="/home" className={primaryButton}>
                My locations
              </Link>
            ) : (
              <div className="flex flex-wrap gap-4">
                <Link to="/register" className={primaryButton}>
                  Sign up
                </Link>
                <Link
                  to="/login"
                  className="bg-boxy-soft text-boxy-accent inline-flex min-h-14 items-center rounded-2xl px-8 font-semibold no-underline"
                >
                  Try the demo
                </Link>
              </div>
            )}
          </div>

          <div
            ref={search.ref}
            role="img"
            aria-label="Search for winter gloves shows 2 of them in the Attic, box K7Q2MX"
            className="bg-boxy-surface flex w-full max-w-125 flex-col gap-8 justify-self-center rounded-[28px] p-6 shadow-xl lg:p-10"
          >
            <div className="border-boxy-primary flex min-h-15 items-center gap-3 rounded-full border-2 px-6 text-lg">
              <Search className="text-boxy-muted size-5" />
              <span className="whitespace-pre">
                {search.typed}
                <span
                  className={`bg-boxy-primary ml-0.5 inline-block h-5.5 w-0.5 align-middle motion-reduce:hidden ${search.isDone ? '' : 'animate-caret'}`}
                />
              </span>
            </div>
            <div className="flex flex-col gap-4 px-2 pb-2">
              <p
                className={`text-2xl font-bold ${fadeIn} ${search.showName ? '' : hidden}`}
              >
                Winter gloves × 2
              </p>
              <p
                className={`text-boxy-muted flex flex-wrap items-center gap-2.5 ${fadeIn} ${search.showPath ? '' : hidden}`}
              >
                Attic ›<span className={codeChip}>K7Q2MX</span>
              </p>
            </div>
          </div>
        </section>

        <section className={`bg-boxy-sand ${sectionSpace}`}>
          <div className={shell}>
            <h2 className={`${heading} max-w-3xl`}>
              Which box were the winter gloves in?
            </h2>
            <div className="grid gap-12 pt-16 sm:grid-cols-2 lg:grid-cols-4">
              {stories.map(({ title, text }) => (
                <div key={title} className="flex flex-col gap-2">
                  <h3 className={subheading}>{title}</h3>
                  <p className={copy}>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className={`${shell} ${sectionSpace}`}>
          <h2 className={heading}>How it works</h2>
          <ol
            role="list"
            className="grid gap-12 pt-16 sm:grid-cols-2 lg:grid-cols-4"
          >
            {steps.map(({ title, text }, index) => (
              <li key={title} className="flex flex-col items-start gap-4">
                <span
                  aria-hidden
                  className="bg-boxy-soft text-boxy-accent grid size-14 place-items-center rounded-full text-xl font-bold"
                >
                  {index + 1}
                </span>
                <h3 className={`${subheading} pt-2`}>{title}</h3>
                <p className={copy}>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className={shell}>
          <section
            id="features"
            className={`border-boxy-line grid gap-16 border-t lg:grid-cols-2 ${sectionSpace}`}
          >
            <div className="flex flex-col gap-6">
              <h2 className={heading}>Free features</h2>
              <p className={copy}>Available now, with every account.</p>
            </div>
            <ul
              role="list"
              className="grid content-start gap-x-10 sm:grid-cols-2"
            >
              {freeFeatures.map((feature) => (
                <li
                  key={feature}
                  className="border-boxy-line flex gap-4 border-t py-6 text-lg font-semibold"
                >
                  <Check
                    aria-hidden
                    className="text-boxy-accent mt-0.5 shrink-0"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </section>

          <section
            id="qr"
            className={`border-boxy-line grid grid-cols-12 items-center gap-y-6 border-t sm:grid-cols-1 sm:gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16 ${sectionSpace}`}
          >
            <div className="contents sm:flex sm:flex-col sm:gap-6 sm:max-lg:items-center sm:max-lg:text-center">
              <h2 className={`${heading} col-span-full`}>
                The label does the remembering
              </h2>
              <p
                className={`${copy} col-start-1 col-end-7 max-w-md pr-3 sm:max-lg:pr-0`}
              >
                Each label has a QR code and the box code under it. Print it
                from the box page. More sizes are coming soon.
              </p>
              <p
                className={`${copy} col-start-1 col-end-7 max-w-md pr-3 sm:max-lg:pr-0`}
              >
                A label in plain sight gives nothing away: only you can open the
                box it points to.
              </p>
            </div>

            <div className="contents sm:grid sm:w-full sm:max-w-125 sm:justify-self-center lg:max-w-150">
              <div className="col-span-full row-start-4 mt-6 mb-10 ml-[max(0px,calc(50%-221px))] grid w-[min(calc(50%+32px),252px)] *:[grid-area:1/1] sm:col-auto sm:row-auto sm:m-0 sm:mr-55 sm:mb-0 lg:mb-12 sm:w-70 sm:self-center sm:justify-self-end sm:[grid-area:1/1] lg:self-end">
                <div className="border-kraft m-4 flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border-2 bg-white shadow-xl sm:m-5">
                  <QRCodeSVG
                    value={window.location.origin}
                    title="QR code that opens Boxy"
                    className="size-3/5 sm:size-1/2"
                  />
                  <span className="font-code font-semibold tracking-widest text-black">
                    K7Q2MX
                  </span>
                </div>
                {corners.map((corner) => (
                  <span
                    key={corner}
                    aria-hidden
                    className={`animate-target border-boxy-primary size-8 motion-reduce:animate-none ${corner}`}
                  />
                ))}
              </div>

              <div
                role="img"
                aria-label="Phone showing the contents of box K7Q2MX after scanning its label"
                className="border-boxy-phone bg-boxy-surface z-10 col-start-7 col-end-13 row-start-2 row-end-5 flex min-h-140 w-72.5 flex-col gap-4 rounded-[48px] border-10 px-6 pt-4 pb-8 shadow-2xl sm:col-auto sm:row-auto sm:min-h-150 sm:justify-self-end sm:[grid-area:1/1]"
              >
                <span className="bg-boxy-phone h-6 w-21 self-center rounded-full" />
                <span className={`${codeChip} mt-6 self-start`}>K7Q2MX</span>
                <div>
                  <p className="text-[1.625rem] leading-8 font-bold">
                    Winter clothes
                  </p>
                  <p className="text-boxy-muted">Attic</p>
                </div>
                <ul role="list">
                  {boxContents.map(({ name, quantity }) => (
                    <li
                      key={name}
                      className="border-boxy-line flex justify-between border-t py-4 font-semibold"
                    >
                      {name}
                      <span className="text-boxy-muted">× {quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <div
            className={`border-boxy-line grid items-start gap-24 border-t lg:grid-cols-2 lg:gap-16 ${sectionSpace}`}
          >
            <section className="flex flex-col gap-10">
              <h2 className={heading}>Premium features</h2>
              <ul
                role="list"
                className="flex flex-col gap-5 sm:max-lg:grid sm:max-lg:grid-cols-3"
              >
                {premiumFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="sm:max-lg:border-boxy-line text-2xl font-semibold sm:max-lg:border-t sm:max-lg:pt-6 sm:max-lg:text-xl lg:text-3xl"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </section>

            <section id="faq" className="flex flex-col gap-10">
              <h2 className={heading}>FAQ</h2>
              <div>
                {questions.map(({ question, answer }) => (
                  <details
                    key={question}
                    className="group border-boxy-line border-t"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-7 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                      {question}
                      <Plus
                        aria-hidden
                        className="text-boxy-accent shrink-0 group-open:rotate-45"
                      />
                    </summary>
                    <p className={`${copy} pb-7`}>{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <section
            className={`border-boxy-line flex flex-col items-center gap-10 border-t text-center ${sectionSpace}`}
          >
            <h2 className={`${heading} max-w-2xl`}>
              Pack it once. Find it any time.
            </h2>
            <Link
              to={isLoggedIn ? '/home' : '/register'}
              className={primaryButton}
            >
              {isLoggedIn ? 'My locations' : 'Sign up'}
            </Link>
          </section>
        </div>
      </main>

      <footer className={shell}>
        <div className="border-boxy-line flex flex-wrap items-center justify-between gap-4 border-t pt-10 pb-28">
          <a href="#top" className={`${logo} text-xl`}>
            <img src="/favicon.svg" alt="" className="size-7" />
            Boxy
          </a>
          <span className="text-boxy-muted font-semibold">© {year} Boxy</span>
        </div>
      </footer>
    </div>
  )
}
