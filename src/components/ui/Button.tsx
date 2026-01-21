import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium font-accent ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ios-btn",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-br from-ios-primary to-ios-primary/90 text-white hover:from-ios-primary/95 hover:to-ios-primary/85 rounded-organic-lg shadow-lg hover:shadow-organic hover:scale-[1.03] hover:rotate-[-0.5deg] active:rotate-[0.5deg]",
        destructive: "bg-gradient-to-br from-ios-destructive to-ios-destructive/90 text-white hover:from-ios-destructive/95 hover:to-ios-destructive/85 rounded-organic-lg shadow-lg hover:shadow-organic-lg hover:scale-[1.03] hover:rotate-[-0.5deg]",
        outline: "border-2 border-ios-primary/40 bg-transparent hover:bg-ios-primary/10 hover:border-ios-primary/70 text-ios-primary rounded-organic hover:scale-[1.03] hover:rotate-[0.5deg] hover:shadow-md",
        secondary: "bg-gradient-to-br from-ios-accent/20 to-ios-accent/10 text-ios-text-primary hover:from-ios-accent/30 hover:to-ios-accent/20 border border-ios-accent/30 hover:border-ios-accent/50 rounded-organic-lg hover:scale-[1.03] hover:rotate-[-0.5deg] shadow-sm",
        ghost: "hover:bg-ios-surface2 hover:text-ios-text-primary rounded-organic hover:scale-[1.03] hover:rotate-[0.5deg]",
        link: "text-ios-primary underline-offset-4 hover:underline hover:scale-[1.03] rounded-organic-sm",
      },
      size: {
        default: "h-[44px] px-5 py-2.5", // Slightly asymmetric padding
        sm: "h-9 rounded-organic-sm px-3.5 py-1.5",
        lg: "h-12 rounded-organic-xl px-9 py-3",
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
