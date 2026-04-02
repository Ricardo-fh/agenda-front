import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-blue-600 text-white",
        secondary: "border-transparent bg-gray-100 text-gray-900",
        destructive: "border-transparent bg-red-600 text-white",
        outline: "text-gray-700",
        pending: "border-yellow-200 bg-yellow-100 text-yellow-800",
        confirmed: "border-green-200 bg-green-100 text-green-800",
        cancelled: "border-red-200 bg-red-100 text-red-800",
        completed: "border-gray-200 bg-gray-100 text-gray-700",
        no_show: "border-orange-200 bg-orange-100 text-orange-800",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
