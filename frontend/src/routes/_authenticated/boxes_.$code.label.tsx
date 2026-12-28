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
      await context.queryClient.ensureQueryData(boxQuery(params.code))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  component: LabelPage,
  notFoundComponent: () => (
    <main>
      <h1>Box not found</h1>
      <Link to="/">My locations</Link>
    </main>
  ),
})

function LabelPage() {
  const { code } = Route.useParams()
  const { data: box } = useSuspenseQuery(boxQuery(code))

  return (
    <main className="flex flex-col items-center gap-4 py-8 print:gap-0 print:py-0">
      <style>
        {
          '@page { size: 50mm 30mm; margin: 0 } @media print { #root { min-height: 0 } #root > :not(main) { display: none } }'
        }
      </style>
      <Link to="/boxes/$code" params={{ code }} className="print:hidden">
        Back to box
      </Link>
      <div className="border-kraft flex h-[30mm] w-[50mm] flex-col items-center justify-center border-2 bg-white">
        <QRCodeSVG
          value={boxUrl(box.code)}
          title={`QR code for box ${box.code}`}
          marginSize={2}
          level="M"
          className="size-[23mm]"
        />
        <h1 className="m-0 font-mono text-[9pt] leading-none font-bold tracking-widest text-black">
          {box.code}
        </h1>
      </div>
      <Button className="print:hidden" onClick={() => window.print()}>
        Print
      </Button>
    </main>
  )
}
