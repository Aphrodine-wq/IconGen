import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-ios-lg border border-ios-separator bg-ios-surface text-ios-text-primary transition-all duration-150 ease-out hover:shadow-ios-md",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

export { Card }
