import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const primaryHoverStyles = "hover:bg-primary hover:text-primary-foreground";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {

        default: `bg-primary text-primary-foreground ${primaryHoverStyles}`,
        
        destructive: `bg-destructive text-destructive-foreground ${primaryHoverStyles}`,

        outline: `border border-input bg-background ${primaryHoverStyles}`,
        
        secondary: `bg-secondary text-secondary-foreground ${primaryHoverStyles}`,
        
        ghost: `hover:text-accent-foreground ${primaryHoverStyles}`,

        link: `text-primary underline-offset-4 hover:no-underline ${primaryHoverStyles}`,

        success: `bg-accent text-accent-foreground ${primaryHoverStyles}`,

        warning: `bg-warning text-warning-foreground ${primaryHoverStyles}`,

        construction: `bg-gradient-to-r from-primary to-secondary text-white shadow-construction ${primaryHoverStyles}`,
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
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
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }