import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      className={cn("flex h-11 w-full border-2 border-ink bg-paper px-3 py-2 text-base text-ink placeholder:text-ink-soft/70 focus-visible:border-hot focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 min-h-[120px] h-auto", className)}
      ref={ref}
      {...props}
    />
  )
)
Textarea.displayName = "Textarea"

export { Textarea }
