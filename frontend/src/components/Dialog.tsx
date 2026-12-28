import { useId, type ComponentProps } from 'react'

type DialogProps = Omit<ComponentProps<'dialog'>, 'className' | 'title'> & {
  title: string
}

function Dialog({ title, children, ...props }: DialogProps) {
  const titleId = useId()

  return (
    <dialog
      aria-labelledby={titleId}
      className="bg-popover text-popover-foreground m-auto w-[min(24rem,100%-2rem)] overscroll-contain rounded-lg border p-6 backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/50"
      {...props}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  )
}

export default Dialog
