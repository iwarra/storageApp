import { useNavigate, useSearch } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import {
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from 'react'

import { Button } from '@/components/ui/button.tsx'

type DialogProps = Omit<ComponentProps<'dialog'>, 'className' | 'title'> & {
  title: string
}

function Dialog({ title, children, ...props }: DialogProps) {
  const titleId = useId()

  return (
    <dialog
      aria-labelledby={titleId}
      className="bg-popover text-popover-foreground m-auto w-[min(24rem,100%-2rem)] overscroll-contain rounded-[28px] border-0 p-6 shadow-xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/50"
      {...{ closedby: 'any' }}
      onClick={({ target, currentTarget, clientX, clientY }) => {
        if ('closedBy' in HTMLDialogElement.prototype) return
        if (target !== currentTarget) return
        const { left, right, top, bottom } =
          currentTarget.getBoundingClientRect()
        const isOutside =
          clientX < left || clientX > right || clientY < top || clientY > bottom
        if (isOutside) currentTarget.close()
      }}
      {...props}
    >
      <h2 id={titleId} className="mb-4">
        {title}
      </h2>
      {children}
    </dialog>
  )
}

export function AddDialog({
  label,
  title,
  children,
}: {
  label: string
  title: string
  children: (close: () => void) => ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { add = false } = useSearch({ strict: false })
  const navigate = useNavigate()

  useEffect(() => {
    if (add) ref.current?.showModal()
    else ref.current?.close()
  }, [add])

  const close = () =>
    navigate({
      to: '.',
      search: (previous) => ({ ...previous, add: undefined }),
      replace: true,
    })

  const open = () =>
    navigate({
      to: '.',
      search: (previous) => ({ ...previous, add: true }),
    })

  return (
    <>
      <Button onClick={open}>
        <Plus aria-hidden className="size-4.5" />
        {label}
      </Button>
      <Dialog ref={ref} title={title} onClose={() => add && close()}>
        {add && children(close)}
      </Dialog>
    </>
  )
}

export default Dialog
