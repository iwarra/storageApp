import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { QRCodeSVG } from 'qrcode.react'

import { Button } from '@/components/ui/button.tsx'
import { ApiError } from '../../api/http.ts'
import { boxUrl } from '../../features/boxes/api.ts'
import { boxQuery } from '../../features/boxes/queries.ts'

export const Route = createFileRoute('/_authenticated/boxes_/$code/label')({
  loader: async ({ context, params }) => {
    try {
      await context.queryClient.query({
        ...boxQuery(params.code),
        staleTime: 'static',
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  component: LabelPage,
  notFoundComponent: () => (
    <main className="page">
      <title>Box not found · Boxy</title>
      <h1>Box not found</h1>
      <Link to="/home">My locations</Link>
    </main>
  ),
})

const printCss =
  '@page { size: 100mm 70mm; margin: 0 } @media print { #root { min-height: 0 } #root > :not(main) { display: none } }'

function LabelPage() {
  const { code } = Route.useParams()
  const { data: box } = useSuspenseQuery(boxQuery(code))

  return (
    <main className="page items-center print:gap-0 print:p-0">
      <style>{printCss}</style>
      <title>{`Label ${box.code} · Boxy`}</title>
      <h1 className="sr-only print:hidden">{box.code}</h1>
      <svg
        viewBox="0 0 100 70"
        className="w-full max-w-[100mm] shrink-0 font-mono print:block print:max-h-screen print:w-[100mm] print:max-w-full"
      >
        <rect
          width={100}
          height={70}
          className="stroke-kraft fill-white"
          strokeWidth={1}
        />
        <QRCodeSVG
          value={boxUrl(box.code)}
          title={`QR code for box ${box.code}`}
          x={23.4}
          y={3.5}
          size={53.2}
          marginSize={2}
          level="M"
        />
        <text
          x={50}
          y={65}
          textAnchor="middle"
          fontSize={8.4}
          className="font-bold tracking-widest"
          aria-hidden
        >
          {box.code}
        </text>
      </svg>
      <p className="text-center print:hidden">
        Labels print at 100 × 70 mm. More sizes are coming soon.
      </p>
      <Button className="print:hidden" onClick={() => window.print()}>
        Print
      </Button>
    </main>
  )
}
