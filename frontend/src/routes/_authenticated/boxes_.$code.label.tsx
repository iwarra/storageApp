import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { QRCodeSVG } from 'qrcode.react'
import { useState, type CSSProperties } from 'react'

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

const labelSizes = [
  { name: 'Small', width: 50, height: 30 },
  { name: 'Medium', width: 100, height: 70 },
  { name: 'Large', width: 150, height: 100 },
]

const printCss = (width: number, height: number) =>
  `@page { size: ${width}mm ${height}mm; margin: 0 } @media print { #root { min-height: 0 } #root > :not(main) { display: none } }`

function LabelPage() {
  const { code } = Route.useParams()
  const { data: box } = useSuspenseQuery(boxQuery(code))
  const [size, setSize] = useState(labelSizes[1])
  const { width, height } = size

  return (
    <main className="page items-center print:gap-0 print:p-0">
      <style>{printCss(width, height)}</style>
      <fieldset className="flex flex-wrap justify-center gap-x-6 print:hidden">
        <legend className="mx-auto font-semibold">Label size</legend>
        {labelSizes.map((option) => (
          <label
            key={option.name}
            className="flex min-h-11 cursor-pointer items-center gap-2"
          >
            <input
              type="radio"
              name="label-size"
              className="accent-primary size-5"
              checked={option === size}
              onChange={() => setSize(option)}
            />
            {option.name} ({option.width} × {option.height} mm)
          </label>
        ))}
      </fieldset>
      <title>{`Label ${box.code} · Boxy`}</title>
      <h1 className="sr-only print:hidden">{box.code}</h1>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-(--label-width) shrink-0 font-mono print:block print:max-h-screen print:w-(--label-width) print:max-w-full"
        style={{ '--label-width': `${width}mm` } as CSSProperties}
      >
        <rect
          width={width}
          height={height}
          className="stroke-kraft fill-white"
          strokeWidth={1}
        />
        <QRCodeSVG
          value={boxUrl(box.code)}
          title={`QR code for box ${box.code}`}
          x={(width - height * 0.76) / 2}
          y={height * 0.05}
          size={height * 0.76}
          marginSize={2}
          level="M"
        />
        <text
          x={width / 2}
          y={height * 0.93}
          textAnchor="middle"
          fontSize={height * 0.12}
          className="font-bold tracking-widest"
          aria-hidden
        >
          {box.code}
        </text>
      </svg>
      <Button className="print:hidden" onClick={() => window.print()}>
        Print
      </Button>
    </main>
  )
}
