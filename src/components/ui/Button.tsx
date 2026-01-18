import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ios-btn",
  {
    variants: {
      variant: {
        default: "bg-ios-primary text-white hover:bg-ios-primary/90 shadow-sm hover:shadow-lg hover:shadow-ios-primary/30 hover:scale-[1.02]",
        destructive: "bg-ios-destructive text-white hover:bg-ios-destructive/90 shadow-sm hover:shadow-lg hover:shadow-ios-destructive/30 hover:scale-[1.02]",
        outline: "border border-ios-separator bg-transparent hover:bg-ios-surface hover:text-ios-text-primary hover:border-ios-primary/50 hover:scale-[1.02]",
        secondary: "bg-ios-surface text-ios-text-primary hover:bg-ios-surface/80 border border-ios-separator/10 hover:border-ios-separator/30 hover:scale-[1.02]",
        ghost: "hover:bg-ios-surface hover:text-ios-text-primary hover:scale-[1.02]",
        link: "text-ios-primary underline-offset-4 hover:underline hover:scale-[1.02]",
      },
      size: {
        default: "h-[44px] px-4 py-2", // 44px touch target
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-[44px] w-[44px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
