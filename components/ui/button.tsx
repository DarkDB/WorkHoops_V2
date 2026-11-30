import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "wh-band inline-flex items-center justify-center whitespace-nowrap border-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hot focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border-hot bg-hot text-paper hover:border-hot-deep hover:bg-hot-deep",
        destructive: "border-hot-deep bg-hot-deep text-paper hover:bg-ink hover:border-ink",
        outline: "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
        secondary: "border-official bg-official text-paper hover:bg-ink hover:border-ink",
        ghost: "border-transparent bg-transparent text-ink hover:bg-paper-deep",
        link: "border-transparent bg-transparent text-ink underline decoration-2 underline-offset-4 hover:text-hot",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 px-3 text-xs",
        lg: "h-14 px-8 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
