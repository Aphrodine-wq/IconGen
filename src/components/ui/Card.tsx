import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-xl border border-ios-separator/20 bg-ios-surface text-ios-text-primary shadow-sm transition-all duration-300 ease-out hover:shadow-lg hover:border-ios-primary/30",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

export { Card }
