import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ios-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ios-btn",
  {
    variants: {
      variant: {
        default: "bg-ios-primary text-white hover:bg-ios-primary/90 rounded-ios-lg",
        destructive: "bg-ios-destructive text-white hover:bg-ios-destructive/90 rounded-ios-lg",
        outline: "border border-ios-separator bg-transparent hover:bg-ios-surface text-ios-text-primary rounded-ios-lg",
        secondary: "bg-ios-surface2 text-ios-text-primary hover:bg-ios-separator rounded-ios-lg",
        ghost: "hover:bg-ios-surface2 text-ios-text-primary rounded-ios",
        link: "text-ios-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[44px] px-5 py-2.5",
        sm: "h-9 px-3.5 py-1.5",
        lg: "h-12 px-9 py-3",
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
